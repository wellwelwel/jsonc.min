import type { FormattedResult, ResultPanelProps, RunError } from '../types.ts';
import { MAX_RESULT_LENGTH } from '../constants.ts';
import { HighlightedCode } from './HighlightedCode.tsx';

const ReturnedResult = ({ text, language, truncated }: FormattedResult) => (
  <>
    <pre className='wrap-break-word whitespace-pre-wrap p-4 font-mono text-sm leading-[1.6]'>
      <HighlightedCode code={text} language={language} />
    </pre>
    {truncated ? (
      <p className='px-4 pb-4 text-muted text-xs'>
        Output truncated at {MAX_RESULT_LENGTH.toLocaleString('en-US')}{' '}
        characters.
      </p>
    ) : null}
  </>
);

const FailedResult = ({ label, message }: RunError) => (
  <div className='m-4 rounded-md border border-error/40 bg-error/[0.08] p-4 font-mono text-error text-sm'>
    <p className='font-semibold'>{label}</p>
    <p className='wrap-break-word mt-3 whitespace-pre-wrap'>{message}</p>
  </div>
);

export const ResultPanel = ({ outcome }: ResultPanelProps) => (
  <section
    aria-label='Result'
    className='min-h-0 overflow-auto border-border border-t bg-panel md:border-t-0 md:border-l'
  >
    {outcome.status === 'returned' ? (
      <ReturnedResult {...outcome.result} />
    ) : (
      <FailedResult {...outcome.error} />
    )}
  </section>
);
