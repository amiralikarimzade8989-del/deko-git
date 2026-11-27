import { invoke } from '@tauri-apps/api/core';
import { open, save } from '@tauri-apps/plugin-dialog';

export const native = '__TAURI_INTERNALS__' in window;
export const call = <T>(command: string, args?: Record<string, unknown>) => invoke<T>(command, args);
export const folder = () => open({ directory: true, multiple: false });
export const file = () => open({ multiple: false });
export const saveFile = (defaultPath: string) => save({ defaultPath });

export interface Repo { path: string; bare: boolean; trusted: boolean; kind: string }
export interface Change { path: string; original: string | null; index: string; worktree: string; conflict: boolean }
export interface Status {
  branch: string | null; oid: string | null; upstream: string | null; ahead: number; behind: number;
  stashes: number; lastFetch?: number | null; state: string; files: Change[];
}
export interface Profile {
  settings: Record<string, string>;
  recent: { path: string; pinned: boolean }[];
  activity: { time: string; operation: string; success: boolean; path: string }[];
}
export interface Reply { text: string; before?: string; after?: string; base?: string }
export interface Account { login: string; name: string; email: string }
export interface Request {
  kind: string; a?: string; b?: string; text?: string; paths?: string[]; index?: number; checked?: boolean; confirmed?: boolean;
}
export const git = (path: string, request: Request) => call<Reply>('git_operation', { path, request });
export const basename = (path: string) => path.split(/[\\/]/).filter(Boolean).at(-1) ?? path;

export function failure(value: unknown): { code: string; message: string } {
  if (typeof value === 'object' && value && 'message' in value) {
    return { code: 'code' in value ? String(value.code) : 'application', message: String(value.message) };
  }
  return { code: 'application', message: String(value) };
}
