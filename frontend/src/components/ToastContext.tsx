import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';
import logo from '../assets/logo.png'; // Assuming we have the logo here

type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toast, setToast] = useState<Toast | null>(null);

    const showToast = useCallback((message: string, type: ToastType = 'info') => {
        const id = Math.random().toString(36).substring(7);
        setToast({ id, message, type });
    }, []);

    const closeToast = useCallback(() => setToast(null), []);

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => {
                setToast(null);
            }, 3000); // 3 seconds visible duration
            return () => clearTimeout(timer);
        }
    }, [toast]);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {toast && (
                <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 flex items-center p-4 mb-4 text-gray-800 bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 animate-in slide-in-from-bottom-5 fade-in duration-300 max-w-sm w-full mx-4 sm:mx-auto">
                    <div className="flex-shrink-0">
                        {/* We use the app logo as requested for 'logo fir error message' */}
                        <img src={logo} className="h-10 w-10 object-contain p-1 bg-primary-50 rounded-lg" alt="Logo" />
                    </div>
                    <div className="ml-3 text-sm font-medium pr-4">
                        {toast.type === 'error' && <span className="block text-xs font-bold text-red-600 uppercase tracking-wider mb-0.5">Error</span>}
                        {toast.type === 'success' && <span className="block text-xs font-bold text-green-600 uppercase tracking-wider mb-0.5">Success</span>}
                        <span className="text-slate-700 leading-snug block">{toast.message}</span>
                    </div>
                    <button onClick={closeToast} className="ml-auto -mx-1.5 -my-1.5 bg-white text-gray-400 hover:text-gray-900 rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 hover:bg-gray-100 inline-flex items-center justify-center h-8 w-8">
                        <X className="w-4 h-4" />
                    </button>

                    {/* Progress bar animation (optional but nice) */}
                    <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r ${toast.type === 'error' ? 'from-red-500 to-red-600' : 'from-green-500 to-green-600'} rounded-b-xl animate-[shrink_3s_linear_forwards] w-full origin-left`}></div>
                </div>
            )}

            <style>{`
                @keyframes shrink {
                    from { width: 100%; }
                    to { width: 0%; }
                }
            `}</style>
        </ToastContext.Provider>
    );
};
