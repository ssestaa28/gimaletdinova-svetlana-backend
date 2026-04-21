import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  NotFoundException,
} from '@nestjs/common';
import { Request, Response } from 'express';

type NotFoundViewData = {
  heading: string;
  backUrl: string;
};

@Catch(NotFoundException)
export class HtmlNotFoundFilter implements ExceptionFilter {
  catch(exception: NotFoundException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const acceptsHtml =
      typeof request.accepts === 'function' && Boolean(request.accepts('html'));

    if (!acceptsHtml) {
      const errorResponse = exception.getResponse();
      response.status(404).json(
        typeof errorResponse === 'string'
          ? { statusCode: 404, message: errorResponse }
          : errorResponse,
      );
      return;
    }

    const viewData = this.resolveViewData(exception, request.originalUrl);
    response.status(404).render('not-found', {
      title: 'Не найдено',
      heading: viewData.heading,
      description:
        'Проверьте адрес в строке браузера или вернитесь к списку сущностей.',
      backUrl: viewData.backUrl,
      year: new Date().getFullYear(),
    });
  }

  private resolveViewData(
    exception: NotFoundException,
    url: string,
  ): NotFoundViewData {
    const response = exception.getResponse();
    const message = this.extractMessage(response);

    const normalizedUrl = url.toLowerCase();
    const normalizedMessage = message.toLowerCase();

    if (
      normalizedMessage.includes('book') ||
      normalizedUrl.startsWith('/books')
    ) {
      return { heading: 'Книга не найдена', backUrl: '/books' };
    }

    if (
      normalizedMessage.includes('author') ||
      normalizedUrl.startsWith('/authors')
    ) {
      return { heading: 'Автор не найден', backUrl: '/authors' };
    }

    if (
      normalizedMessage.includes('genre') ||
      normalizedUrl.startsWith('/genres')
    ) {
      return { heading: 'Жанр не найден', backUrl: '/genres' };
    }

    if (
      normalizedMessage.includes('review') ||
      normalizedUrl.startsWith('/reviews')
    ) {
      return { heading: 'Отзыв не найден', backUrl: '/reviews' };
    }

    if (
      normalizedMessage.includes('user') ||
      normalizedUrl.startsWith('/users')
    ) {
      return { heading: 'Пользователь не найден', backUrl: '/users' };
    }

    return { heading: 'Страница не найдена', backUrl: '/' };
  }

  private extractMessage(response: unknown): string {
    if (typeof response === 'string') {
      return response;
    }

    if (!response || typeof response !== 'object') {
      return '';
    }

    const payload = response as Record<string, unknown>;
    const value = payload.message;

    if (Array.isArray(value)) {
      return value.join(' ');
    }

    return typeof value === 'string' ? value : '';
  }
}
