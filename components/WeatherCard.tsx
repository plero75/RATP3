
import React from 'react';
import type { Weather } from '../types';
import { WEATHER_CODES } from '../constants';
import { weatherEmojiFromCode } from '../services/apiService';
import { Card } from './Card';

interface WeatherCardProps {
    weather: Weather | null;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ weather }) => {
    return (
        <Card title="Météo du jour">
            <div className="flex items-center gap-3 h-full">
                {weather ? (
                    <>
                        <div className="text-4xl">{weatherEmojiFromCode(weather.weathercode)}</div>
                        <div className="flex-grow">
                            <div className="text-2xl font-bold">{Math.round(weather.temperature)}°C</div>
                            <div className="text-sm text-[#a9a9a9]">{WEATHER_CODES[weather.weathercode] || "Conditions météo"}</div>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="text-4xl">⏳</div>
                        <div className="flex-grow">
                            <div className="text-2xl font-bold">--°</div>
                            <div className="text-sm text-[#a9a9a9]">Chargement…</div>
                        </div>
                    </>
                )}
            </div>
        </Card>
    );
};