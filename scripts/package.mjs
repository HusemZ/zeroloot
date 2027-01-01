// Creates dist/zeroloot-<version>.zip with manifest.json at its root.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';

const { version } = JSON.parse(readFileSync('extension/manifest.json'));
const file = `dist/zeroloot-${version}.zip`;
mkdirSync('dist', { recursive: true });
rmSync(file, { force: true });
// Windows ships bsdtar, which writes ZIP files; Compress-Archive can store backslash paths.
const tar = process.platform === 'win32' ? `${process.env.SystemRoot}\\System32\\tar.exe` : 'bsdtar';
execFileSync(tar, ['-a', '-c', '-f', file, '-C', 'extension', ...readdirSync('extension')], { stdio: 'inherit' });
console.log(file);
