import type { MethodName, PlaygroundOptions } from '../types.ts';
import {
  DEFAULT_OPTIONS,
  MAX_SPACE,
  METHOD_NAMES,
  OPTION_NAMES,
} from '../constants.ts';

const KNOWN_METHODS: ReadonlySet<string> = new Set(METHOD_NAMES);
const SPACE_DIGITS = /^\d{1,2}$/;

const isMethodName = (value: string | null): value is MethodName =>
  value !== null && KNOWN_METHODS.has(value);

export const parseSpace = (text: string): number | undefined => {
  if (!SPACE_DIGITS.test(text)) {
    return undefined;
  }

  const space = Number(text);

  return space <= MAX_SPACE ? space : undefined;
};

const readMethod = (parameters: URLSearchParams): MethodName => {
  const method = parameters.get('method');

  return isMethodName(method) ? method : DEFAULT_OPTIONS.method;
};

const readSpace = (parameters: URLSearchParams): number => {
  const space = parameters.get('space');

  if (space === null) {
    return DEFAULT_OPTIONS.space;
  }

  return parseSpace(space) ?? DEFAULT_OPTIONS.space;
};

export const readOptions = (
  parameters: URLSearchParams
): PlaygroundOptions => ({
  method: readMethod(parameters),
  space: readSpace(parameters),
});

export const toOptionEntries = (
  options: PlaygroundOptions
): [string, string][] =>
  OPTION_NAMES.filter((name) => options[name] !== DEFAULT_OPTIONS[name]).map(
    (name): [string, string] => [name, String(options[name])]
  );
