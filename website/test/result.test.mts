import { describe, it, strict } from 'poku';
import { formatJson, formatValue } from '../src/utils/formatResult.ts';

const LIMIT = 1000;

const textOf = (value: unknown) => formatValue(value, LIMIT).text;

const nest = (depth: number) =>
  Array.from({ length: depth }).reduce<unknown>((inner) => [inner], 1);

describe('The parsed value shows what JSON text would hide', () => {
  const values = {
    'negative zero': [-0, '-0'],
    null: [null, 'null'],
    'a string with quotes': ['say "hi"', '"say \\"hi\\""'],
  };

  for (const [name, [value, expected]] of Object.entries(values)) {
    it(`as ${name}`, () => strict.equal(textOf(value), expected));
  }
});

describe('The parsed value shows invisible characters as escapes', () => {
  const characters = {
    'a right-to-left override': ['\u202e', '"\\u202e"'],
    'a zero-width space': ['\u200b', '"\\u200b"'],
    'a byte order mark': ['\ufeff', '"\\ufeff"'],
    'a next line': ['\u0085', '"\\u0085"'],
    'a line separator': ['\u2028', '"\\u2028"'],
    'an escape': ['\u001b', '"\\u001b"'],
    'a null character': ['\u0000', '"\\u0000"'],
  };

  for (const [name, [character, expected]] of Object.entries(characters)) {
    it(`such as ${name} in a value`, () =>
      strict.equal(textOf(character), expected));
  }

  it('in a key', () =>
    strict.equal(textOf({ 'a\u200bb': 1 }), '{ "a\\u200bb": 1 }'));
});

describe('The parsed value writes keys as an object literal reads them', () => {
  it('quoting keys that are not identifiers and marking an own __proto__', () => {
    const value = {
      plain: 1,
      'two words': 2,
      '': 3,
      ...JSON.parse('{ "__proto__": 4 }'),
    };

    strict.equal(
      textOf(value),
      `{ plain: 1, "two words": 2, "": 3, ['__proto__']: 4 }`
    );
  });
});

describe('The parsed value layout', () => {
  it('keeps short scalar collections on one line and indents nested ones', () => {
    const value = {
      server: {
        host: 'localhost',
        port: 8080,
        tags: ['web', 'production'],
      },
      empty: {},
      list: [],
    };

    strict.equal(
      textOf(value),
      `{
  server: {
    host: "localhost",
    port: 8080,
    tags: ["web", "production"]
  },
  empty: {},
  list: []
}`
    );
  });
});

describe('The parsed value size', () => {
  const oversizedValues = {
    'a long list': Array.from({ length: 10_000 }, () => 'x'),
    'a long string': 'x'.repeat(10_000),
    'a deeply nested list': nest(100_000),
  };

  for (const [name, value] of Object.entries(oversizedValues)) {
    it(`stops at the limit and says so for ${name}`, () => {
      const { text, truncated } = formatValue(value, 100);

      strict.equal(text.length, 100);
      strict.equal(truncated, true);
    });
  }

  it('shows a value that fits the limit exactly in full', () => {
    const { text, truncated } = formatValue([1, 2], 6);

    strict.equal(text, '[1, 2]');
    strict.equal(truncated, false);
  });
});

describe('The JSON text size', () => {
  it('stops at the limit and says so', () => {
    const { text, truncated } = formatJson('{"a":1}', 4);

    strict.equal(text, '{"a"');
    strict.equal(truncated, true);
  });

  it('shows text that fits the limit exactly in full', () => {
    const { text, truncated } = formatJson('{"a":1}', 7);

    strict.equal(text, '{"a":1}');
    strict.equal(truncated, false);
  });
});
