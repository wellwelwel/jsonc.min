import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { DEFAULT_STATE } from './constants.ts';
import { readDraft } from './utils/draft.ts';
import { consumeSharedState } from './utils/shareLink.ts';
import './assets/index.css';

const root = document.querySelector('#root');

if (root === null) {
  throw new Error(
    'The playground has nowhere to render: index.html must contain an element with the id "root".'
  );
}

const initialState =
  (await consumeSharedState()) ?? readDraft() ?? DEFAULT_STATE;

createRoot(root).render(
  <StrictMode>
    <App initialState={initialState} />
  </StrictMode>
);
