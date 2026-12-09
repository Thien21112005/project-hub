import { spawn } from 'child_process';
import { createRequire } from 'module';

const env = { ...process.env };
delete env['ELECTRON_RUN_AS_NODE'];

const require = createRequire(import.meta.url);
const electronViteBin = require.resolve('electron-vite/bin/electron-vite.js');

const child = spawn(process.execPath, [electronViteBin, 'dev'], {
  stdio: 'inherit',
  env
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
