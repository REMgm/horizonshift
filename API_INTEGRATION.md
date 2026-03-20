# HorizonShift API Integration Guide

## Architecture

The app uses a service layer pattern (`api` object in `App.jsx`) that automatically switches between mock data and real APIs based on environment variables. No code changes needed — just set the env vars.

```
┌─────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  React UI   │────▶│  api.* methods   │────▶│  Real API / Mock  │
│  Components │◀────│  (service layer)  │◀────│  (auto-detected)  │
└─────────────┘     └──────────────────┘     └──────────────────┘
```

## Required API Keys

### 1. Amadeus — Flight Search
- **Sign up:** https://developers.amadeus.com
- **Plan:** Self-Service (free tier: 500 req/mo)
- **Endpoints used:**
  - `POST /v1/security/oauth2/token` — auth
  - `GET /v2/shopping/flight-offers` — search flights
- **Env vars:**
  ```
  VITE_AMADEUS_KEY=your_api_key
  VITE_AMADEUS_SECRET=your_api_secret
  ```

### 2. OpenWeatherMap — Weather Forecast
- **Sign up:** https://openweathermap.org/api
- **Plan:** Free tier (60 req/min, 1M req/mo)
- **Endpoints used:**
  - `GET /data/2.5/forecast` — 5-day forecast
- **Env var:**
  ```
  VITE_OPENWEATHER_KEY=your_api_key
  ```

### 3. Google Places — City Autocomplete
- **Sign up:** https://console.cloud.google.com
- **Enable:** Places API, Autocomplete
- **Env var:**
  ```
  VITE_GOOGLE_PLACES_KEY=your_api_key
  ```
- **Note:** Requires CORS proxy or backend for production. The mock autocomplete works well for demo purposes.

## Setting Environment Variables

### Local Development
Create `.env.local` in project root:
```env
VITE_AMADEUS_KEY=abc123
VITE_AMADEUS_SECRET=xyz789
VITE_OPENWEATHER_KEY=def456
VITE_GOOGLE_PLACES_KEY=ghi012
```

### Vercel Production
1. Go to https://vercel.com/[your-project]/settings/environment-variables
2. Add each variable
3. Redeploy

## API Methods

### `api.searchDestinations({ climateMin, climateMax, depDate })`
Returns destinations sorted by climate match percentage.

**Mock behavior:** Scores 10 destinations against monthly average temps, returns those within ±3°C of range.

**Production upgrade path:** Replace with a database of 500+ destinations using historical NOAA/ERA5 climate data. Could use ML to predict optimal travel windows.

### `api.searchFlights({ origin, destination, depDate, retDate })`
Returns available flights for the route.

**Mock behavior:** Generates 4 flights per destination with realistic pricing tiers.

**Production:** Direct Amadeus Flight Offers API call with token caching.

### `api.getForecast({ lat, lon, name })`
Returns 5-7 day weather forecast.

**Mock behavior:** Generates forecast based on destination's average monthly temperature.

**Production:** OpenWeatherMap 5-day/3-hour forecast, aggregated to daily.

### `api.autocompleteCity(query)`
Returns city suggestions with IATA codes.

**Mock behavior:** Filters from 10 hardcoded cities.

**Production:** Google Places Autocomplete + IATA code lookup (requires a mapping table or secondary API like AviationStack).

## Cost Estimates (Monthly)

| API | Free Tier | Expected Usage | Cost |
|-----|-----------|----------------|------|
| Amadeus | 500 req/mo | ~2,000 searches | ~$0 (test env) |
| OpenWeatherMap | 1M req/mo | ~5,000 forecasts | $0 |
| Google Places | $200 credit | ~3,000 autocompletes | $0 |

## Next Steps

1. **Add backend proxy** — Move API keys server-side (Vercel Serverless Functions or Edge Functions) to avoid exposing keys in client bundle
2. **Add caching** — Redis/KV store for flight results (cache 15min) and forecasts (cache 1hr)
3. **Add booking engine** — Amadeus Flight Orders API for actual booking
4. **Add user auth** — Vercel Auth or Clerk for user accounts and saved preferences
5. **Historical climate data** — Build a climate scoring model using ERA5 reanalysis data for more accurate destination matching
