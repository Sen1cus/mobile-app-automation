import { $ } from '@wdio/globals';

class LoginPage {
  private get isIOS(): boolean {
    return process.env.MOBILE_PLATFORM === 'ios';
  }

  private get loginTab() {
    return $('~Login');
  }

  private get emailInput() {
    return $('~input-email');
  }

  private get passwordInput() {
    return $('~input-password');
  }

  private get submitButton() {
    return $('~button-LOGIN');
  }

  private get invalidEmailMessage() {
    return this.isIOS
      ? $('-ios predicate string:label == "Please enter a valid email address"')
      : $('android=new UiSelector().text("Please enter a valid email address")');
  }

  private get successAlertTitle() {
    return this.isIOS
      ? $('-ios predicate string:label == "Success"')
      : $('android=new UiSelector().text("Success")');
  }

  private get successAlertMessage() {
    return this.isIOS
      ? $('-ios predicate string:label == "You are logged in!"')
      : $('android=new UiSelector().text("You are logged in!")');
  }

  private get alertOkButton() {
    return this.isIOS
      ? $('-ios predicate string:label == "OK"')
      : $('android=new UiSelector().text("OK")');
  }

  async open(): Promise<void> {
    await this.loginTab.waitForDisplayed();
    await this.loginTab.click();
    await this.emailInput.waitForDisplayed();
  }

  async submit(email: string, password: string): Promise<void> {
    await this.emailInput.setValue(email);
    await this.passwordInput.setValue(password);

    // The soft keyboard can cover the submit button on smaller screens.
    try {
      await browser.hideKeyboard();
    } catch {
      // The keyboard may already be hidden.
    }

    await this.submitButton.click();
  }

  async expectInvalidEmailError(): Promise<void> {
    await this.invalidEmailMessage.waitForDisplayed();
  }

  async expectLoginSuccess(): Promise<void> {
    await this.successAlertTitle.waitForDisplayed();
    await this.successAlertMessage.waitForDisplayed();
  }

  async closeSuccessAlert(): Promise<void> {
    await this.alertOkButton.click();
  }
}

export default new LoginPage();
