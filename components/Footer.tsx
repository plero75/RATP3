
import React, { useState, useEffect } from 'react';
import type { TickerData } from '../types';
import { useInterval } from '../hooks/useInterval';
import { useClock } from '../hooks/useClock';

interface FooterProps {
    tickerData: TickerData;
}

export const Footer: React.FC<FooterProps> = ({ tickerData }) => {
    const [tickerIndex, setTickerIndex] = useState(0);
    const clock = useClock();

    const pool = [
        tickerData.timeWeather ? `${clock} • ${tickerData.timeWeather}`.trim() : null,
         tickerData.traffic
    ].filter(Boolean) as string[];

    useInterval(() => {
        setTickerIndex(prev => (prev + 1) % (pool.length || 1));
    }, 10 * 1000);
    
    return (
        <footer className="flex-shrink-0 px-3 py-1 bg-black border-t border-[rgba(255,255,255,0.1)]">
            <div className="font-mono truncate text-sm">
                {pool.length > 0 ? pool[tickerIndex] : "Chargement…"}
            </div>
        </footer>
    );
};