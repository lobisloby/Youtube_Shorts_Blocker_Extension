import React, { useState } from 'react';
import { TrendingUp, Zap, RotateCcw, Ban, ArrowRightLeft } from 'lucide-react';
import { BlockingStats } from '../utils/types';
import { ConfirmDialog } from './ConfirmDialog';

interface StatsCardProps {
  stats: BlockingStats;
  onReset: () => void;
}

export const StatsCard: React.FC<StatsCardProps> = ({ stats, onReset }) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const getTimeSince = (): string => {
    if (!stats.lastUpdated) return 'Never';
    const diff = Date.now() - new Date(stats.lastUpdated).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (mins > 0) return `${mins}m ago`;
    return 'Just now';
  };

  return (
    <>
      <div className="mx-4 mt-4">
        <div className="bg-dark-800/50 rounded-2xl p-4 border border-dark-700/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-accent-primary" />
              <span className="text-sm font-medium text-dark-200">Statistics</span>
            </div>
            <button
              onClick={() => setShowConfirm(true)}
              className="p-1.5 rounded-lg text-dark-400 hover:text-dark-200 hover:bg-dark-700 transition-colors"
              title="Reset statistics"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-dark-900/50 rounded-xl p-3 border border-dark-700/30">
              <div className="flex items-center gap-2 mb-2">
                <Ban className="w-3.5 h-3.5 text-red-400" />
                <span className="text-xs text-dark-400">Blocked</span>
              </div>
              <p className="text-2xl font-bold text-dark-50">{formatNumber(stats.totalBlocked)}</p>
              <p className="text-[10px] text-dark-500 mt-1">shorts removed</p>
            </div>
            <div className="bg-dark-900/50 rounded-xl p-3 border border-dark-700/30">
              <div className="flex items-center gap-2 mb-2">
                <ArrowRightLeft className="w-3.5 h-3.5 text-accent-primary" />
                <span className="text-xs text-dark-400">Redirected</span>
              </div>
              <p className="text-2xl font-bold text-dark-50">{formatNumber(stats.totalRedirects)}</p>
              <p className="text-[10px] text-dark-500 mt-1">to full videos</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 mt-3 pt-3 border-t border-dark-700/30">
            <Zap className="w-3 h-3 text-dark-500" />
            <span className="text-[10px] text-dark-500">Last activity: {getTimeSince()}</span>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showConfirm}
        title="Reset Statistics"
        message="Reset all blocked and redirect counts to zero?"
        confirmText="Reset"
        cancelText="Cancel"
        variant="danger"
        onConfirm={() => { onReset(); setShowConfirm(false); }}
        onCancel={() => setShowConfirm(false)}
      />
    </>
  );
};