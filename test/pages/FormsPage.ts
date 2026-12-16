import { $ } from '@wdio/globals';

class FormsPage {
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

    try {
      await browser.hideKeyboard();
    } catch {
      // The keyboard may already be hidden.
    }
  }

  async expectTextResult(value: string): Promise<void> {
    await this.inputResult.waitForDisplayed();
    await expect(this.inputResult).toHaveText(value);
  }
}

export default new FormsPage();
