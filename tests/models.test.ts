import { describe, expect, it } from 'vitest';
import { parseHistory, graphRows } from '../src/features/history-model';
import { parseCatalog, classifyCommand } from '../src/features/catalog-model';

describe('Git history', () => {
  it('parses NUL-delimited commit data without splitting Unicode or tabs', () => {
    const data = ['abc', 'p1 p2', 'آزمایش', '2026-01-01T12:00:00Z', 'HEAD -> main', 'A\tB', ''].join('\0');
    expect(parseHistory(data)).toEqual([{ oid: 'abc', parents: ['p1','p2'], author: 'آزمایش', date: '2026-01-01T12:00:00Z', refs: 'HEAD -> main', summary: 'A\tB' }]);
  });
  it('puts the second parent of a merge in a parallel lane', () => {
    const row = { author:'Dev', date:'', refs:'', summary:'' };
    const result = graphRows([
      { ...row, oid:'m', parents:['a','b'] },
      { ...row, oid:'a', parents:['root'] },
      { ...row, oid:'b', parents:['root'] },
      { ...row, oid:'root', parents:[] },
    ]);
    expect(result.map(c => c.lane)).toEqual([0,0,1,0]);
  });
});

describe('Git command catalog', () => {
  it('keeps grouped commands, excludes banners and reads descriptions', () => {
    expect(parseCatalog('See git help\n\nMain Porcelain Commands\n   add   Add files\r\n   commit   Record work')).toEqual([
      { name: 'add', group: 'Main Porcelain Commands', description: 'Add files' },
      { name: 'commit', group: 'Main Porcelain Commands', description: 'Record work' },
    ]);
    expect(classifyCommand('status','Main')).toBe('native');
    expect(classifyCommand('foo','Deprecated commands')).toBe('deprecated');
  });
});

describe('learning library', () => {
  it('includes locations, examples, results and troubleshooting for every lesson', async () => {
    const [{ tour, extraLessons }, { starterNotes }, { advancedNotes }] = await Promise.all([
      import('../src/features/lessons'),
      import('../src/features/lesson-notes-start'),
      import('../src/features/lesson-notes-advanced'),
    ]);
    const notes = { ...starterNotes, ...advancedNotes };
    const ids = [...tour, ...extraLessons].map(lesson => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(notes[id], id).toBeDefined();
      for (const field of ['where', 'example', 'result', 'fix'] as const) {
        expect(notes[id][field].every(text => text.trim().length > 0), id + ' ' + field).toBe(true);
      }
    }
  });
});
