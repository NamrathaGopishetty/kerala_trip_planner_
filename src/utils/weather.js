/*import axios from "axios";

export async function getMonthlyWeather(lat, lon, monthNum) {
  const url = `https://climate-api.open-meteo.com/v1/climate?latitude=${lat}&longitude=${lon}&month=${monthNum}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
  const res = await axios.get(url);
  const daily = res.data.daily;

  if (!daily) return "Weather unavailable";

  const avgMax = daily.temperature_2m_max.reduce((a, b) => a + b, 0) / daily.temperature_2m_max.length;
  const avgMin = daily.temperature_2m_min.reduce((a, b) => a + b, 0) / daily.temperature_2m_min.length;
  const avgRain = daily.precipitation_sum.reduce((a, b) => a + b, 0) / daily.precipitation_sum.length;

  if (avgRain > 3) return `🌧 Rainy (${avgMin.toFixed(1)}°C – ${avgMax.toFixed(1)}°C)`;
  if (avgMax < 15) return `🥶 Cold (${avgMin.toFixed(1)}°C – ${avgMax.toFixed(1)}°C)`;
  if (avgMax > 30) return `☀️ Hot (${avgMin.toFixed(1)}°C – ${avgMax.toFixed(1)}°C)`;
  return `😊 Pleasant (${avgMin.toFixed(1)}°C – ${avgMax.toFixed(1)}°C)`;
}*/
// src/utils/weather.js
import axios from "axios";

/**
 * Get a comprehensive weather summary for a latitude/longitude and month.
 * - monthNum: 1..12 (number or numeric-string)
 * Returns an object with detailed weather information
 */
export async function getMonthlyWeather(lat, lon, monthNum) {
  try {
    // make sure month number is integer 1..12
    const m = parseInt(monthNum, 10);
    if (!m || m < 1 || m > 12) {
      throw new Error("monthNum must be 1..12");
    }

    // Try multiple weather APIs for better accuracy
    const weatherData = await Promise.allSettled([
      getOpenMeteoWeather(lat, lon, m),
      getWeatherAPIWeather(lat, lon, m)
    ]);

    // Use the first successful result
    let weather = null;
    for (const result of weatherData) {
      if (result.status === 'fulfilled' && result.value) {
        weather = result.value;
        break;
      }
    }

    if (!weather) {
      return getFallbackWeather(m);
    }

    return weather;
  } catch (err) {
    console.error("getMonthlyWeather error:", err?.response?.data || err.message || err);
    return getFallbackWeather(parseInt(monthNum, 10));
  }
}

async function getOpenMeteoWeather(lat, lon, month) {
  try {
    const url = `https://climate-api.open-meteo.com/v1/climate`;
    const params = {
      latitude: lat,
      longitude: lon,
      month: month,
      daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max",
      timezone: "auto",
    };

    const res = await axios.get(url, { params, timeout: 10000 });
    const data = res.data || {};
    const daily = data.daily;

    if (!daily || !daily.temperature_2m_max || !daily.temperature_2m_min || !daily.precipitation_sum) {
      return null;
    }

    // Compute weather statistics
    const tmaxArr = daily.temperature_2m_max;
    const tminArr = daily.temperature_2m_min;
    const precArr = daily.precipitation_sum;
    const windArr = daily.wind_speed_10m_max || [];

    const avgMax = tmaxArr.reduce((a, b) => a + b, 0) / tmaxArr.length;
    const avgMin = tminArr.reduce((a, b) => a + b, 0) / tminArr.length;
    const totalPrecip = precArr.reduce((a, b) => a + b, 0);
    const avgWind = windArr.length > 0 ? windArr.reduce((a, b) => a + b, 0) / windArr.length : 0;

    return formatWeatherData(avgMin, avgMax, totalPrecip, avgWind, month);
  } catch (error) {
    console.log('OpenMeteo API error:', error.message);
    return null;
  }
}

async function getWeatherAPIWeather(lat, lon, month) {
  try {
    // Use a different weather service as backup
    const url = `https://api.openweathermap.org/data/2.5/weather`;
    const params = {
      lat: lat,
      lon: lon,
      appid: 'demo_key', // This would need a real API key
      units: 'metric'
    };

    // For now, return null since we don't have a real API key
    // In production, you would use a real weather API key
    return null;
  } catch (error) {
    console.log('WeatherAPI error:', error.message);
    return null;
  }
}

function formatWeatherData(avgMin, avgMax, totalPrecip, avgWind, month) {
  // Kerala-specific weather patterns
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Kerala monsoon seasons
  const isSouthwestMonsoon = month >= 6 && month <= 9; // June-September
  const isNortheastMonsoon = month >= 10 && month <= 12; // October-December
  const isPreMonsoon = month >= 3 && month <= 5; // March-May
  const isWinter = month >= 1 && month <= 2; // January-February

  let label = "";
  let description = "";
  let recommendations = [];

  // Temperature-based classification
  if (avgMax < 15) {
    label = "🥶 Cold";
    description = "Cool and comfortable weather";
    recommendations = ["Pack warm clothes", "Perfect for sightseeing", "Great for outdoor activities"];
  } else if (avgMax > 35) {
    label = "☀️ Hot";
    description = "Hot and humid weather";
    recommendations = ["Stay hydrated", "Wear light cotton clothes", "Plan indoor activities during peak hours"];
  } else if (avgMax > 30) {
    label = "🌡️ Warm";
    description = "Warm and pleasant weather";
    recommendations = ["Wear light clothes", "Good for most activities", "Stay hydrated"];
  } else {
    label = "😊 Pleasant";
    description = "Perfect weather conditions";
    recommendations = ["Ideal for all activities", "Great for sightseeing", "Perfect for outdoor adventures"];
  }

  // Precipitation-based adjustments
  if (totalPrecip >= 200) {
    label = "🌧️ Heavy Rain";
    description = "Heavy monsoon rains expected";
    recommendations = ["Carry rain gear", "Plan indoor activities", "Check weather updates regularly"];
  } else if (totalPrecip >= 100) {
    label = "🌦️ Rainy";
    description = "Moderate rainfall expected";
    recommendations = ["Carry umbrella/raincoat", "Plan flexible itinerary", "Great for backwater cruises"];
  } else if (totalPrecip >= 50) {
    label = "🌦️ Light Rain";
    description = "Occasional light showers";
    recommendations = ["Carry light rain gear", "Mostly good weather", "Great for outdoor activities"];
  }

  // Wind considerations
  if (avgWind > 15) {
    recommendations.push("Windy conditions - be cautious near water");
  }

  // Month-specific recommendations
  if (isSouthwestMonsoon) {
    recommendations.push("Peak monsoon season - backwaters are beautiful");
  } else if (isNortheastMonsoon) {
    recommendations.push("Post-monsoon season - lush green landscapes");
  } else if (isPreMonsoon) {
    recommendations.push("Pre-monsoon - hot but good for hill stations");
  } else if (isWinter) {
    recommendations.push("Winter season - best time for sightseeing");
  }

  const minStr = avgMin.toFixed(1);
  const maxStr = avgMax.toFixed(1);
  const precipStr = totalPrecip.toFixed(0);

  return {
    summary: `${label} (${minStr}°C – ${maxStr}°C)`,
    temperature: {
      min: avgMin,
      max: avgMax,
      average: (avgMin + avgMax) / 2
    },
    precipitation: {
      total: totalPrecip,
      level: totalPrecip >= 200 ? 'heavy' : totalPrecip >= 100 ? 'moderate' : totalPrecip >= 50 ? 'light' : 'minimal'
    },
    wind: {
      average: avgWind,
      level: avgWind > 15 ? 'strong' : avgWind > 8 ? 'moderate' : 'calm'
    },
    description: description,
    recommendations: recommendations,
    month: monthNames[month - 1],
    season: isSouthwestMonsoon ? 'Southwest Monsoon' : 
            isNortheastMonsoon ? 'Northeast Monsoon' :
            isPreMonsoon ? 'Pre-Monsoon' : 'Winter'
  };
}

function getFallbackWeather(month) {
  // Fallback weather data based on Kerala's typical climate
  const fallbackData = {
    1: { min: 20, max: 32, precip: 20, label: "😊 Pleasant", desc: "Cool and dry weather" },
    2: { min: 21, max: 33, precip: 30, label: "😊 Pleasant", desc: "Warm and dry weather" },
    3: { min: 23, max: 35, precip: 50, label: "🌡️ Warm", desc: "Hot and dry weather" },
    4: { min: 24, max: 36, precip: 80, label: "☀️ Hot", desc: "Very hot weather" },
    5: { min: 24, max: 34, precip: 120, label: "🌦️ Light Rain", desc: "Pre-monsoon showers" },
    6: { min: 23, max: 30, precip: 250, label: "🌧️ Rainy", desc: "Southwest monsoon begins" },
    7: { min: 22, max: 28, precip: 300, label: "🌧️ Heavy Rain", desc: "Peak monsoon season" },
    8: { min: 22, max: 28, precip: 280, label: "🌧️ Heavy Rain", desc: "Heavy monsoon rains" },
    9: { min: 22, max: 29, precip: 200, label: "🌦️ Rainy", desc: "Monsoon continues" },
    10: { min: 22, max: 30, precip: 150, label: "🌦️ Light Rain", desc: "Northeast monsoon begins" },
    11: { min: 21, max: 31, precip: 100, label: "🌦️ Light Rain", desc: "Post-monsoon season" },
    12: { min: 20, max: 32, precip: 40, label: "😊 Pleasant", desc: "Cool and pleasant weather" }
  };

  const data = fallbackData[month] || fallbackData[1];
  return {
    summary: `${data.label} (${data.min}°C – ${data.max}°C)`,
    temperature: { min: data.min, max: data.max, average: (data.min + data.max) / 2 },
    precipitation: { total: data.precip, level: data.precip >= 200 ? 'heavy' : data.precip >= 100 ? 'moderate' : 'light' },
    wind: { average: 5, level: 'calm' },
    description: data.desc,
    recommendations: ["Weather data from historical averages", "Check local forecasts before travel"],
    month: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][month - 1],
    season: month >= 6 && month <= 9 ? 'Southwest Monsoon' : 
            month >= 10 && month <= 12 ? 'Northeast Monsoon' :
            month >= 3 && month <= 5 ? 'Pre-Monsoon' : 'Winter'
  };
}

