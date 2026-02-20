import React, { useState } from 'react';
import { Bug, ChevronDown, ChevronUp } from 'lucide-react';
import { ExtensionSettings } from '../utils/types';

interface DebugPanelProps {
  settings: ExtensionSettings;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({ settings }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mx-4 mt-2 mb-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 text-xs text-dark-500 hover:text-dark-400"
      >
        <Bug className="w-3 h-3" />
        <span>Debug</span>
        {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>
      
      {isOpen && (
        <div className="mt-2 p-2 bg-dark-800 rounded-lg text-[10px] font-mono text-dark-400">
          <pre>{JSON.stringify(settings, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};