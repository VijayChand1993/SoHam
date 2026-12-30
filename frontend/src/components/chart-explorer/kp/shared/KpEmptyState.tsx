import { Info } from "lucide-react";

export function KpEmptyState({
  message = "KP details are not available for this chart yet.",
  title = "KP Details"
}: {
  message?: string;
  title?: string;
}) {
  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-5 text-center shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0e6ff] text-[#6422d6]">
        <Info aria-hidden="true" className="h-5 w-5" />
      </div>
      <h2 className="mt-3 text-[19px] font-extrabold text-[#100943]">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-2xl text-[14px] font-medium leading-6 text-[#5a4b75]">
        {message}
      </p>
    </section>
  );
}
