import type { PrismTheme } from 'prism-react-renderer';
import type { HighlightedCodeProps } from '../types.ts';
import { Highlight, themes } from 'prism-react-renderer';

const theme: PrismTheme = {
  ...themes.dracula,
  styles: [
    ...themes.dracula.styles,
    { types: ['number', 'boolean'], style: { color: 'rgb(189, 147, 249)' } },
  ],
};

export const HighlightedCode = ({
  code,
  language,
  lineClassName,
}: HighlightedCodeProps) => (
  <Highlight code={code} language={language} theme={theme}>
    {({ tokens, getLineProps, getTokenProps }) => (
      <>
        {tokens.map((line, lineIndex) => (
          <div
            key={lineIndex}
            {...getLineProps({ line, className: lineClassName })}
          >
            {line.map((token, tokenIndex) => (
              <span key={tokenIndex} {...getTokenProps({ token })} />
            ))}
          </div>
        ))}
      </>
    )}
  </Highlight>
);
