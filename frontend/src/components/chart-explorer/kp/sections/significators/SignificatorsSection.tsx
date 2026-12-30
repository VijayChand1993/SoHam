import { useMemo, useState } from "react";
import { Layers } from "lucide-react";

import { KpSectionCard } from "../../shared/KpSectionCard";
import { HouseSelectorGrid } from "./HouseSelectorGrid";
import { SignificatorDetailPanel } from "./SignificatorDetailPanel";
import {
  getHouseSelectorItems,
  getHouseSignificatorDetails
} from "./significatorUtils";

export function SignificatorsSection() {
  const [selectedHouse, setSelectedHouse] = useState(1);
  const houses = useMemo(() => getHouseSelectorItems(), []);
  const details = useMemo(() => getHouseSignificatorDetails(), []);
  const selectedDetail =
    details.find((detail) => detail.house === selectedHouse) ?? details[0];

  return (
    <KpSectionCard
      icon={Layers}
      subtitle="Select a house to inspect its significator chain."
      title="House Significators"
    >
      <div className="space-y-4">
        <HouseSelectorGrid
          houses={houses}
          onSelect={setSelectedHouse}
          selectedHouse={selectedHouse}
        />
        <SignificatorDetailPanel detail={selectedDetail} />
      </div>
    </KpSectionCard>
  );
}
