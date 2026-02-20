import React from 'react';
import { TrendingUp, Zap, RotateCcw } from 'lucide-react';
import { BlockingStats } from '../utils/types';

interface StatsCardProps {
  stats: BlockingStats;
  onReset: () => void;
}

export const StatsCard: React.FC<StatsCardProps> = ({ stats, onReset }) => {
  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const getTimeSinceUpdate = (): string => {
    const now = new Date();
    const updated = new Date(stats.lastUpdated);
    const diffMs = now.getTime() - updated.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays}d ago`;
    if (diffHours > 0) return `${diffHours}h ago`;
    if (diffMins > 0) return `${diffMins}m ago`;
    return 'Just now';
  };

  return (
    <div className="mx-4 mt-4">
      <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl p-4 border border-dark-700/50">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-accent-primary" />
            <span className="text-sm font-medium text-dark-200">Statistics</span>
          </div>
          <button
            onClick={onReset}
            className="p-1.5 rounded-lg text-dark-400 hover:text-dark-200 hover:bg-dark-700 transition-colors"
            title="Reset statistics"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Blocked count */}
          <div className="bg-dark-900/50 rounded-xl p-3 border border-dark-700/30">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-xs text-dark-400">Blocked</span>
            </div>
            <p className="text-2xl font-bold text-dark-50">
              {formatNumber(stats.totalBlocked)}
            </p>
            <p className="text-xs text-dark-500 mt-1">shorts removed</p>
          </div>

          {/* Redirects count */}
          <div className="bg-dark-900/50 rounded-xl p-3 border border-dark-700/30">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-accent-primary" />
              <span className="text-xs text-dark-400">Redirected</span>
            </div>
            <p className="text-2xl font-bold text-dark-50">
              {formatNumber(stats.totalRedirects)}
            </p>
            <p className="text-xs text-dark-500 mt-1">to full videos</p>
          </div>
        </div>

        {/* Last updated */}
        <div className="flex items-center justify-center gap-1.5 mt-3 pt-3 border-t border-dark-700/30">
          <Zap className="w-3 h-3 text-dark-500" />
          <span className="text-xs text-dark-500">
            Last activity: {getTimeSinceUpdate()}
          </span>
        </div>
      </div>
    </div>
  );
};