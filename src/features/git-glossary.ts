import type { Words } from './lessons';

export const gitGlossary: readonly { term: Words; meaning: Words }[] = [
  { term: ['Repository (repo)', 'مخزن (Repository)'], meaning: ['A folder managed by Git, together with its recorded versions and work paths.', 'پوشه‌ای که گیت آن را مدیریت می‌کند، همراه با نسخه‌های ثبت‌شده و مسیرهای کارش.'] },
  { term: ['Working folder', 'پوشهٔ کاری (Working folder)'], meaning: ['The files you are editing right now on your computer.', 'فایل‌هایی که همین الآن روی رایانه در حال ویرایششان هستی.'] },
  { term: ['Stage', 'انتخاب تغییرات (Stage)'], meaning: ['Mark changes for the next version. You can still revise the selection before saving.', 'تغییرات را برای نسخهٔ بعدی انتخاب کن. پیش از ذخیره، هنوز می‌توانی انتخابت را تغییر بدهی.'] },
  { term: ['Commit', 'نسخهٔ ذخیره‌شده (Commit)'], meaning: ['A named record of the changes that were chosen when you saved.', 'ثبت نام‌دار تغییراتی که موقع ذخیره انتخاب شده بودند.'] },
  { term: ['Diff', 'تفاوت فایل‌ها (Diff)'], meaning: ['A view that compares two versions of a file or shows what changed in your working copy.', 'نمایی برای مقایسهٔ دو نسخهٔ فایل یا دیدن تغییرات نسخهٔ کاری.'] },
  { term: ['Branch', 'مسیر کار یا شاخه (Branch)'], meaning: ['A named work path pointing to a saved version. As you save more versions on that path, it moves forward.', 'مسیر کار نام‌داری که به یک نسخه اشاره می‌کند. با ذخیرهٔ نسخه‌های بعدی روی آن، مسیر جلو می‌رود.'] },
  { term: ['Remote', 'نسخهٔ آنلاین (Remote)'], meaning: ['Another repository connected by address, often hosted on GitHub or a similar service.', 'مخزن دیگری که با نشانی وصل می‌شود و معمولاً روی گیت‌هاب یا سرویسی مشابه قرار دارد.'] },
  { term: ['Clone', 'دریافت پروژه (Clone)'], meaning: ['Create a separate local copy of a repository, usually with its history.', 'ساخت یک نسخهٔ محلی جدا از مخزن، معمولاً همراه با تاریخچهٔ آن.'] },
  { term: ['Fetch', 'بررسی به‌روزرسانی (Fetch)'], meaning: ['Download information about online versions without applying their edits to the working files.', 'دریافت اطلاعات و نسخه‌های آنلاین، بدون اعمال ویرایش‌ها روی فایل‌های کاری.'] },
  { term: ['Pull', 'دریافت تغییرات (Pull)'], meaning: ['Get online versions and integrate them into your current work path.', 'دریافت نسخه‌های آنلاین و وارد کردن آن‌ها به مسیر فعلی.'] },
  { term: ['Push', 'ارسال آنلاین (Push)'], meaning: ['Send saved versions from your local path to an online repository.', 'فرستادن نسخه‌های ذخیره‌شدهٔ مسیر محلی به یک مخزن آنلاین.'] },
  { term: ['Upstream', 'بالادست (Upstream)'], meaning: ['The online version of a path that your local path tracks.', 'مسیر آنلاینی که مسیر محلی‌ات آن را دنبال می‌کند.'] },
  { term: ['Merge and conflict', 'ادغام و تعارض (Merge, Conflict)'], meaning: ['Merge combines two work paths. A conflict means Git needs you to choose how overlapping edits fit together.', 'ادغام دو مسیر کار را ترکیب می‌کند. هنگام تعارض، گیت از تو می‌خواهد مشخص کنی تغییراتِ روی‌هم‌افتاده چطور کنار هم قرار بگیرند.'] },
  { term: ['Pull request', 'درخواست ادغام (Pull request)'], meaning: ['A proposal on GitHub to review one work path and bring its edits into another.', 'پیشنهادی در گیت‌هاب برای بازبینی یک مسیر و وارد کردن ویرایش‌هایش به مسیر دیگر.'] },
  { term: ['Stash', 'تغییرات موقت (Stash)'], meaning: ['A local place to set aside unfinished edits and bring them back later.', 'جایی روی همین رایانه برای کنار گذاشتن و بعداً برگرداندن ویرایش‌های نیمه‌تمام.'] },
  { term: ['Tag', 'برچسب (Tag)'], meaning: ['A stable name for a specific saved version, often used for a release.', 'نام ثابتی برای یک نسخهٔ ذخیره‌شدهٔ مشخص که اغلب برای انتشار استفاده می‌شود.'] },
];
