
import React from 'react';
import { Card } from './Card';
import type { BestRouteOption } from '../types';

interface BestRouteCardProps {
    route: BestRouteOption | null;
}

export const BestRouteCard: React.FC<BestRouteCardProps> = ({ route }) => {
    return (
        <Card title="📍 Itinéraire: Hippodrome → Joinville RER">
            {route ? (
                <div className="flex items-center gap-3">
                    <span className="bg-[#3a86ff] text-white py-1 px-3 rounded font-bold">{route.label}</span>
                    <div>
                        <strong>{route.total === Infinity ? "Non recommandé" : `${route.total} min`}</strong>
                        <span className="text-sm"> • {route.detail}</span>
                    </div>
                </div>
            ) : (
                <p>Calcul de l'itinéraire...</p>
            )}
        </Card>
    );
};
