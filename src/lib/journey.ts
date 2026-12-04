// Places on the home page globe; each one connects to Calgary. Names, notes and region names are translated
// in i18n (home.journeyPlaces, home.journeyRegions).
export type Region = "canada" | "usa" | "caribbean" | "europe" | "japan";
export type PlaceId =
  | "calgary" | "lake-louise" | "lake-ohara" | "canmore" | "kananaskis" | "assiniboine" | "floe-lake" | "radium" | "west-coast-trail" | "vancouver" | "toronto"
  | "seattle"
  | "playa-del-carmen" | "havana" | "santa-clara"
  | "london" | "paris" | "amsterdam" | "barcelona" | "milan" | "venice" | "rome" | "sicily" | "vienna" | "belgrade" | "drina"
  | "tokyo" | "kyoto" | "osaka";
export type Place = { id: PlaceId; lat: number; lon: number; region: Region };

/** The place every arc starts from. */
export const hub: PlaceId = "calgary";

/** Arcs drawn in the accent colour. */
export const highlighted: PlaceId[] = ["toronto"];

export const regions: Region[] = ["canada", "usa", "caribbean", "europe", "japan"];

export const places: Place[] = [
  { id: "calgary", lat: 51.0447, lon: -114.0719, region: "canada" },
  { id: "lake-louise", lat: 51.4254, lon: -116.1773, region: "canada" },
  { id: "lake-ohara", lat: 51.3555, lon: -116.3335, region: "canada" },
  { id: "canmore", lat: 51.089, lon: -115.358, region: "canada" },
  { id: "kananaskis", lat: 50.83, lon: -115.2, region: "canada" },
  { id: "assiniboine", lat: 50.8697, lon: -115.651, region: "canada" },
  { id: "floe-lake", lat: 51.0536, lon: -116.1361, region: "canada" },
  { id: "radium", lat: 50.6198, lon: -116.0709, region: "canada" },
  { id: "west-coast-trail", lat: 48.79, lon: -125.11, region: "canada" },
  { id: "vancouver", lat: 49.2827, lon: -123.1207, region: "canada" },
  { id: "toronto", lat: 43.6532, lon: -79.3832, region: "canada" },
  { id: "seattle", lat: 47.6062, lon: -122.3321, region: "usa" },
  { id: "playa-del-carmen", lat: 20.6296, lon: -87.0739, region: "caribbean" },
  { id: "havana", lat: 23.1136, lon: -82.3666, region: "caribbean" },
  { id: "santa-clara", lat: 22.4069, lon: -79.9647, region: "caribbean" },
  { id: "london", lat: 51.5072, lon: -0.1276, region: "europe" },
  { id: "paris", lat: 48.8566, lon: 2.3522, region: "europe" },
  { id: "amsterdam", lat: 52.3676, lon: 4.9041, region: "europe" },
  { id: "barcelona", lat: 41.3874, lon: 2.1686, region: "europe" },
  { id: "milan", lat: 45.4642, lon: 9.19, region: "europe" },
  { id: "venice", lat: 45.4408, lon: 12.3155, region: "europe" },
  { id: "rome", lat: 41.9028, lon: 12.4964, region: "europe" },
  { id: "sicily", lat: 37.6, lon: 14.0153, region: "europe" },
  { id: "vienna", lat: 48.2082, lon: 16.3738, region: "europe" },
  { id: "belgrade", lat: 44.8125, lon: 20.4612, region: "europe" },
  { id: "drina", lat: 43.956, lon: 19.404, region: "europe" },
  { id: "tokyo", lat: 35.6762, lon: 139.6503, region: "japan" },
  { id: "kyoto", lat: 35.0116, lon: 135.7681, region: "japan" },
  { id: "osaka", lat: 34.6937, lon: 135.5023, region: "japan" },
];

export const formatCoordinate = ({ lat, lon }: { lat: number; lon: number }) =>
  `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? "N" : "S"} ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? "E" : "W"}`;
