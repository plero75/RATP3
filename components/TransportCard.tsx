
import React, { useMemo } from 'react';
import type { StopVisit, TrafficMessage } from '../types';
import { Card } from './Card';

interface TransportCardProps {
    title: string;
    icon?: React.ReactNode;
    departures: StopVisit[];
    trafficInfo?: TrafficMessage[];
    isRerA?: boolean;
}

const formatTime = (iso: string | null) => {
    if (!iso) return "--:--";
    return new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
};

const DepartureColumn: React.FC<{ dep: StopVisit }> = ({ dep }) => {
    const status = {
        imminent: dep.minutes != null && dep.minutes < 2,
        delayed: dep.status === 'delayed',
        cancelled: dep.cancelled
    };

    return (
        <div className="flex flex-col items-center text-center flex-1">
            <div className={`leading-none ${status.cancelled ? 'line-through text-gray-500' : ''}`}>
                {dep.minutes != null ? (
                    <>
                        <span style={{fontFamily: 'var(--font-display)'}} className="text-6xl font-bold tracking-tighter">{dep.minutes}</span>
                        <span className="text-xl text-[#a9a9a9] ml-1">min</span>
                    </>
                ) : (
                    <span style={{fontFamily: 'var(--font-display)'}} className="text-6xl font-bold tracking-tighter">--</span>
                )}
            </div>
            <div className={`text-base text-[#a9a9a9] ${status.cancelled ? 'line-through' : ''}`}>{formatTime(dep.expectedISO)}</div>

            {status.cancelled && <div className="text-xs font-bold px-2 rounded-sm mt-1 uppercase whitespace-nowrap bg-[#2e2e2e] text-[#a9a9a9] line-through">Supprimé</div>}
            {status.imminent && !status.cancelled && <div className="text-xs font-bold px-2 rounded-sm mt-1 uppercase whitespace-nowrap bg-[#9d5a2a] text-white">À quai</div>}
            {status.delayed && !status.cancelled && <div className="text-xs font-bold px-2 rounded-sm mt-1 uppercase whitespace-nowrap bg-[#facc15] text-[#422006]">Retardé</div>}
        </div>
    );
};

const DestinationGroup: React.FC<{ destination: string; departures: StopVisit[]; isRerA?: boolean }> = ({ destination, departures, isRerA }) => {
    const lineMeta = isRerA 
        ? { id: 'RER_A', code: 'A', color: '#E30520', textColor: '#fff' }
        : departures[0]?.lineMeta;
    
    if (!lineMeta) return null;

    return (
        <div className="py-3 border-b border-[rgba(255,255,255,0.08)] last:border-b-0">
            <div className="flex items-center gap-3 mb-3 px-1">
                <span style={{ backgroundColor: lineMeta.color, color: lineMeta.textColor, fontFamily: 'var(--font-display)' }} className="font-bold text-white py-1 px-3 rounded-md text-xl">{lineMeta.code}</span>
                <span className="text-xl font-bold text-white truncate">{destination}</span>
            </div>
            <div className="flex items-start justify-around gap-2">
                {departures.slice(0, 3).map((dep, index) => dep.expectedISO && <DepartureColumn key={`${dep.expectedISO}-${index}`} dep={dep} />)}
            </div>
        </div>
    );
};

export const TransportCard: React.FC<TransportCardProps> = ({ title, icon, departures, trafficInfo, isRerA = false }) => {
    const groupedByDestination = useMemo(() => {
        return departures.reduce<Record<string, StopVisit[]>>((acc, dep) => {
            const key = dep.dest || "Destination inconnue";
            if (!acc[key]) acc[key] = [];
            acc[key].push(dep);
            return acc;
        }, {});
    }, [departures]);

    const hasDepartures = Object.keys(groupedByDestination).length > 0;

    return (
        <Card title={title} icon={icon}>
            <div className="flex flex-col h-full">
                {!hasDepartures && <p className="text-center p-4 text-gray-400">Aucun passage prévu.</p>}
                <div className="flex-grow overflow-y-auto card-content">
                    {Object.entries(groupedByDestination).map(([dest, deps]) => (
                        <DestinationGroup key={dest} destination={dest} departures={deps} isRerA={isRerA} />
                    ))}
                </div>
                {trafficInfo && trafficInfo.length > 0 && (
                    <div className="flex-shrink-0 mt-2 p-2 rounded bg-[rgba(220,53,69,0.2)] text-sm text-center">
                        {trafficInfo.map(m => m.message).join(' • ')}
                    </div>
                )}
            </div>
        </Card>
    );
};