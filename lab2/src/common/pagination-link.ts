import { Request } from 'express';

export function buildPaginationLinkHeader(
  request: Request,
  page: number,
  limit: number,
  total: number,
): string | null {
  const links: string[] = [];
  const hasPrev = page > 1;
  const hasNext = page * limit < total;

  if (hasPrev) {
    links.push(`<${buildPageUrl(request, page - 1, limit)}>; rel="prev"`);
  }

  if (hasNext) {
    links.push(`<${buildPageUrl(request, page + 1, limit)}>; rel="next"`);
  }

  return links.length > 0 ? links.join(', ') : null;
}

function buildPageUrl(request: Request, page: number, limit: number): string {
  const host = request.get('host') ?? 'localhost';
  const url = new URL(request.originalUrl, `${request.protocol}://${host}`);
  url.searchParams.set('page', String(page));
  url.searchParams.set('limit', String(limit));
  return url.toString();
}
