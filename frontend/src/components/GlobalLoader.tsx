import React from 'react';
import Lottie from 'lottie-react';
import animationData from '../assets/Loading animation blue.json';

interface GlobalLoaderProps {
    className?: string;
    size?: number; // Optional size prop to control dimensions
}

const GlobalLoader: React.FC<GlobalLoaderProps> = ({ className, size }) => {
    return (
        <div className={`flex items-center justify-center ${className}`}>
            <div style={{ width: size || 150, height: size || 150 }}>
                <Lottie
                    animationData={animationData}
                    loop={true}
                    autoplay={true}
                />
            </div>
        </div>
    );
};

export default GlobalLoader;
