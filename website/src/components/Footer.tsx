import { SHORTCUTS } from '../constants.ts';
import { GitHubIcon } from './icons.tsx';

const isMac = /Mac|iP(?:hone|ad|od)/.test(navigator.platform);
const modifier = isMac ? '⌘' : 'Ctrl';

const displayKey = (key: string) =>
  key.length === 1 ? key.toUpperCase() : key;

const linkClassName = 'text-text underline-offset-2 hover:underline';

export const Footer = () => (
  <footer className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-border border-t bg-panel px-4 py-2 text-muted text-xs'>
    <div className='flex flex-wrap items-center gap-x-4 gap-y-1'>
      {Object.values(SHORTCUTS).map((shortcut) => (
        <span key={shortcut.label} className='flex items-center gap-1.5'>
          <span>{shortcut.label}</span>
          <span className='flex items-center gap-1'>
            {[modifier, displayKey(shortcut.key)].map((key) => (
              <kbd
                key={key}
                className='rounded border border-border bg-bg px-1.5 py-0.5 font-mono text-[11px] text-text'
              >
                {key}
              </kbd>
            ))}
          </span>
        </span>
      ))}
    </div>

    <div className='flex items-center gap-1.5'>
      <span>
        Made by{' '}
        <a
          href='https://github.com/wellwelwel'
          target='_blank'
          rel='noreferrer'
          className={linkClassName}
        >
          Weslley Araújo
        </a>
      </span>
      <span aria-hidden='true'>·</span>
      <a
        href='https://github.com/wellwelwel/jsonc.min'
        target='_blank'
        rel='noreferrer'
        aria-label='jsonc.min on GitHub'
        className={`flex items-center gap-1 ${linkClassName}`}
      >
        <GitHubIcon />
      </a>
    </div>
  </footer>
);
