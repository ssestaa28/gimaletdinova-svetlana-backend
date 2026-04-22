import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { createHash } from 'node:crypto';
import { EMPTY, Observable, of } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

@Injectable()
export class ETagInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType<string>() !== 'http') {
      return next.handle();
    }

    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    const isGetRequest = request.method.toUpperCase() === 'GET';
    const isRestApiRequest = request.path.startsWith('/api/');
    if (!isGetRequest || !isRestApiRequest) {
      return next.handle();
    }

    if (!response.getHeader('Cache-Control')) {
      response.setHeader('Cache-Control', 'public, no-cache, must-revalidate');
    }

    return next.handle().pipe(
      mergeMap((data: unknown) => {
        if (data === undefined || data === null) {
          return of(data);
        }

        const serialized = this.serializePayload(data);
        if (!serialized) {
          return of(data);
        }

        const etag = this.buildEtag(serialized);
        response.setHeader('ETag', etag);

        if (!this.isNotModified(request.headers['if-none-match'], etag)) {
          return of(data);
        }

        response.status(304).end();
        return EMPTY;
      }),
    );
  }

  private serializePayload(data: unknown): string | null {
    if (typeof data === 'string') {
      return data;
    }

    if (Buffer.isBuffer(data)) {
      return data.toString('utf8');
    }

    try {
      return JSON.stringify(data);
    } catch {
      return null;
    }
  }

  private buildEtag(serializedPayload: string): string {
    const hash = createHash('sha1').update(serializedPayload).digest('hex');
    return `"${hash}"`;
  }

  private isNotModified(
    ifNoneMatchHeader: string | string[] | undefined,
    etag: string,
  ): boolean {
    if (!ifNoneMatchHeader) {
      return false;
    }

    const headerValue = Array.isArray(ifNoneMatchHeader)
      ? ifNoneMatchHeader.join(',')
      : ifNoneMatchHeader;

    const normalizedEtag = this.normalizeEtag(etag);

    return headerValue
      .split(',')
      .map((candidate) => candidate.trim())
      .some((candidate) => {
        if (candidate === '*') {
          return true;
        }

        return this.normalizeEtag(candidate) === normalizedEtag;
      });
  }

  private normalizeEtag(value: string): string {
    return value.replace(/^W\//, '').trim();
  }
}
