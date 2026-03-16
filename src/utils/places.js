/*import axios from "axios";
import { GEOAPIFY_KEY } from "../config/keys";

// Kerala bounding box (lon_min, lat_min, lon_max, lat_max)
const KERALA_BBOX = "74.85,8.17,77.35,12.78";

export async function getKeralaPlaces(type, limit = 10) {
  let category = "tourism.sights";
  if (type === "spiritual") category = "religion";
  if (type === "peaceful") category = "natural";
  if (type === "historic") category = "heritage";
  if (type === "foodie") category = "catering.restaurant";

  const url = `https://api.geoapify.com/v2/places?categories=${category}&filter=rect:${KERALA_BBOX}&limit=${limit}&apiKey=${GEOAPIFY_KEY}`;
  
  try {
    const res = await axios.get(url);

    return res.data.features.map(f => {
      const [lon, lat] = f.geometry.coordinates;
      return {
        name: f.properties.name || f.properties.formatted || "Unknown",
        city: f.properties.city || "Kerala",
        category: type,
        lat,
        lon
      };
    });
  } catch (err) {
    console.error("Geoapify error:", err.message);
    return [];
  }
}*/
// src/utils/places.js
import axios from "axios";
import { GEOAPIFY_KEY } from "../config/keys";

/*
  Strategy:
  1) geocode the city to get bbox and center
  2) request a larger candidate list inside the bbox (or radius)
  3) filter out bad rows, compute a relevance score and dedupe
  4) return top N results
*/

const KERALA_RECT = "74.85,8.17,77.35,12.78"; // fallback if geocode bbox not found

// Expanded category mapping (multiple categories per trip type)
const CATEGORY_MAP = {
  adventure: ["tourism.sights", "natural", "sport", "leisure"],
  spiritual: ["religion", "tourism.sights"],
  peaceful: ["natural", "leisure.park", "tourism.sights"],
  historic: ["heritage", "tourism.sights"],
  foodie: ["catering.restaurant", "catering.cafe"]
};

// haversine distance (km)
function haversine([lat1, lon1], [lat2, lon2]) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function normalize(value, min, max) {
  if (max === min) return 0.0;
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

async function geocodeCity(city) {
  const url = `https://api.geoapify.com/v1/geocode/search`;
  const res = await axios.get(url, {
    params: { text: city + ", Kerala, India", apiKey: GEOAPIFY_KEY },
  });
  const features = res.data.features || [];
  if (!features.length) return null;
  const f = features[0];
  const props = f.properties || {};
  // props may include bbox; geometry.coordinates = [lon, lat]
  const bbox = props.bbox || null;
  const [lon, lat] = f.geometry && f.geometry.coordinates ? f.geometry.coordinates : [null, null];
  return { lat, lon, bbox, formatted: props.formatted || city };
}

function dedupeAndSort(candidates, topN = 15) {
  // Remove duplicates within 0.2 km (200m) and keep highest score
  const clusters = [];
  for (const p of candidates) {
    const found = clusters.find((c) => haversine([c.lat, c.lon], [p.lat, p.lon]) < 0.2);
    if (!found) clusters.push(p);
    else if (p.score > found.score) {
      // replace if current is better
      const idx = clusters.indexOf(found);
      clusters[idx] = p;
    }
  }
  // sort by score desc
  clusters.sort((a, b) => b.score - a.score);
  return clusters.slice(0, topN);
}

export async function getKeralaPlacesSmart({
  city,            // string, e.g., "Munnar"
  tripType = "adventure", // lower-case
  limit = 40,      // number of candidates to fetch before ranking
  topN = 12,       // final results
  days = 3         // number of days for prioritization
} = {}) {
  try {
    // 1) geocode city for center and bbox
    const geo = await geocodeCity(city);
    let bboxRect = KERALA_RECT;
    let centerLat = 10.85;
    let centerLon = 76.27;
    if (geo) {
      centerLat = geo.lat;
      centerLon = geo.lon;
      if (geo.bbox && geo.bbox.length === 4) {
        // Geoapify bbox is [minlon,minlat,maxlon,maxlat] or sometimes array order differs,
        // but the safest fallback is to build a slightly expanded rect around center:
        const pad = 0.2; // ~20km pad
        bboxRect = `${centerLon - pad},${centerLat - pad},${centerLon + pad},${centerLat + pad}`;
      } else {
        // fallback small rect around center
        const pad = 0.2;
        bboxRect = `${centerLon - pad},${centerLat - pad},${centerLon + pad},${centerLat + pad}`;
      }
    }

    // 2) categories list
    const cats = CATEGORY_MAP[tripType] || ["tourism.sights"];
    // build categories query: comma separated
    const categoriesQuery = cats.join(",");

    // request candidates (a larger number)
    const url = `https://api.geoapify.com/v2/places`;
    const resp = await axios.get(url, {
      params: {
        categories: categoriesQuery,
        filter: `rect:${bboxRect}`, // restrict to city area
        bias: `proximity:${centerLon},${centerLat}`, // prefer closer ones
        limit: limit,
        apiKey: GEOAPIFY_KEY,
      },
    });

    const features = resp.data.features || [];
    if (!features.length) {
      // fallback: expand to Kerala-wide rect, smaller limit
      const fallbackResp = await axios.get(url, {
        params: {
          categories: categoriesQuery,
          filter: `rect:${KERALA_RECT}`,
          limit: limit,
          apiKey: GEOAPIFY_KEY,
        },
      });
      features.push(...(fallbackResp.data.features || []));
    }

    // 3) compute signals and scores
    // gather numeric ranges to normalize
    const popularityVals = features.map((f) => (f.properties?.rank?.popularity ?? 0));
    const importanceVals = features.map((f) => (f.properties?.rank?.importance ?? 0));
    const distanceVals = []; // compute distances to center
    const items = features
      .map((f) => {
        const props = f.properties || {};
        const coords = f.geometry && f.geometry.coordinates ? f.geometry.coordinates : [null, null];
        const lon = coords[0];
        const lat = coords[1];
        const popularity = props.rank?.popularity ?? 0;
        const importance = props.rank?.importance ?? 0;
        const confidence = props.rank?.confidence ?? 0;
        const distanceKm = (lat && lon && centerLat && centerLon) ? haversine([lat, lon], [centerLat, centerLon]) : 999;
        distanceVals.push(distanceKm);
        return {
          name: props.name || props.formatted || "",
          city: props.city || props.county || city,
          category: props.categories || categoriesQuery,
          lat, lon,
          popularity, importance, confidence, distanceKm, raw: f
        };
      })
      .filter((p) => p.name && p.name.length > 1); // drop nameless

    if (items.length === 0) return [];

    // normalization ranges
    const popMin = Math.min(...popularityVals, 0);
    const popMax = Math.max(...popularityVals, 1);
    const impMin = Math.min(...importanceVals, 0);
    const impMax = Math.max(...importanceVals, 1);
    const distMin = Math.min(...distanceVals);
    const distMax = Math.max(...distanceVals);

    // scoring weights (tuneable) - adjust based on trip duration
    let W_POP, W_PROX, W_IMP, W_CONF, W_DAYS;
    
    if (days <= 2) {
      // Short trip: prioritize proximity and importance
      W_POP = 0.2;
      W_PROX = 0.4;
      W_IMP = 0.3;
      W_CONF = 0.1;
      W_DAYS = 0.0;
    } else if (days <= 5) {
      // Medium trip: balanced approach
      W_POP = 0.3;
      W_PROX = 0.3;
      W_IMP = 0.25;
      W_CONF = 0.1;
      W_DAYS = 0.05;
    } else {
      // Long trip: prioritize popularity and variety
      W_POP = 0.4;
      W_PROX = 0.2;
      W_IMP = 0.25;
      W_CONF = 0.1;
      W_DAYS = 0.05;
    }

    // Calculate days-based priority score
    const maxPlacesPerDay = Math.ceil(topN / days);
    const dayPriority = items.map((item, index) => {
      const dayIndex = Math.floor(index / maxPlacesPerDay);
      return Math.max(0, 1 - (dayIndex / days)); // Higher priority for earlier days
    });

    for (const it of items) {
      const popN = normalize(it.popularity, popMin, popMax);
      const impN = normalize(it.importance, impMin, impMax);
      // proximity score: closer = higher, so invert normalized distance
      const proxN = 1 - normalize(it.distanceKm, distMin, Math.max(distMax, distMin + 0.001));
      const confN = it.confidence ?? 0;
      const dayN = dayPriority[items.indexOf(it)] || 0;
      
      // final score with days consideration
      it.score = W_POP * popN + W_PROX * proxN + W_IMP * impN + W_CONF * confN + W_DAYS * dayN;
      
      // Add day-based metadata
      it.suggestedDay = Math.min(Math.floor(items.indexOf(it) / maxPlacesPerDay) + 1, days);
      it.priority = it.suggestedDay <= 2 ? 'high' : it.suggestedDay <= Math.ceil(days / 2) ? 'medium' : 'low';
    }

    // 4) dedupe and sort
    const top = dedupeAndSort(items, topN);

    // map to simple objects
    return top.map((t) => ({
      name: t.name,
      city: t.city,
      category: tripType,
      lat: t.lat,
      lon: t.lon,
      score: t.score,
      importance: t.importance,
      popularity: t.popularity,
      confidence: t.confidence,
      suggestedDay: t.suggestedDay,
      priority: t.priority,
      distanceKm: t.distanceKm,
      raw: t.raw
    }));
  } catch (err) {
    console.error("getKeralaPlacesSmart error:", err?.response?.data || err.message || err);
    return [];
  }
}
