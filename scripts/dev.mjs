import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const env = { ...process.env };
delete env['ELECTRON_RUN_AS_NODE'];

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const electronViteBin = path.join(rootDir, 'node_modules', 'electron-vite', 'bin', 'electron-vite.js');

const child = spawn(process.execPath, [electronViteBin, 'dev'], {
  cwd: rootDir,
  stdio: 'inherit',
  env
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
