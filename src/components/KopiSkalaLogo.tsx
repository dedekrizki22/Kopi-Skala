import React from 'react';
import logoImg from '../assets/images/kopi_skala_logo_1786282496942.jpg';

interface KopiSkalaLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const KopiSkalaLogo: React.FC<KopiSkalaLogoProps> = ({ 
  className = '', 
  size = 'md' 
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
    '2xl': 'w-28 h-28'
  };

  return (
    <div className={`relative flex-shrink-0 rounded-full overflow-hidden border-2 border-emerald-500/50 shadow-xl shadow-emerald-950/40 bg-black p-0.5 ${sizeClasses[size]} ${className}`}>
      <img
        src={logoImg}
        alt="Logo Kopi Skala"
        className="w-full h-full object-cover rounded-full transition-transform hover:scale-105"
        referrerPolicy="no-referrer"
      />
    </div>
  );
};
