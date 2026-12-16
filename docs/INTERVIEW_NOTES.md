# Implementation and Interview Notes

This document explains the decisions in this repository so the implementation can be reviewed and discussed confidently.

## 1. Why mobile UI automation?

The assignment specifies **WebdriverIO, Appium and TypeScript**, and provides native Android and iOS application builds. Together, these are strong indicators that the expected task is mobile UI automation:

- WebdriverIO is the test runner and WebDriver client.
- Appium exposes automation of native mobile applications.
- The supplied APK and iOS Simulator build are installable application artifacts, not API specifications.

The selected scenarios exercise the application through the same user-facing controls a person would use. This allows the suite to verify navigation, element discovery, data entry, keyboard handling, form submission and visible feedback.

### Why no API tests?

The chosen screens in this version of the Native Demo App do not use a backend:

- Login validates the email format and password length locally, then displays a simulated success alert.
- Forms echoes entered text in the UI.

There is no relevant API contract or server-side behavior behind these flows. Adding API tests would therefore require inventing an API or testing a service outside the scope of the supplied application. That would not improve coverage of the requested app behavior.

This is not a claim that UI tests are generally better than API tests. In a real application with backend services, API/integration tests would usually complement a smaller set of end-to-end UI tests. Here, UI testing is the appropriate layer for the provided app and the specified toolchain.

## 2. Why Login and Forms?

The assignment asks for:
1. A successful Login scenario.
2. One negative Login scenario.
3. One additional screen selected from Forms, Swipe or Drag.

The chosen cases are:

| Scenario | Reason for selection | Main assertion |
| --- | --- | --- |
| Login – valid email and password | Required positive Login path; verifies successful form submission and visible confirmation | Success alert appears |
| Login – invalid email | Required negative path; exercises a meaningful validation boundary | Validation message appears and success is not reported |
| Forms – text input echo | Selected as the second screen; deterministic input/output behavior with no gesture-coordinate dependency | Result label displays exactly the entered text |

Forms was selected over Swipe and Drag because it provides a straightforward, repeatable interaction and a clear expected result. Swipe and Drag are valid alternatives, but they would introduce gesture-specific concerns without adding more value to the core scope requested here.

These three cases are a focused smoke-level sample, not exhaustive coverage. Additional useful cases could include empty email, short password, clearing the field, switch and dropdown behavior.

## 3. Execution architecture

The test execution flow is:

1. **Mocha** discovers and executes the test cases in `test/specs`.
2. A test calls a method on a **Page Object**.
3. The Page Object uses **WebdriverIO** element commands to locate and interact with the app.
4. WebdriverIO sends WebDriver commands to the **Appium server**.
5. Appium delegates platform-specific work to **UiAutomator2** on Android or **XCUITest** on iOS.
6. The emulator/simulator runs the native demo app and returns element state and results.

WebdriverIO starts the Appium server through `@wdio/appium-service`. The local emulator or simulator must be booted before the test run; CI provisions one on the hosted runner.

## 4. Why these tools?

- **WebdriverIO:** test runner and WebDriver client, with element APIs, wait commands, reporters and service integrations.
- **Appium:** automation server for native mobile applications. It exposes the WebDriver protocol and delegates platform-specific work to a driver.
- **UiAutomator2:** Appium driver used to automate Android UI elements.
- **XCUITest:** Appium driver used to automate iOS applications on a simulator or device.
- **TypeScript:** static typing, better editor support and earlier feedback about mistakes.
- **Mocha:** test framework providing `describe`, `it` and hooks such as `beforeEach`.
- **Page Object Model:** keeps screen-specific selectors and interactions separate from scenario intent and assertions.

## 5. Project responsibilities

| Location | Responsibility |
| --- | --- |
| `config/wdio.android.conf.ts` | Android capabilities, test discovery, timeouts, Appium service and failure screenshots |
| `config/wdio.ios.conf.ts` | iOS capabilities, test discovery and Appium service |
| `test/pages/LoginPage.ts` | Login screen selectors and user interactions |
| `test/pages/FormsPage.ts` | Forms screen selectors and user interactions |
| `test/data/credentials.ts` | Input data for positive and negative login cases |
| `test/specs/login.spec.ts` | Login scenario intent and expected outcomes |
| `test/specs/forms.spec.ts` | Forms scenario intent and expected outcome |
| `.github/workflows/android-tests.yml` | Android CI setup and test execution |
| `.github/workflows/ios-tests.yml` | iOS CI setup and test execution |

## 6. Selector strategy

The app source exposes test identifiers through its `testProperties` helper. These identifiers are designed to be consumed as accessibility identifiers by the automation framework.

Examples:

```ts
$('~input-email')
$('~input-password')
$('~text-input')
```

Accessibility identifiers are preferable to XPath because they express the purpose of the control and do not depend on its position in the UI hierarchy. The same test ID strategy is intended to work across Android and iOS, although the actual accessibility tree must be checked on both platforms.

Native alert locators may need platform-specific handling. Android UiAutomator and iOS predicate selectors are not interchangeable. The platform-specific alert strategy must be verified against the actual simulator/emulator rather than assumed to work from TypeScript compilation alone.

## 7. Wait strategy

The tests use state-based waits such as:

```ts
await emailInput.waitForDisplayed();
await expect(resultLabel).toHaveText(expectedText);
```

These wait for the UI to reach the expected state. Fixed sleeps such as `browser.pause(3000)` are intentionally avoided because they slow down successful runs and can still be too short on slower devices.

The configured default element wait is 10 seconds. The Mocha test timeout is 60 seconds.

## 8. Test isolation

Each login test navigates to the Login tab and sets both input values before submitting. `setValue` replaces the existing value, so the test does not depend on data left by the preceding test.

The Forms scenario navigates to the Forms tab and clears the input before entering its own value.

There is no backend or shared test account to create or clean up. The app is a self-contained demo application.

## 9. What the Login test actually verifies

The Login screen in release v2.2.0 is a validation demo, not a real authentication flow.

Its source code checks:
- Whether the email matches a valid email format.
- Whether the password contains at least eight characters.

If both conditions are met, the app simulates a successful login and displays an alert. There is no API request and no server-side credential verification.

The positive scenario therefore verifies the form's success path. The negative scenario verifies client-side email validation. It would be misleading to describe this as testing real authentication.

## 10. CI pipeline

The repository has separate GitHub Actions workflows for each platform:

- **Android:** hosted Linux runner, Android API 35 emulator and UiAutomator2.
- **iOS:** hosted macOS runner, Xcode iOS Simulator and XCUITest.

Both workflows are intended to run on pushes, pull requests, manual dispatch and a nightly schedule. Each downloads the pinned v2.2.0 app build, installs dependencies and the platform driver, runs TypeScript type checking and executes the same specs.

A workflow file being committed does not prove that the platform works. The CI status is only verified after a real run completes successfully and its test results have been inspected. In particular, iOS must be validated on the simulator because native alert behavior, app bundle discovery and accessibility exposure can differ from Android.

## 11. Known limitations and next improvements

- Confirm every selector against the actual Android and iOS accessibility trees.
- Run the full suite on both platforms and inspect failure screenshots/logs.
- Commit a generated `package-lock.json` and use `npm ci` in CI for reproducible dependency installation.
- Confirm native alert handling on both platforms.
- Add more negative cases such as a short password and an empty email.
- Extend Forms coverage to Switch and Dropdown controls if useful.
- Consider Allure reporting if richer reporting is required.

## 12. Useful interview explanations

**Why UI tests instead of API tests?**  
The assignment supplied native app builds and specified WebdriverIO and Appium. The selected demo flows are local UI behavior and do not call a backend, so there is no meaningful API contract to test for these cases. For a real backend-enabled app, I would add API/integration coverage as a separate layer.

**Why these three test cases?**  
They satisfy the requested scope: one positive Login path, one negative Login path and one additional screen. The Forms input/output case is deterministic and easy to repeat, while Swipe and Drag would add gesture-specific complexity.

**Why Page Object Model?**  
It centralizes selectors and screen actions. If a selector changes, it can usually be updated in one place without rewriting the scenario.

**Why accessibility IDs?**  
They are more stable and readable than XPath and describe the control's purpose rather than its current location in the UI tree.

**Why explicit waits?**  
Mobile UI rendering and animations are asynchronous. Waiting for the required state is more reliable than sleeping for a fixed duration.

**What is Appium responsible for?**  
Appium is the automation server. WebdriverIO sends WebDriver commands to it, and the platform driver performs Android- or iOS-specific automation.

**How is a test kept independent?**  
It navigates to the required screen and sets its own input data instead of assuming a previous test left the app in a particular state.

**What would you improve with more time?**  
Validate both platforms end to end, commit the dependency lockfile, add more validation boundaries, improve diagnostics and extend the suite only where the additional cases provide useful coverage.
