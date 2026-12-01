import { useEffect, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { DekuImage, type DekuScene } from '../components/deku';

import { useLanguage } from '../i18n';
import { extraLessons, tour, type Destination, type Lesson, type Words } from './lessons';
import { starterNotes, type LessonNotes } from './lesson-notes-start';
import { advancedNotes } from './lesson-notes-advanced';
import { gitGlossary } from './git-glossary';

const groups: readonly { name: Words; entries: readonly Lesson[] }[] = [
  { name: ['First projects', 'اولین پروژه‌ها'], entries: [...tour.slice(0, 6), ...extraLessons.slice(0, 4)] },
  { name: ['GitHub and teamwork', 'گیت‌هاب و کار تیمی'], entries: [...tour.slice(6), ...extraLessons.slice(4, 8)] },
  { name: ['More tools and settings', 'ابزارهای بیشتر و تنظیمات'], entries: extraLessons.slice(8) },
];
const notes: Readonly<Record<string, LessonNotes>> = { ...starterNotes, ...advancedNotes };
const noteLabels: Record<keyof LessonNotes, Words> = {
  where: ['Where to go', 'از کجا بازش کنم؟'],
  example: ['Example to follow', 'مثال قدم‌به‌قدم'],
  result: ['What you should see', 'چه نتیجه‌ای باید ببینم؟'],
  fix: ['If you get stuck', 'اگر گیر کردم چه کنم؟'],
};
const lessonScenes: Record<Destination, DekuScene> = {
  folder: 'folder', clone: 'folder', changes: 'changes', history: 'save', branches: 'paths',
  github: 'online', online: 'online', tools: 'changes', activity: 'save', settings: 'welcome',
};

function useWords() {
  const { fa, l } = useLanguage();
  return { fa, l, words: (value: Words) => value[fa ? 1 : 0] };
}

function Notes({ lesson, fields }: { lesson: string; fields: readonly (keyof LessonNotes)[] }) {
  const { words } = useWords();
  const info = notes[lesson];
  if (!info) return null;
  return <dl className="lesson-notes">{fields.map(field => <div key={field}>
    <dt>{words(noteLabels[field])}</dt><dd>{words(info[field])}</dd>
  </div>)}</dl>;
}

function searchable(value: string) {
  return value.toLowerCase().normalize('NFKC').replaceAll('ي', 'ی').replaceAll('ك', 'ک').replaceAll('\u200c', ' ').replace(/\s+/g, ' ').trim();
}

export function LearningHub({ onTour, onOpen, focusLesson }: {
  onTour: () => void; onOpen: (target: Destination, advanced?: boolean) => void; focusLesson?: string;
}) {
  const { l, fa, words } = useWords();
  const [query, setQuery] = useState('');
  const normalized = searchable(query);
  const visible = groups.map(group => ({ ...group, entries: group.entries.filter(lesson =>
    !normalized || searchable([lesson.id, ...lesson.title, ...lesson.summary, ...lesson.steps.flat(),
      ...Object.values(notes[lesson.id] ?? {}).flat()].join(' ')).includes(normalized)) }));
  const terms = gitGlossary.filter(entry => !normalized || searchable([...entry.term, ...entry.meaning].join(' ')).includes(normalized));
  const numeral = new Intl.NumberFormat(fa ? 'fa' : 'en');

  useEffect(() => {
    if (!focusLesson) return;
    setQuery('');
    const frame = window.requestAnimationFrame(() => {
      const item = document.getElementById(`lesson-${focusLesson}`);
      item?.scrollIntoView({ block: 'nearest' });
      item?.querySelector('summary')?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [focusLesson]);

  return <div className="page learning-hub">
    <section className="learn-hero">
      <div>
        <h1>{l('Learn with DeKo', 'با دکو یاد بگیر')}</h1>
        <p>{l('Deku shows where each action is, gives you an example to follow, and helps you check the result.', 'دِکو جای هر دکمه را نشان می‌دهد، با مثال جلو می‌رود و کمک می‌کند نتیجه را بررسی کنی.')}</p>
        <button className="primary" onClick={onTour}><BookOpen size={18}/>{l('Start the interactive tour', 'شروع تور زنده')}</button>
      </div>
      <DekuImage scene="welcome" width={275} height={205}/>
    </section>
    <label className="learn-search"><Search size={19}/><input data-tour="guide-search" type="search" value={query} onChange={event => setQuery(event.target.value)}
      aria-label={l('Search lessons', 'جست‌وجوی درس‌ها')} placeholder={l('Search for a task, like saving or GitHub', 'کاری مثل ذخیره یا گیت‌هاب را جست‌وجو کن')}/></label>
    {visible.every(group => !group.entries.length) && !terms.length && <p role="status">{l('No lesson matches. Try a shorter search.', 'درسی پیدا نشد. با کلمه‌ای کوتاه‌تر دوباره جست‌وجو کن.')}</p>}
    {visible.filter(group => group.entries.length).map(group => <section className="learn-group" key={group.name[0]}>
      <h2>{words(group.name)}</h2>
      <div className="panel">
        {group.entries.map(lesson => <details id={`lesson-${lesson.id}`} open={normalized || focusLesson === lesson.id ? true : undefined} className="lesson-card" key={lesson.id}>
          <summary><strong>{words(lesson.title)}</strong><small>{words(lesson.summary)}</small></summary>
          <div className="lesson-body">
            <div className="lesson-instructions">
              <ol className="lesson-steps">{lesson.steps.map((step, index) => <li key={step[0]}><span aria-hidden="true">{numeral.format(index + 1)}</span><p>{words(step)}</p></li>)}</ol>
              <Notes lesson={lesson.id} fields={['where', 'example', 'result', 'fix']}/>
            </div>
            <DekuImage scene={lesson.destination ? lessonScenes[lesson.destination] : 'welcome'} width={124} height={114} lazy/>
          </div>
          {lesson.destination && <button onClick={() => onOpen(lesson.destination!, lesson.advanced)}>
            {lesson.advanced ? l('Open in Advanced mode', 'باز کردن در حالت پیشرفته') : l('Show me where', 'نشانم بده کجاست')}
          </button>}
        </details>)}
      </div>
    </section>)}
    {terms.length > 0 && <section className="learn-group">
      <h2>{l('Git words in plain language', 'واژه‌های گیت به زبان ساده')}</h2>
      <dl className="git-glossary panel">{terms.map(entry => <div key={entry.term[0]}>
        <dt>{words(entry.term)}</dt><dd>{words(entry.meaning)}</dd>
      </div>)}</dl>
    </section>}
  </div>;
}
