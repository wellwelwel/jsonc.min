import type {
  MethodName,
  OptionName,
  PlaygroundOptions,
  PlaygroundState,
  Shortcut,
} from './types.ts';

export const DEFAULT_SOURCE = `/* Block comments */
{
  // Line comments
  "name": "jsonc.min",
  "safe": true,
  "runtimes": ["Node.js", "Bun", "Deno", "Browser"],

  "server": {
    "host": "localhost",
    "port": 8080, // Trailing commas
  },
}
`;

export const DEFAULT_OPTIONS: PlaygroundOptions = {
  method: 'parse',
  space: 2,
};

export const DEFAULT_STATE: PlaygroundState = {
  source: DEFAULT_SOURCE,
  options: DEFAULT_OPTIONS,
};

export const OPTION_NAMES: readonly OptionName[] = ['method', 'space'];

export const METHOD_NAMES: readonly MethodName[] = [
  'parse',
  'stringify',
  'minify',
  'toJSON',
];

export const MAX_SPACE = 10;

export const MAX_RESULT_LENGTH = 100_000;

export const SHORTCUTS = {
  toggleComment: { label: 'Toggle comment', key: '/' },
} satisfies Record<string, Shortcut>;
