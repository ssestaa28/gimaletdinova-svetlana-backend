import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { RENDER_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { REQUEST_START_TIME_NS } from './request-timing.constants';

type RenderModel = Record<string, unknown>;
type RequestWithTiming = Record<string | symbol, unknown>;
type ResponseLike = {
  setHeader: (name: string, value: string) => void;
};

@Injectable()
export class RequestTimingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(RequestTimingInterceptor.name);

  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = this.resolveStartTime(context);
    const isRenderHandler = Boolean(
      this.reflector.get<string | undefined>(RENDER_METADATA, context.getHandler()),
    );

    return next.handle().pipe(
      map((data: unknown) => {
        const elapsedMs = this.getElapsedMs(start);

        if (!isRenderHandler) {
          return data;
        }

        if (data && typeof data === 'object' && !Array.isArray(data)) {
          return {
            ...(data as RenderModel),
            serverElapsedTimeMs: elapsedMs,
          };
        }

        return {
          value: data,
          serverElapsedTimeMs: elapsedMs,
        };
      }),
      tap({
        next: () => {
          const elapsedMs = this.getElapsedMs(start);
          this.writeElapsedHeader(context, elapsedMs, isRenderHandler);
          this.logElapsed(context, elapsedMs);
        },
        error: () => {
          const elapsedMs = this.getElapsedMs(start);
          this.writeElapsedHeader(context, elapsedMs, isRenderHandler);
          this.logElapsed(context, elapsedMs);
        },
      }),
    );
  }

  private getElapsedMs(start: bigint): number {
    const elapsedNs = process.hrtime.bigint() - start;
    return Number(elapsedNs / BigInt(1_000_000));
  }

  private writeElapsedHeader(
    context: ExecutionContext,
    elapsedMs: number,
    isRenderHandler: boolean,
  ): void {
    if (isRenderHandler) {
      return;
    }

    const elapsedValue = `${elapsedMs}ms`;
    const timingValue = `app;dur=${elapsedMs}`;

    if (context.getType<string>() === 'graphql') {
      const gqlContext = GqlExecutionContext.create(context);
      const gqlResponse = gqlContext.getContext<{ res?: ResponseLike }>()?.res;
      gqlResponse?.setHeader('X-Elapsed-Time', elapsedValue);
      gqlResponse?.setHeader('X-Response-Time', elapsedValue);
      gqlResponse?.setHeader('Server-Timing', timingValue);
      return;
    }

    if (context.getType<string>() !== 'http') {
      return;
    }

    const response = context.switchToHttp().getResponse<ResponseLike>();
    response?.setHeader('X-Elapsed-Time', elapsedValue);
    response?.setHeader('X-Response-Time', elapsedValue);
    response?.setHeader('Server-Timing', timingValue);
  }

  private attachStartTimeToRequest(context: ExecutionContext, start: bigint): void {
    if (context.getType<string>() !== 'http') {
      return;
    }

    const request = context.switchToHttp().getRequest<RequestWithTiming>();
    if (request && typeof request[REQUEST_START_TIME_NS] !== 'bigint') {
      request[REQUEST_START_TIME_NS] = start;
    }
  }

  private resolveStartTime(context: ExecutionContext): bigint {
    if (context.getType<string>() !== 'http') {
      return process.hrtime.bigint();
    }

    const request = context.switchToHttp().getRequest<RequestWithTiming>();
    const existingStart = request?.[REQUEST_START_TIME_NS];
    if (typeof existingStart === 'bigint') {
      return existingStart;
    }

    const start = process.hrtime.bigint();
    this.attachStartTimeToRequest(context, start);
    return start;
  }

  private logElapsed(context: ExecutionContext, elapsedMs: number): void {
    const className = context.getClass().name;
    const handlerName = context.getHandler().name;
    this.logger.log(`${className}.${handlerName} finished in ${elapsedMs}ms`);
  }
}
