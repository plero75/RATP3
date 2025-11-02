
import React from 'react';
import { Card } from './Card';
import type { PmuRace } from '../types';

interface PmuCardProps {
    races: PmuRace[];
}

export const PmuCard: React.FC<PmuCardProps> = ({ races }) => {
    return (
        <Card title="COURSES PMU DU JOUR" icon="🐎">
             <div className="overflow-y-auto h-full card-content">
                {races.length > 0 ? (
                    races.map((race, index) => (
                        <div key={index} className="flex justify-between items-center py-1.5 border-b border-[rgba(255,255,255,0.08)] last:border-b-0 text-sm">
                            <strong className="font-display text-base">R{race.numReunion}C{race.numCourse}</strong>
                            <span className="truncate px-3 text-sm flex-grow font-semibold text-gray-200">{race.libelle}</span>
                            <span className="font-bold text-[#a9a9a9] font-display">{race.heureDepart}</span>
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-center pt-4 text-gray-400">Chargement des courses...</p>
                )}
            </div>
        </Card>
    );
};