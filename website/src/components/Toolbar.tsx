import type { ToolbarProps } from '../types.ts';
import { LinkIcon, OptionsIcon } from './icons.tsx';

const buttonClassName =
  'inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-md border bg-transparent text-sm font-semibold cursor-pointer transition hover:brightness-110';
const idleButtonClassName = `${buttonClassName} border-border text-text`;
const activeButtonClassName = `${buttonClassName} border-accent text-accent`;

export const Toolbar = ({
  optionsOpen,
  onToggleOptions,
  onShare,
  linkCopied,
}: ToolbarProps) => (
  <header className='flex items-center justify-between gap-4 border-border border-b bg-panel px-4 py-2.5'>
    <div className='flex items-center gap-3'>
      <button
        type='button'
        className={optionsOpen ? activeButtonClassName : idleButtonClassName}
        aria-expanded={optionsOpen}
        onClick={onToggleOptions}
      >
        <OptionsIcon />
        Options
      </button>
      <span className='font-semibold tracking-[0.2px]'>
        jsonc.min <span className='font-normal text-muted'>Playground</span>
      </span>
    </div>
    <button
      type='button'
      className={`${idleButtonClassName} min-w-28`}
      onClick={onShare}
    >
      <LinkIcon />
      {linkCopied ? 'Copied!' : 'Share'}
    </button>
  </header>
);
