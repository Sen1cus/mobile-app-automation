# Mobile App Automation

Android mobile test automation project built with **WebdriverIO, Appium 3, TypeScript and Mocha**.

The target is the official [WebdriverIO Native Demo App](https://github.com/webdriverio/native-demo-app), pinned to release [v2.2.0](https://github.com/webdriverio/native-demo-app/releases/tag/v2.2.0).

## Scope

- Android Emulator is the primary execution target.
- iOS Simulator is a possible follow-up; it is not implemented or verified in this version.
- Tests are independent and can be run separately or together.
- Page Object Model separates screen interactions from test assertions.
- Prefer accessibility identifiers and stable test IDs; avoid XPath and fixed sleeps.
- The APK is downloaded from the pinned upstream release and is not committed to this repository.

## Automated scenarios

| Spec | Scenario | What is verified |
| --- | --- | --- |
| `login.spec.ts` | Successful login form submission | Valid email + password of at least 8 characters produce the success alert |
| `login.spec.ts` | Invalid email | Invalid email is rejected and the validation message is displayed |
| `forms.spec.ts` | Text input echo | Entered text is reflected in the result label |

**Important:** The demo app's Login screen is a client-side validation example. It does not authenticate against a backend or require a registered user. Any syntactically valid email and password with at least 8 characters trigger its success alert.

## Technology

- Node.js 24
- TypeScript
- WebdriverIO 9
- Appium 3 + UiAutomator2
- Mocha
- GitHub Actions

## Prerequisites

For local Android execution install:

1. Node.js 24 (LTS) and npm.
2. JDK 17.
3. Android Studio with Android SDK and an Android Emulator.
4. Appium's UiAutomator2 driver (installed once through the Appium CLI).

Configure `JAVA_HOME` and `ANDROID_HOME`. Add the Android SDK `platform-tools` and `emulator` directories to `PATH`.

Verify the tools in PowerShell:

```powershell
node --version
npm --version
java -version
adb version
adb devices
```

Start an Android emulator and confirm that `adb devices` lists it as `device`.

## Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/Sen1cus/mobile-app-automation.git
cd mobile-app-automation
npm install
npm run setup:appium
```

Download the APK into the ignored `apps` directory:

```powershell
New-Item -ItemType Directory -Force apps
Invoke-WebRequest -Uri "https://github.com/webdriverio/native-demo-app/releases/download/v2.2.0/android.wdio.native.app.v2.2.0.apk" -OutFile "apps/android.wdio.native.app.v2.2.0.apk"
```

The test configuration uses this path by default. To use another location, set the `APP_PATH` environment variable.

The WebdriverIO capability points Appium to this APK. Appium installs the application on the selected emulator when the test session starts, so a separate `adb install` is not required.

## Running tests

Run all tests:

```bash
npm test
```

Run only the login scenarios:

```bash
npm run test:login
```

Run only the Forms scenario:

```bash
npm run test:forms
```

Run the TypeScript compiler without emitting files:

```bash
npm run typecheck
```

The Appium service is started automatically by WebdriverIO. The UiAutomator2 driver must be installed once with `npm run setup:appium` (already included in the installation steps). Make sure the emulator is already running before starting the tests.

## Configuration

The Android configuration is in `config/wdio.android.conf.ts`.

Optional environment variables:

| Variable | Purpose | Default |
| --- | --- | --- |
| `APP_PATH` | Path to the demo APK | `apps/android.wdio.native.app.v2.2.0.apk` |
| `ANDROID_DEVICE_NAME` | Appium device name | `Android Emulator` |
| `ANDROID_UDID` | Specific emulator/device UDID | Not set |

## Continuous Integration

GitHub Actions workflow: [Android tests](.github/workflows/android-tests.yml).

On pushes and pull requests to `main`, the workflow:

1. Sets up Java and Node.js.
2. Starts an Android emulator.
3. Downloads the pinned v2.2.0 APK and verifies its SHA-256 checksum.
4. Installs npm dependencies and runs type checking.
5. Runs the same WebdriverIO tests used locally.
6. Uploads test screenshots/reports if the run fails.

Workflow results are available in the repository's **Actions** tab.

## Project structure

```text
config/
  wdio.android.conf.ts
test/
  data/
    credentials.ts
  pages/
    FormsPage.ts
    LoginPage.ts
  specs/
    forms.spec.ts
    login.spec.ts
apps/                 # downloaded APK; ignored by Git
.github/workflows/
  android-tests.yml
```

## Design decisions

- **Page Object Model:** screen selectors and user interactions are kept out of test specifications.
- **Accessibility IDs:** the demo app exposes stable test identifiers. On Android these are exposed as accessibility labels and can be located with Appium's accessibility ID strategy.
- **Explicit waits:** assertions and interactions wait for element state rather than relying on arbitrary delays.
- **Test isolation:** each test navigates to its screen and prepares its own input data.
- **Pinned app version:** using a fixed release makes the test target reproducible.
- **No committed binaries:** the APK is downloaded in CI and locally, keeping the repository lightweight.

## AI assistance and validation

AI assistance was used to help inspect the demo app source, draft the WebdriverIO configuration, Page Objects, test cases and CI workflow. The implementation must be reviewed and executed against the actual Android app before it can be considered verified.

The following still require local or CI execution against an Android Emulator:

- Confirming that all selectors resolve on the packaged APK.
- Confirming keyboard handling and native alert behavior.
- Running the complete test suite and fixing any environment-specific issues.
- Confirming that the GitHub Actions emulator workflow completes successfully.

No test execution result should be treated as passing until it has been run and observed.
