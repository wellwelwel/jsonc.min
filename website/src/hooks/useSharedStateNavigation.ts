import type { PlaygroundState } from '../types.ts';
import { useEffect } from 'react';
import { consumeSharedState } from '../utils/shareLink.ts';

export const useSharedStateNavigation = (
  onSharedState: (state: PlaygroundState) => void
) => {
  useEffect(() => {
    const loadSharedState = async () => {
      const sharedState = await consumeSharedState();

      if (sharedState !== null) {
        onSharedState(sharedState);
      }
    };

    globalThis.addEventListener('hashchange', loadSharedState);

    return () => globalThis.removeEventListener('hashchange', loadSharedState);
  }, [onSharedState]);
};
