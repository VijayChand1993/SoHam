import { AlertTriangle, LoaderCircle, RotateCcw, Sparkles } from "lucide-react";

import { BirthPredictionsResponse } from "../../../../api/kpClient";

export function BirthPredictionSummary({
  error = "",
  isLoading = false,
  metadata,
  onRetry,
  overview
}: {
  error?: string;
  isLoading?: boolean;
  metadata?: BirthPredictionsResponse["metadata"];
  onRetry?: () => void;
  overview?: BirthPredictionsResponse["overview"];
}) {
  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/94 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f0e2ff] text-[#5a22c8]">
            <Sparkles aria-hidden className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[20px] font-extrabold leading-tight text-[#100943]">
              {overview?.title ?? "Birth Chart Predictions"}
            </h2>
            <p className="mt-2 max-w-4xl text-[14px] font-medium leading-6 text-[#25185d]">
              {overview?.summary ??
                "Detailed life area predictions will appear here once the birth chart reading is generated."}
            </p>
          </div>
        </div>
        {metadata ? (
          <span className="rounded-lg border border-[#d7c8f3] bg-[#faf6ff] px-3 py-1 text-[12px] font-extrabold text-[#5a22c8]">
            {metadata.model}
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#dccff0] bg-[#fbf9ff] px-3 py-2 text-[13px] font-semibold text-[#5a22c8]">
          <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />
          Generating birth chart predictions...
        </div>
      ) : null}

      {error ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#f4c7c7] bg-[#fff7f7] px-3 py-2 text-[13px] font-semibold text-[#9f1239]">
          <div className="flex min-w-0 items-start gap-2">
            <AlertTriangle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          {onRetry ? (
            <button
              className="inline-flex items-center gap-2 rounded-lg border border-[#efb9b9] bg-white px-3 py-1.5 text-[12px] font-extrabold text-[#9f1239] transition hover:bg-[#fff1f1]"
              disabled={isLoading}
              onClick={onRetry}
              type="button"
            >
              <RotateCcw aria-hidden className="h-3.5 w-3.5" />
              Retry
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
