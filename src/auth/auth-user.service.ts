import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import supertokens from 'supertokens-node';
import { PrismaService } from '../prisma/prisma.service';
import { AuthRole, AuthUserContext } from './auth-user.types';

@Injectable()
export class AuthUserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async resolveFromSupertokensUserId(
    supertokensUserId: string,
  ): Promise<AuthUserContext> {
    const stUser = await supertokens.getUser(supertokensUserId);
    if (!stUser) {
      throw new NotFoundException('Authenticated user not found in SuperTokens');
    }

    const email = this.extractEmail(stUser);
    const user = await this.findOrCreateLocalUser(email);
    const role = this.resolveRoleByEmail(email);

    return {
      supertokensUserId,
      email,
      localUserId: user.id,
      localUserName: user.name,
      role,
    };
  }

  private async findOrCreateLocalUser(email: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      return existing;
    }

    return this.prisma.user.create({
      data: {
        email,
        name: this.buildDefaultName(email),
      },
    });
  }

  private buildDefaultName(email: string): string {
    const localPart = email.split('@')[0] ?? 'reader';
    const normalized = localPart.replace(/[^a-zA-Z0-9._-]/g, '');
    return normalized || 'reader';
  }

  private resolveRoleByEmail(email: string): AuthRole {
    const raw = this.configService.get<string>('AUTH_ADMIN_EMAILS') ?? '';
    const adminEmails = new Set(
      raw
        .split(',')
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean),
    );

    return adminEmails.has(email.toLowerCase()) ? 'admin' : 'user';
  }

  private extractEmail(stUser: {
    emails?: string[];
    loginMethods?: Array<{ email?: string }>;
  }): string {
    const fromLoginMethod = stUser.loginMethods?.find(
      (method) => typeof method.email === 'string' && method.email.trim().length > 0,
    )?.email;
    const fallback = stUser.emails?.[0];
    const email = (fromLoginMethod ?? fallback ?? '').trim();

    if (!email) {
      throw new NotFoundException('Authenticated user email is missing');
    }

    return email;
  }
}

