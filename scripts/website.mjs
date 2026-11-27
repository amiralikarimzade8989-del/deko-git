import { mkdirSync, copyFileSync, cpSync, existsSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const output = new URL('release/website/', root);
mkdirSync(output, { recursive: true });
cpSync(new URL('website/', root), output, { recursive: true });
for (const [source, target] of [
  ['public/logo.png','logo.png'], ['public/mascot.webp','mascot.webp'], ['README.md','README.md'],
  ['CONTRIBUTING.md','CONTRIBUTING.md'], ['PRIVACY.md','PRIVACY.md'], ['CHANGELOG.md','CHANGELOG.md'], ['LICENSE','LICENSE.txt'],
  ['release/DeKo-Git-0.1.0-windows-x64-setup.exe','DeKo-Git-0.1.0-windows-x64-setup.exe'],
]) {
  const url = new URL(source, root);
  if (existsSync(url)) copyFileSync(url, new URL(target, output));
}
console.log('Static site ready under release/website');
