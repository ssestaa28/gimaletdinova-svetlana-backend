import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import Session from 'supertokens-node/recipe/session';
import { AuthUserService } from './auth-user.service';
import type { AuthUserContext } from './auth-user.types';

type RequestWithAuth = Request & {
  authUser?: AuthUserContext;
};

@Injectable()
export class AuthContextMiddleware implements NestMiddleware {
  constructor(private readonly authUserService: AuthUserService) {}

  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    const request = req as RequestWithAuth;
    const session = await Session.getSession(req, res, { sessionRequired: false });

    if (!session) {
      res.locals.isAuth = false;
      res.locals.userId = null;
      res.locals.userName = null;
      res.locals.userRole = null;
      next();
      return;
    }

    const authUser = await this.authUserService.resolveFromSupertokensUserId(
      session.getUserId(),
    );
    request.authUser = authUser;

    res.locals.isAuth = true;
    res.locals.userId = authUser.localUserId;
    res.locals.userName = authUser.localUserName;
    res.locals.userRole = authUser.role;
    res.locals.isAdmin = authUser.role === 'admin';
    next();
  }
}
