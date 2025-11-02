
import React, { useState } from 'react';
import { Card } from './Card';
import type { NewsItem } from '../types';
import { useInterval } from '../hooks/useInterval';

interface NewsCardProps {
    newsItems: NewsItem[];
}

export const NewsCard: React.FC<NewsCardProps> = ({ newsItems }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    useInterval(() => {
        if (newsItems.length > 0) {
            setCurrentIndex(prev => (prev + 1) % newsItems.length);
        }
    }, 12 * 1000);

    return (
        <Card title="ACTUALITÉS" icon="📰">
            <div className="w-full h-full relative overflow-hidden flex items-center">
                {newsItems.length > 0 ? (
                    newsItems.map((item, index) => (
                        <div
                            key={index}
                            className={`absolute inset-0 p-1 transition-opacity duration-700 ease-in-out ${index === currentIndex ? 'opacity-100' : 'opacity-0'}`}
                        >
                            <div className="font-bold mb-1 text-base leading-tight">{item.title}</div>
                            <p className="text-sm text-[#a9a9a9] leading-snug">{item.desc}</p>
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-center w-full text-gray-400">Chargement des actualités...</p>
                )}
            </div>
        </Card>
    );
};