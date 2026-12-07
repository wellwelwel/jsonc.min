import type { PlaygroundState } from '../types.ts';
import { useEffect, useState } from 'react';
import { copyToClipboard } from '../utils/clipboard.ts';
import { createShareLink } from '../utils/shareLink.ts';

const COPIED_FEEDBACK_DURATION = 2000;

export const useShareLink = (state: PlaygroundState) => {
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    if (!linkCopied) {
      return;
    }

    const timeout = setTimeout(
      () => setLinkCopied(false),
      COPIED_FEEDBACK_DURATION
    );

    return () => clearTimeout(timeout);
  }, [linkCopied]);

  const share = async () => {
    const link = createShareLink(state);

    if (await copyToClipboard(link)) {
      setLinkCopied(true);
      return;
    }

    globalThis.prompt('Copy the share link:', await link);
  };

  return { share, linkCopied };
};
