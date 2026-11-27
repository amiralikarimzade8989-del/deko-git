import i18next from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';

const labels = {
  en: { home: 'Home', changes: 'Changes', history: 'History', branches: 'Work paths', online: 'Online copies', activity: 'Activity',
    tools: 'Git tools', settings: 'Settings', help: 'Guide', cancel: 'Cancel', close: 'Close', refresh: 'Refresh', confirm: 'Confirm',
    open: 'Open project', create: 'Create project', clone: 'Clone project', ready: 'Ready', working: 'Working…',
    beginner: 'Beginner', advanced: 'Advanced', save: 'Save version', noChanges: 'Your working folder is clean.' },
  fa: { home: 'خانه', changes: 'تغییرات', history: 'تاریخچه', branches: 'مسیرهای کار', online: 'نسخه‌های آنلاین', activity: 'فعالیت‌ها',
    tools: 'ابزارهای گیت', settings: 'تنظیمات', help: 'راهنما', cancel: 'انصراف', close: 'بستن', refresh: 'تازه‌سازی', confirm: 'تأیید',
    open: 'باز کردن پروژه', create: 'ساخت پروژه', clone: 'دریافت پروژه', ready: 'آماده', working: 'در حال انجام…',
    beginner: 'مقدماتی', advanced: 'پیشرفته', save: 'ذخیرهٔ نسخه', noChanges: 'پوشهٔ کاری تغییری ندارد.' },
};
void i18next.use(initReactI18next).init({
  lng: localStorage.getItem('deko-language') === 'fa' ? 'fa' : 'en',
  fallbackLng: 'en',
  resources: { en: { translation: labels.en }, fa: { translation: labels.fa } },
  interpolation: { escapeValue: false },
});

export function useLanguage() {
  const { t, i18n } = useTranslation();
  return { t, fa: i18n.language === 'fa', l: (en: string, fa: string) => i18n.language === 'fa' ? fa : en };
}
export const language = i18next;
