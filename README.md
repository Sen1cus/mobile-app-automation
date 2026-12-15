# Mobile App Automation

Mobile application automation project built with **WebdriverIO, Appium and TypeScript**.

The project targets the WebdriverIO Native Demo App release [v2.2.0](https://github.com/webdriverio/native-demo-app/releases/tag/v2.2.0).

## Scope

- Android automation is the primary target.
- iOS Simulator support is a possible follow-up.
- Tests must be independent and runnable in any order.
- Prefer accessibility identifiers and stable resource IDs over XPath.
- Use explicit state-based waits; avoid fixed sleeps.

## Planned scenarios

- [ ] Login — successful authentication.
- [ ] Login — invalid e-mail validation.
- [ ] Forms — form interaction and validation.

## Technology

- WebdriverIO
- Appium
- TypeScript
- Android Emulator / UiAutomator2
- GitHub Actions (CI)

## Local setup

Installation and run instructions will be added after the initial Android toolchain is verified.

## CI

The Android GitHub Actions workflow will be added after the local test setup is working. It will provision an emulator, download the pinned demo APK release, run the tests and upload diagnostic artifacts on failure.

## Design decisions

The repository will contain test code and configuration, not the binary APK. The application is downloaded from the fixed upstream release so the tested app version remains reproducible without storing a large binary in Git.

## AI usage

AI assistance will be documented transparently, including generated suggestions, manual review, corrections and validation performed by running the tests.
