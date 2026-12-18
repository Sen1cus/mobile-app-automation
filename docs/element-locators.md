# Element Locators

This document records the native Android UI elements inspected with Appium Inspector in the WebdriverIO Native Demo App v2.2.0.

## Verification environment

- Platform: Android
- Automation: Appium + UiAutomator2
- Inspection tool: Appium Inspector
- App: WebdriverIO Native Demo App v2.2.0
- Device: Android emulator
- Verification: all five elements below were inspected in the live application hierarchy.

> These observations are verified on Android only. iOS locators have not yet been inspected or verified.

## Verified Android elements

### Login screen

| Element | Accessibility ID (content-desc) | resource-id | Class | Observed text |
|---|---|---|---|---|
| Email input | `input-email` | `RNE__Input__text-input` | `android.widget.EditText` | `Email` |
| Password input | `input-password` | `RNE__Input__text-input` | `android.widget.EditText` | `Password` |
| Login button | `button-LOGIN` | Not present | `android.view.ViewGroup` | No text on container; `LOGIN` is in a nested element |

### Forms screen

| Element | Accessibility ID (content-desc) | resource-id | Class | Observed text |
|---|---|---|---|---|
| Text input | `text-input` | `RNE__Input__text-input` | `android.widget.EditText` | `Type something` |
| Text result | `input-text-result` | Not present | `android.widget.TextView` | Dynamic; inspected with `Appium Inspector Test` |

## WebdriverIO selectors

The tests use Appium's Accessibility ID strategy. In WebdriverIO, the `~` prefix selects an element by its accessibility identifier.

```ts
// Login
const emailInput = await $('~input-email');
const passwordInput = await $('~input-password');
const loginButton = await $('~button-LOGIN');

// Forms
const textInput = await $('~text-input');
const textResult = await $('~input-text-result');
```

## Locator strategy notes

- Prefer Accessibility IDs for these elements: they are explicit, readable and unique within the inspected screen.
- Do not use the shared Android `resource-id` `RNE__Input__text-input` to distinguish the email, password and Forms inputs. All three expose the same value.
- The Login button is represented by a `ViewGroup` with no `resource-id` and no text on the container. Its `content-desc` identifies the actionable container, so selecting the nested `LOGIN` text is unnecessary.
- The Forms result is a `TextView` without a `resource-id`; its Accessibility ID remains the preferred locator.
- If the app's accessibility identifiers change, re-inspect the hierarchy and update the selectors and this document together.

## Verification status

| Screen | Element | Status |
|---|---|---|
| Login | Email input | Verified on Android |
| Login | Password input | Verified on Android |
| Login | Login button | Verified on Android |
| Forms | Text input | Verified on Android |
| Forms | Text result | Verified on Android |

All five Android selectors used by the current automated tests were confirmed in Appium Inspector. This does not establish that the same identifiers exist on iOS; iOS inspection remains a separate verification task.
