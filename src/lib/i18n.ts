import en from '../../locales/en/common.json';
import ar from '../../locales/ar/common.json';

export type Lang = 'en' | 'ar';

export const DICTS = { en, ar } as const;

export type Dict = typeof en;

export function getString(dict: Dict, path: string): string {
  const parts = path.split('.');
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return path;
    }
  }
  return typeof current === 'string' ? current : path;
}
