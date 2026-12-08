import React, { useEffect } from 'react';
import Lottie from 'lottie-react';
import successAnimation from '../assets/yellow success.json';

interface SuccessAnimationProps {
    isOpen: boolean;
    onClose: () => void;
    message?: string;
}

const SuccessAnimation: React.FC<SuccessAnimationProps> = ({ isOpen, onClose, message = 'Success!' }) => {
    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => {
                onClose();
            }, 2500); // Auto-close after 2.5 seconds
            return () => clearTimeout(timer);
        }
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl scale-100 animate-in zoom-in-95 duration-300 flex flex-col items-center text-center">
                <div className="w-48 h-48 mb-4">
                    <Lottie
                        animationData={successAnimation}
                        loop={false}
                        autoPlay={true}
                    />
                </div>
                <h3 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">Woohoo!</h3>
                <p className="text-lg text-gray-600 font-medium">{message}</p>
            </div>
        </div>
    );
};

export default SuccessAnimation;
