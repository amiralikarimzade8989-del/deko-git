import { BookOpen } from 'lucide-react';
import { useLanguage } from '../i18n';
import type { Words } from '../features/lessons';

export type DekuScene = 'hero' | 'portrait' | 'welcome' | 'folder' | 'changes' | 'save' | 'paths' | 'online';

export function DekuImage({ scene, className, width, height, lazy = false }: {
  scene: DekuScene; className?: string; width?: number; height?: number; lazy?: boolean;
}) {
  return <img src={`/deku/${scene}.webp`} alt="" className={className} width={width} height={height}
    loading={lazy ? 'lazy' : undefined} draggable={false}/>;
}

export const pageLessons: Partial<Record<string, { scene: DekuScene; lesson: string; tip: Words }>> = {
  changes: { scene: 'changes', lesson: 'changes',
    tip: ['Click a file to see its edits. Tick only the files that belong in your next version.', 'روی فایل بزن تا تغییرش را ببینی. فقط فایل‌هایی را تیک بزن که باید در نسخهٔ بعدی باشند.'] },
  history: { scene: 'save', lesson: 'history',
    tip: ['Select a version to see what it changed. Viewing a version leaves your files where they are.', 'یک نسخه را انتخاب کن تا ببینی چه چیزهایی را عوض کرده. دیدن نسخه فایل‌هایت را تغییر نمی‌دهد.'] },
  branches: { scene: 'paths', lesson: 'branches',
    tip: ['A new path lets you try an idea separately. Save your current work before switching.', 'مسیر تازه برای امتحان یک ایدهٔ جداست. قبل از جابه‌جایی، کار فعلی‌ات را ذخیره کن.'] },
  online: { scene: 'online', lesson: 'share',
    tip: ['Check the destination and preview the versions before sending anything online.', 'پیش از ارسال آنلاین، مقصد و پیش‌نمایش نسخه‌ها را بررسی کن.'] },
  tools: { scene: 'changes', lesson: 'maintenance',
    tip: ['Read what each tool will change before confirming. The guide shows examples for advanced tasks.', 'قبل از تأیید ببین ابزار چه چیزی را تغییر می‌دهد. راهنما برای کارهای پیشرفته مثال دارد.'] },
  activity: { scene: 'save', lesson: 'activity',
    tip: ['Start with the project name and the most recent result when you need to check what happened.', 'برای دیدن اینکه چه اتفاقی افتاده، از نام پروژه و تازه‌ترین نتیجه شروع کن.'] },
  settings: { scene: 'welcome', lesson: 'settings',
    tip: ['Start with language and text size. Use Beginner mode when you only need everyday tools.', 'از زبان و اندازهٔ متن شروع کن. برای ابزارهای روزمره حالت مقدماتی را انتخاب کن.'] },
};

export function DekuCoach({ page, openLesson }: { page: string; openLesson: (id: string) => void }) {
  const { fa, l } = useLanguage();
  const content = pageLessons[page];
  if (!content) return null;
  return <aside className="deku-coach" aria-label={l('Deku’s tip', 'نکتهٔ دِکو')}>
    <DekuImage scene={content.scene} width={52} height={52}/>
    <div><strong>{l('Deku’s tip', 'نکتهٔ دِکو')}</strong><p>{content.tip[fa ? 1 : 0]}</p></div>
    <button className="text-button" onClick={() => openLesson(content.lesson)}>
      <BookOpen size={16}/>{l('Explain this page', 'توضیح این صفحه')}
    </button>
  </aside>;
}
