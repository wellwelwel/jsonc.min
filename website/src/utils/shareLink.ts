import type { PlaygroundState } from '../types.ts';
import { readOptions, toOptionEntries } from './options.ts';

const SOURCE_PARAMETER = 'jsonc';
const COMPRESSION_FORMAT: CompressionFormat = 'deflate-raw';
const MAX_DECODED_BYTES = 1_048_576;

const toBase64Url = (bytes: Uint8Array): string =>
  btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');

const fromBase64Url = (text: string) =>
  Uint8Array.from(
    atob(text.replaceAll('-', '+').replaceAll('_', '/')),
    (character) => character.charCodeAt(0)
  );

const limitBytes = (limit: number) => {
  let total = 0;

  return new TransformStream<Uint8Array, Uint8Array>({
    transform: (chunk, controller) => {
      total += chunk.byteLength;

      if (total > limit) {
        throw new RangeError(`Decoded JSONC exceeds ${limit} bytes`);
      }

      controller.enqueue(chunk);
    },
  });
};

const encodeSource = async (source: string): Promise<string> => {
  const compressed = new Blob([source])
    .stream()
    .pipeThrough(new CompressionStream(COMPRESSION_FORMAT));
  const bytes = new Uint8Array(await new Response(compressed).arrayBuffer());

  return toBase64Url(bytes);
};

const decodeSource = (encoded: string): Promise<string> => {
  const decompressed = new Blob([fromBase64Url(encoded)])
    .stream()
    .pipeThrough(new DecompressionStream(COMPRESSION_FORMAT))
    .pipeThrough(limitBytes(MAX_DECODED_BYTES));

  return new Response(decompressed).text();
};

const decodeSourceOrNull = async (encoded: string): Promise<string | null> => {
  try {
    return await decodeSource(encoded);
  } catch {
    return null;
  }
};

export const createShareLink = async ({
  source,
  options,
}: PlaygroundState): Promise<string> => {
  const url = new URL(location.pathname, location.origin);

  url.hash = new URLSearchParams([
    [SOURCE_PARAMETER, await encodeSource(source)],
    ...toOptionEntries(options),
  ]).toString();

  return url.href;
};

export const consumeSharedState = async (): Promise<PlaygroundState | null> => {
  const parameters = new URLSearchParams(location.hash.slice(1));
  const encoded = parameters.get(SOURCE_PARAMETER);

  if (encoded === null) {
    return null;
  }

  const source = await decodeSourceOrNull(encoded);

  if (source === null) {
    return null;
  }

  history.replaceState(null, '', location.pathname + location.search);

  return { source, options: readOptions(parameters) };
};
