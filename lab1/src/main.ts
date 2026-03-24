import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { join } from 'node:path';
import { AppModule } from './app.module';
import * as hbs from 'hbs';

type HbsEngine = {
  registerPartials: (directoryName: string, callback?: () => void) => void;
};

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useStaticAssets(join(__dirname, '..', 'public'));
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('hbs');

  const maybeDefault: unknown = (hbs as unknown as { default?: unknown })
    .default;
  const hbsEngine = (maybeDefault ?? hbs) as unknown as HbsEngine;
  hbsEngine.registerPartials(join(__dirname, '..', 'views', 'partials'));

  const configService = app.get(ConfigService);
  const port = Number(configService.get<string>('PORT') ?? 3000);

  console.log(`Listening on port ${port}`);
  await app.listen(port);
}

bootstrap();
