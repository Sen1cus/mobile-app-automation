# Mobile CI Stabilization – Lessons Learned

## Executive summary

The Android and iOS mobile UI test workflows are now passing on GitHub Actions. The final validation was performed against commit `198238b65e179a75910ee1add99d5053d295b6f4`.

- **Android:** both the initial run and a repeated execution passed. The repeated execution completed both spec files successfully (login and forms).
- **iOS:** the simulator workflow passed all three test cases using a prebuilt WebDriverAgent (WDA) test bundle.
- **TypeScript:** `npm run typecheck` passed in the validated workflows.
- **Current status:** CI is operational on both platforms. This is a stability milestone, not a claim that every possible simulator or hosted-runner configuration has been validated.

## Initial symptoms

The workflows were intermittently unable to reach a usable mobile automation session:

- Android emulator startup and Android system-service readiness were unreliable on GitHub-hosted Linux runners.
- Appium's UiAutomator2 session initialization could fail while installing or starting Appium Settings and the UiAutomator2 server.
- iOS failures were concentrated around WebDriverAgent startup, ownership of the WDA lifecycle, and connection timing.
- A shell command used to parse the Xcode version could fail with a broken-pipe error.

The key lesson was to separate infrastructure readiness, driver bootstrap, and test execution instead of treating every failure as a test defect.

## Root causes and corrective actions

### 1. Xcode version parsing and shell pipeline behavior

**Symptom:** the Xcode environment-discovery step could fail while parsing the output of `xcodebuild -version`.

**Cause:** piping the `xcodebuild` process directly into a short-lived consumer such as `awk` can cause the producer to receive SIGPIPE when the consumer exits early.

**Resolution:** capture the command output first, then parse the captured string:

```bash
XCODE_VERSION_OUTPUT="$(xcodebuild -version)"
XCODE_VERSION="$(printf '%s\\n' "$XCODE_VERSION_OUTPUT" | awk '/^Xcode / {print $2}')"
```

This avoids coupling the lifetime of the Xcode command to the parser.

### 2. WebDriverAgent lifecycle ownership on iOS

**Symptom:** WDA was not consistently reachable, or Appium attempted to initialize a WDA instance after a separately started instance had already been launched.

**Cause:** the earlier approach mixed two lifecycle owners: a manually started WDA process and the Appium XCUITest driver's own WDA initialization. This could result in duplicate initialization or connection-refused errors.

**Resolution:** use one lifecycle owner: the Appium XCUITest driver.

The iOS workflow now:

1. Locates the installed XCUITest driver and its WDA Xcode project.
2. Resolves the Xcode and XCUITest driver versions.
3. Builds WDA using `xcodebuild build-for-testing` into a dedicated DerivedData directory.
4. Verifies that the expected simulator `.xctestrun` bundle exists.
5. Starts the normal WDIO test run with `WDA_BOOTSTRAP_PATH` set.
6. Configures Appium with `appium:useXctestrunFile` and `appium:bootstrapPath`, allowing the XCUITest driver to launch and manage the prebuilt WDA.

WDIO continues to communicate with Appium normally; it does not connect directly to a manually managed WDA process.

The DerivedData cache key includes the runner OS and architecture, Xcode version, simulator target, and XCUITest driver version. This reduces unnecessary WDA rebuilds while limiting reuse across incompatible environments.

### 3. Android hardware acceleration and KVM readiness

**Symptom:** Android emulator startup was unreliable, including failures associated with unavailable hardware acceleration.

**Cause:** the hosted Linux runner needs access to `/dev/kvm` for the intended accelerated emulator configuration. Merely launching the emulator does not prove that the runner has the required device permissions.

**Resolution:** the Android workflow installs and reloads a KVM udev rule, then explicitly checks that `/dev/kvm` exists and is both readable and writable:

```bash
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules
sudo udevadm control --reload-rules
sudo udevadm trigger --name-match=kvm
ls -l /dev/kvm
test -r /dev/kvm && test -w /dev/kvm
```

The check deliberately validates the runner device directly. An earlier attempt to call `emulator -accel-check` before the Android SDK was available on `PATH` failed with `emulator: command not found`. The final check avoids depending on SDK setup order.

### 4. Android boot and Appium driver readiness

**Symptom:** Appium session creation could fail even when the emulator process had started.

**Cause:** emulator process startup is not equivalent to Android OS readiness. Appium also needs time to install and launch its helper components and the UiAutomator2 server, especially on a cold hosted-runner boot.

**Resolution:**

- Use the Android Emulator Runner action to start the API 35 x86_64 Google APIs emulator.
- Wait for Android boot completion before running the tests.
- Disable emulator animations.
- Increase the ADB command, UiAutomator2 server installation, and UiAutomator2 server launch timeouts to 120 seconds.
- Keep the Android test execution serial with `maxInstances: 1`.

These are infrastructure timeouts, not longer assertions that hide slow application behavior.

### 5. Deterministic app and test setup

The Android workflow downloads the versioned demo APK and validates its SHA-256 checksum before test execution. The iOS workflow downloads and extracts the corresponding simulator app bundle. Both workflows install dependencies, install the platform-specific Appium driver, and run TypeScript type checking before executing UI tests.

Platform-specific WDIO configurations select only the relevant spec files. This prevents platform-incompatible tests from being scheduled on the wrong simulator.

## Current CI design

### Android

- GitHub-hosted `ubuntu-latest` runner.
- Java 17 and Node.js 24.
- KVM device permission check before emulator startup.
- Android API 35, x86_64, Google APIs emulator.
- UiAutomator2 managed by the WDIO Appium service.
- Explicit ADB and UiAutomator2 startup timeouts.
- APK checksum verification before test execution.
- Login and forms specs executed serially.

### iOS

- GitHub-hosted `macos-15` runner.
- Java 17 and Node.js 24.
- iPhone 16 simulator on iOS 18.5.
- WDA built with `xcodebuild build-for-testing`.
- Prebuilt WDA bundle supplied to the Appium XCUITest driver.
- Appium owns WDA startup and lifecycle.
- WDA DerivedData cached with environment-sensitive cache keys.
- iOS-specific WDIO spec executed through Appium.

## Validation evidence

Validation was performed against commit `198238b65e179a75910ee1add99d5053d295b6f4`.

| Platform | Workflow run | Result | Test evidence |
|---|---:|---|---|
| Android | [Run #50](https://github.com/Sen1cus/mobile-app-automation/actions/runs/50544922582) | Passed | 2 spec files passed; login and forms |
| Android | [Run #50, attempt 2](https://github.com/Sen1cus/mobile-app-automation/actions/runs/50544922582/attempts/2) | Passed | 2 spec files passed; login and forms |
| iOS | [Run #37](https://github.com/Sen1cus/mobile-app-automation/actions/runs/50544922503) | Passed | 1 spec file; 3 test cases passed |

The repeated Android attempt is important: it confirms that the successful result was not limited to a single emulator startup.

## Known warnings and limitations

- iOS logs contain non-blocking keyboard-dismiss warnings from WebDriverAgent. The current test cases still pass, but keyboard dismissal should be made more deterministic if future scenarios depend on it.
- Android emulator and Node tooling may emit non-fatal environment or deprecation warnings. They did not affect the validated test outcomes.
- The Android diagnostics upload step may report that no files were found when no failure screenshots were generated. This is expected for a successful run.
- Hosted-runner images and preinstalled tool versions can change. Passing workflows should be monitored after runner-image, Xcode, Appium, or driver updates.

## Recommendations

1. **Pin automation dependencies deliberately.** Use the lockfile in CI and review Appium, WDIO, UiAutomator2, and XCUITest driver upgrades as controlled changes.
2. **Preserve diagnostic evidence on failures.** Upload screenshots and, where practical, Appium server logs, emulator logs, and Xcode/WDA build logs.
3. **Keep test results explicit.** Report individual test counts as well as spec-file counts so that an empty or unexpectedly filtered suite cannot appear healthy.
4. **Address keyboard dismissal in iOS tests.** Prefer explicit, platform-appropriate keyboard handling and verify that the keyboard is actually absent before interacting with covered controls.
5. **Review cache compatibility.** Keep WDA cache keys tied to Xcode, simulator, architecture, and XCUITest driver versions; invalidate the cache when the build configuration changes.
6. **Monitor repeated runs.** Treat a single green run as a signal, not proof of stability. Repeat critical workflows after infrastructure changes and track intermittent failures separately from deterministic test failures.
7. **Optimize only after reliability.** Once both platforms remain green over normal scheduled and change-triggered runs, profile the slowest setup phases before changing concurrency, emulator settings, or caching behavior.

## Conclusion

The main blockers were infrastructure and driver-lifecycle issues rather than failures in the test scenarios themselves. The final configuration establishes explicit readiness checks, a single WDA lifecycle owner, and platform-specific startup tolerances. Both platforms now pass in GitHub Actions, with Android additionally passing a repeated execution on the same commit.

The next phase should focus on observing stability over subsequent scheduled runs, improving diagnostics, and then measuring opportunities to reduce CI duration without weakening reliability.
