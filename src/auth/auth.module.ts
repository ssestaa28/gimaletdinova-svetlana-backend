import {
  DynamicModule,
  Global,
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AuthBootstrap } from './auth.bootstrap';
import { AUTH_MODULE_OPTIONS } from './auth.constants';
import { AuthContextMiddleware } from './auth-context.middleware';
import { AuthGuard } from './auth.guard';
import { AuthRedirectMiddleware } from './auth-redirect.middleware';
import { AuthUserService } from './auth-user.service';
import { RolesGuard } from './roles.guard';
import { AuthModuleOptions } from './auth.types';

function getRequiredConfig(config: ConfigService, key: string): string {
  const value = config.get<string>(key)?.trim();
  if (!value) {
    throw new Error(`${key} is not set`);
  }

  return value;
}

@Global()
@Module({})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthContextMiddleware)
      .forRoutes({ path: '(.*)', method: RequestMethod.ALL });

    consumer
      .apply(AuthRedirectMiddleware)
      .exclude(
        { path: 'auth/(.*)', method: RequestMethod.ALL },
        { path: 'api/(.*)', method: RequestMethod.ALL },
        { path: 'graphql', method: RequestMethod.ALL },
      )
      .forRoutes({ path: '(.*)', method: RequestMethod.ALL });
  }

  static registerAsync(): DynamicModule {
    return {
      module: AuthModule,
      providers: [
        {
          provide: AUTH_MODULE_OPTIONS,
          inject: [ConfigService],
          useFactory: (config: ConfigService): AuthModuleOptions => ({
            connectionURI: getRequiredConfig(config, 'ST_CONNECTION_URI'),
            apiKey: getRequiredConfig(config, 'ST_API_KEY'),
            appInfo: {
              appName: getRequiredConfig(config, 'ST_APP_NAME'),
              apiDomain: getRequiredConfig(config, 'ST_API_DOMAIN'),
              websiteDomain: getRequiredConfig(config, 'ST_WEBSITE_DOMAIN'),
              apiBasePath: config.get<string>('ST_API_BASE_PATH') ?? '/auth',
              websiteBasePath:
                config.get<string>('ST_WEBSITE_BASE_PATH') ?? '/auth',
            },
          }),
        },
        AuthUserService,
        AuthBootstrap,
        AuthContextMiddleware,
        AuthRedirectMiddleware,
        {
          provide: APP_GUARD,
          useClass: AuthGuard,
        },
        {
          provide: APP_GUARD,
          useClass: RolesGuard,
        },
      ],
      exports: [AUTH_MODULE_OPTIONS],
    };
  }
}
