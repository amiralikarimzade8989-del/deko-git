import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const cwd = new URL('..', import.meta.url);
const model = readFileSync(new URL('src/features/catalog-model.ts',cwd), 'utf8');
const native = new Set(model.match(/new Set\('([^']+)'\.split/)?.[1].split(' '));
const version = execFileSync('git', ['--version'], { encoding:'utf8' }).trim();
const env = { ...process.env, LANG:'C', LC_ALL:'C', GIT_CONFIG_COUNT:'0' };
const inventory = execFileSync('git', ['help','-a','--no-aliases'], { encoding:'utf8', cwd, env });
const publishing = new Set(['push','send-pack','send-email','imap-send','request-pull']);
const destructive = new Set(['clean','reset','prune','prune-packed','rm','rebase','checkout-index','update-index','read-tree','update-ref','replace','gc','worktree','repack','pack-refs','stash']);
const verified = new Set(['add','status','commit','diff','init','log','switch','branch','merge','reset','restore']);
const optional = new Set(['lfs','scalar','svn','p4','send-email','credential-manager','gitk','gui','citool','cvsimport','archimport']);
const rows = [];
let group = '';
for (const line of inventory.split(/\r?\n/)) {
  const entry = line.match(/^ {3}([a-z0-9][a-z0-9-]*)\s{2,}(.*)$/);
  if (!entry) { if (/^[A-Z].*(Commands|commands|interfaces|aliases|Interacting with Others)(?: \/ [A-Za-z ]+)?:?$/.test(line)) group = line.replace(/:$/,''); continue; }
  const [,name,description] = entry;
  const classification = native.has(name) ? 'Native (supported flows)' : optional.has(name) || /external/i.test(group) ? 'External' : /deprecated/i.test(group) ? 'Deprecated' : 'Guided documentation';
  const location = native.has(name) ? 'DeKo Git workspace' : `[Git reference](https://git-scm.com/docs/git-${name})`;
  const risk = publishing.has(name) ? 'Publishing' : destructive.has(name) ? 'State or data changes' : 'Varies by options';
  rows.push({ name, classification, location, risk, test:verified.has(name) ? 'Repository fixture includes this area' : 'Unverified', description });
}
const found = new Set(rows.map(row => row.name));
for (const name of optional) {
  if (!found.has(name)) rows.push({ name, classification:'Unavailable in inventory', location:`[Git reference](https://git-scm.com/docs/git-${name})`, risk:'Varies', test:'Unverified', description:'Optional tool or command absent from this Git inventory' });
}
const output = [
  '# Git command coverage', '', `Inventory from \`${version}\`.`, '',
  'A native row means the application exposes at least one supported flow for the command. Specialist entries link to the official reference.',
  'Git options can differ across versions. The app uses the installed Git to generate its own catalog.',
  '', '| Command | Classification | Location | Risk | Evidence | Purpose |', '| --- | --- | --- | --- | --- | --- |',
  ...rows.sort((a,b)=>a.name.localeCompare(b.name)).map(row => `| \`${row.name}\` | ${row.classification} | ${row.location} | ${row.risk} | ${row.test} | ${row.description.replaceAll('|','\\|')} |`), '',
].join('\n');
writeFileSync(new URL('docs/command-matrix.md',cwd), output);
console.log(`${rows.length} entries from ${version}`);
