import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import Session from 'supertokens-node/recipe/session';

function isProtectedSsrPath(pathname: string): boolean {
  if (pathname.startsWith('/api') || pathname.startsWith('/graphql')) {
    return false;
  }

  const editOrDeleteRoute =
    /^\/(books|authors|genres|reviews|users)\/\d+\/(edit|delete|cover)$/.test(
      pathname,
    );
  const createRoute = /^\/(books|authors|genres|reviews|users)$/.test(pathname);
  const addRoute = /^\/(books|authors|genres|reviews|users)\/add$/.test(pathname);

  return editOrDeleteRoute || createRoute || addRoute;
}

@Injectable()
export class AuthRedirectMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    const acceptsHtml =
      typeof req.accepts === 'function' && Boolean(req.accepts('html'));
    const method = req.method.toUpperCase();
    const pathname = req.path;

    if (!acceptsHtml || pathname.startsWith('/auth')) {
      next();
      return;
    }

    const requiresAuthForPage =
      method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS';
    const requiresAuthForPath = isProtectedSsrPath(pathname);

    if (!requiresAuthForPage && !requiresAuthForPath) {
      next();
      return;
    }

    const session = await Session.getSession(req, res, {
      sessionRequired: false,
    });

    if (!session) {
      res.redirect('/login');
      return;
    }

    next();
  }
}
