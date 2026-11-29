/**
 * Astronomical Moon Phase & Illumination Algorithm (Jean Meeus / Conway Ephemeris)
 * Computes exact Julian Day, synodic cycle offset, phase octant, and illuminated fraction.
 */

export type MoonPhase = 
  | "New Moon"
  | "Waxing Crescent"
  | "First Quarter"
  | "Waxing Gibbous"
  | "Full Moon"
  | "Waning Gibbous"
  | "Last Quarter"
  | "Waning Crescent";

export interface MoonData {
  moonPhase: MoonPhase;
  moonIllumination: number; // 0 to 100%
  phaseAngle: number; // 0 to 360 degrees
  ageDays: number; // 0 to 29.53 days
}

export function getMoonData(date: Date): MoonData {
  const year = date.getUTCFullYear();
  let month = date.getUTCMonth() + 1;
  let y = year;
  if (month <= 2) {
    y -= 1;
    month += 12;
  }
  const day = date.getUTCDate();
  const hour = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;

  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5 + hour / 24.0;

  // Synodic lunar cycle: 29.530588853 days
  // Known reference New Moon: January 6, 2000 at 18:14 UTC (JD 2451549.26)
  const cycle = 29.530588853;
  let daysSince = (jd - 2451549.26) % cycle;
  if (daysSince < 0) {
    daysSince += cycle;
  }

  // Phase angle in radians (0 = New Moon, PI = Full Moon, 2*PI = New Moon)
  const angleRad = (daysSince / cycle) * 2 * Math.PI;
  const illumination = ((1 - Math.cos(angleRad)) / 2) * 100.0;
  const degrees = (daysSince / cycle) * 360.0;

  // 8 octants centered at 0, 45, 90, 135, 180, 225, 270, 315 degrees (+/- 22.5 deg)
  const octant = Math.floor((degrees + 22.5) / 45.0) % 8;

  const phases: MoonPhase[] = [
    "New Moon",
    "Waxing Crescent",
    "First Quarter",
    "Waxing Gibbous",
    "Full Moon",
    "Waning Gibbous",
    "Last Quarter",
    "Waning Crescent"
  ];

  return {
    moonPhase: phases[octant],
    moonIllumination: Math.round(illumination * 100) / 100,
    phaseAngle: Math.round(degrees * 100) / 100,
    ageDays: Math.round(daysSince * 100) / 100
  };
}

