
export const PROXY = "https://ratp-proxy.hippodrome-proxy42.workers.dev/?url=";
export const WEATHER_URL = "https://api.open-meteo.com/v1/forecast?latitude=48.835&longitude=2.45&current_weather=true";
export const RSS_URL = "https://www.lemonde.fr/rss/en_continu.xml";

export const STOP_IDS = {
  RER_A: "STIF:StopArea:SP:43135:",
  JOINVILLE: "STIF:StopArea:SP:70640:",
  HIPPODROME: "STIF:StopArea:SP:463641:",
  BREUIL: "STIF:StopArea:SP:463644:"
};

export const LINES_SIRI = { 
  RER_A: "STIF:Line::A:", 
  BUS_77: "STIF:Line::77:", 
  BUS_201: "STIF:Line::201:" 
};

export const VELIB_STATIONS = { VINCENNES: "12163", BREUIL: "12128" };

export const WEATHER_CODES: { [key: number]: string } = { 
    0:"Ciel dégagé",1:"Principalement clair",2:"Partiellement nuageux",3:"Couvert",45:"Brouillard",48:"Brouillard givrant",51:"Bruine faible",53:"Bruine",55:"Bruine forte",61:"Pluie faible",63:"Pluie modérée",65:"Pluie forte",80:"Averses faibles",81:"Averses modérées",82:"Fortes averses",95:"Orages",96:"Orages grêle",99:"Orages grêle" 
};

export const HOROSCOPE_SIGNS = [ 
    { fr: "Bélier", en: "Aries" },{ fr: "Taureau", en: "Taurus" },{ fr: "Gémeaux", en: "Gemini" }, { fr: "Cancer", en: "Cancer" },{ fr: "Lion", en: "Leo" },{ fr: "Vierge", en: "Virgo" }, { fr: "Balance", en: "Libra" },{ fr: "Scorpion", en: "Scorpio" },{ fr: "Sagittaire", en: "Sagittarius" }, { fr: "Capricorne", en: "Capricorn" },{ fr: "Verseau", en: "Aquarius" },{ fr: "Poissons", en: "Pisces" } 
];
