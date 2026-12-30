import { KpStatusTone } from "../types";

const toneClasses: Record<KpStatusTone, string> = {
  danger: "bg-[#ffe0e0] text-[#9f1239]",
  neutral: "bg-[#eadcff] text-[#4a159e]",
  supportive: "bg-[#d8f8df] text-[#08751f]",
  warning: "bg-[#fff1c7] text-[#8a4b00]"
};

export function KpStatusBadge({
  children,
  tone = "neutral"
}: {
  children: string;
  tone?: KpStatusTone;
}) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium sm:px-3 sm:text-[12px] ${toneClasses[tone]}`}>
      {children}
    </span>
  );
}
