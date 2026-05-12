import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import Session from 'supertokens-node/recipe/session';
import { PUBLIC_ACCESS_KEY } from './public-access.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      PUBLIC_ACCESS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (isPublic) {
      return true;
    }

    if (context.getType<'http' | 'graphql'>() !== 'http') {
      return true;
    }

    const http = context.switchToHttp();
    const req = http.getRequest();
    const res = http.getResponse();
    const path = String(req?.path ?? req?.url ?? '');

    if (path.startsWith('/auth')) {
      return true;
    }

    const session = await Session.getSession(req, res, {
      sessionRequired: false,
    });

    if (!session) {
      throw new UnauthorizedException('Authentication required');
    }

    req.authUserId = session.getUserId();
    return true;
  }
}

