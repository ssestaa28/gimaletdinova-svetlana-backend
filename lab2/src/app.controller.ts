import { Controller, Get, Query, Render } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  @Render('index')
  getHome(@Query('auth') auth?: string) {
    const isAuth = auth === '1';

    return {
      title: 'Online Library',
      message: isAuth ? 'Вы вошли как пользователь' : 'Вы не авторизованы',
      isAuth,
      userName: 'admgs',
      year: new Date().getFullYear(),
    };
  }

  @Get('about')
  @Render('about')
  getAbout(@Query('auth') auth?: string) {
    const isAuth = auth === '1';

    return {
      title: 'Online Library',
      isAuth,
      userName: 'admgs',
      year: new Date().getFullYear(),
      description: 'Демо-страница для шаблонов и partials.',
    };
  }
}
