
import {
  ClipboardList,
  Activity,
  TrendingUp,
  TrendingDown
} from "lucide-react";

import type { Statistics } from "../types";

interface StatsCardsProps {
  statistics: Statistics;
  daily?: boolean;
}

const StatsCards = ({
  statistics,
  daily = false
}: StatsCardsProps) => {
  const cards = [
    {
      label: "Total readings",
      value: daily
        ? `${statistics.count} / 4`
        : statistics.count,
      unit: daily ? "Slots completed" : "Readings",
      icon: ClipboardList
    },
    {
      label: "Average glucose",
      value: statistics.avg?.toFixed(1) ?? "—",
      unit: "mg/dL",
      icon: Activity
    },
    {
      label: "Maximum glucose",
      value: statistics.max ?? "—",
      unit: "mg/dL",
      icon: TrendingUp
    },
    {
      label: "Minimum glucose",
      value: statistics.min ?? "—",
      unit: "mg/dL",
      icon: TrendingDown
    }
  ];

  return (
    <div className="stats-grid">
      {cards.map(card => (
        <div className="stat-card" key={card.label}>
          <div className="stat-header">
            <span>{card.label}</span>

            <div className="stat-icon">
              <card.icon size={20} />
            </div>
          </div>

          <div className="stat-value">
            {card.value}
          </div>

          <span className="muted stat-unit">
            {card.unit}
          </span>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
