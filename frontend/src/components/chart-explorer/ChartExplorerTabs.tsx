import { tabs } from "./types";

export function ChartExplorerTabs({
  activeTab,
  onTabChange
}: {
  activeTab: string;
  onTabChange: (tab: string) => void;
}) {
  return (
    <div className="mb-4 grid grid-cols-2 overflow-hidden rounded-xl bg-[#f0eef3] p-1.5 shadow-[0_5px_16px_rgba(41,28,69,0.07)] lg:grid-cols-6">
      {tabs.map((tab) => (
        <button
          className={`min-h-10 rounded-lg px-2.5 text-[14px] font-extrabold transition ${
            activeTab === tab
              ? "bg-[linear-gradient(135deg,#8750cf_0%,#4b229d_100%)] text-white shadow-[0_3px_9px_rgba(60,25,130,0.25)]"
              : "text-[#171035] hover:bg-white/55"
          }`}
          key={tab}
          type="button"
          onClick={() => onTabChange(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
