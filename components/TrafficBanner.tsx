
import React from 'react';
import type { TrafficMessage } from '../types';

interface TrafficBannerProps {
    messages: TrafficMessage[];
}

export const TrafficBanner: React.FC<TrafficBannerProps> = ({ messages }) => {
    const hasAlerts = messages.some(m => m.type === 'alert');

    const bannerClass = hasAlerts
        ? "bg-[#dc3545] text-white"
        : "bg-[var(--green-ok)] text-white";

    const text = hasAlerts
        ? messages.map(m => m.message).join("  •  ")
        : "Trafic normal sur les lignes suivies.";

    if (messages.length === 0 && !text) {
        return (
             <div className="p-1.5 text-center text-sm font-bold bg-gray-600">
                Chargement du trafic...
            </div>
        );
    }

    return (
        <div className={`p-1.5 text-center text-sm font-bold ${bannerClass}`}>
            {text}
        </div>
    );
};