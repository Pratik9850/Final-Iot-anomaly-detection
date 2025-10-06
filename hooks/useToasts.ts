
import { useAppContext } from '../contexts/AppContext';

export const useToasts = () => {
  const { toasts, addToast, removeToast } = useAppContext();
  return { toasts, addToast, removeToast };
};
