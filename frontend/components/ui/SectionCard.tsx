import React from 'react';

interface SectionCardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const SectionCard: React.FC<SectionCardProps> = ({ title, children, className = '' }) => {
  return (
    <div className={`bg-white/95 backdrop-blur-sm rounded-3xl border border-omni-gray-200 shadow-[0_20px_45px_-20px_rgba(15,23,42,0.25)] p-6 ${className}`}>
      {title && <h3 className="text-lg font-semibold text-omni-gray-900 mb-4">{title}</h3>}
      {children}
    </div>
  );
};