import { Clipboard, LoaderCircle, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";

import { RulingPlanetsTable } from "./RulingPlanetsTable";
import { formatRulingPlanetText } from "./rulingPlanetUtils";
import { RulingPlanetsModalProps } from "./types";

export function RulingPlanetsModal({
  actionLabel = "Today's Prediction",
  emptyHelper,
  isResultLoading,
  items,
  onClose,
  onAction,
  result,
  resultContent,
  resultError,
  resultEyebrow = "Daily Guidance",
  resultTitle = "Today's Prediction",
  title = "Ruling Planets"
}: RulingPlanetsModalProps) {
  const [copyStatus, setCopyStatus] = useState("");
  const copyStatusTimeoutRef = useRef<number | null>(null);
  const isResultDone = Boolean(result);

  useEffect(() => {
    return () => {
      if (copyStatusTimeoutRef.current !== null) {
        window.clearTimeout(copyStatusTimeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (copyStatusTimeoutRef.current !== null) {
      window.clearTimeout(copyStatusTimeoutRef.current);
    }

    try {
      await navigator.clipboard.writeText(
        formatRulingPlanetText(items, result, resultTitle)
      );
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Copy failed");
    }

    copyStatusTimeoutRef.current = window.setTimeout(() => {
      setCopyStatus("");
      copyStatusTimeoutRef.current = null;
    }, 1800);
  };

  return createPortal(
    <div className="fixed inset-0 z-1000 grid place-items-center bg-[#100943]/48 px-4 py-4 backdrop-blur-sm">
      <section className="flex max-h-[calc(100vh-32px)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#cfc6dc] bg-white shadow-[0_24px_70px_rgba(16,9,67,0.28)]">
        <div className="shrink-0 border-b border-[#eee8f4] px-6 pb-4 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-[24px] font-extrabold tracking-[-0.01em] text-[#171035]">
                  {title}
                </h2>
                <button
                  aria-label="Copy ruling planets"
                  className="grid h-10 w-10 place-items-center rounded-xl border border-[#c7bfd3] bg-white text-[#274968] hover:bg-[#f5f1fa]"
                  title="Copy ruling planets"
                  type="button"
                  onClick={handleCopy}
                >
                  <Clipboard aria-hidden="true" className="h-5 w-5" />
                </button>
                {copyStatus ? (
                  <span className="text-[13px] font-bold text-[#4b2a8a]">{copyStatus}</span>
                ) : null}
              </div>
              <p className="mt-1 text-[15px] font-semibold text-[#6a6078]">
                Retrograde planets are marked with *
              </p>
            </div>
            <button
              aria-label="Close ruling planets"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#c7bfd3] bg-white text-[#171035] hover:bg-[#f5f1fa]"
              type="button"
              onClick={onClose}
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-5">
          <RulingPlanetsTable items={items} />

          {!result && emptyHelper ? (
            <p className="mt-4 rounded-xl border border-[#e7dcf5] bg-[#fbf8ff] px-4 py-3 text-[14px] font-semibold leading-6 text-[#51486a]">
              {emptyHelper}
            </p>
          ) : null}

          <button
            className="mt-5 flex min-h-11 items-center gap-2 rounded-xl bg-[#274968] px-5 text-[16px] font-extrabold text-white shadow-[0_10px_24px_rgba(39,73,104,0.22)] disabled:cursor-default disabled:opacity-70"
            disabled={isResultLoading || isResultDone || !items.length}
            type="button"
            onClick={onAction}
          >
            {isResultLoading ? (
              <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />
            ) : (
              <Sparkles aria-hidden="true" className="h-5 w-5" />
            )}
            {actionLabel}
          </button>

          {resultError ? (
            <div className="mt-4 rounded-xl border border-[#f0c9c2] bg-[#fff3f0] px-4 py-3 text-[14px] font-semibold text-[#b83a2b]">
              {resultError}
            </div>
          ) : null}

          {result ? (
            <div className="mt-4 overflow-hidden rounded-2xl border border-[#ded6e8] bg-white shadow-[0_10px_28px_rgba(30,20,61,0.08)]">
              <div className="border-b border-[#eee8f4] bg-[#f7f2fc] px-5 py-4">
                <div className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#5b21b6]">
                  <Sparkles aria-hidden="true" className="h-4 w-4" />
                  {resultEyebrow}
                </div>
                <h3 className="mt-1 text-[20px] font-extrabold leading-tight tracking-[-0.01em] text-[#171035]">
                  {resultTitle}
                </h3>
              </div>
              <div className="px-5 py-4">
                {resultContent ?? (
                  <ReactMarkdown
                    components={{
                      h1: ({ children }) => (
                        <h4 className="mb-2 mt-5 border-t border-[#eee8f4] pt-4 text-[17px] font-extrabold text-[#171035] first:mt-0 first:border-t-0 first:pt-0">
                          {children}
                        </h4>
                      ),
                      h2: ({ children }) => (
                        <h4 className="mb-2 mt-5 border-t border-[#eee8f4] pt-4 text-[17px] font-extrabold text-[#171035] first:mt-0 first:border-t-0 first:pt-0">
                          {children}
                        </h4>
                      ),
                      h3: ({ children }) => (
                        <h4 className="mb-2 mt-5 border-t border-[#eee8f4] pt-4 text-[15px] font-extrabold uppercase tracking-[0.03em] text-[#4b2a8a] first:mt-0 first:border-t-0 first:pt-0">
                          {children}
                        </h4>
                      ),
                      p: ({ children }) => (
                        <p className="mb-3 text-[15px] font-medium leading-7 text-[#2f2942] last:mb-0">
                          {children}
                        </p>
                      ),
                      ul: ({ children }) => (
                        <ul className="mb-3 grid gap-2 pl-0 last:mb-0">
                          {children}
                        </ul>
                      ),
                      ol: ({ children }) => (
                        <ol className="mb-3 list-decimal space-y-2 pl-5 text-[#2f2942] last:mb-0">
                          {children}
                        </ol>
                      ),
                      li: ({ children }) => (
                        <li className="rounded-xl border border-[#eee8f4] bg-[#fbf9fd] px-3 py-2 text-[14px] font-semibold leading-6 text-[#2f2942]">
                          {children}
                        </li>
                      ),
                      strong: ({ children }) => (
                        <strong className="font-extrabold text-[#171035]">
                          {children}
                        </strong>
                      )
                    }}
                  >
                    {result}
                  </ReactMarkdown>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>,
    document.body
  );
}
