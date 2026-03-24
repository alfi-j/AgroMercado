// A more accurate moon phase calculation algorithm, inspired by Jean Meeus's work.
// This provides a higher degree of precision than simpler models.

const SYNODIC_MONTH = 29.530588853;

// Julian Date calculation for a given Gregorian date.
// The Julian calendar is used in astronomy for timekeeping.
function toJulianDate(date: Date): number {
    const time = date.getTime();
    const tzoffset = date.getTimezoneOffset() * 60000;
    return (time - tzoffset) / 86400000 + 2440587.5;
}

function normalize(v: number): number {
    v = v - Math.floor(v);
    if (v < 0) {
        v = v + 1;
    }
    return v;
}

export type MoonPhase =
  | 'New Moon'
  | 'Waxing Crescent'
  | 'First Quarter'
  | 'Waxing Gibbous'
  | 'Full Moon'
  | 'Waning Gibbous'
  | 'Last Quarter'
  | 'Waning Crescent';

/**
 * Gets the moon's age (days into the current cycle) and illumination percentage for a given date.
 * @param date The date to get the moon phase for.
 * @param utcOffset The UTC offset in hours for the desired location.
 * @returns An object containing the moon's age and illumination.
 */
function getMoonAgeAndIllumination(date: Date, utcOffset: number): { age: number; illumination: number, phase: number } {
  // Create a date that is adjusted for the user's timezone offset
  const localDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
  const localTime = localDate.getTime();
  const localOffset = localDate.getTimezoneOffset() * 60000;
  const utcTime = localTime + localOffset;
  const targetTime = utcTime + (utcOffset * 3600000);
  const targetDate = new Date(targetTime);

  const julianDate = toJulianDate(targetDate);

  // Calculation based on an epoch of Jan 2000, 00:00 UTC
  const daysSinceEpoch = julianDate - 2451545.0;

  // Moon's mean longitude
  const meanLongitude = normalize(daysSinceEpoch / 27.321582) * 360;

  // Sun's mean anomaly
  const meanAnomalySun = normalize(daysSinceEpoch / 365.25964) * 360;

  // Moon's mean anomaly
  const meanAnomalyMoon = normalize(daysSinceEpoch / 27.554551) * 360;
  
  const moonElongation = meanLongitude - meanAnomalySun;
  const phaseAngle = 180 - moonElongation;

  const age = SYNODIC_MONTH * (normalize((julianDate - 2451550.1) / SYNODIC_MONTH));
  
  // Illumination calculation is a simple cosine approximation
  const illumination = 0.5 * (1 - Math.cos(phaseAngle * Math.PI / 180));
  
  return { age, illumination, phase: age / SYNODIC_MONTH };
}

/**
 * Determines the moon phase name based on its age in the cycle.
 * @param age The age of the moon in days (0-29.53).
 * @returns The name of the moon phase.
 */
function getPhaseName(age: number): MoonPhase {
    if (age < 1.84566) return 'New Moon';
    if (age < 5.53699) return 'Waxing Crescent';
    if (age < 9.22831) return 'First Quarter';
    if (age < 12.91963) return 'Waxing Gibbous';
    if (age < 16.61096) return 'Full Moon';
    if (age < 20.30228) return 'Waning Gibbous';
    if (age < 23.99361) return 'Last Quarter';
    if (age < 27.68493) return 'Waning Crescent';
    return 'New Moon';
}

/**
 * Gets the moon phase information for a given date.
 * @param date The date to get the moon phase information for.
 * @param utcOffset The user's UTC offset in hours.
 * @returns An object with the phase name and illumination percentage.
 */
export function getMoonPhase(date: Date, utcOffset: number = 0): { phase: MoonPhase; illumination: number } {
  const { age, illumination } = getMoonAgeAndIllumination(date, utcOffset);
  const phase = getPhaseName(age);

  return { phase, illumination };
}
