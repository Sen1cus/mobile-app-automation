import 'dotenv/config';

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
      'Configure it in your local .env file or in the CI environment.',
    );
  }

  return value;
}

/**
 * Credentials are injected through environment variables.
 * Local runs load them from .env; CI receives them from GitHub Actions Secrets.
 */
export const authConfig = {
  validUser: {
    email: getRequiredEnv('TEST_USER_EMAIL'),
    password: getRequiredEnv('TEST_USER_PASSWORD'),
  },
};
