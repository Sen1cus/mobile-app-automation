import { $ } from '@wdio/globals';

class FormsPage {
  private async dismissKeyboard(): Promise<void> {
    if (process.env.MOBILE_PLATFORM === 'ios') {
      const keyboardIsShown = await browser.execute(
        'mobile: isKeyboardShown',
      ) as boolean;

      if (!keyboardIsShown) {
        return;
      }

      // Tap the non-interactive header area above the iOS keyboard.
      const { width, height } = await browser.getWindowSize();
      await browser.execute('mobile: tap', {
        x: Math.round(width / 2),
        y: Math.round(height * 0.15),
      });

      await browser.waitUntil(
        async () => !(await browser.execute('mobile: isKeyboardShown') as boolean),
        {
          timeout: 5_000,
          timeoutMsg: 'The iOS keyboard was not dismissed after tapping outside it.',
        },
      );
      return;
    }

    try {
      await browser.hideKeyboard();
    } catch {
      // The keyboard may already be hidden.
    }
  }

  private get formsTab() {
    return $('~Forms');
  }

  private get textInput() {
    return $('~text-input');
  }

  private get inputResult() {
    return $('~input-text-result');
  }

  async open(): Promise<void> {
    await this.formsTab.waitForDisplayed();
    await this.formsTab.click();
    await this.textInput.waitForDisplayed();
  }

  async enterText(value: string): Promise<void> {
    await this.textInput.clearValue();
    await this.textInput.setValue(value);
    await this.dismissKeyboard();
  }

  async expectTextResult(value: string): Promise<void> {
    await this.inputResult.waitForDisplayed();
    await expect(this.inputResult).toHaveText(value);
  }
}

export default new FormsPage();
