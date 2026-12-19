const { spawnSync } = require('node:child_process');

const driver = process.argv[2];
const supportedDrivers = new Set(['uiautomator2', 'xcuitest']);

if (!supportedDrivers.has(driver)) {
  console.error('Usage: node scripts/setup-appium-driver.js <uiautomator2|xcuitest>');
  process.exit(1);
}

const command = process.platform === 'win32' ? 'appium.cmd' : 'appium';
const shell = process.platform === 'win32';

function run(args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    shell,
    ...options,
  });

  if (result.error) {
    throw result.error;
  }

  return result;
}

try {
  const list = run(['driver', 'list', '--installed']);

  if (list.status !== 0) {
    process.stderr.write(list.stderr || list.stdout || 'Could not list installed Appium drivers.\n');
    process.exit(list.status || 1);
  }

  const installedDrivers = `${list.stdout || ''}\n${list.stderr || ''}`;
  const installedPattern = new RegExp(`(^|\\s)${driver}@`, 'm');

  if (installedPattern.test(installedDrivers)) {
    console.log(`Appium driver "${driver}" is already installed. Skipping installation.`);
    process.exit(0);
  }

  console.log(`Installing Appium driver "${driver}"...`);
  const install = run(['driver', 'install', driver], { stdio: 'inherit' });

  if (install.status !== 0) {
    process.exit(install.status || 1);
  }
} catch (error) {
  console.error('Failed to prepare Appium driver:', error.message);
  process.exit(1);
}
