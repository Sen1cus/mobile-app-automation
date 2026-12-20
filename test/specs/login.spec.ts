import LoginPage from '../pages/LoginPage';
import {
  invalidEmailLoginData,
  validLoginData,
} from '../data/login.test-data';

describe('Login form', () => {
  beforeEach(async () => {
    await LoginPage.open();
  });

  it('should accept a valid email and password', async () => {
    await LoginPage.submit(
      validLoginData.email,
      validLoginData.password,
    );

    await LoginPage.expectLoginSuccess();
    await LoginPage.closeSuccessAlert();
  });

  it('should display a validation message for an invalid email', async () => {
    await LoginPage.submit(
      invalidEmailLoginData.email,
      invalidEmailLoginData.password,
    );

    await LoginPage.expectInvalidEmailError();
  });
});
