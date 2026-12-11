import { Bell, Search } from "lucide-react";

export function AppHeader({
  subtitle,
  title
}: {
  subtitle?: string;
  title: string;
}) {
  return (
    <header
      className="relative min-h-52 overflow-hidden px-8 pt-10 lg:min-h-59 lg:px-14 lg:pt-14 xl:min-h-65"
      style={{
        backgroundImage:
          "linear-gradient(90deg, rgba(255,255,255,0.9) 0%, rgba(255,246,251,0.54) 38%, rgba(255,236,194,0.34) 100%), linear-gradient(180deg, rgba(251,248,248,0) 62%, #fbf8f8 100%), url('/dashboard-sunrise-background.png')",
        backgroundPosition: "top center",
        backgroundSize: "cover"
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-b from-transparent via-[#fbf8f8]/55 to-[#fbf8f8]" />
      <div className="absolute right-5 top-4 flex h-13 items-center gap-5 rounded-[28px] bg-[#fff1df]/90 px-5 text-[#0f084b] shadow-[0_10px_28px_rgba(93,57,90,0.12)] lg:h-15.5 lg:gap-8 lg:px-7">
        <Search aria-hidden="true" className="h-6 w-6 stroke-[2.7] lg:h-7 lg:w-7" />
        <Bell aria-hidden="true" className="h-6 w-6 stroke-[2.7] lg:h-7 lg:w-7" />
        <div className="grid h-10 w-10 place-items-center rounded-full bg-[#38148a] text-[21px] font-extrabold text-white shadow-[inset_0_0_0_2px_rgba(255,255,255,0.25)] lg:h-11 lg:w-11 lg:text-[24px]">
          S
        </div>
      </div>

      <div className="relative z-10">
        <h1 className="text-[clamp(32px,3.1vw,44px)] font-extrabold leading-tight tracking-[-0.01em] text-[#0d0750]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 max-w-[min(620px,58vw)] text-[clamp(17px,1.65vw,23px)] font-medium text-[#17105e]">
            {subtitle}
          </p>
        ) : null}
      </div>
    </header>
  );
}
