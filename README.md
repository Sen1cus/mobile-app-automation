# Mobile App Automation

Mobile UI automation project built with **WebdriverIO, Appium 3, TypeScript and Mocha**.

The target is the official [WebdriverIO Native Demo App](https://github.com/webdriverio/native-demo-app), pinned to release [v2.2.0](https://github.com/webdriverio/native-demo-app/releases/tag/v2.2.0).

## Scope

- Android Emulator is the mandatory execution target.
- iOS Simulator is included as an additional platform target.
- The same scenarios and Page Objects are intended to run on both platforms.
- Tests are independent and can be run separately or together. Android CI runs each of the three scenarios individually, in both execution orders, with every scenario started in a separate WDIO process.
- Page Object Model separates screen interactions from test assertions.
- Prefer accessibility identifiers and stable test IDs; avoid XPath and fixed sleeps.
- App binaries are downloaded from the pinned upstream release and are not committed to this repository.

## Why UI automation?

The assignment specifies **WebdriverIO + Appium + TypeScript** and provides native Android and iOS application builds. This combination points to mobile UI automation: WebdriverIO drives Appium, and Appium automates the installed native application on a device or simulator.

The supplied Native Demo App is itself a sample application for demonstrating mobile automation. The selected Login and Forms screens expose user-facing interactions and visible outcomes. Testing them through the UI verifies the complete interaction path available in this demo: locating controls, entering data, submitting forms, handling the keyboard and observing validation or result feedback.

API tests were not added because the selected demo flows do not call a backend. The Login screen performs local email/password validation and displays a simulated success alert; Forms echoes text locally. There is no API contract or server-side behavior in these scenarios that could be meaningfully tested. UI tests are not a replacement for API tests: for a production application with backend services, API/integration tests would complement the UI suite.

## Why these scenarios?

The assignment asks for one Login scenario set and one additional screen from Forms, Swipe or Drag. Forms was selected because it provides a compact, deterministic input/output interaction without requiring gesture coordinates or complex state setup.

| Spec | Scenario | Why it was selected | What is verified |
| --- | --- | --- | --- |
| `login.spec.ts` | Valid email + password | Covers the positive path requested for Login | Form submission produces the demo app's success alert |
| `login.spec.ts` | Invalid email | Covers a meaningful negative validation path | Invalid email is rejected and a validation message is displayed |
| `forms.spec.ts` | Text input echo | Selected as the second required screen; simple and repeatable | Entered text is reflected in the result label |

These cases give a small but useful combination of positive behavior, negative validation and a separate screen interaction. They are not intended to provide exhaustive coverage of every control or boundary condition in the demo app.

**Important:** The Login screen is a client-side validation example, not real authentication. It does not authenticate against a backend or require a registered user. Any syntactically valid email and password with at least 8 characters trigger its success alert.

## Technology

- Node.js 24
- TypeScript
- WebdriverIO 9
- Appium 3
- UiAutomator2 (Android)
- XCUITest (iOS)
- Mocha
- GitHub Actions

## Prerequisites

For local Android execution install:

1. Node.js 24 and npm.
2. JDK 17.
3. Android Studio with Android SDK and an Android Emulator.
4. Appium's UiAutomator2 driver.

For local iOS Simulator execution you also need macOS, Xcode with an available iOS Simulator runtime, and Appium's XCUITest driver.

Configure `JAVA_HOME` and the Android SDK environment variables for Android. Add Android SDK `platform-tools` and `emulator` directories to `PATH`.

## Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/Sen1cus/mobile-app-automation.git
cd mobile-app-automation
npm install
```

### Test credentials

Login test credentials are never stored in the test source code. The project reads `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` through a centralized configuration module.

For local execution, copy `.env.example` to `.env` and set the values for your test account:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Edit `.env` before running the Login tests. The `.env` file is ignored by Git and must not be committed. `.env.example` contains placeholders only.

For GitHub Actions, configure repository secrets named `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` under **Settings → Secrets and variables → Actions**. Both Android and iOS workflows inject these secrets as environment variables. The Login tests fail fast with a clear configuration error if either variable is missing.

The current Native Demo App does not perform backend authentication; these values are synthetic test inputs used to exercise the same credential-injection architecture that a real authenticated application would use. Do not use personal or production credentials.

Install the driver for the platform you intend to run:

```bash
npm run setup:android
npm run setup:ios
```

### Android app

Download the APK into the ignored `apps` directory:

```powershell
New-Item -ItemType Directory -Force apps
Invoke-WebRequest -Uri "https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk" -OutFile "apps/android.wdio.native.app.v2.2.0.apk"
```

Start an Android emulator and confirm it is available with `adb devices`.

### iOS app

On macOS, download and extract the simulator build:

```bash
mkdir -p apps/ios
curl -L "https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/ios.simulator.wdio.native.app.v2.2.0.zip" -o apps/ios/native-demo-app.zip
unzip -q apps/ios/native-demo-app.zip -d apps/ios
```

Set `IOS_APP_PATH` to the extracted `.app` bundle if it is not located at the default path expected by the iOS configuration. Boot an iOS Simulator before running tests.

## Running tests

Run Android tests:

```bash
npm test
# or
npm run test:android
```

Run iOS Simulator tests on macOS:

```bash
npm run test:ios
```

Run only a selected spec:

```bash
npm run test:login
npm run test:forms
```

The commands above use the Android configuration. To run one spec on iOS, pass it to the iOS WDIO config, for example:

```bash
npx wdio run ./config/wdio.ios.conf.ts --spec ./test/specs/login.spec.ts
```

Run TypeScript type checking:

```bash
npm run typecheck
```

The emulator/simulator must be running before test execution. WebdriverIO starts the Appium server automatically; the relevant Appium platform driver must already be installed.

## Configuration

- `config/wdio.android.conf.ts`: Android capabilities and UiAutomator2.
- `config/wdio.ios.conf.ts`: iOS capabilities and XCUITest.
- `test/config/auth.config.ts`: validates and exposes credentials from environment variables; local `.env` loading is handled by `dotenv`.

Android environment variables:

| Variable | Purpose | Default |
| --- | --- | --- |
| `APP_PATH` | Path to the demo APK | `apps/android.wdio.native.app.v2.2.0.apk` |
| `ANDROID_DEVICE_NAME` | Appium device name | `Android Emulator` |
| `ANDROID_UDID` | Specific emulator/device UDID | Not set |

iOS environment variables:

| Variable | Purpose | Default |
| --- | --- | --- |
| `IOS_APP_PATH` | Path to the extracted simulator `.app` | `apps/ios/NativeDemoApp.app` |
| `IOS_DEVICE_NAME` | Simulator name | `iPhone 16` |
| `IOS_UDID` | Specific simulator UDID | Not set |

## Continuous Integration

Two GitHub Actions workflows are provided:

- [Android tests](.github/workflows/android-tests.yml) runs on pushes, pull requests, manual dispatch and an hourly schedule using a hosted Linux runner and Android Emulator. Login credentials are read from GitHub Actions Secrets (`TEST_USER_EMAIL` and `TEST_USER_PASSWORD`).
- [iOS tests](.github/workflows/ios-tests.yml) runs on pushes, pull requests, manual dispatch and a nightly schedule using a hosted macOS runner and iOS Simulator. Login credentials are read from the same GitHub Actions Secrets.

Both workflows download the pinned v2.2.0 app build, install the matching Appium driver, type-check the project and run the test suite. Workflow results and diagnostic artifacts are available in the repository's **Actions** tab.

A workflow definition being present does not itself prove the tests pass. Platform support should be considered verified only after the corresponding Actions run completes successfully and its test results have been inspected.

## Project structure

```text
config/
  wdio.android.conf.ts
  wdio.ios.conf.ts
test/
  config/
    auth.config.ts
  data/
    login.test-data.ts
  pages/
    FormsPage.ts
    LoginPage.ts
  specs/
    forms.spec.ts
    login.spec.ts
.env.example
.env                  # local only; ignored by Git
apps/                 # downloaded app binaries; ignored by Git
.github/workflows/
  android-tests.yml
  ios-tests.yml
docs/
  INTERVIEW_NOTES.md
```

## Design decisions

- **Page Object Model:** screen selectors and user interactions are kept out of test specifications.
- **Accessibility IDs:** stable test identifiers are preferred over selectors tied to element position or hierarchy.
- **Explicit waits:** interactions and assertions wait for UI state rather than relying on arbitrary delays.
- **Test isolation:** each test navigates to its screen and prepares its own input data.
- **Pinned app version:** using a fixed release makes the test target reproducible.
- **No committed binaries:** application packages are downloaded in CI and locally, keeping the repository lightweight.

## AI assistance and validation

AI assistance was used to help inspect the demo app source, draft the WebdriverIO configuration, Page Objects, test cases, CI workflows and documentation. Generated code and configuration still require human review and execution against the actual app builds.

The following must be confirmed by actual platform runs:

- Selectors resolve against the packaged Android and iOS applications.
- Keyboard handling and native alert behavior work on both platforms.
- Each Android scenario passes on its own. CI then verifies both scenario orders (Forms → Login positive → Login negative, and Login negative → Login positive → Forms), followed by a complete regression run.
- Both GitHub Actions workflows complete successfully.

No platform should be described as passing until its run has been observed and reviewed.
