import { useState, useEffect, useRef, useCallback } from "react";
import { Search, Heart, Map, User, ChevronLeft, SlidersHorizontal, Check, Plane, Clock, ArrowRight, Bell, MapPin, Calendar, Snowflake, Sun, Cloud, CloudSnow, Wind, CloudRain, X, Star, Shield, ChevronRight } from "lucide-react";

// ─── DESIGN TOKENS (Aether Drift) ───────────────────────────────────────────
const COLORS = {
  primary: "#0B6CB0",
  primaryDark: "#084E85",
  primaryLight: "#E8F4FD",
  accent: "#E8722A",
  accentWarm: "#F5A623",
  surface: "#F7F9FC",
  card: "#FFFFFF",
  textPrimary: "#1A2332",
  textSecondary: "#5A6B7F",
  textMuted: "#8E9BAD",
  border: "#E2E8F0",
  success: "#22C55E",
  frost: "#D4E9F7",
};

// ─── MOCK DATA ──────────────────────────────────────────────────────────────
const DESTINATIONS = [
  { id: 1, name: "Maldives", region: "South Asia", temp: 28, weather: "Sunny", price: 450, img: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80", matchPct: 97, flightTime: "10h", badge: "Best Climate Match" },
  { id: 2, name: "Jaipur", region: "India", temp: 30, weather: "Sunny", price: 582, img: "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&q=80", matchPct: 89, flightTime: "9h", badge: null },
  { id: 3, name: "Ubud", region: "Bali, Indonesia", temp: 26, weather: "Partly Cloudy", price: 315, img: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80", matchPct: 94, flightTime: "14h", badge: "Best Value" },
  { id: 4, name: "Algarve", region: "Portugal", temp: 24, weather: "Clear", price: 290, img: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800&q=80", matchPct: 91, flightTime: "3h", badge: "Shortest Flight" },
  { id: 5, name: "Santorini", region: "Greece", temp: 29, weather: "Sunny", price: 342, img: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800&q=80", matchPct: 95, flightTime: "4h", badge: null },
  { id: 6, name: "Zanzibar", region: "Tanzania", temp: 27, weather: "Warm & Humid", price: 520, img: "https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?w=800&q=80", matchPct: 92, flightTime: "11h", badge: null },
];

const TRENDING = [
  { id: 10, name: "Maafushi Atoll", region: "Maldives", temp: 29, img: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80" },
  { id: 11, name: "Tulum", region: "Mexico", temp: 31, img: "https://images.unsplash.com/photo-1682553064592-9e0f1e8f7c7a?w=800&q=80" },
  { id: 12, name: "Amalfi Coast", region: "Italy", temp: 25, img: "https://images.unsplash.com/photo-1534113414509-0eec2bfb493f?w=800&q=80" },
];

const FLIGHTS_DATA = {
  "Santorini": [
    { id: "f1", airline: "SkyAether", code: "SA-201", depTime: "09:15", depAirport: "LHR", depCity: "London", arrTime: "14:00", arrAirport: "JTR", arrCity: "Santorini", duration: "3H 45M", stops: "1 stop via FRA", class: "Economy", price: 342, label: null },
    { id: "f2", airline: "Hellenic Air", code: "HA-440", depTime: "12:45", depAirport: "LHR", depCity: "London", arrTime: "17:05", arrAirport: "JTR", arrCity: "Santorini", duration: "3H 20M", stops: "Direct", class: "Economy", price: 418, label: null },
    { id: "f3", airline: "Aether Airways", code: "AE-105", depTime: "06:20", depAirport: "LGW", depCity: "London Gatwick", arrTime: "12:30", arrAirport: "JTR", arrCity: "Santorini", duration: "5H 10M", stops: "1 stop via ATH", class: "Economy Saver", price: 215, label: "Best Value" },
    { id: "f4", airline: "Aether Airways", code: "AE-402", depTime: "14:20", depAirport: "LHR", depCity: "London", arrTime: "17:30", arrAirport: "JTR", arrCity: "Santorini", duration: "3H 10M", stops: "Non-stop", class: "Premium Eco", price: 482, label: "Most Comfortable" },
  ],
  "Maldives": [
    { id: "f5", airline: "Aether Airways", code: "AE-801", depTime: "22:10", depAirport: "LHR", depCity: "London", arrTime: "11:30", arrAirport: "MLE", arrCity: "Malé", duration: "10H 20M", stops: "1 stop via DXB", class: "Economy", price: 450, label: "Best Value" },
    { id: "f6", airline: "Emirates", code: "EK-302", depTime: "08:00", depAirport: "LHR", depCity: "London", arrTime: "20:15", arrAirport: "MLE", arrCity: "Malé", duration: "10H 15M", stops: "1 stop via DXB", class: "Economy", price: 580, label: null },
  ],
};

const FORECAST_DATA = {
  "Santorini": [
    { day: "MON", icon: "sun", high: 29, label: "UV High" },
    { day: "TUE", icon: "sun", high: 31, label: "UV Very High" },
    { day: "WED", icon: "wind", high: 28, label: "Breezy" },
    { day: "THU", icon: "sun", high: 32, label: "UV Extreme" },
    { day: "FRI", icon: "wind", high: 33, label: "Heatwave" },
    { day: "SAT", icon: "sun", high: 30, label: "Perfect" },
    { day: "SUN", icon: "sun", high: 30, label: "Cloudless" },
  ],
  "Reykjavik": [
    { day: "SAT", icon: "cloud", high: 3, label: "Overcast" },
    { day: "SUN", icon: "snow", high: -1, label: "Snow" },
    { day: "MON", icon: "snow", high: 4, label: "Flurries" },
    { day: "TUE", icon: "cloud", high: 2, label: "Cloudy" },
    { day: "WED", icon: "wind", high: 1, label: "Windy" },
  ],
};

// ─── WEATHER ICON COMPONENT ─────────────────────────────────────────────────
function WeatherIcon({ type, size = 20, color }) {
  const props = { size, strokeWidth: 1.5, color: color || COLORS.textSecondary };
  switch (type) {
    case "sun": return <Sun {...props} color={color || "#F5A623"} />;
    case "cloud": return <Cloud {...props} />;
    case "snow": return <CloudSnow {...props} color={color || "#7BB3D0"} />;
    case "rain": return <CloudRain {...props} />;
    case "wind": return <Wind {...props} />;
    default: return <Sun {...props} color={color || "#F5A623"} />;
  }
}

// ─── STYLES ─────────────────────────────────────────────────────────────────
const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap');

:root {
  --primary: #0B6CB0;
  --primary-dark: #084E85;
  --primary-light: #E8F4FD;
  --accent: #E8722A;
  --accent-warm: #F5A623;
  --surface: #F7F9FC;
  --card: #FFFFFF;
  --text-primary: #1A2332;
  --text-secondary: #5A6B7F;
  --text-muted: #8E9BAD;
  --border: #E2E8F0;
  --success: #22C55E;
  --frost: #D4E9F7;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

.hs-app {
  font-family: 'DM Sans', -apple-system, sans-serif;
  background: var(--surface);
  max-width: 430px;
  margin: 0 auto;
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
  color: var(--text-primary);
}

.hs-display { font-family: 'Playfair Display', Georgia, serif; }

/* ── Screen transitions ── */
.hs-screen {
  animation: screenSlideIn 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  min-height: calc(100vh - 70px);
  padding-bottom: 90px;
}
@keyframes screenSlideIn {
  from { opacity: 0; transform: translateX(30px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
.fade-up { animation: fadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; opacity: 0; }
.fade-up-1 { animation-delay: 0.05s; }
.fade-up-2 { animation-delay: 0.1s; }
.fade-up-3 { animation-delay: 0.15s; }
.fade-up-4 { animation-delay: 0.2s; }
.fade-up-5 { animation-delay: 0.25s; }
.scale-in { animation: scaleIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; opacity: 0; }

/* ── Header ── */
.hs-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 20px; background: white;
  border-bottom: 1px solid var(--border);
  position: sticky; top: 0; z-index: 50;
}
.hs-logo {
  font-family: 'DM Sans', sans-serif;
  font-weight: 700; font-size: 18px;
  color: var(--primary); display: flex; align-items: center; gap: 8px;
}
.hs-logo-icon {
  width: 28px; height: 28px; border-radius: 8px;
  background: linear-gradient(135deg, var(--primary), #4DA6E0);
  display: flex; align-items: center; justify-content: center;
}

/* ── Bottom Nav ── */
.hs-nav {
  position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 100%; max-width: 430px;
  background: white; border-top: 1px solid var(--border);
  display: flex; justify-content: space-around; align-items: center;
  padding: 8px 0 max(8px, env(safe-area-inset-bottom));
  z-index: 100;
}
.hs-nav-item {
  display: flex; flex-direction: column; align-items: center; gap: 3px;
  font-size: 10px; font-weight: 500; color: var(--text-muted);
  background: none; border: none; cursor: pointer; padding: 4px 12px;
  transition: color 0.2s;
}
.hs-nav-item.active { color: var(--primary); }
.hs-nav-item.active .hs-nav-dot {
  width: 4px; height: 4px; border-radius: 50%;
  background: var(--primary); margin-top: 2px;
}

/* ── Hero ── */
.hs-hero {
  position: relative; height: 300px; overflow: hidden;
  border-radius: 0 0 24px 24px;
  margin: 0 12px;
}
.hs-hero img {
  width: 100%; height: 100%; object-fit: cover;
}
.hs-hero-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.55) 100%);
  display: flex; flex-direction: column; justify-content: flex-end;
  padding: 28px 24px;
}
.hs-hero-title {
  font-family: 'Playfair Display', serif;
  font-size: 32px; font-weight: 600; line-height: 1.15;
  color: white; margin-bottom: 8px;
}
.hs-hero-title em {
  font-style: italic; color: #7DD3F5;
}
.hs-hero-sub {
  font-size: 14px; color: rgba(255,255,255,0.85); line-height: 1.4;
}

/* ── Search Card ── */
.hs-search-card {
  background: white; border-radius: 20px;
  margin: -40px 20px 0; position: relative; z-index: 10;
  padding: 24px 20px; box-shadow: 0 8px 40px rgba(11,108,176,0.1);
}
.hs-input-group { margin-bottom: 16px; }
.hs-input-label {
  font-size: 12px; font-weight: 600; color: var(--text-secondary);
  text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;
}
.hs-input {
  width: 100%; padding: 12px 16px 12px 42px;
  border: 1.5px solid var(--border); border-radius: 12px;
  font-size: 15px; font-family: 'DM Sans', sans-serif;
  color: var(--text-primary); background: var(--surface);
  transition: border-color 0.2s, box-shadow 0.2s;
  outline: none;
}
.hs-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(11,108,176,0.1);
}
.hs-input::placeholder { color: var(--text-muted); }
.hs-input-icon {
  position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
  color: var(--primary);
}
.hs-date-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

/* ── Climate Slider ── */
.hs-slider-track {
  position: relative; height: 6px; background: linear-gradient(to right, #7BB3D0, #4DA6E0, #F5A623, #E8722A);
  border-radius: 3px; margin: 12px 0;
}
.hs-slider-range {
  position: absolute; height: 100%; background: rgba(255,255,255,0.4);
  border-radius: 3px; border: 2px solid var(--primary);
}
.hs-slider-thumb {
  position: absolute; top: 50%; transform: translate(-50%, -50%);
  width: 24px; height: 24px; border-radius: 50%;
  background: white; border: 3px solid var(--primary);
  box-shadow: 0 2px 8px rgba(0,0,0,0.15); cursor: grab;
  z-index: 5; touch-action: none;
}
.hs-slider-thumb:active { cursor: grabbing; transform: translate(-50%, -50%) scale(1.15); }
.hs-slider-labels {
  display: flex; justify-content: space-between; align-items: center;
  font-size: 11px; color: var(--text-muted); margin-top: 4px;
}
.hs-ideal-range {
  display: flex; align-items: center; justify-content: center; gap: 6px;
  font-size: 18px; font-weight: 700; color: var(--text-primary);
  padding: 8px 20px; background: var(--primary-light);
  border-radius: 24px; margin: 0 auto; width: fit-content;
}
.hs-ideal-label {
  font-size: 9px; font-weight: 600; text-transform: uppercase;
  letter-spacing: 1px; color: var(--primary); margin-top: 2px;
}

/* ── Primary CTA ── */
.hs-cta {
  width: 100%; padding: 16px; border: none; border-radius: 16px;
  background: linear-gradient(135deg, var(--primary), #4DA6E0);
  color: white; font-size: 16px; font-weight: 600;
  font-family: 'DM Sans', sans-serif; cursor: pointer;
  display: flex; align-items: center; justify-content: center; gap: 8px;
  transition: transform 0.15s, box-shadow 0.15s;
  box-shadow: 0 4px 16px rgba(11,108,176,0.3);
  margin-top: 8px;
}
.hs-cta:hover { transform: translateY(-1px); box-shadow: 0 6px 24px rgba(11,108,176,0.4); }
.hs-cta:active { transform: translateY(0); }
.hs-cta-confirm {
  background: linear-gradient(135deg, var(--accent), #F09040);
  box-shadow: 0 4px 16px rgba(232,114,42,0.3);
}
.hs-cta-confirm:hover { box-shadow: 0 6px 24px rgba(232,114,42,0.4); }

/* ── Destination Cards ── */
.hs-dest-card {
  position: relative; border-radius: 20px; overflow: hidden;
  height: 220px; cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}
.hs-dest-card:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(0,0,0,0.12); }
.hs-dest-card img { width: 100%; height: 100%; object-fit: cover; }
.hs-dest-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 60%);
  display: flex; flex-direction: column; justify-content: flex-end;
  padding: 20px;
}
.hs-dest-name {
  font-family: 'Playfair Display', serif;
  font-size: 26px; font-weight: 600; color: white;
}
.hs-dest-region {
  font-size: 11px; font-weight: 500; color: rgba(255,255,255,0.7);
  text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;
}
.hs-temp-pill {
  position: absolute; top: 16px; right: 16px;
  background: rgba(255,255,255,0.92); backdrop-filter: blur(10px);
  padding: 6px 12px; border-radius: 20px;
  display: flex; align-items: center; gap: 5px;
  font-size: 13px; font-weight: 600; color: var(--text-primary);
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.hs-climate-pill-lg {
  position: absolute; top: 16px; left: 16px;
  background: rgba(11,108,176,0.85); backdrop-filter: blur(10px);
  padding: 10px 16px; border-radius: 16px;
  display: flex; flex-direction: column; gap: 2px;
}
.hs-climate-pill-temp { font-size: 24px; font-weight: 700; color: white; }
.hs-climate-pill-label { font-size: 10px; font-weight: 500; color: rgba(255,255,255,0.8); text-transform: uppercase; letter-spacing: 0.5px; }
.hs-price-tag {
  position: absolute; bottom: 20px; right: 20px;
  font-size: 20px; font-weight: 700; color: var(--accent-warm);
  text-shadow: 0 1px 4px rgba(0,0,0,0.3);
}
.hs-dest-badge {
  position: absolute; top: 16px; left: 16px;
  background: var(--primary); color: white;
  font-size: 10px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.5px; padding: 5px 10px; border-radius: 8px;
}

/* ── Flight Cards ── */
.hs-flight-card {
  background: white; border-radius: 16px; padding: 20px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.05);
  margin-bottom: 12px; position: relative; overflow: hidden;
  transition: transform 0.15s, box-shadow 0.15s;
  cursor: pointer;
}
.hs-flight-card:hover { transform: translateY(-1px); box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
.hs-flight-card.best-value { border: 2px solid var(--primary); }
.hs-flight-card.best-value::before {
  content: 'BEST VALUE'; position: absolute; top: 0; left: 0;
  background: var(--primary); color: white;
  font-size: 9px; font-weight: 700; letter-spacing: 0.5px;
  padding: 4px 12px; border-radius: 0 0 10px 0;
}
.hs-flight-route {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 4px;
}
.hs-flight-time {
  font-size: 28px; font-weight: 700; color: var(--text-primary);
  line-height: 1;
}
.hs-flight-airport { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }
.hs-flight-line {
  flex: 1; display: flex; flex-direction: column; align-items: center;
  padding: 0 16px; gap: 4px;
}
.hs-flight-duration { font-size: 11px; font-weight: 600; color: var(--text-muted); }
.hs-flight-dash {
  width: 100%; height: 1px; background: var(--border); position: relative;
}
.hs-flight-dash::after {
  content: ''; position: absolute; right: -2px; top: -3px;
  width: 0; height: 0; border-left: 5px solid var(--border);
  border-top: 3px solid transparent; border-bottom: 3px solid transparent;
}
.hs-flight-stops { font-size: 11px; color: var(--accent); font-weight: 500; }
.hs-flight-footer {
  display: flex; align-items: center; justify-content: space-between;
  margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--border);
}
.hs-flight-class { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); }
.hs-flight-price { font-size: 24px; font-weight: 700; color: var(--accent); }
.hs-flight-select {
  padding: 10px 20px; border-radius: 12px;
  background: var(--primary); color: white;
  font-size: 13px; font-weight: 600; border: none;
  cursor: pointer; transition: background 0.15s;
  font-family: 'DM Sans', sans-serif;
}
.hs-flight-select:hover { background: var(--primary-dark); }

/* ── Filter Chips ── */
.hs-chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
.hs-chip {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 14px; border-radius: 24px;
  font-size: 13px; font-weight: 500; border: 1.5px solid var(--border);
  background: white; cursor: pointer; transition: all 0.15s;
  color: var(--text-secondary);
}
.hs-chip:hover { border-color: var(--primary); color: var(--primary); }
.hs-chip.active {
  background: var(--primary); color: white; border-color: var(--primary);
}

/* ── Forecast ── */
.hs-forecast-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(70px, 1fr)); gap: 8px;
}
.hs-forecast-day {
  display: flex; flex-direction: column; align-items: center; gap: 6px;
  padding: 12px 8px; border-radius: 12px; background: var(--surface);
  transition: background 0.15s;
}
.hs-forecast-day.highlight { background: var(--primary-light); border: 1px solid rgba(11,108,176,0.2); }
.hs-forecast-label { font-size: 10px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; }
.hs-forecast-temp { font-size: 18px; font-weight: 700; color: var(--text-primary); }
.hs-forecast-desc { font-size: 9px; color: var(--text-secondary); }

/* ── Booking Summary ── */
.hs-booking-hero {
  text-align: center; padding: 32px 20px 24px;
  animation: scaleIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.hs-check-circle {
  width: 64px; height: 64px; border-radius: 50%;
  background: linear-gradient(135deg, var(--primary), #4DA6E0);
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 16px; box-shadow: 0 4px 20px rgba(11,108,176,0.3);
}
.hs-booking-title {
  font-family: 'Playfair Display', serif;
  font-size: 28px; font-weight: 600; margin-bottom: 6px;
}
.hs-booking-sub { font-size: 14px; color: var(--text-secondary); }
.hs-summary-card {
  background: white; border-radius: 16px; margin: 0 20px 12px;
  padding: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.04);
}
.hs-summary-label {
  font-size: 10px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 1px; color: var(--primary); margin-bottom: 12px;
}
.hs-itinerary-row {
  display: flex; align-items: flex-start; justify-content: space-between;
}
.hs-itinerary-time { font-size: 32px; font-weight: 700; line-height: 1; }
.hs-itinerary-airport { font-size: 12px; color: var(--text-secondary); margin-top: 4px; }
.hs-itinerary-middle {
  display: flex; flex-direction: column; align-items: center;
  gap: 4px; padding: 0 12px; flex-shrink: 0;
}
.hs-itinerary-dur { font-size: 11px; font-weight: 600; color: var(--text-muted); }
.hs-itinerary-type { font-size: 10px; color: var(--text-muted); text-transform: uppercase; }
.hs-meta-row {
  display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px;
  margin-top: 16px; padding-top: 16px; border-top: 1px dashed var(--border);
}
.hs-meta-item { }
.hs-meta-label { font-size: 9px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); }
.hs-meta-value { font-size: 14px; font-weight: 600; color: var(--text-primary); margin-top: 2px; }
.hs-target-pill {
  position: absolute; top: 16px; right: 16px;
  background: var(--frost); padding: 6px 10px; border-radius: 10px;
  display: flex; align-items: center; gap: 4px;
  font-size: 11px; font-weight: 600; color: var(--primary);
}
.hs-price-line {
  display: flex; justify-content: space-between; align-items: center;
  padding: 8px 0; font-size: 14px; color: var(--text-secondary);
}
.hs-price-total {
  display: flex; justify-content: space-between; align-items: center;
  padding: 12px 0 0; margin-top: 8px; border-top: 2px solid var(--border);
  font-size: 16px; font-weight: 700;
}
.hs-price-total-amount { font-size: 24px; color: var(--accent); }

/* ── Climate Destination Card (Booking) ── */
.hs-climate-card {
  position: relative; border-radius: 20px; overflow: hidden;
  margin: 0 20px 12px; height: 200px;
}
.hs-climate-card img { width: 100%; height: 100%; object-fit: cover; }
.hs-climate-card-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.6) 100%);
  padding: 20px; display: flex; flex-direction: column; justify-content: center;
}
.hs-climate-card-label {
  font-size: 9px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 1.5px; color: rgba(255,255,255,0.7); margin-bottom: 8px;
}
.hs-climate-card-name {
  font-family: 'Playfair Display', serif;
  font-size: 28px; font-weight: 600; color: white;
}
.hs-climate-card-temp {
  font-size: 48px; font-weight: 300; color: white; line-height: 1;
  margin-top: 4px;
}
.hs-climate-card-desc { font-size: 13px; color: rgba(255,255,255,0.8); margin-top: 4px; }
.hs-climate-card-icon {
  position: absolute; top: 20px; right: 20px;
}

/* ── Traveler Card ── */
.hs-traveler {
  display: flex; align-items: center; gap: 14px;
}
.hs-traveler-avatar {
  width: 44px; height: 44px; border-radius: 50%;
  background: var(--primary-light); display: flex;
  align-items: center; justify-content: center;
}
.hs-traveler-name { font-size: 15px; font-weight: 600; }
.hs-traveler-info { font-size: 12px; color: var(--text-muted); margin-top: 2px; }

/* ── Section ── */
.hs-section { padding: 24px 20px 0; }
.hs-section-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 16px;
}
.hs-section-title {
  font-family: 'Playfair Display', serif;
  font-size: 22px; font-weight: 600;
}
.hs-section-action {
  font-size: 13px; font-weight: 600; color: var(--primary);
  cursor: pointer; display: flex; align-items: center; gap: 4px;
}
.hs-section-sub { font-size: 13px; color: var(--text-secondary); margin-top: -8px; margin-bottom: 16px; }

/* ── Trending Carousel ── */
.hs-carousel {
  display: flex; gap: 12px; overflow-x: auto;
  padding: 0 20px 20px; scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch; scrollbar-width: none;
}
.hs-carousel::-webkit-scrollbar { display: none; }
.hs-carousel-item {
  flex: 0 0 240px; scroll-snap-align: start;
  border-radius: 16px; overflow: hidden; position: relative;
  height: 180px; cursor: pointer;
  transition: transform 0.2s;
}
.hs-carousel-item:hover { transform: scale(1.02); }
.hs-carousel-item img { width: 100%; height: 100%; object-fit: cover; }

/* ── Destination List Header ── */
.hs-results-header {
  padding: 24px 20px 0;
}
.hs-results-temp {
  font-size: 32px; font-weight: 700; color: var(--text-primary);
  line-height: 1;
}
.hs-results-sub { font-size: 14px; color: var(--text-secondary); margin-top: 6px; }

/* ── Flight Selection Header ── */
.hs-flight-hero {
  position: relative; border-radius: 0 0 24px 24px;
  overflow: hidden; height: 180px; margin: 0 12px;
}
.hs-flight-hero img { width: 100%; height: 100%; object-fit: cover; }
.hs-flight-hero-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.15) 100%);
  display: flex; flex-direction: column; justify-content: flex-end;
  padding: 24px;
}
.hs-flight-hero-period {
  font-size: 9px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 1.5px; color: rgba(255,255,255,0.7);
  margin-bottom: 4px;
}
.hs-flight-hero-dates {
  font-size: 18px; font-weight: 600; color: white; margin-bottom: 8px;
}
.hs-flight-hero-dest {
  font-family: 'Playfair Display', serif;
  font-size: 36px; font-weight: 600; color: white; line-height: 1;
}
.hs-flight-hero-country {
  font-size: 16px; font-weight: 400; color: rgba(255,255,255,0.7);
  margin-left: 8px;
}
.hs-flight-hero-forecast {
  display: flex; align-items: center; gap: 6px;
  font-size: 12px; color: rgba(255,255,255,0.8); margin-top: 8px;
}

/* ── Back Button ── */
.hs-back {
  display: flex; align-items: center; gap: 4px;
  padding: 12px 20px; font-size: 13px; font-weight: 500;
  color: var(--text-secondary); cursor: pointer;
  background: none; border: none; font-family: 'DM Sans', sans-serif;
}
.hs-back:hover { color: var(--primary); }

/* ── Sort / Filter Bar ── */
.hs-sort-bar {
  display: flex; align-items: center; gap: 8px;
  padding: 0 20px 16px;
}

/* ── Legal ── */
.hs-legal {
  text-align: center; font-size: 11px; color: var(--text-muted);
  padding: 12px 40px; line-height: 1.5;
}

/* ── Scrollbar ── */
.hs-app::-webkit-scrollbar { width: 0; }

/* ── Airline icon placeholder ── */
.hs-airline-icon {
  width: 36px; height: 20px; background: var(--frost);
  border-radius: 4px; display: flex; align-items: center; justify-content: center;
  margin-bottom: 8px;
}

/* ── Loading skeleton ── */
@keyframes shimmer {
  0% { background-position: -200px 0; }
  100% { background-position: 200px 0; }
}
.hs-skeleton {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200px 100%; animation: shimmer 1.5s infinite;
  border-radius: 8px;
}
`;

// ─── MAIN APP ───────────────────────────────────────────────────────────────
export default function HorizonShift() {
  const [screen, setScreen] = useState("home"); // home | results | flights | booking
  const [navTab, setNavTab] = useState("search");
  const [origin, setOrigin] = useState("");
  const [depDate, setDepDate] = useState("");
  const [retDate, setRetDate] = useState("");
  const [climateMin, setClimateMin] = useState(18);
  const [climateMax, setClimateMax] = useState(28);
  const [selectedDest, setSelectedDest] = useState(null);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [filterBudget, setFilterBudget] = useState(false);
  const [filterDirect, setFilterDirect] = useState(false);
  const [screenKey, setScreenKey] = useState(0);

  const navigate = (s, tab) => {
    setScreenKey(k => k + 1);
    setScreen(s);
    if (tab) setNavTab(tab);
  };

  const handleSearch = () => {
    navigate("results", "search");
  };

  const handleSelectDest = (dest) => {
    setSelectedDest(dest);
    navigate("flights", "search");
  };

  const handleSelectFlight = (flight) => {
    setSelectedFlight(flight);
    navigate("booking", "trips");
  };

  const goHome = () => {
    setSelectedDest(null);
    setSelectedFlight(null);
    navigate("home", "search");
  };

  return (
    <>
      <style>{css}</style>
      <div className="hs-app">
        <Header screen={screen} goHome={goHome} />

        {screen === "home" && (
          <SearchHome
            key={screenKey}
            origin={origin} setOrigin={setOrigin}
            depDate={depDate} setDepDate={setDepDate}
            retDate={retDate} setRetDate={setRetDate}
            climateMin={climateMin} setClimateMin={setClimateMin}
            climateMax={climateMax} setClimateMax={setClimateMax}
            onSearch={handleSearch}
            onSelectTrending={handleSelectDest}
          />
        )}
        {screen === "results" && (
          <SearchResults
            key={screenKey}
            climateMin={climateMin} climateMax={climateMax}
            filterBudget={filterBudget} setFilterBudget={setFilterBudget}
            filterDirect={filterDirect} setFilterDirect={setFilterDirect}
            onBack={() => navigate("home", "search")}
            onSelect={handleSelectDest}
          />
        )}
        {screen === "flights" && (
          <FlightSelection
            key={screenKey}
            dest={selectedDest}
            onBack={() => navigate("results", "search")}
            onSelect={handleSelectFlight}
          />
        )}
        {screen === "booking" && (
          <BookingConfirmation
            key={screenKey}
            dest={selectedDest}
            flight={selectedFlight}
          />
        )}

        <BottomNav active={navTab} onTap={(tab) => {
          setNavTab(tab);
          if (tab === "search") goHome();
        }} />
      </div>
    </>
  );
}

// ─── HEADER ─────────────────────────────────────────────────────────────────
function Header({ screen, goHome }) {
  return (
    <div className="hs-header">
      <div className="hs-logo" onClick={goHome} style={{ cursor: "pointer" }}>
        <div className="hs-logo-icon">
          <Cloud size={16} color="white" />
        </div>
        HorizonShift
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Bell size={20} color={COLORS.textMuted} />
        {screen === "booking" && (
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: COLORS.primaryLight, display: "flex",
            alignItems: "center", justifyContent: "center"
          }}>
            <User size={16} color={COLORS.primary} />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── BOTTOM NAV ─────────────────────────────────────────────────────────────
function BottomNav({ active, onTap }) {
  const items = [
    { id: "search", icon: Search, label: "SEARCH" },
    { id: "saved", icon: Heart, label: "SAVED" },
    { id: "trips", icon: Map, label: "TRIPS" },
    { id: "profile", icon: User, label: "PROFILE" },
  ];
  return (
    <div className="hs-nav">
      {items.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          className={`hs-nav-item ${active === id ? "active" : ""}`}
          onClick={() => onTap(id)}
        >
          <Icon size={22} strokeWidth={active === id ? 2.2 : 1.5} />
          <span>{label}</span>
          {active === id && <div className="hs-nav-dot" />}
        </button>
      ))}
    </div>
  );
}

// ─── CLIMATE SLIDER ─────────────────────────────────────────────────────────
function ClimateSlider({ min, max, setMin, setMax }) {
  const trackRef = useRef(null);
  const dragging = useRef(null);

  const tempToPercent = (t) => ((t - (-10)) / 50) * 100;
  const percentToTemp = (p) => Math.round(p / 100 * 50 + (-10));

  const handlePointerDown = (thumb) => (e) => {
    e.preventDefault();
    dragging.current = thumb;
    const onMove = (ev) => {
      if (!trackRef.current || !dragging.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      const temp = percentToTemp(pct);
      if (dragging.current === "min") {
        setMin(Math.min(temp, max - 2));
      } else {
        setMax(Math.max(temp, min + 2));
      }
    };
    const onUp = () => {
      dragging.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const leftPct = tempToPercent(min);
  const rightPct = tempToPercent(max);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 12 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 4,
          color: COLORS.primary, fontSize: 12,
        }}>
          <Snowflake size={14} />
          <span style={{ fontSize: 11, color: COLORS.textMuted }}>-10°C</span>
        </div>
        <div className="hs-ideal-range">
          <span>{min}°C — {max}°C</span>
        </div>
        <div style={{
          display: "flex", alignItems: "center", gap: 4,
          color: COLORS.accent, fontSize: 12,
        }}>
          <span style={{ fontSize: 11, color: COLORS.textMuted }}>40°C</span>
          <Sun size={14} />
        </div>
      </div>
      <div style={{ textAlign: "center", marginBottom: 8 }}>
        <div className="hs-ideal-label">IDEAL RANGE</div>
      </div>
      <div className="hs-slider-track" ref={trackRef}>
        <div
          className="hs-slider-range"
          style={{ left: `${leftPct}%`, width: `${rightPct - leftPct}%` }}
        />
        <div
          className="hs-slider-thumb"
          style={{ left: `${leftPct}%` }}
          onPointerDown={handlePointerDown("min")}
        />
        <div
          className="hs-slider-thumb"
          style={{ left: `${rightPct}%` }}
          onPointerDown={handlePointerDown("max")}
        />
      </div>
    </div>
  );
}

// ─── SCREEN 1: SEARCH HOME ─────────────────────────────────────────────────
function SearchHome({ origin, setOrigin, depDate, setDepDate, retDate, setRetDate, climateMin, setClimateMin, climateMax, setClimateMax, onSearch, onSelectTrending }) {
  return (
    <div className="hs-screen">
      {/* Hero */}
      <div className="hs-hero fade-up">
        <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80" alt="Horizon" />
        <div className="hs-hero-overlay">
          <div className="hs-hero-title">
            Chase the <em>warmth</em>,<br />or find the chill.
          </div>
          <div className="hs-hero-sub">
            The first flight search engine that starts with climate.
          </div>
        </div>
      </div>

      {/* Search Card */}
      <div className="hs-search-card fade-up fade-up-1">
        <div className="hs-input-group">
          <div className="hs-input-label">Origin City</div>
          <div style={{ position: "relative" }}>
            <div className="hs-input-icon"><MapPin size={18} /></div>
            <input
              className="hs-input"
              placeholder="Where are you starting?"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
            />
          </div>
        </div>

        <div className="hs-date-row" style={{ marginBottom: 16 }}>
          <div className="hs-input-group" style={{ marginBottom: 0 }}>
            <div className="hs-input-label">Departure</div>
            <div style={{ position: "relative" }}>
              <div className="hs-input-icon"><Calendar size={18} /></div>
              <input
                type="date"
                className="hs-input"
                value={depDate}
                onChange={(e) => setDepDate(e.target.value)}
              />
            </div>
          </div>
          <div className="hs-input-group" style={{ marginBottom: 0 }}>
            <div className="hs-input-label">Return</div>
            <div style={{ position: "relative" }}>
              <div className="hs-input-icon"><Calendar size={18} /></div>
              <input
                type="date"
                className="hs-input"
                value={retDate}
                onChange={(e) => setRetDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="hs-input-group">
          <div className="hs-input-label">Climate Preference</div>
          <ClimateSlider
            min={climateMin} max={climateMax}
            setMin={setClimateMin} setMax={setClimateMax}
          />
        </div>

        <button className="hs-cta" onClick={onSearch}>
          Find My Climate <ArrowRight size={18} />
        </button>
      </div>

      {/* Trending */}
      <div className="hs-section fade-up fade-up-3">
        <div className="hs-section-header">
          <div className="hs-section-title">Trending Escapes</div>
          <div className="hs-section-action">View all <ChevronRight size={14} /></div>
        </div>
        <div className="hs-section-sub">Destinations matching your current local mood.</div>
      </div>
      <div className="hs-carousel">
        {TRENDING.map((t, i) => (
          <div key={t.id} className={`hs-carousel-item fade-up fade-up-${i + 3}`} onClick={() => onSelectTrending(t)}>
            <img src={t.img} alt={t.name} />
            <div className="hs-dest-overlay">
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: 1 }}>{t.region}</div>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 600, color: "white" }}>{t.name}</div>
            </div>
            <div className="hs-temp-pill">
              <Sun size={13} color="#F5A623" /> {t.temp}°C
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SCREEN 2: SEARCH RESULTS ───────────────────────────────────────────────
function SearchResults({ climateMin, climateMax, filterBudget, setFilterBudget, filterDirect, setFilterDirect, onBack, onSelect }) {
  let filtered = [...DESTINATIONS];
  if (filterBudget) filtered = filtered.filter(d => d.price < 600);

  return (
    <div className="hs-screen">
      <button className="hs-back" onClick={onBack}>
        <ChevronLeft size={18} /> Back to search
      </button>

      <div className="hs-results-header fade-up">
        <div className="hs-results-temp">{climateMin}°C — {climateMax}°C</div>
        <div className="hs-results-sub">Destinations matching your perfect climate</div>
      </div>

      <div style={{ padding: "16px 20px 0" }}>
        <div className="hs-chips fade-up fade-up-1">
          <button
            className={`hs-chip ${filterBudget ? "active" : ""}`}
            onClick={() => setFilterBudget(!filterBudget)}
          >
            <Plane size={14} /> Under $600
          </button>
          <button
            className={`hs-chip ${filterDirect ? "active" : ""}`}
            onClick={() => setFilterDirect(!filterDirect)}
          >
            <Clock size={14} /> Direct only
          </button>
          <button className="hs-chip active" style={{ background: COLORS.primary }}>
            <SlidersHorizontal size={14} /> Filters
          </button>
        </div>
      </div>

      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 16 }}>
        {filtered.map((dest, i) => (
          <div
            key={dest.id}
            className={`hs-dest-card fade-up fade-up-${Math.min(i + 2, 5)}`}
            onClick={() => onSelect(dest)}
          >
            <img src={dest.img} alt={dest.name} />
            <div className="hs-dest-overlay">
              <div className="hs-dest-region">{dest.region}</div>
              <div className="hs-dest-name">{dest.name}</div>
            </div>
            {dest.badge && i === 0 ? (
              <div className="hs-climate-pill-lg">
                <div className="hs-climate-pill-temp">{dest.temp}°C</div>
                <div className="hs-climate-pill-label">{dest.weather}</div>
              </div>
            ) : (
              <div className="hs-temp-pill">
                <WeatherIcon type="sun" size={13} /> {dest.temp}°C
              </div>
            )}
            <div className="hs-price-tag">
              <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.8 }}>FLIGHTS FROM</span><br />
              ${dest.price}
            </div>
            {dest.badge && i !== 0 && (
              <div className="hs-dest-badge">{dest.badge}</div>
            )}
          </div>
        ))}
      </div>

      <div className="hs-section fade-up fade-up-5">
        <div className="hs-section-header">
          <div className="hs-section-title">Trending Escapes</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{
              width: 32, height: 32, borderRadius: "50%", border: `1.5px solid ${COLORS.border}`,
              background: "white", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer"
            }}><ChevronLeft size={16} color={COLORS.textMuted} /></button>
            <button style={{
              width: 32, height: 32, borderRadius: "50%", border: `1.5px solid ${COLORS.border}`,
              background: "white", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer"
            }}><ChevronRight size={16} color={COLORS.textMuted} /></button>
          </div>
        </div>
      </div>
      <div className="hs-carousel">
        {[
          { name: "Algarve", temp: 24, time: "7H FLIGHT", price: 290, img: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=600&q=80" },
          { name: "Cartagena", temp: 30, time: "12H FLIGHT", price: 410, img: "https://images.unsplash.com/photo-1583531172005-814194fd0e19?w=600&q=80" },
        ].map((t, i) => (
          <div key={i} className="hs-carousel-item">
            <img src={t.img} alt={t.name} />
            <div className="hs-dest-overlay">
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 600, color: "white" }}>{t.name}</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.7)" }}>{t.time}</span>
                <span style={{ fontSize: 16, fontWeight: 700, color: COLORS.accentWarm }}>${t.price}</span>
              </div>
            </div>
            <div className="hs-temp-pill">
              <Sun size={13} color="#F5A623" /> {t.temp}°C
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SCREEN 3: FLIGHT SELECTION ─────────────────────────────────────────────
function FlightSelection({ dest, onBack, onSelect }) {
  const destName = dest?.name || "Santorini";
  const flights = FLIGHTS_DATA[destName] || FLIGHTS_DATA["Santorini"];
  const forecast = FORECAST_DATA["Santorini"];
  const destImg = dest?.img || DESTINATIONS[4].img;
  const [sortBy, setSortBy] = useState("cheapest");

  const sorted = [...flights].sort((a, b) => {
    if (sortBy === "cheapest") return a.price - b.price;
    return 0;
  });

  return (
    <div className="hs-screen">
      <button className="hs-back" onClick={onBack}>
        <ChevronLeft size={18} /> Back to search
      </button>

      {/* Hero */}
      <div className="hs-flight-hero fade-up">
        <img src={destImg} alt={destName} />
        <div className="hs-flight-hero-overlay">
          <div className="hs-flight-hero-period">IDEAL TRAVEL PERIOD</div>
          <div className="hs-flight-hero-dates">July 12 – 19</div>
          <div>
            <span className="hs-flight-hero-dest">{destName}</span>
            <span className="hs-flight-hero-country">{dest?.region || "Greece"}</span>
          </div>
          <div className="hs-flight-hero-forecast">
            <Sun size={14} color="#F5A623" /> Forecast: {dest?.temp ? `${dest.temp - 1}°C` : "28°C"} – {dest?.temp ? `${dest.temp + 3}°C` : "32°C"}
          </div>
        </div>
      </div>

      {/* Flight Info */}
      <div className="hs-section fade-up fade-up-1">
        <div className="hs-section-title">Select Your Journey</div>
        <p style={{ fontSize: 13, color: COLORS.textSecondary, marginTop: 6, lineHeight: 1.5 }}>
          We've found {flights.length} optimal flight paths matching your desired climate profile. Prices are inclusive of all taxes.
        </p>
      </div>

      {/* Sort */}
      <div className="hs-sort-bar fade-up fade-up-1" style={{ paddingTop: 12 }}>
        <button className="hs-chip" style={{ borderColor: COLORS.border }}>
          <SlidersHorizontal size={14} /> Filters
        </button>
        <button
          className={`hs-chip ${sortBy === "cheapest" ? "active" : ""}`}
          onClick={() => setSortBy("cheapest")}
        >
          Cheapest ▾
        </button>
      </div>

      {/* Flight Cards */}
      <div style={{ padding: "0 20px" }}>
        {sorted.map((flight, i) => (
          <div
            key={flight.id}
            className={`hs-flight-card fade-up fade-up-${Math.min(i + 2, 5)} ${flight.label === "Best Value" ? "best-value" : ""}`}
          >
            <div className="hs-airline-icon">
              <Plane size={14} color={COLORS.primary} />
            </div>
            <div className="hs-flight-route">
              <div>
                <div className="hs-flight-time">{flight.depTime}</div>
                <div className="hs-flight-airport">{flight.depAirport} ({flight.depCity})</div>
              </div>
              <div className="hs-flight-line">
                <div className="hs-flight-duration">{flight.duration}</div>
                <div className="hs-flight-dash" />
                <div className="hs-flight-stops">{flight.stops}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="hs-flight-time">{flight.arrTime}</div>
                <div className="hs-flight-airport">{flight.arrAirport} ({flight.arrCity})</div>
              </div>
            </div>
            <div className="hs-flight-footer">
              <div>
                <div className="hs-flight-class">{flight.class}</div>
                <div className="hs-flight-price">${flight.price}</div>
              </div>
              <button className="hs-flight-select" onClick={() => onSelect(flight)}>
                Select Flight
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Forecast */}
      <div className="hs-section fade-up fade-up-4">
        <div className="hs-section-title" style={{ marginBottom: 16 }}>Climate Forecast for your stay</div>
        <div className="hs-forecast-grid">
          {forecast.map((day, i) => (
            <div key={i} className={`hs-forecast-day ${i === 2 ? "highlight" : ""}`}>
              <div className="hs-forecast-label">{day.day}</div>
              <WeatherIcon type={day.icon} size={22} />
              <div className="hs-forecast-temp">{day.high}°</div>
              <div className="hs-forecast-desc">{day.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── SCREEN 4: BOOKING CONFIRMATION ─────────────────────────────────────────
function BookingConfirmation({ dest, flight }) {
  const f = flight || FLIGHTS_DATA["Santorini"][3];
  const destName = dest?.name || "Reykjavik";
  const isWarm = (dest?.temp || 2) > 15;

  return (
    <div className="hs-screen">
      {/* Hero */}
      <div className="hs-booking-hero">
        <div className="hs-check-circle scale-in">
          <Check size={28} color="white" strokeWidth={3} />
        </div>
        <div className="hs-booking-title hs-display fade-up fade-up-1">Ready for Lift‑off</div>
        <div className="hs-booking-sub fade-up fade-up-2">Review your itinerary for {destName}</div>
      </div>

      {/* Flight Summary */}
      <div className="hs-summary-card fade-up fade-up-2" style={{ position: "relative" }}>
        <div className="hs-summary-label">OUTGOING FLIGHT</div>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 2 }}>{f.airline}</div>
        <div style={{ fontSize: 13, color: COLORS.textSecondary, marginBottom: 16 }}>• {f.code}</div>
        <div className="hs-target-pill">
          <Snowflake size={12} /> {dest?.temp || 12}° Target
        </div>

        <div className="hs-itinerary-row">
          <div>
            <div className="hs-itinerary-time">{f.depTime}</div>
            <div className="hs-itinerary-airport">{f.depAirport}, {f.depCity?.split(" ")[0] || "London"}</div>
          </div>
          <div className="hs-itinerary-middle">
            <div className="hs-itinerary-dur">{f.duration}</div>
            <Plane size={16} color={COLORS.textMuted} />
            <div className="hs-itinerary-type">{f.stops}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="hs-itinerary-time">{f.arrTime}</div>
            <div className="hs-itinerary-airport">{f.arrAirport}, {destName}</div>
          </div>
        </div>

        <div className="hs-meta-row">
          <div className="hs-meta-item">
            <div className="hs-meta-label">Date</div>
            <div className="hs-meta-value">Dec 14, 2024</div>
          </div>
          <div className="hs-meta-item">
            <div className="hs-meta-label">Class</div>
            <div className="hs-meta-value">{f.class}</div>
          </div>
          <div className="hs-meta-item">
            <div className="hs-meta-label">Terminal</div>
            <div className="hs-meta-value">T5, Gate 24</div>
          </div>
        </div>
      </div>

      {/* Traveler */}
      <div className="hs-summary-card fade-up fade-up-3">
        <div className="hs-summary-label">Traveler Information</div>
        <div className="hs-traveler">
          <div className="hs-traveler-avatar">
            <User size={20} color={COLORS.primary} />
          </div>
          <div>
            <div className="hs-traveler-name">Julian Alexander Vance</div>
            <div className="hs-traveler-info">Passport: *********2941 • Seat: 14A</div>
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div className="hs-summary-card fade-up fade-up-3" style={{ paddingBottom: 16 }}>
        <div className="hs-price-line">
          <span>Flight Base Fare</span>
          <span style={{ fontWeight: 600, color: COLORS.textPrimary }}>${f.price.toFixed(2)}</span>
        </div>
        <div className="hs-price-line">
          <span>Taxes & Fuel Surcharge</span>
          <span style={{ fontWeight: 600, color: COLORS.textPrimary }}>$84.50</span>
        </div>
        <div className="hs-price-total">
          <span>Total Amount</span>
          <span className="hs-price-total-amount">${(f.price + 84.50).toFixed(2)}</span>
        </div>
      </div>

      {/* Climate Card */}
      <div className="hs-climate-card fade-up fade-up-4">
        <img
          src={isWarm
            ? (dest?.img || "https://images.unsplash.com/photo-1520769945061-0a448c463865?w=800&q=80")
            : "https://images.unsplash.com/photo-1520769945061-0a448c463865?w=800&q=80"
          }
          alt={destName}
        />
        <div className="hs-climate-card-overlay">
          <div className="hs-climate-card-label">DESTINATION ATMOSPHERE</div>
          <div className="hs-climate-card-name hs-display">{destName}</div>
          <div className="hs-climate-card-temp">{dest?.temp || 2}°C</div>
          <div className="hs-climate-card-desc">
            {isWarm ? "Warm and tropical, perfect conditions" : "Scattered snow flurries expected"}
          </div>
        </div>
        <div className="hs-climate-card-icon">
          {isWarm ? <Sun size={28} color="#F5A623" /> : <Snowflake size={28} color="white" />}
        </div>
      </div>

      {/* 5-Day Forecast */}
      <div style={{ padding: "0 20px 12px" }}>
        <div style={{
          fontSize: 10, fontWeight: 600, textTransform: "uppercase",
          letterSpacing: 1, color: COLORS.textMuted, marginBottom: 10
        }}>5-DAY SHIFT</div>
        <div className="hs-forecast-grid">
          {(FORECAST_DATA["Reykjavik"] || []).slice(0, 3).map((day, i) => (
            <div key={i} className="hs-forecast-day">
              <div className="hs-forecast-label">{day.day}</div>
              <WeatherIcon type={day.icon} size={20} />
              <div className="hs-forecast-temp">{day.high}°</div>
            </div>
          ))}
        </div>
      </div>

      {/* Confirm CTA */}
      <div style={{ padding: "8px 20px" }}>
        <button className="hs-cta hs-cta-confirm fade-up fade-up-5">
          Confirm Booking <ArrowRight size={18} />
        </button>
      </div>

      <div className="hs-legal fade-up fade-up-5">
        By clicking confirm, you agree to HorizonShift's Atmosphere Guarantee and Terms of Service.
      </div>
    </div>
  );
}
