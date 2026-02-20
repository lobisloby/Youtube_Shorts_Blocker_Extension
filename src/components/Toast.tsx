import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';

interface ToastProps {
  message: string;
  visible: boolean;
  onClose: () => void;
  type?: 'success' | 'info';
}

export const Toast: React.FC<ToastProps> = ({ 
  message, 
  visible, 
  onClose,
  type = 'success' 
}) => {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onClose, 2000);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 animate-slide-up">
      <div className={`
        flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg border
        ${type === 'success' 
          ? 'bg-accent-primary/20 border-accent-primary/30 text-accent-primary' 
          : 'bg-dark-700 border-dark-600 text-dark-200'
        }
      `}>
        <Check className="w-4 h-4 flex-shrink-0" />
        <span className="text-sm font-medium flex-1">{message}</span>
        <button onClick={onClose} className="p-0.5 hover:opacity-70">
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};