import React from "react";
import type { LucideIcon } from "lucide-react";
import { TrendingUp } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  change,
  icon: Icon,
  color
}) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">

      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-2">
            {value}
          </h3>
        </div>

        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={23} />
        </div>
      </div>

      <div className="flex items-center gap-2 mt-5 text-sm">
        <TrendingUp size={16} className="text-green-600" />
        <span className="text-green-600 font-semibold">{change}</span>
        <span className="text-slate-400">vs last month</span>
      </div>

    </div>
  );
};

export default StatsCard;