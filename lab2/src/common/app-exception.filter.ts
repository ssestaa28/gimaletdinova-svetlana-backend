import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { Request, Response } from 'express';

type NormalizedError = {
  statusCode: number;
  error: string;
  message: string | string[];
};

type NotFoundViewData = {
  heading: string;
  backUrl: string;
};

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const normalized = this.normalize(exception);
    const acceptsHtml =
      typeof request.accepts === 'function' && Boolean(request.accepts('html'));

    if (acceptsHtml && normalized.statusCode === HttpStatus.NOT_FOUND) {
      const viewData = this.resolveViewData(normalized.message, request.originalUrl);
      response.status(HttpStatus.NOT_FOUND).render('not-found', {
        title: 'РќРµ РЅР°Р№РґРµРЅРѕ',
        heading: viewData.heading,
        description:
          'РџСЂРѕРІРµСЂСЊС‚Рµ Р°РґСЂРµСЃ РІ СЃС‚СЂРѕРєРµ Р±СЂР°СѓР·РµСЂР° РёР»Рё РРµСЂРЅРёС‚РµСЃСЊ Рє СЃРїРёСЃРєСѓ СЃСѓС‰РЅРѕСЃС‚РµР№.',
        backUrl: viewData.backUrl,
        year: new Date().getFullYear(),
      });
      return;
    }

    response.status(normalized.statusCode).json({
      statusCode: normalized.statusCode,
      error: normalized.error,
      message: normalized.message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }

  private normalize(exception: unknown): NormalizedError {
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      return this.fromPrisma(exception);
    }

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const errorResponse = exception.getResponse();
      const fallbackError = this.getHttpStatusName(statusCode);

      if (typeof errorResponse === 'string') {
        return {
          statusCode,
          error: fallbackError,
          message: errorResponse,
        };
      }

      if (errorResponse && typeof errorResponse === 'object') {
        const payload = errorResponse as Record<string, unknown>;
        const error = typeof payload.error === 'string' ? payload.error : fallbackError;
        const message = this.pickMessage(payload.message, exception.message);

        return {
          statusCode,
          error,
          message,
        };
      }

      return {
        statusCode,
        error: fallbackError,
        message: exception.message || fallbackError,
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'Internal server error',
    };
  }

  private fromPrisma(exception: Prisma.PrismaClientKnownRequestError): NormalizedError {
    if (exception.code === 'P2025') {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        error: 'Not Found',
        message: 'Resource not found',
      };
    }

    if (exception.code === 'P2002') {
      return {
        statusCode: HttpStatus.CONFLICT,
        error: 'Conflict',
        message: 'Unique constraint violation',
      };
    }

    if (exception.code === 'P2003') {
      return {
        statusCode: HttpStatus.CONFLICT,
        error: 'Conflict',
        message: 'Foreign key constraint violation',
      };
    }

    return {
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Bad Request',
      message: `Database request failed (${exception.code})`,
    };
  }

  private resolveViewData(message: string | string[], url: string): NotFoundViewData {
    const normalizedUrl = url.toLowerCase();
    const normalizedMessage = this.messageToText(message).toLowerCase();

    if (
      normalizedMessage.includes('book') ||
      normalizedUrl.startsWith('/books') ||
      normalizedUrl.startsWith('/api/books')
    ) {
      return { heading: 'РљРЅРёРіР° РЅРµ РЅР°Р№РґРµРЅР°', backUrl: '/books' };
    }

    if (
      normalizedMessage.includes('author') ||
      normalizedUrl.startsWith('/authors') ||
      normalizedUrl.startsWith('/api/authors')
    ) {
      return { heading: 'РђРІС‚РѕСЂ РЅРµ РЅР°Р№РґРµРЅ', backUrl: '/authors' };
    }

    if (
      normalizedMessage.includes('genre') ||
      normalizedUrl.startsWith('/genres') ||
      normalizedUrl.startsWith('/api/genres')
    ) {
      return { heading: 'Р–Р°РЅСЂ РЅРµ РЅР°Р№РґРµРЅ', backUrl: '/genres' };
    }

    if (
      normalizedMessage.includes('review') ||
      normalizedUrl.startsWith('/reviews') ||
      normalizedUrl.startsWith('/api/reviews')
    ) {
      return { heading: 'РћС‚Р·С‹РІ РЅРµ РЅР°Р№РґРµРЅ', backUrl: '/reviews' };
    }

    if (
      normalizedMessage.includes('user') ||
      normalizedUrl.startsWith('/users') ||
      normalizedUrl.startsWith('/api/users')
    ) {
      return { heading: 'РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ РЅРµ РЅР°Р№РґРµРЅ', backUrl: '/users' };
    }

    return { heading: 'РЎС‚СЂР°РЅРёС†Р° РЅРµ РЅР°Р№РґРµРЅР°', backUrl: '/' };
  }

  private messageToText(message: string | string[]): string {
    return Array.isArray(message) ? message.join(' ') : message;
  }

  private pickMessage(value: unknown, fallback: string): string | string[] {
    if (Array.isArray(value)) {
      return value.map((item) => String(item));
    }

    if (typeof value === 'string') {
      return value;
    }

    return fallback || 'Request failed';
  }

  private getHttpStatusName(statusCode: number): string {
    return HttpStatus[statusCode] ?? 'Http Error';
  }
}
