export function PlaceholderTab({ activeTab }: { activeTab: string }) {
  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-5 text-center shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <h2 className="text-[21px] font-extrabold">{activeTab}</h2>
      <p className="mt-2 text-[14px] font-medium text-[#5a4b75]">
        Dummy {activeTab.toLowerCase()} content will appear here.
      </p>
    </section>
  );
}
