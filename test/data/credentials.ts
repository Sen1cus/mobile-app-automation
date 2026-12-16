/**
 * The demo app does not authenticate against a backend.
 * It validates email format and requires a password of at least 8 characters.
 */
export const validLoginData = {
  email: 'qa.automation@example.com',
  password: 'TestPassword123!',
};

export const invalidEmailLoginData = {
  email: 'not-an-email',
  password: 'TestPassword123!',
};
