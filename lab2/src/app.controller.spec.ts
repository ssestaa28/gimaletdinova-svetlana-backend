import { AppController } from './app.controller';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(() => {
    appController = new AppController();
  });

  it('returns unauthenticated home payload by default', () => {
    const result = appController.getHome();

    expect(result.title).toBe('Online Library');
    expect(result.isAuth).toBe(false);
    expect(result.userName).toBe('admgs');
    expect(result.message).toBe('Вы не авторизованы');
    expect(typeof result.year).toBe('number');
  });

  it('returns authenticated home payload for auth=1', () => {
    const result = appController.getHome('1');

    expect(result.isAuth).toBe(true);
    expect(result.message).toBe('Вы вошли как пользователь');
  });

  it('returns about payload', () => {
    const result = appController.getAbout();

    expect(result.title).toBe('Online Library');
    expect(result.isAuth).toBe(false);
    expect(result.description).toBe('Демо-страница для шаблонов и partials.');
    expect(typeof result.year).toBe('number');
  });
});
