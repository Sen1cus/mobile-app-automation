import path from 'node:path';

process.env.MOBILE_PLATFORM = 'ios';

const appPath = process.env.IOS_APP_PATH
  ? path.resolve(process.env.IOS_APP_PATH)
  : path.resolve('apps/ios/NativeDemoApp.app');

export const config = {
  runner: 'local',
  specs: [path.resolve(process.cwd(), 'test/specs/ios.spec.ts')],
  maxInstances: 1,
  logLevel: 'warn',
  bail: 0,
  waitforTimeout: 10_000,
  connectionRetryTimeout: 300_000,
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
    platformName: 'iOS',
    'appium:automationName': 'XCUITest',
    'appium:deviceName': process.env.IOS_DEVICE_NAME ?? 'iPhone 16',
    ...(process.env.IOS_UDID
      ? { 'appium:udid': process.env.IOS_UDID }
      : {}),
    'appium:app': appPath,
    'appium:noReset': false,
    'appium:newCommandTimeout': 120,
    'appium:wdaLaunchTimeout': 300_000,
    'appium:wdaConnectionTimeout': 300_000,
    ...(process.env.IOS_WDA_URL
      ? { 'appium:webDriverAgentUrl': process.env.IOS_WDA_URL }
      : {}),
    ...(process.env.WDA_BOOTSTRAP_PATH
      ? {
          'appium:useXctestrunFile': true,
          'appium:bootstrapPath': process.env.WDA_BOOTSTRAP_PATH,
        }
      : {}),
    'appium:showXcodeLog': true,
  }],
};
