import { Body, Controller, Get, Post, Query, Redirect, Render } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Render('index')
  async getHome(@Query('auth') auth?: string, @Query('userId') userId?: string) {
    const parsedUserId = Number(userId);
    const user =
      Number.isInteger(parsedUserId) && parsedUserId > 0
        ? await this.prisma.user.findUnique({ where: { id: parsedUserId } })
        : null;

    const isAuth = auth === '1';
    const isUserAuth = Boolean(user);

    return {
      title: 'Online Library',
      message:
        isUserAuth || isAuth ? 'Вы вошли как пользователь' : 'Вы не авторизованы',
      isAuth: isUserAuth || isAuth,
      userName: user?.name ?? 'admgs',
      userId: user?.id ?? null,
      year: new Date().getFullYear(),
    };
  }

  @Get('about')
  @Render('about')
  async getAbout(@Query('auth') auth?: string, @Query('userId') userId?: string) {
    const parsedUserId = Number(userId);
    const user =
      Number.isInteger(parsedUserId) && parsedUserId > 0
        ? await this.prisma.user.findUnique({ where: { id: parsedUserId } })
        : null;

    const isAuth = auth === '1';
    const isUserAuth = Boolean(user);

    return {
      title: 'Online Library',
      isAuth: isUserAuth || isAuth,
      userName: user?.name ?? 'admgs',
      userId: user?.id ?? null,
      year: new Date().getFullYear(),
      description: 'Демо-страница для шаблонов и partials.',
    };
  }

  @Get('login')
  @Render('login')
  async loginForm() {
    const users = await this.prisma.user.findMany({
      orderBy: { id: 'asc' },
      select: { id: true, name: true, email: true },
    });

    return {
      title: 'Вход',
      users,
      hasUsers: users.length > 0,
      year: new Date().getFullYear(),
    };
  }

  @Post('login')
  @Redirect('/')
  async login(@Body('userId') userId: string) {
    const id = Number(userId);
    const user =
      Number.isInteger(id) && id > 0
        ? await this.prisma.user.findUnique({ where: { id } })
        : null;

    if (!user) {
      return { url: '/login' };
    }

    return { url: `/?userId=${user.id}` };
  }
}
