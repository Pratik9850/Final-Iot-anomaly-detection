
import React from 'react';
import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  size?: number;
  text?: string;
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 48, text, className }) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-4 text-cyan-400 ${className}`}>
      <Loader2 size={size} className="animate-spin" />
      {text && <p className="text-lg font-medium">{text}</p>}
    </div>
  );
};
