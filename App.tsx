
import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { TrafficBanner } from './components/TrafficBanner';
import { TransportCard } from './components/TransportCard';
import { QuickInfoCard } from './components/QuickInfoCard';
import { PmuCard } from './components/PmuCard';
import { NewsCard } from './components/NewsCard';
import { useInterval } from './hooks/useInterval';
import * as api from './services/apiService';
import { STOP_IDS, LINES_SIRI, VELIB_STATIONS } from './constants';
import type { StopVisit, Weather, VelibData, PmuRace, NewsItem, TickerData, TrafficMessage, BestRouteOption } from './types';

const App: React.FC = () => {
    const [lastUpdate, setLastUpdate] = useState(new Date());

    // Transport state
    const [rerDepartures, setRerDepartures] = useState<StopVisit[]>([]);
    const [rerTraffic, setRerTraffic] = useState<TrafficMessage[]>([]);
    const [joinvilleBus, setJoinvilleBus] = useState<StopVisit[]>([]);
    const [hippodromeBus, setHippodromeBus] = useState<StopVisit[]>([]);
    const [breuilBus, setBreuilBus] = useState<StopVisit[]>([]);
    const [globalTraffic, setGlobalTraffic] = useState<TrafficMessage[]>([]);
    
    // Side column state
    const [weather, setWeather] = useState<Weather | null>(null);
    const [bestRoute, setBestRoute] = useState<BestRouteOption | null>(null);
    const [velib, setVelib] = useState<VelibData | null>(null);
    const [pmu, setPmu] = useState<PmuRace[]>([]);
    const [news, setNews] = useState<NewsItem[]>([]);
    
    // Ticker state
    const [tickerData, setTickerData] = useState<TickerData>({ timeWeather: "", traffic: "" });

    const updateLastUpdate = () => setLastUpdate(new Date());

    const fetchPrimaryData = useCallback(async () => {
        const [
            rerVisits,
            joinvilleVisits,
            hippoVisits,
            breuilVisits,
            rerMsgs,
            globalMsgs,
            weatherData,
            vincennesVelib,
            breuilVelib,
            saintData,
            horoscopeData,
        ] = await Promise.all([
            api.fetchStopMonitoring(STOP_IDS.RER_A),
            api.fetchStopMonitoring(STOP_IDS.JOINVILLE),
            api.fetchStopMonitoring(STOP_IDS.HIPPODROME),
            api.fetchStopMonitoring(STOP_IDS.BREUIL),
            api.getLineMessages([LINES_SIRI.RER_A]),
            api.getLineMessages(Object.values(LINES_SIRI)), // Fetched once for all
            api.fetchWeather(), // Fetched once for all
            api.fetchVelibStation(VELIB_STATIONS.VINCENNES),
            api.fetchVelibStation(VELIB_STATIONS.BREUIL),
 
        ]);

        // Set transport state
        setRerDepartures(rerVisits);
        setRerTraffic(rerMsgs);
        setJoinvilleBus(joinvilleVisits);
        setHippodromeBus(hippoVisits);
        setBreuilBus(breuilVisits);
        setGlobalTraffic(globalMsgs);

        // Set side column state
        setWeather(weatherData);
        setBestRoute(await api.computeBestRouteJoinville(hippoVisits));
        setVelib({ vincennes: vincennesVelib, breuil: breuilVelib });
        
        // Set ticker state
        setTickerData({
            timeWeather: api.formatWeatherForTicker(weatherData),
             traffic: globalMsgs.length > 0 ? `⚠️ ${globalMsgs[0].message}` : "✅ Trafic normal"
        });

        updateLastUpdate();
    }, []);

    const fetchInfrequentData = useCallback(async () => {
        setPmu(await api.fetchPMU());
        setNews(await api.fetchNews());
        updateLastUpdate();
    }, []);


    useEffect(() => {
        fetchPrimaryData();
        fetchInfrequentData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useInterval(fetchPrimaryData, 60 * 1000);
    useInterval(fetchInfrequentData, 15 * 60 * 1000);
    
    return (
        <>
            <Header lastUpdate={lastUpdate} />
            <TrafficBanner messages={globalTraffic} />
            <main className="dashboard-grid">
                <div className="grid-rer min-h-0"><TransportCard icon="🚆" title="RER A – JOINVILLE-LE-PONT" departures={rerDepartures} trafficInfo={rerTraffic} isRerA={true} /></div>
                <div className="grid-bus-j min-h-0"><TransportCard icon="🚌" title="BUS – JOINVILLE-LE-PONT" departures={joinvilleBus} /></div>
                <div className="grid-bus-h min-h-0"><TransportCard icon="🚌" title="BUS – HIPPODROME DE VINCENNES" departures={hippodromeBus} /></div>
                <div className="grid-bus-b min-h-0"><TransportCard icon="🚌" title="BUS – ÉCOLE DU BREUIL" departures={breuilBus} /></div>
                <div className="grid-quick min-h-0"><QuickInfoCard weather={weather} route={bestRoute} velibData={velib} /></div>
                <div className="grid-pmu min-h-0"><PmuCard races={pmu} /></div>
                <div className="grid-news min-h-0"><NewsCard newsItems={news} /></div>
            </main>
            <Footer tickerData={tickerData} />
        </>
    );
};

export default App;