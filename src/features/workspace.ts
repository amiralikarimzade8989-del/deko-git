import { useCallback, useEffect, useRef, useState } from 'react';
import { call, failure, git, native, type Profile, type Repo, type Request, type Status } from '../api';

export type Tab = Repo & { status?: Status; marker: number; loading?: boolean; error?: unknown };
export const emptyProfile: Profile = { settings: {}, recent: [], activity: [] };

export function useWorkspace() {
  const [profile, setProfile] = useState(emptyProfile);
  const [loaded, setLoaded] = useState(!native);
  const [version, setVersion] = useState('');
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [path, setPath] = useState<string>();
  const [notice, setNotice] = useState<{ error?: boolean; text: string }>();
  const busy = useRef(new Set<string>());
  const report = useCallback((error: unknown) => {
    const info = failure(error);
    setNotice({ error: true, text: info.message });
  }, []);
  const reload = useCallback(async () => {
    if (native) setProfile(await call<Profile>('profile'));
  }, []);
  const preference = useCallback(async (key: string, value: string) => {
    if (native) await call('setting', { key, value });
    setProfile(old => ({ ...old, settings: { ...old.settings, [key]: value } }));
  }, []);
  const update = useCallback((path: string, change: Partial<Tab>) => {
    setTabs(old => old.map(tab => tab.path === path ? { ...tab, ...change } : tab));
  }, []);
  const refresh = useCallback(async (key: string, marker?: number) => {
    try {
      const status = await call<Status>('status', { path: key });
      update(key, { status, error: undefined, ...(marker === undefined ? {} : { marker }) });
    } catch (e) { update(key, { error: e }); }
  }, [update]);

  useEffect(() => {
    if (!native) return;
    let live = true;
    Promise.allSettled([call<Profile>('profile'), call<string>('git_info')]).then(async ([p, v]) => {
      if (!live) return;
      if (v.status === 'fulfilled') setVersion(v.value);
      if (p.status === 'rejected') { report(p.reason); setLoaded(true); return; }
      setProfile(p.value);
      if (v.status === 'fulfilled') {
        try {
          const saved: unknown = JSON.parse(p.value.settings.tabs || '[]');
          if (Array.isArray(saved)) {
            const reopened = await Promise.allSettled(saved.filter(path => typeof path === 'string').slice(0, 40).map(path => call<Repo>('project', { request: { mode: 'open', folder: path } })));
            if (live) setTabs(reopened.flatMap(r => r.status === 'fulfilled' ? [{ ...r.value, marker: 0 }] : []));
          }
        } catch { /* Malformed local tab order can be replaced on the next open. */ }
      }
      if (live) setLoaded(true);
    });
    return () => { live = false; };
  }, [report]);

  const tabPaths = JSON.stringify(tabs.map(tab => tab.path));
  useEffect(() => {
    if (loaded && native && tabPaths !== (profile.settings.tabs ?? '[]')) {
      void preference('tabs', tabPaths).catch(report);
    }
  }, [loaded, tabPaths, preference, profile.settings.onboarded, profile.settings.tabs, report]);

  const add = useCallback((repo: Repo) => {
    setTabs(old => old.some(tab => tab.path === repo.path) ? old : [...old, { ...repo, marker: 0 }]);
    setPath(repo.path);
    void reload().catch(report);
    if (repo.trusted) void refresh(repo.path);
  }, [refresh, reload, report]);

  const open = useCallback(async (folder: string) => {
    add(await call<Repo>('project', { request: { mode: 'open', folder } }));
  }, [add]);

  const remove = (key: string) => {
    if (busy.current.has(key)) return;
    const index = tabs.findIndex(tab => tab.path === key);
    const next = tabs.filter(tab => tab.path !== key);
    setTabs(next);
    if (path === key) setPath(next[Math.min(index, next.length - 1)]?.path);
  };

  const trust = async (tab: Tab, enabled: boolean) => {
    try {
      await call('trust', { path: tab.path, enabled });
      update(tab.path, { trusted: enabled, ...(enabled ? {} : { status: undefined }) });
      if (enabled) await refresh(tab.path);
    } catch (e) { report(e); }
  };

  const perform = async (tab: Tab, request: Request, onError?: (info: ReturnType<typeof failure>) => void) => {
    if (busy.current.has(tab.path)) return false;
    busy.current.add(tab.path);
    update(tab.path, { loading: true });
    setNotice(undefined);
    let errorAfterRefresh: ReturnType<typeof failure> | undefined;
    try {
      const reply = await git(tab.path, request);
      setNotice({ text: reply.text.trim() || '✓' });
      return true;
    } catch (e) { report(e); if (onError) errorAfterRefresh = failure(e); return false; }
    finally {
      await refresh(tab.path, tab.marker + 1);
      update(tab.path, { loading: false });
      busy.current.delete(tab.path);
      if (errorAfterRefresh) onError?.(errorAfterRefresh);
      void reload().catch(report);
    }
  };

  return { profile, loaded, version, tabs, path, tab: tabs.find(tab => tab.path === path), setPath, notice, setNotice,
    report, reload, preference, add, open, remove, refresh, trust, perform };
}
