import { Controller, Get, Query, Render } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('view')
  @Render('index')
  getIndex(@Query('auth') auth?: string) {
    const isAuth = auth === '1';

    return {
      title: 'Online Library',
      message: isAuth ? 'Вы вошли как пользователь' : 'Вы не авторизованы',
      isAuth,
      userName: 'admgs',
      year: new Date().getFullYear(),
      books: [
        {
          title: 'Мастер и Маргарита',
          author: 'М. Булгаков',
          year: 1967,
        },
        {
          title: 'Преступление и наказание',
          author: 'Ф. Достоевский',
          year: 1866,
        },
        {
          title: 'Пикник на обочине',
          author: 'А. и Б. Стругацкие',
          year: 1972,
        },
      ],
    };
  }

  @Get('view/about')
  @Render('about')
  getAbout(@Query('auth') auth?: string) {
    const isAuth = auth === '1';

    return {
      title: 'Online Library',
      isAuth,
      userName: 'admgs',
      year: new Date().getFullYear(),
      description: 'Демо-страница для ЛР1. Шаблонизация и partials.',
    };
  }

  @Get('view/users')
  @Render('users')
  getUsers(@Query('auth') auth?: string) {
    const isAuth = auth === '1';

    return {
      title: 'Online Library',
      isAuth,
      userName: 'admgs',
      year: new Date().getFullYear(),
      users: ['admgs', 'user1', 'user2'],
    };
  }
}