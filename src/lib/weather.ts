// ─── Agricultural Weather Engine ─────────────────────────────────────────────
// Deterministic, seeded weather simulation with full agri-metric suite.
// Same date + country always produces the same result (safe for SSR hydration).

export type WeatherCondition =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'light-rain'
  | 'heavy-rain'
  | 'thunderstorm'
  | 'fog'
  | 'snow';

export type RiskLevel = 'none' | 'low' | 'medium' | 'high';

export interface DailyWeather {
  date: string; // YYYY-MM-DD
  // Atmospheric
  high: number;         // °C
  low: number;          // °C
  feelsLike: number;    // °C
  condition: WeatherCondition;
  humidity: number;     // %
  dewPoint: number;     // °C
  precipProb: number;   // %
  precipMm: number;     // mm
  windSpeed: number;    // km/h
  windGust: number;     // km/h
  windDir: string;      // N / NE / E …
  uvIndex: number;      // 0–11
  pressure: number;     // hPa
  visibility: number;   // km
  solarRad: number;     // MJ m⁻² day⁻¹
  // Soil
  soilTemp: number;     // °C at 10 cm
  soilMoisture: number; // % vol
  // Agri metrics
  et0: number;          // mm day⁻¹ (reference evapotranspiration)
  gdd: number;          // growing degree-days, base 10 °C
  vpd: number;          // kPa vapor-pressure deficit
  // Risk assessment
  frostRisk: RiskLevel;
  heatStress: RiskLevel;
  diseaseRisk: RiskLevel;
  sprayWindow: 'open' | 'marginal' | 'closed';
  plantingSuitability: number; // 0–100
}

export interface HourlyPoint {
  hour: number;
  temp: number;
  condition: WeatherCondition;
  precip: number; // mm
}

// ─── Climate profiles [monthly, index 0 = Jan] ────────────────────────────────
// hi / lo in °C, rh in %, rain = monthly total mm
type Profile = { hi: number[]; lo: number[]; rh: number[] };

const P: Record<string, Profile> = {
  GH: {
    hi: [33,34,34,33,31,28,27,27,29,30,31,32],
    lo: [23,24,25,24,23,22,22,22,22,23,23,22],
    rh: [78,76,76,78,82,86,88,88,85,85,82,79],
  },
  NG: {
    hi: [33,35,35,34,31,29,27,27,29,32,33,32],
    lo: [18,20,22,23,22,21,21,21,21,21,19,17],
    rh: [55,52,60,72,78,84,86,87,83,75,62,54],
  },
  AR: {
    hi: [29,28,25,19,14,10,10,13,17,21,25,28],
    lo: [17,17,14, 9, 5, 2, 2, 4, 7,10,14,16],
    rh: [65,65,68,73,77,80,79,76,70,65,63,63],
  },
  BR: {
    hi: [29,29,28,26,24,23,23,25,26,27,28,29],
    lo: [20,20,19,17,15,13,13,15,17,18,19,20],
    rh: [80,82,84,85,80,76,74,72,72,75,79,80],
  },
  CL: {
    hi: [29,28,25,20,15,12,11,14,17,21,26,28],
    lo: [11,11, 9, 6, 4, 2, 1, 3, 5, 7, 9,11],
    rh: [55,55,60,65,72,76,75,70,65,58,55,53],
  },
  MX: {
    hi: [24,26,29,31,32,30,28,28,27,26,24,23],
    lo: [ 7, 8,11,13,15,15,14,14,13,11, 9, 7],
    rh: [52,48,44,46,55,68,70,70,72,65,58,54],
  },
  ES: {
    hi: [12,13,16,18,22,27,31,31,27,21,15,12],
    lo: [ 4, 5, 7, 9,12,17,20,20,17,13, 8, 5],
    rh: [72,68,62,60,58,52,40,42,52,65,72,74],
  },
  CO: {
    hi: [24,25,25,24,23,22,22,23,23,23,23,23],
    lo: [10,11,12,13,13,13,13,13,13,12,11,10],
    rh: [70,68,72,75,76,78,75,72,74,75,73,70],
  },
  PE: {
    hi: [27,27,26,24,21,19,18,19,21,23,24,26],
    lo: [18,18,18,16,14,13,12,13,14,15,16,17],
    rh: [80,82,83,82,78,78,78,76,74,72,74,78],
  },
};
const DEFAULT_PROFILE: Profile = {
  hi: [ 8,10,14,18,22,27,30,29,25,18,12, 8],
  lo: [ 0, 1, 4, 7,11,15,18,17,14, 9, 4, 1],
  rh: [70,65,60,58,60,60,58,60,65,70,72,72],
};

const SOUTHERN = new Set(['AR','BO','BR','CL','PY','PE','UY']);
const WIND_DIRS = ['N','NE','E','SE','S','SW','W','NW'];

// ─── Seeded pseudo-random [0, 1) ─────────────────────────────────────────────
function sr(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// ─── Core generator ──────────────────────────────────────────────────────────
export function generateWeather(date: Date, countryCode: string): DailyWeather {
  const m = date.getMonth();           // 0-based
  const d = date.getDate();
  const y = date.getFullYear();
  const S = y * 100000 + (m + 1) * 1000 + d * 17; // base seed

  const profile = P[countryCode] ?? DEFAULT_PROFILE;
  const mi = SOUTHERN.has(countryCode) ? (m + 6) % 12 : m; // hemisphere flip

  const baseHi = profile.hi[mi];
  const baseLo = profile.lo[mi];
  const baseRh = profile.rh[mi];

  const hiVar = (sr(S)      - 0.5) * 7;
  const loVar = (sr(S + 1)  - 0.5) * 5;
  const high  = Math.round(baseHi + hiVar);
  const low   = Math.round(baseLo + loVar);
  const avg   = (high + low) / 2;

  // Precipitation probability driven by humidity profile
  const rhFactor  = (baseRh - 55) / 45;             // -1 … 1
  const precipProb = Math.max(3, Math.min(95,
    18 + rhFactor * 45 + (sr(S + 2) - 0.5) * 38));

  // Weather condition
  let condition: WeatherCondition;
  const rC = sr(S + 3);
  if      (precipProb > 78) condition = rC > 0.55 ? 'thunderstorm' : 'heavy-rain';
  else if (precipProb > 52) condition = 'light-rain';
  else if (precipProb > 32) condition = 'partly-cloudy';
  else if (precipProb > 16) condition = 'cloudy';
  else                      condition = 'clear';

  const humidity  = Math.round(Math.max(20, Math.min(98,
    baseRh + (sr(S + 4) - 0.5) * 22)));
  const dewPoint  = Math.round(avg - ((100 - humidity) / 5));

  // Fog: cool, very humid
  if (avg < 15 && humidity > 88 && sr(S + 5) > 0.65) condition = 'fog';
  // Snow: below freezing + precipitation
  if (low <= -1 && precipProb > 28) condition = 'snow';

  const windSpeed = Math.round(4 + sr(S + 6) * 32);
  const windGust  = Math.round(windSpeed * (1.2 + sr(S + 7) * 0.5));
  const windDir   = WIND_DIRS[Math.floor(sr(S + 8) * 8)];

  const uvIndex = condition === 'clear'         ? Math.round(2 + sr(S + 9) * 9)
               : condition === 'partly-cloudy'  ? Math.round(1 + sr(S + 9) * 5)
               :                                   Math.round(sr(S + 9) * 3);

  const pressure   = Math.round(1005 + (sr(S + 10) - 0.5) * 28);
  const visibility = condition === 'fog'         ? parseFloat((0.3 + sr(S + 11) * 2.5).toFixed(1))
                   : condition === 'thunderstorm' ? parseFloat((2  + sr(S + 11) * 6  ).toFixed(1))
                   :                                parseFloat((6  + sr(S + 11) * 24 ).toFixed(1));

  // Solar radiation (MJ m⁻² day⁻¹)
  const clearSky = 10 + (avg / 40) * 15 + sr(S + 12) * 5;
  const cloudFactor = condition === 'clear' ? 1 : condition === 'partly-cloudy' ? 0.72
                    : condition === 'cloudy' ? 0.45 : 0.3;
  const solarRad   = parseFloat((clearSky * cloudFactor).toFixed(1));

  // Soil (10 cm depth tracks air temp with damping + lag)
  const soilTemp     = Math.max(0, Math.round(avg * 0.88 - 0.5 + (sr(S + 13) - 0.5) * 2));
  const soilMoisture = Math.round(Math.max(10, Math.min(88,
    28 + precipProb * 0.52 + (sr(S + 14) - 0.5) * 18)));

  // ET₀ – simplified Hargreaves-Samani
  const et0 = parseFloat(Math.max(0.3,
    0.0023 * solarRad * (avg + 17.8) * Math.sqrt(Math.max(0, high - low))
  ).toFixed(1));

  // GDD base 10 °C
  const gdd = parseFloat(Math.max(0, avg - 10).toFixed(1));

  // VPD (kPa)
  const es  = 0.6108 * Math.exp((17.27 * avg) / (avg + 237.3));
  const ea  = (humidity / 100) * es;
  const vpd = parseFloat(Math.max(0, es - ea).toFixed(2));

  // Feels-like (wind chill below 10°C, heat index above 27°C)
  let feelsLike = avg;
  if (avg < 10 && windSpeed > 5)  feelsLike = avg - (windSpeed - 5) * 0.12;
  else if (avg > 27 && humidity > 50) feelsLike = avg + (humidity - 50) * 0.06 + (uvIndex > 6 ? 2 : 0);
  feelsLike = Math.round(feelsLike);

  // Precipitation amount (mm)
  const precipMm = ['light-rain','heavy-rain','thunderstorm'].includes(condition)
    ? parseFloat((sr(S + 15) * (condition === 'thunderstorm' ? 45
        : condition === 'heavy-rain' ? 30 : 10)).toFixed(1))
    : condition === 'snow' ? parseFloat((sr(S + 15) * 12).toFixed(1))
    : 0;

  // ── Risk assessments ────────────────────────────────────────────────────────
  const frostRisk: RiskLevel = low <= -2 ? 'high' : low <= 1 ? 'medium' : low <= 4 ? 'low' : 'none';
  const heatStress: RiskLevel = high >= 40 ? 'high' : high >= 36 ? 'medium' : high >= 32 ? 'low' : 'none';
  // Disease pressure: warm + humid favors fungal pathogens
  const diseaseRisk: RiskLevel =
    humidity > 82 && avg > 14 && avg < 30 ? 'high' :
    humidity > 70 && avg > 10             ? 'medium' : 'low';
  // Spray window: avoid when windy or wet
  const sprayWindow =
    windSpeed < 18 && precipProb < 20 && !['light-rain','heavy-rain','thunderstorm'].includes(condition)
      ? 'open'
    : windSpeed < 28 && precipProb < 35
      ? 'marginal'
      : 'closed';

  // ── Planting suitability 0–100 ───────────────────────────────────────────────
  let suit = 72;
  if (frostRisk === 'high')   suit -= 55;
  else if (frostRisk === 'medium') suit -= 32;
  else if (frostRisk === 'low')    suit -= 14;
  if (heatStress === 'high')  suit -= 42;
  else if (heatStress === 'medium') suit -= 26;
  else if (heatStress === 'low')    suit -= 10;
  if (condition === 'thunderstorm') suit -= 35;
  else if (condition === 'heavy-rain') suit -= 25;
  else if (condition === 'light-rain') suit -= 10;
  else if (condition === 'clear' && humidity > 25) suit += 12;
  if (soilMoisture > 20 && soilMoisture < 68) suit += 8;
  if (windSpeed > 45) suit -= 22;
  else if (windSpeed > 30) suit -= 10;
  suit = Math.max(0, Math.min(100, suit));

  return {
    date: date.toISOString().split('T')[0],
    high, low, feelsLike, condition, humidity, dewPoint,
    precipProb: Math.round(precipProb), precipMm,
    windSpeed, windGust, windDir,
    uvIndex, pressure, visibility, solarRad,
    soilTemp, soilMoisture, et0, gdd, vpd,
    frostRisk, heatStress, diseaseRisk, sprayWindow,
    plantingSuitability: suit,
  };
}

// ─── Intra-day temperature curve (sine approximation) ────────────────────────
export function getHourlyData(w: DailyWeather): HourlyPoint[] {
  const avg   = (w.high + w.low) / 2;
  const range = w.high - w.low;
  const hours = [6, 9, 12, 15, 18, 21];
  return hours.map(h => {
    // Min ~6 am, max ~14:00
    const t = Math.round(avg + (range / 2) * Math.sin(((h - 6) / 12) * Math.PI - Math.PI / 6));
    // Rain more likely midday/afternoon in convective conditions
    const precip = ['thunderstorm','heavy-rain'].includes(w.condition) && h >= 12 && h <= 18
      ? parseFloat((w.precipMm / 3).toFixed(1)) : 0;
    return { hour: h, temp: t, condition: w.condition, precip };
  });
}

// ─── Planting advisory ────────────────────────────────────────────────────────
export interface PlantingAdvisory {
  headline: string;
  tips: string[];
  irrigationNote: string;
}

export function getPlantingAdvisory(w: DailyWeather): PlantingAdvisory {
  const tips: string[] = [];

  if (w.frostRisk === 'high')
    tips.push('Cover frost-sensitive crops before sunset — hard freeze expected.');
  else if (w.frostRisk === 'medium')
    tips.push('Light frost possible overnight — protect transplants and seedlings.');

  if (w.heatStress === 'high')
    tips.push('Extreme heat: irrigate before 8 am, provide shade cloth on seedlings.');
  else if (w.heatStress === 'medium')
    tips.push('High temperatures — schedule irrigation for early morning or evening.');

  if (w.diseaseRisk === 'high')
    tips.push('High fungal pressure (warm + humid). Avoid overhead irrigation; scout for blight/mold.');
  else if (w.diseaseRisk === 'medium')
    tips.push('Elevated fungal risk — ensure good airflow and avoid leaf wetness at night.');

  if (w.condition === 'thunderstorm')
    tips.push('Dangerous lightning — secure equipment and stay out of open fields.');
  else if (w.condition === 'heavy-rain')
    tips.push('Heavy rainfall expected — check drainage to prevent waterlogging and root rot.');

  if (w.windSpeed > 40)
    tips.push('High winds — delay all spraying operations; risk of spray drift.');
  else if (w.sprayWindow === 'open')
    tips.push('Good spray window: wind and rain conditions are favorable for applying agrochemicals.');
  else if (w.sprayWindow === 'marginal')
    tips.push('Marginal spray window — reduce spray volume and use anti-drift nozzles.');

  if (w.vpd > 2.8)
    tips.push(`High VPD (${w.vpd} kPa) — crops under moisture stress; increase irrigation frequency.`);
  else if (w.vpd < 0.5 && w.humidity > 85)
    tips.push('Very low VPD + high humidity — reduce irrigation; monitor for fungal pressure.');

  if (w.uvIndex >= 9)
    tips.push('Extreme UV — wear full sun protection when working outdoors.');

  if (w.et0 > 6)
    tips.push(`Very high evapotranspiration (${w.et0} mm/day) — check soil moisture twice daily.`);

  // Irrigation note
  let irrigationNote: string;
  if (w.precipMm > w.et0)
    irrigationNote = `Rainfall (${w.precipMm} mm) exceeds ET₀ — skip scheduled irrigation today.`;
  else if (w.precipProb > 60)
    irrigationNote = `Rain likely (${w.precipProb}% probability) — hold off until forecast clears.`;
  else if (w.soilMoisture < 30 && w.et0 > 3)
    irrigationNote = `Soil moisture low (${w.soilMoisture}%) + ET₀ ${w.et0} mm/day — irrigate this morning.`;
  else if (w.soilMoisture > 65)
    irrigationNote = `Soil adequately moist (${w.soilMoisture}%) — irrigation not needed today.`;
  else
    irrigationNote = `Monitor soil moisture (${w.soilMoisture}%). ET₀ of ${w.et0} mm/day suggests mid-week irrigation.`;

  const s = w.plantingSuitability;
  const headline =
    s >= 88 ? 'Excellent field conditions — optimal window for planting and transplanting.' :
    s >= 72 ? 'Good conditions — proceed with normal planting and field operations.' :
    s >= 55 ? 'Fair conditions — prioritize resilient crops; monitor closely.' :
    s >= 35 ? 'Challenging conditions — essential tasks only; protect sensitive crops.' :
              'Adverse conditions — postpone planting; focus on crop protection.';

  return { headline, tips: tips.slice(0, 5), irrigationNote };
}
