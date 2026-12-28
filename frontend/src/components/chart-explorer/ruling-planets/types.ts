import type { ReactNode } from "react";

import { DirectRulingPlanetItem } from "../../../api/kpClient";

export type RulingPlanetsModalProps = {
  actionLabel?: string;
  emptyHelper?: string;
  isResultLoading: boolean;
  items: DirectRulingPlanetItem[];
  onClose: () => void;
  onAction: () => void;
  result: string;
  resultContent?: ReactNode;
  resultError: string;
  resultEyebrow?: string;
  resultTitle?: string;
  title?: string;
};

export type RulingPlanetsTableProps = {
  items: DirectRulingPlanetItem[];
};
