import type { PlaygroundState } from '../types.ts';
import { readOptions, toOptionEntries } from './options.ts';

const SOURCE_KEY = 'jsonc.min-playground:source';
const OPTIONS_KEY = 'jsonc.min-playground:options';

const readItem = (key: string): string | null => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

export const readDraft = (): PlaygroundState | null => {
  const source = readItem(SOURCE_KEY);

  if (source === null) {
    return null;
  }

  const options = readOptions(new URLSearchParams(readItem(OPTIONS_KEY) ?? ''));

  return { source, options };
};

export const writeDraft = ({ source, options }: PlaygroundState): void => {
  try {
    sessionStorage.setItem(SOURCE_KEY, source);
    sessionStorage.setItem(
      OPTIONS_KEY,
      new URLSearchParams(toOptionEntries(options)).toString()
    );
  } catch {
    // sessionStorage throws when the browser blocks it or its quota is full.
  }
};
