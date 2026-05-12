import { Controller, Get, Post, Redirect, Render, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import Session from 'supertokens-node/recipe/session';
import { PublicAccess } from './auth/public-access.decorator';

@Controller()
@PublicAccess()
export class AppController {
  @Get()
  @Render('index')
  getHome(@Req() req: Request) {
    const isAuth = Boolean((req as Request & { authUser?: unknown }).authUser);

    return {
      title: 'Online Library',
      message: isAuth ? 'Сессия активна' : 'Вы не авторизованы',
      year: new Date().getFullYear(),
    };
  }

  @Get('about')
  @Render('about')
  getAbout() {
    return {
      title: 'Online Library',
      year: new Date().getFullYear(),
      description: 'Демо-страница для шаблонов и partials.',
    };
  }

  @Get('login')
  @Render('login')
  loginForm() {
    return {
      title: 'Вход',
      apiBasePath: process.env.ST_API_BASE_PATH ?? '/auth',
      year: new Date().getFullYear(),
    };
  }

  @Post('logout')
  @Redirect('/')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const session = await Session.getSession(req, res, { sessionRequired: false });
    if (session) {
      await session.revokeSession();
    }

    return { url: '/' };
  }
}
