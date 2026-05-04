import { Plus, Minus, ArrowLeftRight, Percent } from 'lucide-react';
import type { DiffStats } from '../../types';

interface StatsBarProps {
  stats: DiffStats;
}

export default function StatsBar({ stats }: StatsBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 animate-fade-in">
      <StatChip
        icon={<Plus size={14} />}
        label="Additions"
        value={stats.additions}
        color="green"
      />
      <StatChip
        icon={<Minus size={14} />}
        label="Deletions"
        value={stats.deletions}
        color="red"
      />
      <StatChip
        icon={<ArrowLeftRight size={14} />}
        label="Changes"
        value={stats.changes}
        color="yellow"
      />
      <StatChip
        icon={<Percent size={14} />}
        label="Similarity"
        value={`${stats.similarity}%`}
        color="blue"
      />

      {/* Visual bar */}
      <div className="flex-1 min-w-[200px]">
        <div className="flex h-2 rounded-full overflow-hidden bg-gray-800">
          <div
            className="bg-green-500 transition-all duration-500"
            style={{ width: `${(stats.additions / Math.max(stats.changes, 1)) * 100}%` }}
          />
          <div
            className="bg-red-500 transition-all duration-500"
            style={{ width: `${(stats.deletions / Math.max(stats.changes, 1)) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function StatChip({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: 'green' | 'red' | 'yellow' | 'blue';
}) {
  const colorMap = {
    green: 'bg-green-500/10 text-green-400 border-green-500/20',
    red: 'bg-red-500/10 text-red-400 border-red-500/20',
    yellow: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  };

  return (
    <div className={`badge ${colorMap[color]} gap-1.5 px-3 py-1.5`}>
      {icon}
      <span className="font-semibold">{value}</span>
      <span className="text-gray-500 hidden sm:inline">{label}</span>
    </div>
  );
}
