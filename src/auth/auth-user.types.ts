export type AuthRole = 'user' | 'admin';

export type AuthUserContext = {
  supertokensUserId: string;
  email: string;
  localUserId: number;
  localUserName: string;
  role: AuthRole;
};

