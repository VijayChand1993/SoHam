import { LoaderCircle, Sparkles, X } from "lucide-react";
import { createPortal } from "react-dom";

import { HousePredictionResult } from "./HousePredictionResult";
import { HouseSignificatorsTable } from "./HouseSignificatorsTable";
import { HouseSignificatorsModalProps } from "./types";

export function HouseSignificatorsModal({
  bhavaHouse,
  cusp,
  houseNumber,
  houseSignificator,
  isPredictionLoading,
  onClose,
  onGeneratePrediction,
  prediction,
  predictionError
}: HouseSignificatorsModalProps) {
  const canGeneratePrediction = Boolean(houseSignificator && bhavaHouse);
  const isPredictionDone = Boolean(prediction);

  return createPortal(
    <div className="fixed inset-0 z-1000 grid place-items-center bg-[#100943]/48 px-4 py-4 backdrop-blur-sm">
      <section className="flex max-h-[calc(100vh-32px)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#cfc6dc] bg-white shadow-[0_24px_70px_rgba(16,9,67,0.28)]">
        <div className="shrink-0 border-b border-[#eee8f4] px-6 pb-4 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[24px] font-extrabold leading-tight text-[#171035]">
                House {houseNumber} Significators
              </h2>
              <p className="mt-1 text-[14px] font-semibold text-[#6a6078]">
                Review the house significator chain and generate a focused house prediction.
              </p>
            </div>
            <button
              aria-label="Close house significators"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#c7bfd3] bg-white text-[#171035] hover:bg-[#f5f1fa]"
              type="button"
              onClick={onClose}
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-5">
          <HouseSignificatorsTable
            bhavaHouse={bhavaHouse}
            cusp={cusp}
            houseNumber={houseNumber}
            houseSignificator={houseSignificator}
          />

          {!canGeneratePrediction ? (
            <div className="mt-4 rounded-xl border border-[#f0c9c2] bg-[#fff3f0] px-4 py-3 text-[14px] font-semibold text-[#b83a2b]">
              House significator or Bhava house data is not available for this house.
            </div>
          ) : null}

          <button
            className="mt-5 flex min-h-11 items-center gap-2 rounded-xl bg-[#274968] px-5 text-[15px] font-extrabold text-white shadow-[0_10px_24px_rgba(39,73,104,0.22)] disabled:cursor-default disabled:opacity-70"
            disabled={
              isPredictionLoading || isPredictionDone || !canGeneratePrediction
            }
            type="button"
            onClick={onGeneratePrediction}
          >
            {isPredictionLoading ? (
              <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />
            ) : (
              <Sparkles aria-hidden="true" className="h-5 w-5" />
            )}
            {isPredictionLoading ? "Generating prediction" : "Generate house prediction"}
          </button>

          {predictionError ? (
            <div className="mt-4 rounded-xl border border-[#f0c9c2] bg-[#fff3f0] px-4 py-3 text-[14px] font-semibold text-[#b83a2b]">
              {predictionError}
            </div>
          ) : null}

          {prediction ? (
            <div className="mt-5">
              <HousePredictionResult prediction={prediction} />
            </div>
          ) : null}
        </div>
      </section>
    </div>,
    document.body
  );
}
