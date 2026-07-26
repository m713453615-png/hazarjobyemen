import React from 'react';

interface HazarLogoProps {
  variant?: 'large' | 'horizontal' | 'compact';
  className?: string;
}

export default function HazarLogo({ variant = 'large', className = '' }: HazarLogoProps) {
  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-2 ${className}`} id="hazar-logo-compact">
        <svg width="34" height="34" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="25" y="20" width="12" height="60" rx="6" fill="#D4AF37" />
          <rect x="63" y="20" width="12" height="60" rx="6" fill="#D4AF37" />
          <path d="M37 44C37 41.7909 38.7909 40 41 40H59C61.2091 40 63 41.7909 63 44V56C63 58.2091 61.2091 60 59 60H41C38.7909 60 37 58.2091 37 56V44Z" fill="#BFA054" />
          <path d="M45 50H55" stroke="#102A43" strokeWidth="3" strokeLinecap="round"/>
        </svg>
        <div className="text-right">
          <h1 className="font-sans font-bold text-base tracking-wider text-white select-none leading-none">
            <span className="text-[#D4AF37]">HAZAR</span>.JOB
          </h1>
          <p className="text-[#62B6CB] text-[8px] tracking-widest leading-none mt-0.5 uppercase font-semibold">RECRUITMENT PLATFORM</p>
        </div>
      </div>
    );
  }

  if (variant === 'horizontal') {
    return (
      <div className={`flex items-center gap-3 bg-hazar-animated-luxury px-4 py-2.5 rounded-2xl border border-[#D4AF37]/30 shadow-lg ${className}`} id="hazar-logo-horizontal">
        <svg width="44" height="44" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="25" y="20" width="12" height="60" rx="6" fill="#D4AF37" />
          <rect x="63" y="20" width="12" height="60" rx="6" fill="#D4AF37" />
          <path d="M37 44C37 41.7909 38.7909 40 41 40H59C61.2091 40 63 41.7909 63 44V56C63 58.2091 61.2091 60 59 60H41C38.7909 60 37 58.2091 37 56V44Z" fill="#BFA054" />
          <path d="M45 50H55" stroke="#102A43" strokeWidth="3" strokeLinecap="round"/>
        </svg>
        <div className="text-right">
          <h1 className="font-sans font-bold text-lg sm:text-xl tracking-wider text-white select-none leading-none">
            <span className="text-[#D4AF37]">HAZAR</span>.JOB
          </h1>
          <p className="text-[#62B6CB] text-[9px] tracking-[2px] leading-none mt-1 uppercase font-semibold">RECRUITMENT PLATFORM</p>
        </div>
      </div>
    );
  }

  // Large stacked design as specified by the user
  return (
    <div className={`flex flex-col items-center justify-center bg-hazar-animated-luxury p-10 rounded-[20px] shadow-2xl w-fit ${className}`} id="hazar-logo-large">
      {/* Logo Icon */}
      <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="transform hover:scale-105 transition-transform duration-300">
        {/* Vertical Bar Right */}
        <rect x="25" y="20" width="12" height="60" rx="6" fill="#D4AF37" />
        {/* Vertical Bar Left */}
        <rect x="63" y="20" width="12" height="60" rx="6" fill="#D4AF37" />
        {/* Handshake / Link Bar in the middle */}
        <path d="M37 44C37 41.7909 38.7909 40 41 40H59C61.2091 40 63 41.7909 63 44V56C63 58.2091 61.2091 60 59 60H41C38.7909 60 37 58.2091 37 56V44Z" fill="#BFA054" />
        <path d="M45 50H55" stroke="#102A43" strokeWidth="3" strokeLinecap="round"/>
      </svg>
      
      {/* Logo Text */}
      <h1 className="font-sans text-center text-white mt-[15px] text-[24px] font-bold tracking-[2px] select-none leading-none">
        <span className="text-[#D4AF37]">HAZAR</span>.JOB
      </h1>
      <p className="text-[#62B6CB] text-[10px] tracking-[3px] mt-1.5 uppercase font-medium">RECRUITMENT PLATFORM</p>
    </div>
  );
}
