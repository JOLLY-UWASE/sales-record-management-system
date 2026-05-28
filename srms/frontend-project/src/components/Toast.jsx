import React, { useEffect } from 'react';
import { FiCheckCircle, FiAlertCircle, FiX } from 'react-icons/fi';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: 'bg-emerald-500',
    error: 'bg-red-500',
    info: 'bg-indigo-500'
  };

  const icons = {
    success: <FiCheckCircle className="text-white text-lg" />,
    error: <FiAlertCircle className="text-white text-lg" />,
    info: <FiAlertCircle className="text-white text-lg" />
  };

  return (
    <div className={`fixed top-4 right-4 z-[100] flex items-center gap-3 ${styles[type]} text-white px-5 py-3 rounded-lg shadow-lg animate-slide-in max-w-sm`}>
      {icons[type]}
      <span className="text-sm font-medium flex-1">{message}</span>
      <button onClick={onClose} className="text-white/80 hover:text-white">
        <FiX />
      </button>
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-in { animation: slideIn 0.3s ease-out; }
      `}</style>
    </div>
  );
};

export default Toast;
