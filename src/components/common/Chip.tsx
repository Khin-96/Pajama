import React from 'react';

interface ChipProps {
    children: React.ReactNode;
    className?: string;
}

const Chip: React.FC<ChipProps> = ({ children, className = "" }) => {
    return (
        <span className={`chip inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs uppercase tracking-[0.2em] border-2 border-ink/20 text-ink/70 ${className}`}>
            {children}
        </span>
    );
};

export default Chip;
