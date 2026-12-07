import type {
  MethodChoiceProps,
  MethodName,
  OptionsPanelProps,
  SpaceFieldProps,
} from '../types.ts';
import { useState } from 'react';
import { MAX_SPACE, METHOD_NAMES } from '../constants.ts';
import { parseSpace, toOptionEntries } from '../utils/options.ts';

const METHOD_DESCRIPTIONS: Record<MethodName, string> = {
  parse: 'Reads JSONC into a JavaScript value.',
  stringify: 'Rewrites JSONC as indented JSON.',
  minify: 'Rewrites JSONC as compact JSON.',
  toJSON: 'Removes comments and trailing commas.',
};

const SPACE_ID = 'option-space';

const sectionTitleClassName =
  'mb-3 text-xs font-semibold uppercase tracking-wider text-muted';
const descriptionClassName = 'text-xs text-muted';

const MethodChoice = ({
  method,
  description,
  checked,
  onSelect,
}: MethodChoiceProps) => {
  const id = `option-${method}`;

  return (
    <div className='flex items-start gap-2'>
      <input
        id={id}
        type='radio'
        name='method'
        className='mt-1 cursor-pointer accent-accent'
        checked={checked}
        aria-describedby={`${id}-description`}
        onChange={onSelect}
      />
      <div className='flex flex-col'>
        <label htmlFor={id} className='cursor-pointer'>
          <code>{method}</code>
        </label>
        <span id={`${id}-description`} className={descriptionClassName}>
          {description}
        </span>
      </div>
    </div>
  );
};

const SpaceField = ({ value, disabled, onChange }: SpaceFieldProps) => {
  const [text, setText] = useState(String(value));
  const [shownValue, setShownValue] = useState(value);

  if (shownValue !== value) {
    setShownValue(value);
    setText(String(value));
  }

  const handleChange = (nextText: string) => {
    const space = parseSpace(nextText);

    setText(nextText);

    if (space !== undefined) {
      onChange(space);
    }
  };

  return (
    <div className='flex flex-col gap-1'>
      <div className='flex items-center justify-between gap-2'>
        <label htmlFor={SPACE_ID}>
          <code>space</code>
        </label>
        <input
          id={SPACE_ID}
          type='number'
          inputMode='numeric'
          min={0}
          max={MAX_SPACE}
          step={1}
          value={text}
          disabled={disabled}
          aria-invalid={parseSpace(text) === undefined}
          aria-describedby={`${SPACE_ID}-description`}
          className='w-20 rounded-md border border-border bg-bg px-2 py-1 font-mono text-sm text-text outline-none focus:border-accent disabled:opacity-40 aria-invalid:border-error'
          onChange={(event) => handleChange(event.target.value)}
          onBlur={() => setText(String(value))}
        />
      </div>
      <span id={`${SPACE_ID}-description`} className={descriptionClassName}>
        How many spaces <code>stringify</code> indents each level with: from 0
        to {MAX_SPACE}.
      </span>
    </div>
  );
};

export const OptionsPanel = ({
  options,
  onOptionChange,
  onReset,
}: OptionsPanelProps) => (
  <aside
    aria-label='Options'
    className='flex shrink-0 flex-col gap-6 overflow-y-auto border-border border-b bg-panel p-4 text-sm md:w-64 md:border-r md:border-b-0'
  >
    <fieldset className='flex flex-col gap-3'>
      <legend className={sectionTitleClassName}>Method</legend>
      {METHOD_NAMES.map((method) => (
        <MethodChoice
          key={method}
          method={method}
          description={METHOD_DESCRIPTIONS[method]}
          checked={options.method === method}
          onSelect={() => onOptionChange('method', method)}
        />
      ))}
    </fieldset>

    <fieldset className='flex flex-col gap-3'>
      <legend className={sectionTitleClassName}>Options</legend>
      <SpaceField
        value={options.space}
        disabled={options.method !== 'stringify'}
        onChange={(space) => onOptionChange('space', space)}
      />
    </fieldset>

    <button
      type='button'
      className='cursor-pointer self-start rounded-md border border-border px-3 py-1 font-semibold text-text text-xs transition hover:brightness-110 aria-disabled:cursor-default aria-disabled:opacity-40'
      aria-disabled={toOptionEntries(options).length === 0}
      onClick={onReset}
    >
      Reset options
    </button>
  </aside>
);
