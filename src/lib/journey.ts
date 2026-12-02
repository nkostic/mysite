// Places on the home page globe; each one connects to Calgary. Names and notes are translated in i18n
// (home.journeyPlaces).
export type PlaceId = "calgary" | "lake-louise" | "canmore" | "kananaskis" | "assiniboine" | "floe-lake" | "radium" | "west-coast-trail" | "belgrade" | "drina" | "sicily" | "tokyo";
export type Place = { id: PlaceId; lat: number; lon: number };

/** The place every arc starts from. */
export const hub: PlaceId = "calgary";

export const places: Place[] = [
  { id: "calgary", lat: 51.0447, lon: -114.0719 },
  { id: "lake-louise", lat: 51.4254, lon: -116.1773 },
  { id: "canmore", lat: 51.089, lon: -115.358 },
  { id: "kananaskis", lat: 50.83, lon: -115.2 },
  { id: "assiniboine", lat: 50.8697, lon: -115.651 },
  { id: "floe-lake", lat: 51.0536, lon: -116.1361 },
  { id: "radium", lat: 50.6198, lon: -116.0709 },
  { id: "west-coast-trail", lat: 48.79, lon: -125.11 },
  { id: "belgrade", lat: 44.8125, lon: 20.4612 },
  { id: "drina", lat: 43.956, lon: 19.404 },
  { id: "sicily", lat: 37.6, lon: 14.0153 },
  { id: "tokyo", lat: 35.6762, lon: 139.6503 },
];

export const formatCoordinate = ({ lat, lon }: { lat: number; lon: number }) =>
  `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? "N" : "S"} ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? "E" : "W"}`;
