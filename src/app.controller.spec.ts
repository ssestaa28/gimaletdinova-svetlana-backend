import { AppController } from './app.controller';
import { PrismaService } from './prisma/prisma.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(() => {
    const prismaService = {
      user: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
      },
    } as Pick<PrismaService, 'user'>;

    appController = new AppController(prismaService as PrismaService);
  });

  it('returns unauthenticated home payload by default', async () => {
    const result = await appController.getHome();

    expect(result.title).toBe('Online Library');
    expect(result.isAuth).toBe(false);
    expect(result.userName).toBe('admgs');
    expect(result.message).toBe('Вы не авторизованы');
    expect(typeof result.year).toBe('number');
  });

  it('returns authenticated home payload for auth=1', async () => {
    const result = await appController.getHome('1');

    expect(result.isAuth).toBe(true);
    expect(result.message).toBe('Вы вошли как пользователь');
  });

  it('returns about payload', async () => {
    const result = await appController.getAbout();

    expect(result.title).toBe('Online Library');
    expect(result.isAuth).toBe(false);
    expect(result.description).toBe('Демо-страница для шаблонов и partials.');
    expect(typeof result.year).toBe('number');
  });
});
