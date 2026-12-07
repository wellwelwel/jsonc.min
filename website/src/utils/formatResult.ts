import type {
  BracketPair,
  Brackets,
  FormattedResult,
  ResultEntry,
} from '../types.ts';

const LIST_BRACKETS: Brackets = {
  empty: '[]',
  block: ['[', ']'],
  inline: ['[', ']'],
};
const OBJECT_BRACKETS: Brackets = {
  empty: '{}',
  block: ['{', '}'],
  inline: ['{ ', ' }'],
};
const INDENTATION = '  ';
const MAX_INLINE_LENGTH = 60;
const MAX_INLINE_ENTRIES = MAX_INLINE_LENGTH / 3;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
const INVISIBLE_CHARACTERS =
  /[\u007f-\u009f\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/g;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isList = (value: unknown): value is readonly unknown[] =>
  Array.isArray(value);

const escapeInvisible = (character: string) =>
  `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`;

const quote = (text: string) =>
  JSON.stringify(text).replace(INVISIBLE_CHARACTERS, escapeInvisible);

const formatKey = (key: string) => {
  if (key === '__proto__') {
    return "['__proto__']";
  }

  return IDENTIFIER.test(key) ? key : quote(key);
};

const describeScalar = (value: unknown): string => {
  if (typeof value === 'string') {
    return quote(value);
  }

  return Object.is(value, -0) ? '-0' : String(value);
};

const entriesOf = (collection: Record<string, unknown>): ResultEntry[] =>
  isList(collection)
    ? collection.map((value) => ({ key: undefined, value }))
    : Object.keys(collection).map((key) => ({
        key: formatKey(key),
        value: collection[key],
      }));

const inlineLength = (entries: ResultEntry[], scalars: string[]) =>
  entries.reduce(
    (total, entry, index) =>
      total + (entry.key?.length ?? 0) + scalars[index].length + 2,
    0
  );

const describeInline = (entries: ResultEntry[]): string[] | undefined => {
  if (entries.length > MAX_INLINE_ENTRIES) {
    return undefined;
  }

  if (entries.some((entry) => isRecord(entry.value))) {
    return undefined;
  }

  const scalars = entries.map((entry) => describeScalar(entry.value));

  return inlineLength(entries, scalars) <= MAX_INLINE_LENGTH
    ? scalars
    : undefined;
};

export const formatValue = (value: unknown, limit: number): FormattedResult => {
  let text = '';
  let truncated = false;

  const write = (chunk: string) => {
    if (truncated) {
      return;
    }

    const visible = chunk.slice(0, limit - text.length);

    truncated = visible.length < chunk.length;
    text += visible;
  };

  const writeKey = (key: string | undefined) => {
    if (key !== undefined) {
      write(`${key}: `);
    }
  };

  const writeInline = (
    entries: ResultEntry[],
    scalars: string[],
    [open, close]: BracketPair
  ) => {
    write(open);

    for (const [index, entry] of entries.entries()) {
      if (index > 0) {
        write(', ');
      }

      writeKey(entry.key);
      write(scalars[index]);
    }

    write(close);
  };

  const writeBlock = (
    entries: ResultEntry[],
    [open, close]: BracketPair,
    indentation: string
  ) => {
    const innerIndentation = indentation + INDENTATION;

    write(open);

    for (const [index, entry] of entries.entries()) {
      if (truncated) {
        return;
      }

      write(`${index > 0 ? ',' : ''}\n${innerIndentation}`);
      writeKey(entry.key);
      writeValue(entry.value, innerIndentation);
    }

    write(`\n${indentation}${close}`);
  };

  const writeCollection = (
    collection: Record<string, unknown>,
    indentation: string
  ) => {
    const brackets = isList(collection) ? LIST_BRACKETS : OBJECT_BRACKETS;
    const entries = entriesOf(collection);

    if (entries.length === 0) {
      write(brackets.empty);
      return;
    }

    const scalars = describeInline(entries);

    if (scalars === undefined) {
      writeBlock(entries, brackets.block, indentation);
      return;
    }

    writeInline(entries, scalars, brackets.inline);
  };

  const writeValue = (current: unknown, indentation: string): void => {
    if (truncated) {
      return;
    }

    if (isRecord(current)) {
      writeCollection(current, indentation);
      return;
    }

    write(describeScalar(current));
  };

  writeValue(value, '');

  return { text, language: 'javascript', truncated };
};

export const formatJson = (json: string, limit: number): FormattedResult => ({
  text: json.slice(0, limit),
  language: 'json',
  truncated: json.length > limit,
});
