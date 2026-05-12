import { SetMetadata } from '@nestjs/common';
import { AuthRole } from './auth-user.types';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: AuthRole[]) => SetMetadata(ROLES_KEY, roles);

