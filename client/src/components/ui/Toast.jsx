import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

// Toast Emitter object
export const toast = {
  success: (message) => {
    window.dispatchEvent(new CustomEvent('rf-toast', { detail: { id: Math.random(), message, type: 'success' } }));
  },
  error: (message) => {
    window.dispatchEvent(new CustomEvent('rf-toast', { detail: { id: Math.random(), message, type: 'error' } }));
  },
  info: (message) => {
    window.dispatchEvent(new CustomEvent('rf-toast', { detail: { id: Math.random(), message, type: 'info' } }));
  }
};

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleToast = (e) => {
      const { id, message, type } = e.detail;
      setToasts((prev) => [...prev, { id, message, type }]);

      // Auto dismiss after 4 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    };

    window.addEventListener('rf-toast', handleToast);
    return () => window.removeEventListener('rf-toast', handleToast);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const icons = {
    success: <CheckCircle className="text-forge-green h-5 w-5 mr-3 shrink-0" />,
    error: <AlertCircle className="text-cinder-red h-5 w-5 mr-3 shrink-0" />,
    info: <Info className="text-ember-glow h-5 w-5 mr-3 shrink-0" />
  };

  const borderColors = {
    success: 'border-forge-green/40 bg-forge-green/5',
    error: 'border-cinder-red/40 bg-cinder-red/5',
    info: 'border-ember-glow/40 bg-ember-glow/5'
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9, transition: { duration: 0.2 } }}
            className={`flex items-center justify-between p-4 rounded-lg border shadow-xl backdrop-blur-md ${borderColors[t.type]} border-hot-iron text-ash-white`}
          >
            <div className="flex items-center">
              {icons[t.type]}
              <p className="text-sm font-medium pr-4">{t.message}</p>
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-smoked-steel hover:text-ash-white transition-colors duration-200 shrink-0 cursor-pointer"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
export default ToastContainer;
