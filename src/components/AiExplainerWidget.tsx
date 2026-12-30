import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Bot, Loader2, MousePointerClick, Send, X } from 'lucide-react';
import { extractExplainLabelFromElement } from '../utils/extractExplainContext';
import {
  BoundedExplainCache,
  buildExplainCacheKey,
} from '../utils/explainCache';

interface AiExplainerWidgetProps {
  slideTitle: string;
}

export function AiExplainerWidget({ slideTitle }: AiExplainerWidgetProps) {
  const [open, setOpen] = useState(false);
  const [pickMode, setPickMode] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState('');
  const [explanation, setExplanation] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [question, setQuestion] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const clientCacheRef = useRef(new BoundedExplainCache(60, 30 * 60 * 1000));

  const requestExplanation = useCallback(
    async (opts: { selectedText?: string; userQuestion?: string; displayLabel: string }) => {
      abortRef.current?.abort();

      const selectedText = opts.selectedText ?? '';
      const userQuestion = opts.userQuestion ?? '';
      const cacheKey = buildExplainCacheKey({
        slideTitle,
        selectedText,
        question: userQuestion,
      });

      setOpen(true);
      setErrorMsg('');
      setSelectedLabel(opts.displayLabel);

      const cached = clientCacheRef.current.get(cacheKey);
      if (cached) {
        abortRef.current = null;
        setLoading(false);
        setStreaming(false);
        setExplanation(cached);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setStreaming(false);
      setExplanation('');

      try {
        const res = await fetch('/api/explain', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
          },
          signal: controller.signal,
          body: JSON.stringify({
            slideTitle,
            selectedText,
            question: userQuestion,
          }),
        });

        const contentType = res.headers.get('content-type') || '';

        if (!res.ok) {
          const errData = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(errData.error || 'Could not load an explanation right now.');
        }

        if (contentType.includes('text/event-stream') && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let accumulated = '';

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            const events = buffer.split('\n\n');
            buffer = events.pop() ?? '';

            for (const rawEvent of events) {
              const dataLine = rawEvent
                .split('\n')
                .find((line) => line.startsWith('data:'));
              if (!dataLine) continue;

              const jsonStr = dataLine.slice(5).trim();
              if (!jsonStr) continue;

              const payload = JSON.parse(jsonStr) as {
                delta?: string;
                error?: string;
                done?: boolean;
              };

              if (payload.error) {
                throw new Error(payload.error);
              }
              if (payload.delta) {
                accumulated += payload.delta;
                if (abortRef.current === controller) {
                  setLoading(false);
                  setStreaming(true);
                  setExplanation(accumulated);
                }
              }
            }
          }

          const finalText = accumulated.trim();
          if (!finalText) {
            throw new Error('No explanation returned. Please try again.');
          }
          clientCacheRef.current.set(cacheKey, finalText);
          if (abortRef.current === controller) {
            setExplanation(finalText);
          }
          return;
        }

        const data = (await res.json().catch(() => ({}))) as {
          explanation?: string;
          error?: string;
        };

        if (!data.explanation) {
          throw new Error(data.error || 'No explanation returned. Please try again.');
        }

        clientCacheRef.current.set(cacheKey, data.explanation);
        setExplanation(data.explanation);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setExplanation('');
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to reach the AI explainer right now.',
        );
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
          setStreaming(false);
        }
      }
    },
    [slideTitle],
  );

  useEffect(() => {
    if (!pickMode) {
      document.body.classList.remove('ai-pick-cursor');
      return;
    }

    document.body.classList.add('ai-pick-cursor');

    const handleCaptureClick = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target) || toggleBtnRef.current?.contains(target)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();

      const label = extractExplainLabelFromElement(e.target, slideTitle);
      setPickMode(false);
      void requestExplanation({ selectedText: label, displayLabel: label });
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPickMode(false);
      }
    };

    document.addEventListener('click', handleCaptureClick, true);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.body.classList.remove('ai-pick-cursor');
      document.removeEventListener('click', handleCaptureClick, true);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [pickMode, requestExplanation, slideTitle]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleToggleOpen = () => {
    if (open) {
      setOpen(false);
      setPickMode(false);
      return;
    }
    setOpen(true);
    if (!explanation && !loading && !errorMsg) {
      void requestExplanation({
        selectedText: slideTitle,
        displayLabel: `Slide: ${slideTitle}`,
      });
    }
  };

  const handleExplainSlide = () => {
    setPickMode(false);
    void requestExplanation({
      selectedText: slideTitle,
      displayLabel: `Slide: ${slideTitle}`,
    });
  };

  const handleAskSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;
    setQuestion('');
    setPickMode(false);
    void requestExplanation({
      selectedText: selectedLabel || slideTitle,
      userQuestion: trimmed,
      displayLabel: trimmed,
    });
  };

  return (
    <div className="fixed bottom-17 right-5 z-50 flex flex-col items-end gap-2.5 pointer-events-none">
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="AI Explainer"
          className="pointer-events-auto w-[320px] sm:w-[356px] rounded-2xl glass-card bg-white/80! border border-white/90 shadow-xl overflow-hidden text-slate-900"
        >
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200/70 bg-white/55">
            <div className="flex items-center gap-2 min-w-0">
              <Bot className="w-4 h-4 text-blue-700 shrink-0" />
              <span className="font-display text-sm font-bold text-slate-900 truncate">
                AI Explainer
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setPickMode((prev) => !prev)}
                aria-pressed={pickMode}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  pickMode
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/85 border border-slate-200 text-slate-700 hover:bg-white'
                }`}
              >
                <MousePointerClick className="w-3.5 h-3.5" />
                {pickMode ? 'Click anything…' : 'Pick item'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setPickMode(false);
                }}
                aria-label="Close AI Explainer"
                className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 flex flex-col gap-3 max-h-[260px] overflow-y-auto slim-scroll">
            {pickMode && (
              <p className="text-xs font-medium text-blue-800 bg-blue-50/90 border border-blue-200 rounded-lg px-3 py-2">
                Click any title, card, image, number, or network device on the slide to explain it in plain words.
              </p>
            )}

            {selectedLabel && !pickMode && (
              <p className="text-[11px] font-medium text-slate-500 truncate">
                Explaining: <span className="text-slate-800 font-semibold">{selectedLabel}</span>
              </p>
            )}

            {loading && !explanation ? (
              <div className="flex items-center gap-2 text-sm text-slate-600 py-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
                <span>Thinking…</span>
              </div>
            ) : errorMsg ? (
              <p className="text-xs text-red-700 bg-red-50/90 border border-red-200 rounded-lg px-3 py-2 leading-relaxed">
                {errorMsg}
              </p>
            ) : explanation ? (
              <p className="text-sm text-slate-800 leading-relaxed">
                {explanation}
                {streaming && (
                  <span
                    className="inline-block w-1.5 h-3.5 ml-1 bg-blue-600 rounded-[1px] align-middle animate-pulse"
                    aria-hidden="true"
                  />
                )}
              </p>
            ) : (
              <p className="text-sm text-slate-600 leading-relaxed">
                Click <strong>Pick item</strong> and tap anything on the slide, or ask a question below.
              </p>
            )}
          </div>

          <div className="px-3.5 py-2.5 border-t border-slate-200/70 bg-white/50 flex flex-col gap-2">
            <form onSubmit={handleAskSubmit} className="flex items-center gap-1.5">
              <label htmlFor="ai-explain-input" className="sr-only">
                Ask AI to explain something
              </label>
              <input
                id="ai-explain-input"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about any word or concept…"
                className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-white/90 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
              <button
                type="submit"
                disabled={loading || !question.trim()}
                aria-label="Send question"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white cursor-pointer disabled:cursor-not-allowed transition-colors shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
            <div className="flex items-center justify-between text-[11px]">
              <button
                type="button"
                onClick={handleExplainSlide}
                className="text-blue-700 hover:text-blue-900 font-semibold cursor-pointer whitespace-nowrap"
              >
                Explain this slide
              </button>
              <span className="text-slate-500">Click anywhere in Pick mode</span>
            </div>
          </div>
        </div>
      )}

      <button
        ref={toggleBtnRef}
        type="button"
        onClick={handleToggleOpen}
        aria-expanded={open}
        aria-label={open ? 'Close AI Explain assistant' : 'Open AI Explain assistant'}
        className={`pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer transition-all whitespace-nowrap shrink-0 shadow-md ${
          pickMode
            ? 'bg-blue-600 text-white border border-blue-700 ring-2 ring-blue-300/60'
            : 'glass-button-secondary text-slate-900 hover:text-blue-700'
        }`}
      >
        <Bot className={`w-4 h-4 shrink-0 ${pickMode ? 'text-white' : 'text-blue-700'}`} />
        <span>{pickMode ? 'Picking…' : 'AI Explain'}</span>
      </button>
    </div>
  );
}
