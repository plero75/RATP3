
import React from 'react';
import { useClock } from '../hooks/useClock';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface HeaderProps {
    lastUpdate: Date;
}

export const Header: React.FC<HeaderProps> = ({ lastUpdate }) => {
    const clock = useClock();
    const date = format(new Date(), 'dd MMMM', { locale: fr });

    return (
        <header className="flex-shrink-0 px-4 py-1 bg-black flex justify-between items-center">
            <h1 style={{fontFamily: 'var(--font-display)'}} className="text-xl m-0">VHP Live Dashboard</h1>
            <div className="text-right">
                <span className="text-xl font-bold">{clock}</span>
                <span className="block text-sm text-[#a9a9a9]">
                    {date}
                </span>
            </div>
        </header>
    );
};