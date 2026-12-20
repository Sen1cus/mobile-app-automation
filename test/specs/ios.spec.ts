import LoginPage from '../pages/LoginPage';
import FormsPage from '../pages/FormsPage';
import {
  invalidEmailLoginData,
  validLoginData,
} from '../data/login.test-data';

describe('iOS mobile app', () => {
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

  describe('Forms screen', () => {
    it('should display the text entered into the input field', async () => {
      const input = 'WebdriverIO form test';

      await FormsPage.open();
      await FormsPage.enterText(input);
      await FormsPage.expectTextResult(input);
    });
  });
});
