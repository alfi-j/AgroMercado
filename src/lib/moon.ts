// Simple yet accurate moon phase calculation algorithm
// Ported from https://www.subsystems.us/uploads/9/8/9/4/98948044/moonphase.pdf

const SYNODIC_MONTH = 29.53058867;
// A known new moon date (January 6, 2000)
const KNOWN_NEW_MOON = new Date(2000, 0, 6);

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
 * Calculates the number of days between two dates.
 * @param date1 The first date.
 * @param date2 The second date.
 * @returns The number of days between the two dates.
 */
function daysBetween(date1: Date, date2: Date): number {
  const UTC1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const UTC2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());
  return (UTC2 - UTC1) / (1000 * 60 * 60 * 24);
}

/**
 * Normalizes a value to be within a range.
 * @param value The value to normalize.
 * @returns The normalized value (between 0 and 1).
 */
function normalize(value: number): number {
  let v = value - Math.floor(value);
  if (v < 0) {
    v = v + 1;
  }
  return v;
}

/**
 * Gets the moon's age (days into the current cycle) and illumination percentage for a given date.
 * @param date The date to get the moon phase for.
 * @returns An object containing the moon's age and illumination.
 */
function getMoonAgeAndIllumination(date: Date): { age: number; illumination: number } {
  const daysSinceKnownNewMoon = daysBetween(KNOWN_NEW_MOON, date);
  const phase = normalize(daysSinceKnownNewMoon / SYNODIC_MONTH);
  const age = phase * SYNODIC_MONTH;

  // Illumination calculation is a simple cosine approximation
  const illumination = 0.5 * (1 - Math.cos(2 * Math.PI * phase));
  
  return { age, illumination };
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
 * @returns An object with the phase name and illumination percentage.
 */
export function getMoonPhase(date: Date): { phase: MoonPhase; illumination: number } {
  const { age, illumination } = getMoonAgeAndIllumination(date);
  const phase = getPhaseName(age);

  return { phase, illumination };
}
