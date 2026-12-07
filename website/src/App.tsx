import type {
  AppProps,
  OptionChangeHandler,
  PlaygroundState,
} from './types.ts';
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Footer } from './components/Footer.tsx';
import { JsoncEditor } from './components/JsoncEditor.tsx';
import { OptionsPanel } from './components/OptionsPanel.tsx';
import { ResultPanel } from './components/ResultPanel.tsx';
import { Toolbar } from './components/Toolbar.tsx';
import { DEFAULT_OPTIONS } from './constants.ts';
import { useSharedStateNavigation } from './hooks/useSharedStateNavigation.ts';
import { useShareLink } from './hooks/useShareLink.ts';
import { writeDraft } from './utils/draft.ts';
import { runJsonc } from './utils/runJsonc.ts';

const WIDE_SCREEN_QUERY = '(min-width: 48rem)';

export const App = ({ initialState }: AppProps) => {
  const [source, setSource] = useState(initialState.source);
  const [options, setOptions] = useState(initialState.options);
  const [optionsOpen, setOptionsOpen] = useState(
    () => matchMedia(WIDE_SCREEN_QUERY).matches
  );
  const deferredSource = useDeferredValue(source);
  const deferredOptions = useDeferredValue(options);
  const outcome = useMemo(
    () => runJsonc(deferredSource, deferredOptions),
    [deferredSource, deferredOptions]
  );
  const { share, linkCopied } = useShareLink({ source, options });

  const loadState = useCallback((state: PlaygroundState) => {
    setSource(state.source);
    setOptions(state.options);
  }, []);

  const changeOption: OptionChangeHandler = (name, value) =>
    setOptions((current) => ({ ...current, [name]: value }));

  useSharedStateNavigation(loadState);

  useEffect(() => {
    writeDraft({ source, options });
  }, [source, options]);

  return (
    <div className='flex h-full flex-col'>
      <Toolbar
        optionsOpen={optionsOpen}
        onToggleOptions={() => setOptionsOpen((open) => !open)}
        onShare={share}
        linkCopied={linkCopied}
      />

      <div className='flex min-h-0 flex-1 flex-col md:flex-row'>
        {optionsOpen ? (
          <OptionsPanel
            options={options}
            onOptionChange={changeOption}
            onReset={() => setOptions(DEFAULT_OPTIONS)}
          />
        ) : null}

        <main className='grid min-h-0 min-w-0 flex-1 grid-cols-1 grid-rows-2 md:grid-cols-2 md:grid-rows-1'>
          <JsoncEditor source={source} onSourceChange={setSource} />
          <ResultPanel outcome={outcome} />
        </main>
      </div>

      <Footer />
    </div>
  );
};
