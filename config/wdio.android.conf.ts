import path from 'node:path';
import type { Options } from '@wdio/types';

const appPath = process.env.APP_PATH
  ? path.resolve(process.env.APP_PATH)
  : path.resolve('apps/android.wdio.native.app.v2.2.0.apk');

export const config: Options.Testrunner = {
  runner: 'local',
  specs: ['./test/specs/**/*.spec.ts'],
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
  }],
  afterTest: async function (_test, _context, { error }) {
    if (error) {
      const fs = await import('node:fs/promises');
      await fs.mkdir(path.resolve('reports/screenshots'), { recursive: true });
      const fileName = `failure-${Date.now()}.png`;
      await browser.saveScreenshot(path.resolve('reports/screenshots', fileName));
    }
  },
};
