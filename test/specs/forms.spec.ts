import FormsPage from '../pages/FormsPage';

describe('Forms screen', () => {
  it('should display the text entered into the input field', async () => {
    const input = 'WebdriverIO form test';

    await FormsPage.open();
    await FormsPage.enterText(input);
    await FormsPage.expectTextResult(input);
  });
});
