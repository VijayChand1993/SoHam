import { useState } from "react";

import {
  ChartExplorerContent,
  ChartExplorerHeaderContent
} from "./components/chart-explorer/ChartExplorerContent";
import { ChartExplorerHeaderState } from "./components/chart-explorer/types";
import { MobilePageShell } from "./components/MobileChrome";
import { AppLayout } from "./layouts/AppLayout";

export default function ChartExplorerPage() {
  const [headerState, setHeaderState] = useState<ChartExplorerHeaderState>(null);

  return (
    <AppLayout
      activeNav="Chart Explorer"
      contentClassName="bg-[#fbf8fb]"
      headerContent={<ChartExplorerHeaderContent state={headerState} />}
      headerOverlap
      mobileChildren={
        <MobilePageShell>
          <div className="px-4 pb-4">
            <ChartExplorerContent />
          </div>
        </MobilePageShell>
      }
      subtitle="Explore charts, houses, planets, and KP details"
      title="Chart Explorer"
    >
      <div className="mt-5 px-5 pb-6 lg:px-6">
        <ChartExplorerContent onHeaderStateChange={setHeaderState} />
      </div>
    </AppLayout>
  );
}
