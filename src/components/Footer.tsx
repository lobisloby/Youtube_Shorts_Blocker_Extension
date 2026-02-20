import React from 'react';
import { Heart, Github, Coffee } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto px-4 py-4">
      <div className="flex items-center justify-between text-xs text-dark-500">
        <div className="flex items-center gap-1">
          <span>Made with</span>
          <Heart className="w-3 h-3 text-red-500 fill-red-500" />
          <span>for focus</span>
        </div>
        
        <div className="flex items-center gap-2">
          <a
            href="https://github.com/lobisloby/Youtube_Shorts_Blocker_Extension"
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg hover:bg-dark-700 transition-colors"
            title="View on GitHub"
          >
            <Github className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://pricetrackerr.lemonsqueezy.com/checkout/buy/4b7e5292-989f-411c-ba8c-fdac0592e19d"
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg hover:bg-dark-700 transition-colors"
            title="Buy me a coffee"
          >
            <Coffee className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
      
      <p className="text-center text-[10px] text-dark-600 mt-2">
        v1.0.0 • YouTube Shorts Blocker
      </p>
    </footer>
  );
};