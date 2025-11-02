
import React from 'react';

interface CardProps {
    title: string;
    icon?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}

export const Card: React.FC<CardProps> = ({ title, icon, children, className = '' }) => {
    return (
        <section className={`bg-[var(--card-bg-color)] rounded-lg p-3 border border-[var(--border-color)] h-full flex flex-col ${className}`}>
            <h2 className="m-0 mb-2 font-display uppercase text-base text-[var(--primary-color)] flex-shrink-0 flex items-center gap-2">
                {icon && <span>{icon}</span>}
                <span>{title}</span>
            </h2>
            <div className="flex-grow min-h-0">{children}</div>
        </section>
    );
};