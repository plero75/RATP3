
import React from 'react';
import { Card } from './Card';
import type { QuickInfoCardProps, VelibStationData } from '../types';
import { WEATHER_CODES } from '../constants';
import { weatherEmojiFromCode } from '../services/apiService';

const WeatherSection: React.FC<{ weather: QuickInfoCardProps['weather'] }> = ({ weather }) => (
    <div className="flex items-center gap-4">
        {weather ? (
            <>
                <div className="text-5xl">{weatherEmojiFromCode(weather.weathercode)}</div>
                <div className="flex-grow">
                    <div className="text-3xl font-bold font-display">{Math.round(weather.temperature)}°C</div>
                    <div className="text-sm text-[#a9a9a9]">{WEATHER_CODES[weather.weathercode] || "Conditions météo"}</div>
                </div>
            </>
        ) : (
            <>
                <div className="text-5xl">⏳</div>
                <div className="flex-grow">
                    <div className="text-3xl font-bold font-display">--°</div>
                    <div className="text-sm text-[#a9a9a9]">Chargement…</div>
                </div>
            </>
        )}
    </div>
);

const RouteSection: React.FC<{ route: QuickInfoCardProps['route'] }> = ({ route }) => (
     <div className="flex items-center gap-3">
        {route ? (
            <>
                <span className="bg-[#3a86ff] text-white py-1.5 px-3 rounded-md font-bold text-lg">{route.label}</span>
                <div className="text-base">
                    <strong className="font-display text-xl">{route.total === Infinity ? "Non recommandé" : `${route.total} min`}</strong>
                    <span className="text-sm text-gray-400"> • {route.detail}</span>
                </div>
            </>
        ) : (
            <p className="text-sm">Calcul de l'itinéraire...</p>
        )}
    </div>
);

const VelibStationStatus: React.FC<{ data: VelibStationData | null }> = ({ data }) => {
    if (!data) return <strong className="text-right">--</strong>;
    return (
        <strong className="text-right font-display tracking-wider flex items-center gap-3 text-base">
            <span>🚲{data.mechanical}</span>
            <span className="text-cyan-400">⚡{data.ebike}</span>
            <span>🅿️{data.docks}</span>
        </strong>
    );
};

const VelibSection: React.FC<{ velibData: QuickInfoCardProps['velibData'] }> = ({ velibData }) => (
    <div className="text-base">
        <div className="flex justify-between items-center py-1.5 text-[#00AEFF]">
            <span>Hippodrome</span>
            <VelibStationStatus data={velibData?.vincennes ?? null} />
        </div>
        <div className="flex justify-between items-center py-1.5 text-[#00AEFF]">
            <span>École du Breuil</span>
            <VelibStationStatus data={velibData?.breuil ?? null} />
        </div>
    </div>
);


export const QuickInfoCard: React.FC<QuickInfoCardProps> = ({ weather, route, velibData }) => {
    return (
        <Card title="INFOS RAPIDES" icon="ℹ️">
            <div className="h-full flex flex-col justify-around">
                <div className="border-b border-white/10 py-2">
                    <WeatherSection weather={weather} />
                </div>
                <div className="border-b border-white/10 py-2">
                    <h3 className="text-sm uppercase text-gray-400 font-display mb-2">ITINÉRAIRE → JOINVILLE RER</h3>
                    <RouteSection route={route} />
                </div>
                <div className="pt-2">
                    <h3 className="text-sm uppercase text-gray-400 font-display mb-1">VÉLIB'</h3>
                    <VelibSection velibData={velibData} />
                </div>
            </div>
        </Card>
    );
};