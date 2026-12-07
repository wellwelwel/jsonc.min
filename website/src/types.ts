import type { JSONC } from 'jsonc.min';

export type MethodName = keyof typeof JSONC;

export type PlaygroundOptions = {
  method: MethodName;
  space: number;
};

export type OptionName = keyof PlaygroundOptions;

export type PlaygroundState = {
  source: string;
  options: PlaygroundOptions;
};

export type CodeLanguage = 'json' | 'javascript';

export type FormattedResult = {
  text: string;
  language: CodeLanguage;
  truncated: boolean;
};

export type ResultEntry = {
  key: string | undefined;
  value: unknown;
};

export type BracketPair = [open: string, close: string];

export type Brackets = {
  empty: string;
  block: BracketPair;
  inline: BracketPair;
};

export type RunError = {
  label: string;
  message: string;
};

export type RunOutcome =
  | { status: 'returned'; result: FormattedResult }
  | { status: 'failed'; error: RunError };

export type Shortcut = {
  label: string;
  key: string;
};

export type TextEdit = {
  value: string;
  selectionStart: number;
  selectionEnd: number;
};

export type AppProps = {
  initialState: PlaygroundState;
};

export type ToolbarProps = {
  optionsOpen: boolean;
  onToggleOptions: () => void;
  onShare: () => void;
  linkCopied: boolean;
};

export type OptionChangeHandler = <Name extends OptionName>(
  name: Name,
  value: PlaygroundOptions[Name]
) => void;

export type OptionsPanelProps = {
  options: PlaygroundOptions;
  onOptionChange: OptionChangeHandler;
  onReset: () => void;
};

export type MethodChoiceProps = {
  method: MethodName;
  description: string;
  checked: boolean;
  onSelect: () => void;
};

export type SpaceFieldProps = {
  value: number;
  disabled: boolean;
  onChange: (space: number) => void;
};

export type HighlightedCodeProps = {
  code: string;
  language: CodeLanguage;
  lineClassName?: string;
};

export type JsoncEditorProps = {
  source: string;
  onSourceChange: (source: string) => void;
};

export type ResultPanelProps = {
  outcome: RunOutcome;
};
