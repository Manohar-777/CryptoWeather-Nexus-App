"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";

/**
 * Weather data from Open-Meteo API (free, no API key required)
 * SRE: Eliminates dependency on paid API key — improves availability SLI
 */

type WeatherData = {
  cityName: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  icon: string;
};

type OpenMeteoResponse = {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
};

// Map WMO weather codes to descriptions and icons
function getWeatherInfo(code: number): { text: string; icon: string } {
  const weatherMap: Record<number, { text: string; icon: string }> = {
    0: { text: "Clear Sky", icon: "☀️" },
    1: { text: "Mainly Clear", icon: "🌤️" },
    2: { text: "Partly Cloudy", icon: "⛅" },
    3: { text: "Overcast", icon: "☁️" },
    45: { text: "Foggy", icon: "🌫️" },
    48: { text: "Rime Fog", icon: "🌫️" },
    51: { text: "Light Drizzle", icon: "🌦️" },
    53: { text: "Moderate Drizzle", icon: "🌦️" },
    55: { text: "Dense Drizzle", icon: "🌧️" },
    61: { text: "Light Rain", icon: "🌦️" },
    63: { text: "Moderate Rain", icon: "🌧️" },
    65: { text: "Heavy Rain", icon: "🌧️" },
    71: { text: "Light Snow", icon: "🌨️" },
    73: { text: "Moderate Snow", icon: "❄️" },
    75: { text: "Heavy Snow", icon: "❄️" },
    80: { text: "Light Showers", icon: "🌦️" },
    81: { text: "Moderate Showers", icon: "🌧️" },
    82: { text: "Heavy Showers", icon: "⛈️" },
    95: { text: "Thunderstorm", icon: "⛈️" },
    96: { text: "Thunderstorm with Hail", icon: "⛈️" },
    99: { text: "Thunderstorm with Heavy Hail", icon: "⛈️" },
  };
  return weatherMap[code] || { text: "Unknown", icon: "🌡️" };
}

// Preset cities with coordinates (avoids geocoding API dependency)
const CITIES: Record<string, { lat: number; lon: number }> = {
  "New York": { lat: 40.7128, lon: -74.006 },
  London: { lat: 51.5074, lon: -0.1278 },
  Tokyo: { lat: 35.6762, lon: 139.6503 },
  Hyderabad: { lat: 17.385, lon: 78.4867 },
  Mumbai: { lat: 19.076, lon: 72.8777 },
  Delhi: { lat: 28.6139, lon: 77.209 },
  Sydney: { lat: -33.8688, lon: 151.2093 },
  Paris: { lat: 48.8566, lon: 2.3522 },
  Dubai: { lat: 25.2048, lon: 55.2708 },
  Singapore: { lat: 1.3521, lon: 103.8198 },
};

export default function WeatherSection() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [city, setCity] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function fetchWeather(lat: number, lon: number, cityName: string) {
    setLoading(true);
    setError(false);
    try {
      const response = await axios.get<OpenMeteoResponse>(
        `https://api.open-meteo.com/v1/forecast`,
        {
          params: {
            latitude: lat,
            longitude: lon,
            current: "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
          },
          timeout: 5000, // SRE: 5s timeout to prevent hanging requests
        }
      );

      const current = response.data.current;
      const weatherInfo = getWeatherInfo(current.weather_code);

      setWeather({
        cityName,
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        condition: weatherInfo.text,
        icon: weatherInfo.icon,
      });
    } catch (error) {
      console.error("Error fetching weather data", error);
      setError(true);
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }

  function fetchCityWeather(cityName: string) {
    const coords = CITIES[cityName];
    if (coords) {
      fetchWeather(coords.lat, coords.lon, cityName);
    }
  }

  // Auto-Detect Location or fallback to Hyderabad
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeather(
            position.coords.latitude,
            position.coords.longitude,
            "Your Location"
          );
        },
        () => fetchCityWeather("Hyderabad") // Fallback if denied
      );
    } else {
      fetchCityWeather("Hyderabad");
    }
  }, []);

  return (
    <div
      className="flex justify-center items-center min-h-screen bg-cover bg-center relative overflow-hidden p-4 sm:p-6"
      style={{
        backgroundImage:
          "url('https://images.pexels.com/photos/1118873/pexels-photo-1118873.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')",
      }}
    >
      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-50"></div>

      {/* Content Box */}
      <motion.div
        className="relative backdrop-blur-md bg-white/10 border border-white/20 p-6 sm:p-8 rounded-2xl shadow-2xl w-full max-w-md sm:max-w-lg md:max-w-xl"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-2xl sm:text-3xl font-semibold text-center text-white mb-4">
          Weather Info
        </h2>

        {/* Quick City Buttons */}
        <div className="flex flex-wrap gap-2 mb-4 justify-center">
          {Object.keys(CITIES).slice(0, 6).map((c) => (
            <button
              key={c}
              onClick={() => fetchCityWeather(c)}
              className="px-3 py-1 bg-white/20 text-white text-sm rounded-lg hover:bg-white/30 transition"
            >
              {c}
            </button>
          ))}
        </div>

        {/* Search Box */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            placeholder="Enter city name..."
            value={city ?? ""}
            onChange={(e) => setCity(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={() => city && fetchCityWeather(city)}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-700 transition w-full sm:w-auto"
          >
            Search
          </button>
        </div>

        {/* Loading State */}
        {loading ? (
          <p className="text-white text-center">Loading...</p>
        ) : error ? (
          <p className="text-red-400 text-center">Weather data unavailable. Try a preset city above.</p>
        ) : weather ? (
          <motion.div
            className="text-white text-center"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-lg sm:text-2xl font-bold">{weather.cityName}</h3>
            <p className="text-sm sm:text-lg">{weather.condition}</p>
            <div className="text-6xl my-3">{weather.icon}</div>
            <p className="text-3xl sm:text-4xl font-semibold">{weather.temperature}°C</p>
            <p className="text-sm sm:text-base">Humidity: {weather.humidity}%</p>
            <p className="text-sm sm:text-base">Wind Speed: {weather.windSpeed} km/h</p>
          </motion.div>
        ) : (
          <p className="text-white text-center">No weather data available</p>
        )}
      </motion.div>
    </div>
  );
}
