# Implementation and Interview Notes

This document explains the decisions in this repository so the implementation can be reviewed and discussed confidently.

## 1. Execution architecture

The test execution flow is:

1. **Mocha** discovers and executes the test cases in `test/specs`.
2. A test calls a method on a **Page Object**.
3. The Page Object uses **WebdriverIO** element commands to locate and interact with the app.
4. WebdriverIO sends WebDriver commands to the **Appium server**.
5. Appium's **UiAutomator2 driver** translates those commands into Android automation actions.
6. The Android Emulator runs the native demo app and returns element state and results.

WebdriverIO starts the Appium server through `@wdio/appium-service`. The emulator itself must already be running locally; GitHub Actions provisions one in CI.

## 2. Why these tools?

- **WebdriverIO:** test runner and WebDriver client, with element APIs, wait commands, reporters and service integrations.
- **Appium:** automation server for native mobile applications. It exposes the WebDriver protocol and delegates Android-specific work to a driver.
- **UiAutomator2:** Appium driver used to automate Android UI elements.
- **TypeScript:** static typing, better editor support and earlier feedback about mistakes.
- **Mocha:** test framework providing `describe`, `it` and hooks such as `beforeEach`.
- **Page Object Model:** keeps screen-specific selectors and interactions separate from scenario intent and assertions.

## 3. Project responsibilities

| Location | Responsibility |
| --- | --- |
| `config/wdio.android.conf.ts` | Android capabilities, test discovery, timeouts, Appium service and failure screenshots |
| `test/pages/LoginPage.ts` | Login screen selectors and user interactions |
| `test/pages/FormsPage.ts` | Forms screen selectors and user interactions |
| `test/data/credentials.ts` | Input data for positive and negative login cases |
| `test/specs/login.spec.ts` | Login scenario intent and expected outcomes |
| `test/specs/forms.spec.ts` | Forms scenario intent and expected outcome |
| `.github/workflows/android-tests.yml` | Reproducible CI setup and test execution |

## 4. Selector strategy

The app source exposes test identifiers through its `testProperties` helper.

For Android, this helper maps the identifier to React Native's `accessibilityLabel`. WebdriverIO can therefore use Appium's accessibility ID locator:

```ts
$('~input-email')
$('~input-password')
$('~text-input')
```

This is preferable to XPath because the selector expresses the element's purpose and does not depend on its position in the UI hierarchy.

The app's native Android alert does not expose the same custom test identifiers. The current implementation locates its text with Android UiAutomator's `UiSelector().text(...)`. This is a platform-specific fallback and should be rechecked on the actual emulator.

## 5. Wait strategy

The tests use state-based waits such as:

```ts
await emailInput.waitForDisplayed();
await expect(resultLabel).toHaveText(expectedText);
```

These wait for the UI to reach the expected state. Fixed sleeps such as `browser.pause(3000)` are intentionally avoided because they slow down successful runs and can still be too short on slower devices.

The configured default element wait is 10 seconds. The Mocha test timeout is 60 seconds.

## 6. Test isolation

Each login test navigates to the Login tab and sets both input values before submitting. `setValue` replaces the existing value, so the test does not depend on data left by the preceding test.

The Forms scenario navigates to the Forms tab and clears the input before entering its own value.

There is no backend or shared test account to create or clean up. The app is a self-contained demo application.

## 7. What the login test actually verifies

The Login screen in release v2.2.0 is a validation demo, not a real authentication flow.

Its source code checks:
- Whether the email matches a valid email format.
- Whether the password contains at least eight characters.

If both conditions are met, the app simulates a successful login and displays an alert. There is no API request and no server-side credential verification.

The positive scenario therefore verifies the form's success path. The negative scenario verifies client-side email validation. It would be misleading to describe this as testing real authentication.

## 8. CI pipeline

The GitHub Actions workflow performs the same test execution as the local setup:

1. Checks out the repository.
2. Installs Node.js 24 and Java 17.
3. Starts an Android API 35 emulator.
4. Downloads the exact v2.2.0 APK.
5. Verifies the APK SHA-256 checksum.
6. Installs the UiAutomator2 driver.
7. Installs npm dependencies and runs TypeScript type checking.
8. Runs the WebdriverIO test suite.
9. Uploads screenshots/reports if available.

The APK is not committed because it is a large generated binary. Pinning the upstream release and checking its checksum keeps the test target stable.

## 9. Known limitations and next improvements

These points should be treated as future improvements, not as already completed work:

- The test suite has not been fully validated locally on the target emulator yet.
- The CI workflow must complete successfully before CI can be claimed as verified.
- A generated `package-lock.json` should be committed after the first local `npm install`; then CI can switch from `npm install` to `npm ci`.
- Native alert selectors should be confirmed against the emulator's actual UI hierarchy.
- iOS Simulator support is not implemented.
- More negative cases could cover a short password and an empty email.
- The Forms test could be extended to cover the Switch and Dropdown controls.
- A structured Allure reporter could be added if the assignment requires richer reporting.

## 10. Useful interview explanations

**Why Page Object Model?**  
It centralizes selectors and screen actions. If a selector changes, it can usually be updated in one place without rewriting the scenario.

**Why accessibility IDs?**  
They are more stable and readable than XPath and describe the control's purpose rather than its current location in the UI tree.

**Why explicit waits?**  
Mobile UI rendering and animations are asynchronous. Waiting for the required state is more reliable than sleeping for a fixed duration.

**What is Appium responsible for?**  
Appium is the automation server. WebdriverIO sends WebDriver commands to it, and the UiAutomator2 driver performs Android-specific automation.

**How is a test kept independent?**  
It navigates to the required screen and sets its own input data instead of assuming a previous test left the app in a particular state.

**What is the difference between local execution and CI?**  
The test code and WebdriverIO configuration are the same. CI additionally provisions a clean emulator, downloads the app and runs the suite on a hosted runner.

**What would you improve with more time?**  
Commit the dependency lockfile, verify all tests on the emulator, add more validation boundaries, improve diagnostics, and then add iOS support behind platform-aware Page Objects.
