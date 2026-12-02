// Places on the home page journey globe. Names and notes are translated in i18n (home.journeyPlaces).
export type PlaceId = "belgrade" | "calgary" | "lake-louise" | "canmore" | "assiniboine" | "floe-lake" | "west-coast-trail" | "drina" | "sicily";
export type Place = { id: PlaceId; lat: number; lon: number; /** An arc is drawn from this place. */ from?: PlaceId; home?: boolean };

export const places: Place[] = [
  { id: "belgrade", lat: 44.8125, lon: 20.4612, home: true },
  { id: "calgary", lat: 51.0447, lon: -114.0719, from: "belgrade", home: true },
  { id: "lake-louise", lat: 51.4254, lon: -116.1773, from: "calgary" },
  { id: "canmore", lat: 51.089, lon: -115.358, from: "calgary" },
  { id: "assiniboine", lat: 50.8697, lon: -115.651, from: "calgary" },
  { id: "floe-lake", lat: 51.0536, lon: -116.1361, from: "calgary" },
  { id: "west-coast-trail", lat: 48.79, lon: -125.11, from: "calgary" },
  { id: "drina", lat: 43.956, lon: 19.404, from: "belgrade" },
  { id: "sicily", lat: 37.6, lon: 14.0153, from: "belgrade" },
];

/** Great-circle distance in kilometres. */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export const formatCoordinate = ({ lat, lon }: { lat: number; lon: number }) =>
  `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? "N" : "S"} ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? "E" : "W"}`;
