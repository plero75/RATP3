
import { PROXY, WEATHER_URL, RSS_URL, STOP_IDS, VELIB_STATIONS, WEATHER_CODES, HOROSCOPE_SIGNS } from '../constants';
import type { StopVisit, LineMeta, TrafficMessage, Weather, VelibStationData, PmuRace, NewsItem, BestRouteOption } from '../types';

// === Utils ===
const cleanText = (str: string = ""): string => {
    return str.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#039;/gi, "'").replace(/&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").trim().replace(/<[^>]*>/g, " ").replace(/[<>]/g, " ").replace(/\s+/g, " ").trim();
}

async function fetchJSON<T>(url: string, timeout = 20000): Promise<T | null> {
    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeout);
        const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
        clearTimeout(timer);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json() as T;
    } catch (e) {
        console.error("fetchJSON error", url, e instanceof Error ? e.message : e);
        return null;
    }
}

async function fetchText(url: string, timeout = 20000): Promise<string> {
    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeout);
        const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
        clearTimeout(timer);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.text();
    } catch (e) {
        console.error("fetchText error", url, e instanceof Error ? e.message : e);
        return "";
    }
}

const minutesFromISO = (iso?: string | null): number | null => {
    if (!iso) return null;
    return Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 60000));
}

// === Transport API ===
const lineMetaCache = new Map<string, LineMeta>();

export async function fetchLineMetadata(lineId: string): Promise<LineMeta> {
    const fallbackMeta = { id: lineId, code: lineId, color: "#2450a4", textColor: "#fff" };
    if (!lineId) return fallbackMeta;
    if (lineMetaCache.has(lineId)) return lineMetaCache.get(lineId)!;

    const url = `https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/referentiel-des-lignes/records?where=id_line%3D%22${lineId}%22&limit=1`;
    const data = await fetchJSON<any>(url, 10000);

    if (data?.results?.length) {
        const e = data.results[0];
        const meta: LineMeta = {
            id: lineId,
            code: e.shortname_line || e.name_line || lineId,
            color: (e.colourweb_hexa || "#2450a4").replace(/^#?/, '#'),
            textColor: (e.textcolourweb_hexa || "#fff").replace(/^#?/, '#'),
        };
        lineMetaCache.set(lineId, meta);
        return meta;
    }
    lineMetaCache.set(lineId, fallbackMeta);
    return fallbackMeta;
}

const parseStop = (data: any): StopVisit[] => {
    const visits = data?.Siri?.ServiceDelivery?.StopMonitoringDelivery?.[0]?.MonitoredStopVisit;
    if (!Array.isArray(visits)) return [];
    return visits.map((v: any) => {
        const mv = v.MonitoredVehicleJourney || {};
        const call = mv.MonitoredCall || {};
        const lineRef = mv.LineRef?.value || mv.LineRef || "";
        const lineId = (lineRef.match(/C\d{5}/) || [null])[0];
        const destDisplay = cleanText(call.DestinationDisplay?.[0]?.value || call.DestinationDisplay?.value || "");
        const expected = call.ExpectedDepartureTime || call.ExpectedArrivalTime || null;
        const aimed = call.AimedDepartureTime || call.AimedArrivalTime || null;
        const status = call.DepartureStatus || call.ArrivalStatus || "onTime";
        const platform = call.DeparturePlatformName?.value || call.ArrivalPlatformName?.value || null;
        const isCancelled = call.Cancellation || status?.toLowerCase() === "cancelled" || mv.Monitored === false;
        return { lineId, dest: destDisplay, minutes: minutesFromISO(expected), expectedISO: expected, aimedISO: aimed, status, platform, cancelled: !!isCancelled };
    });
};

export async function fetchStopMonitoring(stopId: string): Promise<StopVisit[]> {
    const url = PROXY + encodeURIComponent(`https://prim.iledefrance-mobilites.fr/marketplace/stop-monitoring?MonitoringRef=${stopId}`);
    const data = await fetchJSON(url);
    const visits = parseStop(data);
    const visitsWithMeta = await Promise.all(visits.map(async (v) => ({
        ...v,
        lineMeta: v.lineId ? await fetchLineMetadata(v.lineId) : undefined
    })));
    return visitsWithMeta;
}

export async function getLineMessages(lineRefs: string[]): Promise<TrafficMessage[]> {
    const msgs: string[] = [];
    await Promise.all((lineRefs || []).map(async (lineRef) => {
        try {
            const url = PROXY + encodeURIComponent(`https://prim.iledefrance-mobilites.fr/marketplace/general-message?LineRef=${encodeURIComponent(lineRef)}`);
            const data = await fetchJSON<any>(url, 12000);
            const deliveries = data?.Siri?.ServiceDelivery?.GeneralMessageDelivery || [];
            deliveries.forEach((del: any) => {
                (del.InfoMessage || []).forEach((msg: any) => {
                    const txt = cleanText(msg?.Content?.Message?.[0]?.MessageText?.[0]?.value || msg?.Content?.Message?.MessageText?.value || msg?.Description || "");
                    if (txt) msgs.push(txt);
                });
            });
        } catch (e) { /* ignore */ }
    }));
    const uniqueMsgs = [...new Set(msgs)];
    return uniqueMsgs.map(message => ({ message, type: 'alert' }));
}

// === Side Services ===
export async function fetchWeather(): Promise<Weather | null> {
    const data = await fetchJSON<any>(PROXY + encodeURIComponent(WEATHER_URL), 10000);
    return data?.current_weather ? { temperature: data.current_weather.temperature, weathercode: data.current_weather.weathercode } : null;
}

export async function fetchVelibStation(stationId: string): Promise<VelibStationData | null> {
    try {
        const url = PROXY + encodeURIComponent(`https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/velib-disponibilite-en-temps-reel/records?where=stationcode%3D${encodeURIComponent(stationId)}&limit=1`);
        const data = await fetchJSON<any>(url);
        const st = data?.results?.[0];
        if (!st) return null;
        return {
            mechanical: st.mechanical_bikes || 0,
            ebike: st.ebike_bikes || 0,
            docks: st.numdocksavailable || 0,
        };
    } catch {
        return null;
    }
}

export async function computeBestRouteJoinville(hippodromeVisits: StopVisit[]): Promise<BestRouteOption | null> {
    const busNext = hippodromeVisits.sort((a, b) => (a.minutes ?? 99) - (b.minutes ?? 99))[0];
    const nextBusMin = busNext?.minutes != null ? busNext.minutes : null;

    let velibOK = false;
    const velibStation = await fetchVelibStation(VELIB_STATIONS.VINCENNES);
    if (velibStation) {
        velibOK = (velibStation.mechanical + velibStation.ebike) > 0;
    }

    const MARCHE = 15, VELIB = 6, BUS_TRAVEL = 5;
    const opts: BestRouteOption[] = [
        { label: "🚶 Marche", total: MARCHE, detail: "trajet direct" },
        { label: "🚲 Vélib’", total: velibOK ? VELIB : Infinity, detail: velibOK ? "vélo disponible" : "aucun vélo" }
    ];
    if (nextBusMin != null) {
        opts.push({ label: "🚌 Bus 77/201", total: nextBusMin + BUS_TRAVEL, detail: `attente ${nextBusMin} min + ~${BUS_TRAVEL} min` });
    }
    opts.sort((a, b) => a.total - b.total);
    return opts[0];
}

export async function fetchPMU(): Promise<PmuRace[]> {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = String(now.getFullYear());
    const today = day + month + year;
    const url = PROXY + encodeURIComponent(`https://offline.turfinfo.api.pmu.fr/rest/client/7/programme/${today}`);
    const data = await fetchJSON<any>(url, 15000);
    if (!data) return [];
    const courses = data?.programme?.courses || data?.programme?.reunions?.flatMap((r: any) => r.courses) || [];
    return courses.slice(0, 6).map((c: any) => ({
        numReunion: String(c.numReunion ?? c.reunion ?? '?'),
        numCourse: String(c.numCourse ?? c.course ?? '?'),
        libelle: c.libelleCourse || c.libelle || '',
        heureDepart: c.heureDepart || c.depart || ''
    }));
}

export async function fetchNews(): Promise<NewsItem[]> {
    const xml = await fetchText(PROXY + encodeURIComponent(RSS_URL), 15000);
    if (!xml) return [];
    try {
        const doc = new DOMParser().parseFromString(xml, "application/xml");
        const nodes = [...doc.querySelectorAll("item")].slice(0, 6);
        return nodes.map(n => ({
            title: cleanText(n.querySelector("title")?.textContent || ""),
            desc: cleanText(n.querySelector("description")?.textContent || "")
        }));
    } catch {
        return [];
    }
}

let signIdx = 0;
 

export const formatWeatherForTicker = (weather: Weather | null): string => {
    if (!weather) return "";
    const desc = WEATHER_CODES[weather.weathercode] || "";
    const ico = weatherEmojiFromCode(weather.weathercode);
    return `${ico} ${Math.round(weather.temperature)}°C (${desc})`.trim();
};

export const weatherEmojiFromCode = (code: number) => {
    if ([0, 1].includes(code)) return "☀️";
    if ([2, 3].includes(code)) return "⛅";
    if ([61, 63, 65, 80, 81, 82].includes(code)) return "🌧️";
    if ([95, 96, 99].includes(code)) return "⛈️";
    if ([45, 48].includes(code)) return "🌫️";
    return "🌤️";
};