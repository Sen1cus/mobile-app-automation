import { authConfig } from '../config/auth.config';

export const validLoginData = authConfig.validUser;

export const invalidEmailLoginData = {
  email: 'not-an-email',
  password: authConfig.validUser.password,
};
