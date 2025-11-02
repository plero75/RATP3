
export interface StopVisit {
    lineId: string | null;
    dest: string;
    minutes: number | null;
    expectedISO: string | null;
    aimedISO: string | null;
    status: string;
    platform: string | null;
    cancelled: boolean;
    lineMeta?: LineMeta;
}

export interface LineMeta {
    id: string;
    code: string;
    color: string;
    textColor: string;
}

export interface TrafficMessage {
    message: string;
    type: 'ok' | 'alert';
}

export interface Weather {
    temperature: number;
    weathercode: number;
}

export interface VelibStationData {
    mechanical: number;
    ebike: number;
    docks: number;
}

export interface VelibData {
    vincennes: VelibStationData | null;
    breuil: VelibStationData | null;
}

export interface PmuRace {
    numReunion: string;
    numCourse: string;
    libelle: string;
    heureDepart: string;
}

export interface NewsItem {
    title: string;
    desc: string;
}

export interface BestRouteOption {
    label: string;
    total: number;
    detail: string;
}

export interface TickerData {
    timeWeather: string;
    traffic: string;
}

export interface QuickInfoCardProps {
    weather: Weather | null;
    route: BestRouteOption | null;
    velibData: VelibData | null;
}
