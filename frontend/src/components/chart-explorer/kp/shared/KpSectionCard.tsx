import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

export function KpSectionCard({
  actions,
  badge,
  children,
  icon: Icon,
  subtitle,
  title
}: {
  actions?: ReactNode;
  badge?: string;
  children: ReactNode;
  icon: LucideIcon;
  subtitle?: string;
  title: string;
}) {
  return (
    <section className="rounded-xl border border-[#e3dbea] bg-white/94 p-3 shadow-[0_8px_24px_rgba(41,28,69,0.08)] sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0e6ff] text-[#6120d4] sm:h-10 sm:w-10">
            <Icon aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[18px] font-extrabold text-[#100943] sm:text-[19px]">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-1 text-[13px] font-medium leading-5 text-[#5f5377]">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {badge ? (
            <span className="rounded-lg bg-[#eadcff] px-3 py-1.5 text-[12px] font-medium text-[#4a159e]">
              {badge}
            </span>
          ) : null}
          {actions}
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}
