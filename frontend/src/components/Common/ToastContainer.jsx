import React from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const Toast = ({ toast, onRemove }) => {
    const icons = {
        success: <CheckCircle className="text-green-400" size={18} />,
        error: <AlertCircle className="text-red-400" size={18} />,
        warning: <AlertTriangle className="text-blue-400" size={18} />,
        info: <Info className="text-blue-400" size={18} />
    };

    const colors = {
        success: 'border-green-500/20 bg-green-500/10',
        error: 'border-red-500/20 bg-red-500/10',
        warning: 'border-blue-500/20 bg-blue-600/10',
        info: 'border-blue-500/20 bg-blue-500/10'
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-md shadow-2xl min-w-[300px] max-w-md ${colors[toast.type] || colors.info}`}
        >
            <div className="shrink-0">{icons[toast.type] || icons.info}</div>
            <p className="flex-1 text-sm font-medium text-white/90">{toast.message}</p>
            <button
                onClick={() => onRemove(toast.id)}
                className="shrink-0 p-1 hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white"
            >
                <X size={14} />
            </button>
        </motion.div>
    );
};

const ToastContainer = () => {
    const { toasts, removeNotification } = useNotification();

    return (
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3">
            <AnimatePresence mode="popLayout">
                {toasts.map(toast => (
                    <Toast 
                        key={toast.id} 
                        toast={toast} 
                        onRemove={removeNotification} 
                    />
                ))}
            </AnimatePresence>
        </div>
    );
};

export default ToastContainer;
