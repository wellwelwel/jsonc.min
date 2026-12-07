import type { PlaygroundState } from '../src/types.ts';
import { describe, it, strict } from 'poku';
import { DEFAULT_OPTIONS } from '../src/constants.ts';
import { consumeSharedState, createShareLink } from '../src/utils/shareLink.ts';

const PLAYGROUND_URL = 'https://wellwelwel.github.io/jsonc.min/';
const ONE_MEBIBYTE = 1_048_576;

const visit = (url: string) => {
  const address = new URL(url);
  const history = {
    replaceState: (_state: unknown, _unused: string, path: string) => {
      address.href = new URL(path, address.origin).href;
    },
  };

  Object.defineProperty(globalThis, 'location', {
    value: address,
    configurable: true,
  });
  Object.defineProperty(globalThis, 'history', {
    value: history,
    configurable: true,
  });
};

const linkFor = (state: PlaygroundState) => {
  visit(PLAYGROUND_URL);

  return createShareLink(state);
};

const openLink = (link: string) => {
  visit(link);

  return consumeSharedState();
};

await describe('A share link', async () => {
  await it('restores the JSONC and the options it was created with', async () => {
    const state: PlaygroundState = {
      source: '{ "name": "Mañana 🌅" } // ☕\n',
      options: { method: 'stringify', space: 4 },
    };

    const restored = await openLink(await linkFor(state));

    strict.deepStrictEqual(restored, state);
  });

  await it('carries the JSONC and only the options that differ from the defaults', async () => {
    const link = new URL(
      await linkFor({
        source: '{ "a": 1 }',
        options: { ...DEFAULT_OPTIONS, space: 4 },
      })
    );

    const parameterNames = [...new URLSearchParams(link.hash.slice(1)).keys()];

    strict.equal(`${link.origin}${link.pathname}`, PLAYGROUND_URL);
    strict.deepStrictEqual(parameterNames, ['jsonc', 'space']);
  });

  await it('leaves the address bar without the shared payload once opened', async () => {
    await openLink(
      await linkFor({ source: '{ "a": 1 }', options: DEFAULT_OPTIONS })
    );

    strict.equal(location.href, PLAYGROUND_URL);
  });
});

await describe('A share link from an untrusted source', async () => {
  const unexpectedOptions = {
    'an unknown method': 'method=constructor',
    'a space above the limit': 'space=11',
    'a negative space': 'space=-1',
    'a fractional space': 'space=1.5',
    'a hexadecimal space': 'space=0x2',
    'a space with too many digits': 'space=004',
  };

  const malformedPayloads = {
    'text that is not base64url': '%25%25%25',
    'base64url that is not compressed': 'aGVsbG8',
  };

  for (const [name, parameters] of Object.entries(unexpectedOptions)) {
    await it(`falls back to the default options for ${name}`, async () => {
      const link = await linkFor({
        source: '{ "a": 1 }',
        options: DEFAULT_OPTIONS,
      });

      const restored = await openLink(`${link}&${parameters}`);

      strict.deepStrictEqual(restored, {
        source: '{ "a": 1 }',
        options: DEFAULT_OPTIONS,
      });
    });
  }

  for (const [name, payload] of Object.entries(malformedPayloads)) {
    await it(`is ignored when it carries ${name}`, async () => {
      const restored = await openLink(`${PLAYGROUND_URL}#jsonc=${payload}`);

      strict.equal(restored, null);
    });
  }

  await it('opens a JSONC of exactly 1 MiB', async () => {
    const source = 'a'.repeat(ONE_MEBIBYTE);

    const restored = await openLink(
      await linkFor({ source, options: DEFAULT_OPTIONS })
    );

    strict.equal(restored?.source.length, ONE_MEBIBYTE);
  });

  await it('is ignored when its JSONC inflates past 1 MiB', async () => {
    const source = 'a'.repeat(ONE_MEBIBYTE + 1);

    const restored = await openLink(
      await linkFor({ source, options: DEFAULT_OPTIONS })
    );

    strict.equal(restored, null);
  });
});
