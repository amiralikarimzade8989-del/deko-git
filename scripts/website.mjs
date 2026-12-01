import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { copy } from '../website/copy.mjs';

const root = new URL('../', import.meta.url);
const output = new URL('release/website/', root);
const { version } = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
const repo = 'https://github.com/amiralikarimzade8989-del/deko-git';
const installer = `DeKo-Git-${version}-windows-x64-setup.exe`;
const tag = `v${version}`;
const release = `${repo}/releases/tag/${tag}`;
const asset = new URL(`release/${installer}`, root);
const bundled = !process.env.VERCEL && existsSync(asset);
const base = bundled ? '' : `${repo}/releases/download/${tag}`;
const paths = ['M3 7h6l2 2h10v10H3z', 'M6 3h8l4 4v14H6zM9 10h6m-6 4h6m-6 4h4', 'M7 18h11a4 4 0 1 0-1-8 6 6 0 0 0-11 1 3.5 3.5 0 0 0 1 7z'];
const icon = d => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

const stylesheet = readFileSync(new URL('website/site.css', root), 'utf8');

function page(lang) {
  const c = copy[lang];
  const fa = lang === 'fa';
  const download = `<a class="primary" href="${base}/${installer}"${bundled ? ' download' : ''}>${icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4')}${c.download}</a>`;
  return `<!doctype html>
<html lang="${lang}" dir="${fa ? 'rtl' : 'ltr'}">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${c.intro}"><meta name="theme-color" content="#e9f4ed">
  <title>DeKo Git | ${c.title}</title>
  <link rel="alternate" hreflang="en" href="/"><link rel="alternate" hreflang="fa" href="/fa/">
  <link rel="icon" href="/deku-portrait.webp"><style>${stylesheet}</style>
</head>
<body>
  <a class="skip" href="#content">${c.skip}</a>
  <header class="top wrap">
    <a class="brand" href="${fa ? '/fa/' : '/'}"><img width="40" height="40" src="/deku-portrait.webp" alt=""><b dir="ltr">DeKo Git</b></a>
    <nav aria-label="${c.nav}"><a href="#tour">${c.tour}</a><a href="#start">${c.start}</a><a href="#downloads">${c.downloads}</a></nav>
    <a class="language" lang="${fa ? 'en' : 'fa'}" hreflang="${fa ? 'en' : 'fa'}" href="${fa ? '/' : '/fa/'}">${fa ? 'English' : 'فارسی'}</a>
  </header>
  <main class="wrap" id="content">
    <section class="hero">
      <div class="hero-copy"><h1>${c.title}</h1><p>${c.intro}</p>
        <div class="actions">${download}<a class="secondary" href="#tour">${c.watch}</a></div>
        <small>${c.platform} · <bdi dir="ltr">v${version}</bdi></small>
      </div>
      <img class="hero-image" src="/deku-hero.webp" alt="" width="420" height="315">
    </section>
    <figure class="preview"><figcaption>${c.workspace}</figcaption>
      <img src="/workspace-${lang}.png" alt="${c.workspace}" width="1280" height="820">
    </figure>
    <section id="tour" class="tour" aria-labelledby="tour-title">
      <div><h2 id="tour-title">${c.tourTitle}</h2><p>${c.tourText}</p></div>
      <img src="/tour-${lang}.png" alt="${c.tourAlt}" width="1280" height="820" loading="lazy">
    </section>
    <section id="start" class="major" aria-labelledby="start-title"><h2 id="start-title">${c.stepsTitle}</h2>
      <ol class="steps">${c.steps.map(([title, detail], i) => `<li>${icon(paths[i])}<h3>${title}</h3><p>${detail}</p></li>`).join('')}</ol>
    </section>
    <section id="downloads" class="install" aria-labelledby="downloads-title">
      <div><h2 id="downloads-title">${c.install}</h2><p>${c.requirements}</p></div>
      <div class="install-actions">${download}<a href="${base}/SHA256SUMS.txt">${c.checksum}</a><a href="${release}">${c.release}</a><a href="${repo}#build">${c.linux}</a></div>
    </section>
    <section class="major faq" aria-labelledby="faq-title"><h2 id="faq-title">${c.faq}</h2>
      <div>${c.questions.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
    </section>
  </main>
  <footer class="wrap"><b dir="ltr">DeKo Git</b><a href="${repo}">${c.source}</a><a href="/PRIVACY.md">${c.privacy}</a><a href="/LICENSE.txt">${c.license}</a><small>${c.fan}</small></footer>
</body>
</html>`;
}

mkdirSync(new URL('fa/', output), { recursive: true });
writeFileSync(new URL('index.html', output), page('en'));
writeFileSync(new URL('fa/index.html', output), page('fa'));
for (const [source, target] of [
  ['website/workspace.png', 'workspace-en.png'], ['website/workspace-fa.png', 'workspace-fa.png'],
  ['website/tour-en.png', 'tour-en.png'], ['website/tour-fa.png', 'tour-fa.png'],
  ['public/deku/portrait.webp', 'deku-portrait.webp'], ['public/deku/hero.webp', 'deku-hero.webp'], ['PRIVACY.md', 'PRIVACY.md'], ['LICENSE', 'LICENSE.txt'],
  ['node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'inter.woff2'],
  ['node_modules/@fontsource-variable/vazirmatn/files/vazirmatn-arabic-wght-normal.woff2', 'vazirmatn.woff2'],
]) copyFileSync(new URL(source, root), new URL(target, output));
if (bundled) {
  copyFileSync(asset, new URL(installer, output));
  copyFileSync(new URL('release/SHA256SUMS.txt', root), new URL('SHA256SUMS.txt', output));
}
console.log(`Site built at release/website. Installer: ${base}/${installer}`);
