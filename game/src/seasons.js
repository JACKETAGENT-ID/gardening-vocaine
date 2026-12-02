// Seasons, the season calendar and weather for Rooftop Garden Co-op.
// A year is 4 seasons of 7 days. Rain fills the rooftop rain barrels, so
// water is a resource that carries between days — save it for dry spells.

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7fb069', note: 'Tomatoes love Spring sun. Gentle rain fills the barrels.' },
  { id: 'summer', name: 'Summer', color: '#e8b93e', note: 'Beans and strawberries peak in Summer — but the sun drinks fast.' },
  { id: 'autumn', name: 'Autumn', color: '#c96f2a', note: 'Cool days, steady rain. A forgiving season to replant.' },
  { id: 'winter', name: 'Winter', color: '#7fa8c9', note: 'Short days, slow growth. The rooftop rests — plant beans.' },
];

// Fixed 7-day forecast per season day (deterministic, no randomness in the
// calendar the player plans around). 'rain' fills the barrels, 'sun' is dry.
const FORECAST = {
  spring: ['sun', 'sun', 'rain', 'sun', 'rain', 'sun', 'sun'],
  summer: ['sun', 'sun', 'sun', 'rain', 'sun', 'sun', 'sun'],
  autumn: ['rain', 'sun', 'rain', 'sun', 'sun', 'rain', 'sun'],
  winter: ['sun', 'rain', 'sun', 'sun', 'rain', 'sun', 'sun'],
};

export const DAYS_PER_SEASON = 7;
export const RAIN_BARREL_GAIN = 6; // water added to the tank on a rainy day

export function seasonOf(day) {
  const idx = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[idx];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function weatherOf(day) {
  const season = seasonOf(day);
  return FORECAST[season.id][dayInSeason(day) - 1];
}

export function weatherIcon(weather) {
  return weather === 'rain' ? '🌧️' : '☀️';
}

export function seasonProgress(day) {
  return dayInSeason(day) / DAYS_PER_SEASON;
}

// The building's shadow slides across the rooftop through the day: beds under
// it grow at half speed. Morning shadow covers the west beds, evening the east.
export function shadowCovers(bedIndex, timeOfDay) {
  // timeOfDay 0..1 across the day; shadow band moves left to right.
  const band = timeOfDay * 6;
  return bedIndex >= Math.floor(band) && bedIndex < Math.floor(band) + 2;
}
