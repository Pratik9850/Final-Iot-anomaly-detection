
import React from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useToasts } from '../hooks/useToasts';

const icons = {
  success: <CheckCircle className="text-green-400" />,
  error: <XCircle className="text-red-400" />,
  info: <Info className="text-blue-400" />,
};

const toastColors = {
  success: 'border-green-500/50 bg-green-500/10',
  error: 'border-red-500/50 bg-red-500/10',
  info: 'border-blue-500/50 bg-blue-500/10',
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToasts();

  return (
    <div className="fixed bottom-5 right-5 z-[100] space-y-3">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`w-80 p-4 rounded-lg shadow-lg flex items-start gap-3 border backdrop-blur-sm ${toastColors[toast.type]}`}
        >
          <div className="flex-shrink-0 mt-0.5">{icons[toast.type]}</div>
          <div className="flex-1 text-sm text-gray-200">{toast.message}</div>
          <button onClick={() => removeToast(toast.id)} className="p-1 rounded-full hover:bg-gray-700">
            <X size={16} className="text-gray-400" />
          </button>
        </div>
      ))}
    </div>
  );
};
