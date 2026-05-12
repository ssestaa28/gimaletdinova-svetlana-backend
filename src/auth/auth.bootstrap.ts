import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import supertokens from 'supertokens-node';
import EmailPassword from 'supertokens-node/recipe/emailpassword';
import Session from 'supertokens-node/recipe/session';
import { AUTH_MODULE_OPTIONS } from './auth.constants';
import type { AuthModuleOptions } from './auth.types';

@Injectable()
export class AuthBootstrap implements OnModuleInit {
  private static initialized = false;

  constructor(
    @Inject(AUTH_MODULE_OPTIONS) private readonly options: AuthModuleOptions,
  ) {}

  onModuleInit() {
    if (AuthBootstrap.initialized) {
      return;
    }

    supertokens.init({
      framework: 'express',
      supertokens: {
        connectionURI: this.options.connectionURI,
        apiKey: this.options.apiKey,
      },
      appInfo: this.options.appInfo,
      recipeList: [EmailPassword.init(), Session.init()],
    });

    AuthBootstrap.initialized = true;
  }
}
