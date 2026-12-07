import { describe, it, strict } from 'poku';
import { toggleLineComment } from '../src/utils/toggleLineComment.ts';

const toggleAll = (value: string) =>
  toggleLineComment(value, 0, value.length).value;

describe('Toggling a comment', () => {
  const commentedLines = {
    'a space after the marker': '// "a": 1',
    'no space after the marker': '//"a": 1',
  };

  it('comments the line the caret is on and keeps the caret on the same character', () => {
    const edit = toggleLineComment('{\n  "a": 1\n}', 4, 4);

    strict.deepStrictEqual(edit, {
      value: '{\n  // "a": 1\n}',
      selectionStart: 7,
      selectionEnd: 7,
    });
  });

  for (const [name, line] of Object.entries(commentedLines)) {
    it(`uncomments a line with ${name}`, () =>
      strict.equal(toggleAll(line), '"a": 1'));
  }

  it('uncomments the selected lines when every one of them is commented, keeping their indentation', () =>
    strict.equal(toggleAll('// "a": 1,\n  // "b": 2'), '"a": 1,\n  "b": 2'));

  it('comments every selected line when one of them is not commented, skipping blank lines', () =>
    strict.equal(
      toggleAll('"a": 1,\n\n// "b": 2'),
      '// "a": 1,\n\n// // "b": 2'
    ));
});
