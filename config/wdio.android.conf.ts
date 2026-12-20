import path from 'node:path';

const appPath = process.env.APP_PATH
  ? path.resolve(process.env.APP_PATH)
  : path.resolve('apps/android.wdio.native.app.v2.2.0.apk');

export const config = {
  runner: 'local',
  specs: [
    path.resolve(process.cwd(), 'test/specs/login.spec.ts'),
    path.resolve(process.cwd(), 'test/specs/forms.spec.ts'),
  ],
  maxInstances: 1,
  logLevel: 'warn',
  bail: 0,
  waitforTimeout: 10_000,
  connectionRetryTimeout: 120_000,
  connectionRetryCount: 2,
  framework: 'mocha',
  reporters: ['spec'],
  services: [
    ['appium', {
      args: {
        address: '127.0.0.1',
        port: 4723,
      },
    }],
  ],
  mochaOpts: {
    ui: 'bdd',
    timeout: 60_000,
    ...(process.env.WDIO_MOCHA_GREP
      ? { grep: process.env.WDIO_MOCHA_GREP }
      : {}),
  },
  capabilities: [{
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': process.env.ANDROID_DEVICE_NAME ?? 'Android Emulator',
    ...(process.env.ANDROID_UDID
      ? { 'appium:udid': process.env.ANDROID_UDID }
      : {}),
    'appium:app': appPath,
    'appium:autoGrantPermissions': true,
    'appium:noReset': false,
    'appium:newCommandTimeout': 120,
    // GitHub-hosted emulators can be slow during the first Appium session
    // while Appium Settings and the UiAutomator2 server are installed.
    'appium:adbExecTimeout': 120_000,
    'appium:uiautomator2ServerInstallTimeout': 120_000,
    'appium:uiautomator2ServerLaunchTimeout': 120_000,
  }],
  afterTest: async function (_test: unknown, _context: unknown, { error }: { error?: Error }) {
    if (error) {
      const fs = await import('node:fs/promises');
      await fs.mkdir(path.resolve('reports/screenshots'), { recursive: true });
      const fileName = `failure-${Date.now()}.png`;
      await browser.saveScreenshot(path.resolve('reports/screenshots', fileName));
    }
  },
};
