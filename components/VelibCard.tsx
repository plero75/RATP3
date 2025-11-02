
import React from 'react';
import { Card } from './Card';
import type { VelibData, VelibStationData } from '../types';

const StationStatus: React.FC<{ data: VelibStationData | null }> = ({ data }) => {
    if (!data) return <strong className="text-right">--</strong>;
    return <strong className="text-right">🚲{data.mechanical} 🔌{data.ebike} 🅿️{data.docks}</strong>;
};

interface VelibCardProps {
    velibData: VelibData | null;
}

export const VelibCard: React.FC<VelibCardProps> = ({ velibData }) => {
    return (
        <Card title="🚲 Vélib'">
            <div className="flex justify-between py-1 text-[#00AEFF]">
                <span>Hippodrome</span>
                <StationStatus data={velibData?.vincennes ?? null} />
            </div>
            <div className="flex justify-between py-1 text-[#00AEFF]">
                <span>École du Breuil</span>
                <StationStatus data={velibData?.breuil ?? null} />
            </div>
        </Card>
    );
};
