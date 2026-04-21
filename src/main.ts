import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppExceptionFilter } from './common/app-exception.filter';
import { join } from 'node:path';
import { AppModule } from './app.module';
import * as hbs from 'hbs';

type HbsEngine = {
  registerPartials: (directoryName: string, callback?: () => void) => void;
};

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
    );
  app.useGlobalFilters(new AppExceptionFilter());

  const projectRoot = process.cwd();
  app.useStaticAssets(join(projectRoot, 'public'));
  app.setBaseViewsDir(join(projectRoot, 'views'));
  app.setViewEngine('hbs');

  const maybeDefault: unknown = (hbs as unknown as { default?: unknown })
    .default;
  const hbsEngine = (maybeDefault ?? hbs) as unknown as HbsEngine;
  hbsEngine.registerPartials(join(projectRoot, 'views', 'partials'));

  const configService = app.get(ConfigService);
  const port = Number(configService.get<string>('PORT') ?? 3000);

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Library REST API')
    .setDescription('Documentation for lab 4 REST API')
    .setVersion('1.0.0')
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, swaggerDocument);

  console.log(`Listening on port ${port}`);
  await app.listen(port);
}

bootstrap();

