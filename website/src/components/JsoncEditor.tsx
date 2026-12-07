import type { KeyboardEvent } from 'react';
import type { JsoncEditorProps } from '../types.ts';
import EditorImport from 'react-simple-code-editor';
import { SHORTCUTS } from '../constants.ts';
import { toggleLineComment } from '../utils/toggleLineComment.ts';
import { HighlightedCode } from './HighlightedCode.tsx';

const EDITOR_ID = 'jsonc-editor';
const EDITOR_PADDING = { top: 16, right: 16, bottom: 16, left: 56 };
const NUMBERED_LINE_CLASS_NAME =
  'relative [counter-increment:line] before:absolute before:right-full before:mr-4 before:select-none before:text-muted before:content-[counter(line)]';

const unwrapDefault = <T,>(value: T | { default: T }): T =>
  value !== null && typeof value === 'object' && 'default' in value
    ? value.default
    : value;

const Editor = unwrapDefault(EditorImport);

const isToggleCommentShortcut = (event: KeyboardEvent) =>
  (event.metaKey || event.ctrlKey) && event.key === SHORTCUTS.toggleComment.key;

export const JsoncEditor = ({ source, onSourceChange }: JsoncEditorProps) => {
  const toggleComment = (textarea: HTMLTextAreaElement) => {
    const edit = toggleLineComment(
      textarea.value,
      textarea.selectionStart,
      textarea.selectionEnd
    );

    onSourceChange(edit.value);
    requestAnimationFrame(() =>
      textarea.setSelectionRange(edit.selectionStart, edit.selectionEnd)
    );
  };

  const handleKeyDown = (event: KeyboardEvent<Element>) => {
    if (!isToggleCommentShortcut(event)) {
      return;
    }

    if (!(event.currentTarget instanceof HTMLTextAreaElement)) {
      return;
    }

    event.preventDefault();
    toggleComment(event.currentTarget);
  };

  return (
    <div className='min-h-0 overflow-auto bg-bg'>
      <label htmlFor={EDITOR_ID} className='sr-only'>
        JSONC
      </label>
      <Editor
        className='min-h-full font-mono text-sm leading-[1.6] [counter-reset:line] [tab-size:2]'
        textareaClassName='outline-none caret-text'
        textareaId={EDITOR_ID}
        value={source}
        onValueChange={onSourceChange}
        onKeyDown={handleKeyDown}
        highlight={(code) => (
          <HighlightedCode
            code={code}
            language='json'
            lineClassName={NUMBERED_LINE_CLASS_NAME}
          />
        )}
        padding={EDITOR_PADDING}
        spellCheck={false}
      />
    </div>
  );
};
