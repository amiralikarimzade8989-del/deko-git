export const nativeCommands = new Set('add status commit diff init clone log show switch checkout branch merge fetch pull push remote restore reset stash rebase revert cherry-pick tag blame bisect worktree submodule sparse-checkout apply archive bundle format-patch fsck maintenance config reflog count-objects verify-commit verify-tag check-ignore'.split(' '));

export function classifyCommand(name: string, group: string) {
  return nativeCommands.has(name) ? 'native' : /deprecated/i.test(group) ? 'deprecated' : 'guided';
}

export function parseCatalog(output: string) {
  let group = '';
  const commands: { name: string; group: string; description: string }[] = [];
  for (const line of output.split(/\r?\n/)) {
    const match = line.match(/^ {3}([a-z0-9-]+)\s{2,}(.+)$/);
    if (match) commands.push({ name: match[1], group, description: match[2] });
    else if (/^[A-Z].*(Commands|commands|interfaces|aliases|Interacting with Others)(?: \/ [A-Za-z ]+)?:?$/.test(line)) group = line.replace(/:$/, '');
  }
  return commands;
}
