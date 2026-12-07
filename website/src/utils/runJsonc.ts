import type {
  FormattedResult,
  MethodName,
  PlaygroundOptions,
  RunError,
  RunOutcome,
} from '../types.ts';
import { JSONC } from 'jsonc.min';
import { MAX_RESULT_LENGTH } from '../constants.ts';
import { formatJson, formatValue } from './formatResult.ts';

const runners: Record<
  MethodName,
  (source: string, options: PlaygroundOptions) => FormattedResult
> = {
  parse: (source) => formatValue(JSONC.parse(source), MAX_RESULT_LENGTH),
  stringify: (source, { space }) =>
    formatJson(JSONC.stringify(source, null, space), MAX_RESULT_LENGTH),
  minify: (source) => formatJson(JSONC.minify(source), MAX_RESULT_LENGTH),
  toJSON: (source) => formatJson(JSONC.toJSON(source), MAX_RESULT_LENGTH),
};

const describeError = (error: unknown): RunError =>
  error instanceof Error
    ? { label: error.name, message: error.message }
    : { label: 'Error', message: String(error) };

export const runJsonc = (
  source: string,
  options: PlaygroundOptions
): RunOutcome => {
  try {
    return {
      status: 'returned',
      result: runners[options.method](source, options),
    };
  } catch (error) {
    return { status: 'failed', error: describeError(error) };
  }
};
