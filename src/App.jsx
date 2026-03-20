import { useState, useEffect, useRef } from "react";
import { Search, Heart, Map, User, ChevronLeft, SlidersHorizontal, Check, Plane, Clock, ArrowRight, Bell, MapPin, Calendar, Snowflake, Sun, Cloud, CloudSnow, Wind, CloudRain, ChevronRight, Bookmark, Loader2, AlertCircle, Globe, ThermometerSun } from "lucide-react";

// ─── API SERVICE LAYER ──────────────────────────────────────────────────────
// Integration layer for real APIs. Currently returns mock data.
// Swap implementations when API keys are provisioned.
//
// Required API accounts:
//   1. Amadeus (flight search)   — https://developers.amadeus.com
//   2. OpenWeatherMap (forecast)  — https://openweathermap.org/api
//   3. Google Places (autocomplete) — https://developers.google.com/maps/documentation/places
//
// Environment variables (set in Vercel dashboard → Settings → Environment Variables):
//   VITE_AMADEUS_KEY / VITE_AMADEUS_SECRET
//   VITE_OPENWEATHER_KEY
//   VITE_GOOGLE_PLACES_KEY

const API_CONFIG = {
  amadeus: {
    baseUrl: "https://api.amadeus.com",
    authUrl: "https://api.amadeus.com/v1/security/oauth2/token",
    key: import.meta.env.VITE_AMADEUS_KEY || null,
    secret: import.meta.env.VITE_AMADEUS_SECRET || null,
  },
  openWeather: {
    baseUrl: "https://api.openweathermap.org/data/2.5",
    key: import.meta.env.VITE_OPENWEATHER_KEY || null,
  },
  googlePlaces: {
    baseUrl: "https://maps.googleapis.com/maps/api/place",
    key: import.meta.env.VITE_GOOGLE_PLACES_KEY || null,
  },
};

const USE_MOCK = !API_CONFIG.amadeus.key;

// ── Amadeus Auth Token Cache ──
let amadeusToken = null;
let amadeusTokenExpiry = 0;

async function getAmadeusToken() {
  if (amadeusToken && Date.now() < amadeusTokenExpiry) return amadeusToken;
  const resp = await fetch(API_CONFIG.amadeus.authUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=client_credentials&client_id=${API_CONFIG.amadeus.key}&client_secret=${API_CONFIG.amadeus.secret}`,
  });
  const data = await resp.json();
  amadeusToken = data.access_token;
  amadeusTokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
  return amadeusToken;
}

// ── Climate-to-Destination Database ──
const CLIMATE_DB = [
  { id:1, name:"Maldives", region:"South Asia", iata:"MLE", lat:4.17, lon:73.51, avgTemps:{1:28,2:29,3:29,4:30,5:29,6:28,7:28,8:28,9:28,10:28,11:28,12:28}, weather:"Sunny", img:"https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80", flightTime:"10h" },
  { id:2, name:"Jaipur", region:"India", iata:"JAI", lat:26.82, lon:75.80, avgTemps:{1:15,2:18,3:24,4:30,5:35,6:34,7:30,8:28,9:29,10:27,11:21,12:16}, weather:"Sunny", img:"https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&q=80", flightTime:"9h" },
  { id:3, name:"Ubud", region:"Bali, Indonesia", iata:"DPS", lat:-8.51, lon:115.26, avgTemps:{1:27,2:27,3:27,4:27,5:27,6:26,7:25,8:26,9:26,10:27,11:27,12:27}, weather:"Partly Cloudy", img:"https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80", flightTime:"14h" },
  { id:4, name:"Algarve", region:"Portugal", iata:"FAO", lat:37.02, lon:-7.97, avgTemps:{1:12,2:13,3:15,4:17,5:20,6:24,7:27,8:27,9:24,10:20,11:15,12:13}, weather:"Clear", img:"https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800&q=80", flightTime:"3h" },
  { id:5, name:"Santorini", region:"Greece", iata:"JTR", lat:36.39, lon:25.46, avgTemps:{1:11,2:11,3:13,4:16,5:20,6:25,7:28,8:28,9:25,10:20,11:16,12:13}, weather:"Sunny", img:"https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800&q=80", flightTime:"4h" },
  { id:6, name:"Zanzibar", region:"Tanzania", iata:"ZNZ", lat:-6.22, lon:39.22, avgTemps:{1:28,2:29,3:29,4:27,5:26,6:25,7:24,8:24,9:25,10:26,11:27,12:28}, weather:"Warm & Humid", img:"https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?w=800&q=80", flightTime:"11h" },
  { id:7, name:"Reykjavik", region:"Iceland", iata:"KEF", lat:64.13, lon:-21.94, avgTemps:{1:-1,2:0,3:1,4:3,5:7,6:10,7:12,8:11,9:8,10:4,11:1,12:-1}, weather:"Snow", img:"https://images.unsplash.com/photo-1520769945061-0a448c463865?w=800&q=80", flightTime:"3.5h" },
  { id:8, name:"Tromsø", region:"Norway", iata:"TOS", lat:69.65, lon:18.96, avgTemps:{1:-4,2:-4,3:-2,4:1,5:5,6:10,7:13,8:12,9:8,10:3,11:-1,12:-3}, weather:"Snow", img:"https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&q=80", flightTime:"4h" },
  { id:9, name:"Marrakech", region:"Morocco", iata:"RAK", lat:31.63, lon:-8.00, avgTemps:{1:12,2:14,3:17,4:19,5:23,6:28,7:33,8:33,9:28,10:22,11:17,12:13}, weather:"Sunny", img:"https://images.unsplash.com/photo-1597211833712-5e41faa202ea?w=800&q=80", flightTime:"4h" },
  { id:10, name:"Cancún", region:"Mexico", iata:"CUN", lat:21.16, lon:-86.85, avgTemps:{1:24,2:25,3:26,4:27,5:28,6:28,7:29,8:29,9:28,10:27,11:26,12:25}, weather:"Sunny", img:"https://images.unsplash.com/photo-1552074284-5e88ef1aef18?w=800&q=80", flightTime:"11h" },
];

const MOCK_PRICES = { "Maldives":450,"Jaipur":582,"Ubud":315,"Algarve":290,"Santorini":342,"Zanzibar":520,"Reykjavik":215,"Tromsø":380,"Marrakech":195,"Cancún":490 };

function calcArr(dep, ft) {
  const [h,m] = dep.split(":").map(Number);
  const hours = parseFloat(ft);
  return `${String((h+Math.floor(hours))%24).padStart(2,"0")}:${String((m+Math.round((hours%1)*60))%60).padStart(2,"0")}`;
}

function generateMockFlights(dest) {
  const bp = MOCK_PRICES[dest.name] || 350;
  const ft = dest.flightTime || "5h";
  const hrs = parseFloat(ft);
  return [
    { id:`${dest.id}-f1`, airline:"Aether Airways", code:`AE-${100+dest.id}`, depTime:"06:20", depAirport:"LHR", depCity:"London", arrTime:calcArr("06:20",ft), arrAirport:dest.iata, arrCity:dest.name, duration:`${Math.floor(hrs)}H ${Math.round((hrs%1)*60)}M`, stops:hrs>6?"1 stop":"Direct", class:"Economy Saver", price:Math.round(bp*0.65), label:"Best Value" },
    { id:`${dest.id}-f2`, airline:"SkyAether", code:`SA-${200+dest.id}`, depTime:"09:15", depAirport:"LHR", depCity:"London", arrTime:calcArr("09:15",ft), arrAirport:dest.iata, arrCity:dest.name, duration:`${Math.floor(hrs)}H ${Math.round((hrs%1)*60)}M`, stops:hrs>5?"1 stop":"Direct", class:"Economy", price:bp, label:null },
    { id:`${dest.id}-f3`, airline:"Horizon Air", code:`HA-${300+dest.id}`, depTime:"12:45", depAirport:"LHR", depCity:"London", arrTime:calcArr("12:45",String(hrs+1.5)), arrAirport:dest.iata, arrCity:dest.name, duration:`${Math.floor(hrs+1.5)}H ${Math.round(((hrs+1.5)%1)*60)}M`, stops:"1 stop", class:"Economy", price:Math.round(bp*0.9), label:null },
    { id:`${dest.id}-f4`, airline:"Aether Airways", code:`AE-${400+dest.id}`, depTime:"14:20", depAirport:"LHR", depCity:"London", arrTime:calcArr("14:20",ft), arrAirport:dest.iata, arrCity:dest.name, duration:`${Math.floor(hrs)}H ${Math.round((hrs%1)*60)}M`, stops:"Non-stop", class:"Premium Eco", price:Math.round(bp*1.4), label:"Most Comfortable" },
  ];
}

function generateMockForecast(name) {
  const dest = CLIMATE_DB.find(d => d.name === name);
  const base = dest ? dest.avgTemps[new Date().getMonth()+1] : 22;
  const days = ["MON","TUE","WED","THU","FRI","SAT","SUN"];
  const warm = base > 18;
  const icons = warm ? ["sun","sun","wind","sun","sun","cloud","sun"] : ["cloud","snow","snow","cloud","wind","cloud","snow"];
  const labels = warm ? ["UV High","UV Very High","Breezy","Perfect","Clear","Partly Cloudy","Sunny"] : ["Overcast","Snow","Flurries","Cloudy","Windy","Grey","Light Snow"];
  return days.map((d,i) => ({ day:d, icon:icons[i], high:base+Math.round((Math.random()-0.5)*6), label:labels[i] }));
}

// ── API Service ──
const api = {
  async searchDestinations({ climateMin, climateMax, depDate }) {
    const month = depDate ? new Date(depDate).getMonth()+1 : new Date().getMonth()+1;
    const results = CLIMATE_DB.map(dest => {
      const temp = dest.avgTemps[month];
      const mid = (climateMin+climateMax)/2;
      const range = climateMax-climateMin;
      const dist = Math.abs(temp-mid);
      const matchPct = Math.max(0, Math.round(100-(dist/(range/2))*30));
      const inRange = temp >= climateMin-3 && temp <= climateMax+3;
      return { ...dest, temp, matchPct, inRange };
    }).filter(d => d.inRange).sort((a,b) => b.matchPct-a.matchPct);
    await new Promise(r => setTimeout(r, 600+Math.random()*400));
    if (results.length>0) results[0].badge = "Best Climate Match";
    const cheap = [...results].sort((a,b)=>(MOCK_PRICES[a.name]||999)-(MOCK_PRICES[b.name]||999))[0];
    if (cheap) { const idx=results.findIndex(d=>d.id===cheap.id); if(idx>0) results[idx].badge="Best Value"; }
    return results.map(d => ({ ...d, price:MOCK_PRICES[d.name]||Math.round(200+Math.random()*500) }));
  },

  async searchFlights({ origin, destination, depDate, retDate }) {
    if (!USE_MOCK && API_CONFIG.amadeus.key) {
      try {
        const token = await getAmadeusToken();
        const params = new URLSearchParams({ originLocationCode:origin, destinationLocationCode:destination.iata, departureDate:depDate, adults:"1", currencyCode:"USD", max:"6" });
        if (retDate) params.set("returnDate", retDate);
        const resp = await fetch(`${API_CONFIG.amadeus.baseUrl}/v2/shopping/flight-offers?${params}`, { headers:{Authorization:`Bearer ${token}`} });
        const data = await resp.json();
        return (data.data||[]).map(o => ({
          id:o.id, airline:o.validatingAirlineCodes?.[0]||"Unknown", code:o.source+"-"+o.id,
          depTime:o.itineraries[0].segments[0].departure.at.slice(11,16), depAirport:o.itineraries[0].segments[0].departure.iataCode, depCity:origin,
          arrTime:o.itineraries[0].segments.slice(-1)[0].arrival.at.slice(11,16), arrAirport:o.itineraries[0].segments.slice(-1)[0].arrival.iataCode, arrCity:destination.name,
          duration:o.itineraries[0].duration.replace("PT","").replace("H","H ").replace("M","M"),
          stops:o.itineraries[0].segments.length===1?"Direct":`${o.itineraries[0].segments.length-1} stop(s)`,
          class:o.travelerPricings[0].fareDetailsBySegment[0].cabin||"Economy", price:parseFloat(o.price.total), label:null,
        }));
      } catch(e) { console.error("Amadeus error:",e); }
    }
    await new Promise(r => setTimeout(r, 400+Math.random()*300));
    return generateMockFlights(destination);
  },

  async getForecast({ lat, lon, name }) {
    if (!USE_MOCK && API_CONFIG.openWeather.key) {
      try {
        const resp = await fetch(`${API_CONFIG.openWeather.baseUrl}/forecast?lat=${lat}&lon=${lon}&units=metric&cnt=40&appid=${API_CONFIG.openWeather.key}`);
        const data = await resp.json();
        const dayNames = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
        const map = {};
        for (const item of data.list) {
          const date = item.dt_txt.split(" ")[0];
          if (!map[date]) {
            const w = item.weather[0].main.toLowerCase();
            let icon = "sun";
            if (w.includes("cloud")) icon="cloud"; else if(w.includes("snow")) icon="snow"; else if(w.includes("rain")) icon="rain";
            map[date] = { day:dayNames[new Date(item.dt*1000).getDay()], icon, high:Math.round(item.main.temp_max), label:item.weather[0].description };
          }
        }
        return Object.values(map).slice(0,7);
      } catch(e) { console.error("Weather error:",e); }
    }
    await new Promise(r => setTimeout(r, 200));
    return generateMockForecast(name);
  },

  async autocompleteCity(query) {
    if (!USE_MOCK && API_CONFIG.googlePlaces.key) {
      try {
        const resp = await fetch(`${API_CONFIG.googlePlaces.baseUrl}/autocomplete/json?input=${encodeURIComponent(query)}&types=(cities)&key=${API_CONFIG.googlePlaces.key}`);
        const data = await resp.json();
        return (data.predictions||[]).map(p => ({ label:p.description, iata:p.structured_formatting.main_text.slice(0,3).toUpperCase() }));
      } catch(e) { console.error("Places error:",e); }
    }
    const cities = [
      {label:"London, United Kingdom",iata:"LHR"},{label:"Amsterdam, Netherlands",iata:"AMS"},
      {label:"New York, United States",iata:"JFK"},{label:"Paris, France",iata:"CDG"},
      {label:"Dubai, UAE",iata:"DXB"},{label:"Los Angeles, United States",iata:"LAX"},
      {label:"Berlin, Germany",iata:"BER"},{label:"Tokyo, Japan",iata:"NRT"},
      {label:"Barcelona, Spain",iata:"BCN"},{label:"Sydney, Australia",iata:"SYD"},
    ];
    return cities.filter(c => c.label.toLowerCase().includes(query.toLowerCase()));
  },
};

// ─── DESIGN TOKENS ──────────────────────────────────────────────────────────
const C = { primary:"#0B6CB0",primaryDark:"#084E85",primaryLight:"#E8F4FD",accent:"#E8722A",accentWarm:"#F5A623",surface:"#F7F9FC",text1:"#1A2332",text2:"#5A6B7F",textM:"#8E9BAD",border:"#E2E8F0",success:"#22C55E",frost:"#D4E9F7" };

function WIcon({ type, size=20, color }) {
  const p = { size, strokeWidth:1.5, color:color||C.text2 };
  switch(type) {
    case "sun": return <Sun {...p} color={color||"#F5A623"} />;
    case "cloud": return <Cloud {...p} />;
    case "snow": return <CloudSnow {...p} color={color||"#7BB3D0"} />;
    case "rain": return <CloudRain {...p} />;
    case "wind": return <Wind {...p} />;
    default: return <Sun {...p} color={color||"#F5A623"} />;
  }
}

// ─── CSS ────────────────────────────────────────────────────────────────────
const css = `@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap');
:root{--pri:#0B6CB0;--prid:#084E85;--pril:#E8F4FD;--acc:#E8722A;--accw:#F5A623;--surf:#F7F9FC;--t1:#1A2332;--t2:#5A6B7F;--tm:#8E9BAD;--brd:#E2E8F0;--ok:#22C55E;--frost:#D4E9F7}
*{box-sizing:border-box;margin:0;padding:0}
.hs{font-family:'DM Sans',-apple-system,sans-serif;background:var(--surf);max-width:430px;margin:0 auto;min-height:100vh;position:relative;overflow-x:hidden;color:var(--t1)}
.hs::-webkit-scrollbar{width:0}
@keyframes si{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
@keyframes fu{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes cp{0%{transform:scale(0)}50%{transform:scale(1.2)}100%{transform:scale(1)}}
@keyframes sh{0%{background-position:-200px 0}100%{background-position:200px 0}}
@keyframes sp{to{transform:rotate(360deg)}}
.as{animation:si .4s cubic-bezier(.22,1,.36,1)}.fu{animation:fu .5s cubic-bezier(.22,1,.36,1) both;opacity:0}
.fu1{animation-delay:.05s}.fu2{animation-delay:.1s}.fu3{animation-delay:.15s}.fu4{animation-delay:.2s}.fu5{animation-delay:.25s}.fu6{animation-delay:.3s}
.sk{background:linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%);background-size:200px 100%;animation:sh 1.5s infinite;border-radius:12px}
.spin{animation:sp .8s linear infinite}
.hdr{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;background:#fff;border-bottom:1px solid var(--brd);position:sticky;top:0;z-index:50}
.logo{font-weight:700;font-size:18px;color:var(--pri);display:flex;align-items:center;gap:8px;cursor:pointer;user-select:none}
.logo-i{width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,var(--pri),#4DA6E0);display:flex;align-items:center;justify-content:center}
.bnav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;background:#fff;border-top:1px solid var(--brd);display:flex;justify-content:space-around;align-items:center;padding:8px 0 max(8px,env(safe-area-inset-bottom));z-index:100}
.ni{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10px;font-weight:500;color:var(--tm);background:none;border:none;cursor:pointer;padding:4px 12px;transition:color .2s}
.ni.on{color:var(--pri)}
.scr{min-height:calc(100vh - 70px);padding-bottom:90px}
.hero{position:relative;height:300px;overflow:hidden;border-radius:0 0 24px 24px;margin:0 12px}
.hero img{width:100%;height:100%;object-fit:cover}
.hero-ov{position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,.1),rgba(0,0,0,.55));display:flex;flex-direction:column;justify-content:flex-end;padding:28px 24px}
.hero-t{font-family:'Playfair Display',serif;font-size:32px;font-weight:600;line-height:1.15;color:#fff;margin-bottom:8px}
.hero-t em{font-style:italic;color:#7DD3F5}
.sc{background:#fff;border-radius:20px;margin:-40px 20px 0;position:relative;z-index:10;padding:24px 20px;box-shadow:0 8px 40px rgba(11,108,176,.1)}
.ig{margin-bottom:16px}.il{font-size:12px;font-weight:600;color:var(--t2);text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px}
.inp{width:100%;padding:12px 16px 12px 42px;border:1.5px solid var(--brd);border-radius:12px;font-size:15px;font-family:'DM Sans',sans-serif;color:var(--t1);background:var(--surf);transition:border-color .2s,box-shadow .2s;outline:none}
.inp:focus{border-color:var(--pri);box-shadow:0 0 0 3px rgba(11,108,176,.1)}.inp::placeholder{color:var(--tm)}
.inp-i{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--pri)}
.dr{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.ac{position:absolute;top:100%;left:0;right:0;z-index:20;background:#fff;border:1.5px solid var(--brd);border-top:none;border-radius:0 0 12px 12px;box-shadow:0 8px 24px rgba(0,0,0,.08);max-height:200px;overflow-y:auto}
.ac-i{padding:10px 16px 10px 42px;font-size:14px;cursor:pointer;transition:background .1s;display:flex;align-items:center;justify-content:space-between}
.ac-i:hover{background:var(--pril)}
.ac-c{font-size:11px;font-weight:600;color:var(--pri);background:var(--frost);padding:2px 8px;border-radius:6px}
.sl-t{position:relative;height:6px;background:linear-gradient(to right,#7BB3D0,#4DA6E0,#F5A623,#E8722A);border-radius:3px;margin:12px 0}
.sl-r{position:absolute;height:100%;background:rgba(255,255,255,.4);border-radius:3px;border:2px solid var(--pri)}
.sl-th{position:absolute;top:50%;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:50%;background:#fff;border:3px solid var(--pri);box-shadow:0 2px 8px rgba(0,0,0,.15);cursor:grab;z-index:5;touch-action:none}
.sl-th:active{cursor:grabbing;transform:translate(-50%,-50%) scale(1.15)}
.ir{display:flex;align-items:center;justify-content:center;gap:6px;font-size:18px;font-weight:700;padding:8px 20px;background:var(--pril);border-radius:24px;margin:0 auto;width:fit-content}
.cta{width:100%;padding:16px;border:none;border-radius:16px;background:linear-gradient(135deg,var(--pri),#4DA6E0);color:#fff;font-size:16px;font-weight:600;font-family:'DM Sans',sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:transform .15s,box-shadow .15s;box-shadow:0 4px 16px rgba(11,108,176,.3);margin-top:8px}
.cta:hover{transform:translateY(-1px);box-shadow:0 6px 24px rgba(11,108,176,.4)}.cta:active{transform:translateY(0)}.cta:disabled{opacity:.6;cursor:not-allowed;transform:none}
.cta-o{background:linear-gradient(135deg,var(--acc),#F09040);box-shadow:0 4px 16px rgba(232,114,42,.3)}
.dc{position:relative;border-radius:20px;overflow:hidden;height:220px;cursor:pointer;transition:transform .2s,box-shadow .2s;box-shadow:0 4px 20px rgba(0,0,0,.08)}
.dc:hover{transform:translateY(-2px);box-shadow:0 8px 30px rgba(0,0,0,.12)}
.dc img{width:100%;height:100%;object-fit:cover}
.dc-ov{position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.6),rgba(0,0,0,0) 60%);display:flex;flex-direction:column;justify-content:flex-end;padding:20px}
.dc-n{font-family:'Playfair Display',serif;font-size:26px;font-weight:600;color:#fff}
.dc-r{font-size:11px;font-weight:500;color:rgba(255,255,255,.7);text-transform:uppercase;letter-spacing:1px;margin-bottom:4px}
.tp{position:absolute;top:16px;right:16px;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);padding:6px 12px;border-radius:20px;display:flex;align-items:center;gap:5px;font-size:13px;font-weight:600;color:var(--t1);box-shadow:0 2px 8px rgba(0,0,0,.1)}
.clp{position:absolute;top:16px;left:16px;background:rgba(11,108,176,.85);backdrop-filter:blur(10px);padding:10px 16px;border-radius:16px;display:flex;flex-direction:column;gap:2px}
.ptg{position:absolute;bottom:20px;right:20px;font-size:20px;font-weight:700;color:var(--accw);text-shadow:0 1px 4px rgba(0,0,0,.3)}
.bdg{position:absolute;top:16px;left:16px;background:var(--pri);color:#fff;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;padding:5px 10px;border-radius:8px}
.mc{display:flex;align-items:center;gap:4px;position:absolute;bottom:20px;left:20px;font-size:11px;font-weight:600;color:#fff;background:rgba(0,0,0,.4);backdrop-filter:blur(6px);padding:4px 10px;border-radius:12px}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.ch{display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:24px;font-size:13px;font-weight:500;border:1.5px solid var(--brd);background:#fff;cursor:pointer;transition:all .15s;color:var(--t2);font-family:'DM Sans',sans-serif}
.ch:hover{border-color:var(--pri);color:var(--pri)}.ch.on{background:var(--pri);color:#fff;border-color:var(--pri)}
.fc{background:#fff;border-radius:16px;padding:20px;box-shadow:0 2px 16px rgba(0,0,0,.05);margin-bottom:12px;position:relative;overflow:hidden;transition:transform .15s}
.fc:hover{transform:translateY(-1px)}.fc.bv{border:2px solid var(--pri)}.fc.bv::before{content:'BEST VALUE';position:absolute;top:0;left:0;background:var(--pri);color:#fff;font-size:9px;font-weight:700;letter-spacing:.5px;padding:4px 12px;border-radius:0 0 10px 0}
.fc.mc2::before{content:'MOST COMFORTABLE';position:absolute;top:0;left:0;background:var(--acc);color:#fff;font-size:9px;font-weight:700;letter-spacing:.5px;padding:4px 12px;border-radius:0 0 10px 0}
.fr{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}
.ft{font-size:28px;font-weight:700;line-height:1}.fa{font-size:12px;color:var(--t2);margin-top:2px}
.fl{flex:1;display:flex;flex-direction:column;align-items:center;padding:0 16px;gap:4px}
.fd{font-size:11px;font-weight:600;color:var(--tm)}.fds{width:100%;height:1px;background:var(--brd);position:relative}
.fds::after{content:'';position:absolute;right:-2px;top:-3px;width:0;height:0;border-left:5px solid var(--brd);border-top:3px solid transparent;border-bottom:3px solid transparent}
.fst{font-size:11px;color:var(--acc);font-weight:500}
.fff{display:flex;align-items:center;justify-content:space-between;margin-top:16px;padding-top:12px;border-top:1px solid var(--brd)}
.fcl{font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;color:var(--tm)}
.fp{font-size:24px;font-weight:700;color:var(--acc)}
.fs{padding:10px 20px;border-radius:12px;background:var(--pri);color:#fff;font-size:13px;font-weight:600;border:none;cursor:pointer;transition:background .15s;font-family:'DM Sans',sans-serif}
.fs:hover{background:var(--prid)}
.fg{display:grid;grid-template-columns:repeat(auto-fit,minmax(70px,1fr));gap:8px}
.fdy{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 8px;border-radius:12px;background:var(--surf)}
.fdy.hi{background:var(--pril);border:1px solid rgba(11,108,176,.2)}
.fh{position:relative;border-radius:0 0 24px 24px;overflow:hidden;height:180px;margin:0 12px}
.fh img{width:100%;height:100%;object-fit:cover}
.fh-ov{position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.65),rgba(0,0,0,.15));display:flex;flex-direction:column;justify-content:flex-end;padding:24px}
.bh{text-align:center;padding:32px 20px 24px}
.ck{width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,var(--pri),#4DA6E0);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;box-shadow:0 4px 20px rgba(11,108,176,.3);animation:cp .5s cubic-bezier(.22,1,.36,1)}
.bt{font-family:'Playfair Display',serif;font-size:28px;font-weight:600;margin-bottom:6px}
.smc{background:#fff;border-radius:16px;margin:0 20px 12px;padding:20px;box-shadow:0 2px 12px rgba(0,0,0,.04)}
.sml{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:var(--pri);margin-bottom:12px}
.ir2{display:flex;align-items:flex-start;justify-content:space-between}
.it{font-size:32px;font-weight:700;line-height:1}
.mr{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:16px;padding-top:16px;border-top:1px dashed var(--brd)}
.ml{font-size:9px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;color:var(--tm)}.mv{font-size:14px;font-weight:600;margin-top:2px}
.tpill{position:absolute;top:16px;right:16px;background:var(--frost);padding:6px 10px;border-radius:10px;display:flex;align-items:center;gap:4px;font-size:11px;font-weight:600;color:var(--pri)}
.pl{display:flex;justify-content:space-between;align-items:center;padding:8px 0;font-size:14px;color:var(--t2)}
.ptl{display:flex;justify-content:space-between;align-items:center;padding:12px 0 0;margin-top:8px;border-top:2px solid var(--brd);font-size:16px;font-weight:700}
.cc{position:relative;border-radius:20px;overflow:hidden;margin:0 20px 12px;height:200px}
.cc img{width:100%;height:100%;object-fit:cover}
.cc-ov{position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,.3),rgba(0,0,0,.6));padding:20px;display:flex;flex-direction:column;justify-content:center}
.bk{display:flex;align-items:center;gap:4px;padding:12px 20px;font-size:13px;font-weight:500;color:var(--t2);cursor:pointer;background:none;border:none;font-family:'DM Sans',sans-serif}
.bk:hover{color:var(--pri)}
.sec{padding:24px 20px 0}.sh{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.st{font-family:'Playfair Display',serif;font-size:22px;font-weight:600}
.sa{font-size:13px;font-weight:600;color:var(--pri);cursor:pointer;display:flex;align-items:center;gap:4px}
.car{display:flex;gap:12px;overflow-x:auto;padding:0 20px 20px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.car::-webkit-scrollbar{display:none}
.ci{flex:0 0 240px;scroll-snap-align:start;border-radius:16px;overflow:hidden;position:relative;height:180px;cursor:pointer;transition:transform .2s}
.ci:hover{transform:scale(1.02)}.ci img{width:100%;height:100%;object-fit:cover}
.ai{width:36px;height:20px;background:var(--frost);border-radius:4px;display:flex;align-items:center;justify-content:center;margin-bottom:8px}
.leg{text-align:center;font-size:11px;color:var(--tm);padding:12px 40px;line-height:1.5}
.empty{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:60px 40px;text-align:center;gap:16px;min-height:50vh}
.suc{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:80px 40px;text-align:center;gap:16px}
.suc-ck{width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,var(--ok),#34D06B);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 30px rgba(34,197,94,.3);animation:cp .6s cubic-bezier(.22,1,.36,1)}
`;

// ─── MAIN APP ───────────────────────────────────────────────────────────────
export default function HorizonShift() {
  const [screen, setScreen] = useState("home");
  const [navTab, setNavTab] = useState("search");
  const [origin, setOrigin] = useState("");
  const [originIata, setOriginIata] = useState("LHR");
  const [depDate, setDepDate] = useState("");
  const [retDate, setRetDate] = useState("");
  const [climateMin, setClimateMin] = useState(18);
  const [climateMax, setClimateMax] = useState(28);
  const [destinations, setDestinations] = useState([]);
  const [selectedDest, setSelectedDest] = useState(null);
  const [flights, setFlights] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [bookingForecast, setBookingForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterBudget, setFilterBudget] = useState(false);
  const [filterDirect, setFilterDirect] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [savedTrips, setSavedTrips] = useState([]);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const nav = (s, tab) => { setScreen(s); if(tab) setNavTab(tab); setTimeout(scrollTop, 50); };
  const fmtDate = (d) => d ? new Date(d+"T00:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}) : "TBD";

  const handleSearch = async () => { setLoading(true); nav("results","search"); const r = await api.searchDestinations({climateMin,climateMax,depDate}); setDestinations(r); setLoading(false); };

  const handleSelectDest = async (dest) => {
    setSelectedDest(dest); setLoading(true); nav("flights","search");
    const [fl,fc] = await Promise.all([api.searchFlights({origin:originIata,destination:dest,depDate,retDate}), api.getForecast({lat:dest.lat,lon:dest.lon,name:dest.name})]);
    setFlights(fl); setForecast(fc); setLoading(false);
  };

  const handleSelectFlight = async (f) => {
    setSelectedFlight(f); setConfirmed(false); nav("booking","trips");
    const fc = await api.getForecast({lat:selectedDest.lat,lon:selectedDest.lon,name:selectedDest.name});
    setBookingForecast(fc);
  };

  const handleConfirm = () => { setConfirmed(true); setSavedTrips(p=>[...p,{dest:selectedDest,flight:selectedFlight,date:depDate}]); scrollTop(); };

  const goHome = () => { setSelectedDest(null); setSelectedFlight(null); setFlights([]); setForecast([]); setConfirmed(false); nav("home","search"); };

  return (
    <><style>{css}</style>
    <div className="hs">
      <div className="hdr">
        <div className="logo" onClick={goHome}><div className="logo-i"><Cloud size={16} color="#fff" /></div>HorizonShift</div>
        <div style={{display:"flex",gap:12,alignItems:"center"}}>
          {USE_MOCK && <span style={{fontSize:9,fontWeight:600,color:C.accent,background:"#FFF3E8",padding:"3px 8px",borderRadius:6,textTransform:"uppercase",letterSpacing:.5}}>Mock</span>}
          <Bell size={20} color={C.textM} />
        </div>
      </div>

      {screen==="home" && <HomeScreen {...{origin,setOrigin,setOriginIata,depDate,setDepDate,retDate,setRetDate,climateMin,setClimateMin,climateMax,setClimateMax}} onSearch={handleSearch} onSelectDest={handleSelectDest} />}
      {screen==="results" && <ResultsScreen {...{climateMin,climateMax,destinations,loading,filterBudget,setFilterBudget,filterDirect,setFilterDirect}} onBack={goHome} onSelect={handleSelectDest} />}
      {screen==="flights" && <FlightsScreen dest={selectedDest} {...{flights,forecast,loading,depDate,retDate}} onBack={()=>nav("results","search")} onSelect={handleSelectFlight} />}
      {screen==="booking" && <BookingScreen dest={selectedDest} flight={selectedFlight} forecast={bookingForecast} {...{depDate,confirmed}} onConfirm={handleConfirm} fmtDate={fmtDate} />}
      {screen==="saved" && <SavedScreen {...{savedTrips}} />}
      {screen==="profile" && <ProfileScreen />}

      <div className="bnav">
        {[{id:"search",icon:Search,label:"SEARCH",go:goHome},{id:"saved",icon:Heart,label:"SAVED",go:()=>nav("saved","saved")},{id:"trips",icon:Map,label:"TRIPS",go:()=>{if(selectedFlight)nav("booking","trips")}},{id:"profile",icon:User,label:"PROFILE",go:()=>nav("profile","profile")}].map(({id,icon:I,label,go})=>(
          <button key={id} className={`ni ${navTab===id?"on":""}`} onClick={go}><I size={22} strokeWidth={navTab===id?2.2:1.5} /><span>{label}</span></button>
        ))}
      </div>
    </div></>
  );
}

// ─── LOADING ────────────────────────────────────────────────────────────────
function LoadingCards({count=3}){return Array.from({length:count}).map((_,i)=><div key={i} className="sk fu" style={{height:220,marginBottom:16,animationDelay:`${i*.1}s`}} />)}
function Spinner({text="Searching..."}){return <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,padding:"32px 0"}}><Loader2 size={20} className="spin" color={C.primary} /><span style={{fontSize:14,color:C.text2}}>{text}</span></div>}

// ─── CLIMATE SLIDER ─────────────────────────────────────────────────────────
function ClimateSlider({min,max,setMin,setMax}){
  const ref=useRef(null), drag=useRef(null);
  const t2p=t=>((t+10)/50)*100, p2t=p=>Math.round(p/100*50-10);
  const hd=thumb=>e=>{e.preventDefault();drag.current=thumb;
    const mv=ev=>{if(!ref.current||!drag.current)return;const r=ref.current.getBoundingClientRect();const x=ev.touches?ev.touches[0].clientX:ev.clientX;const pct=Math.max(0,Math.min(100,((x-r.left)/r.width)*100));const t=p2t(pct);if(drag.current==="min")setMin(Math.min(t,max-2));else setMax(Math.max(t,min+2))};
    const up=()=>{drag.current=null;window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",up)};
    window.addEventListener("pointermove",mv);window.addEventListener("pointerup",up)};
  return(<div>
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,marginBottom:12}}>
      <div style={{display:"flex",alignItems:"center",gap:4}}><Snowflake size={14} color={C.primary} /><span style={{fontSize:11,color:C.textM}}>-10°C</span></div>
      <div className="ir"><span>{min}°C — {max}°C</span></div>
      <div style={{display:"flex",alignItems:"center",gap:4}}><span style={{fontSize:11,color:C.textM}}>40°C</span><Sun size={14} color={C.accent} /></div>
    </div>
    <div style={{textAlign:"center",marginBottom:8}}><div style={{fontSize:9,fontWeight:600,textTransform:"uppercase",letterSpacing:1,color:C.primary}}>IDEAL RANGE</div></div>
    <div className="sl-t" ref={ref}>
      <div className="sl-r" style={{left:`${t2p(min)}%`,width:`${t2p(max)-t2p(min)}%`}} />
      <div className="sl-th" style={{left:`${t2p(min)}%`}} onPointerDown={hd("min")} />
      <div className="sl-th" style={{left:`${t2p(max)}%`}} onPointerDown={hd("max")} />
    </div>
  </div>);
}

// ─── SCREEN 1: HOME ─────────────────────────────────────────────────────────
function HomeScreen({origin,setOrigin,setOriginIata,depDate,setDepDate,retDate,setRetDate,climateMin,setClimateMin,climateMax,setClimateMax,onSearch,onSelectDest}){
  const [sugg,setSugg]=useState([]), [showS,setShowS]=useState(false), db=useRef(null);
  const handleO=v=>{setOrigin(v);if(db.current)clearTimeout(db.current);if(v.length>=2){db.current=setTimeout(async()=>{const r=await api.autocompleteCity(v);setSugg(r);setShowS(true)},200)}else setShowS(false)};
  const selCity=c=>{setOrigin(c.label);setOriginIata(c.iata);setShowS(false)};
  const TREND=[{...CLIMATE_DB[0],temp:29},{...CLIMATE_DB[9],temp:28},{...CLIMATE_DB[4],temp:25}];
  return(
    <div className="scr as">
      <div className="hero fu"><img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80" alt="" />
        <div className="hero-ov"><div className="hero-t">Chase the <em>warmth</em>,<br/>or find the chill.</div><div style={{fontSize:14,color:"rgba(255,255,255,.85)"}}>The first flight search engine that starts with climate.</div></div>
      </div>
      <div className="sc fu fu1">
        <div className="ig"><div className="il">Origin City</div><div style={{position:"relative"}}><div className="inp-i"><MapPin size={18}/></div>
          <input className="inp" placeholder="Where are you starting?" value={origin} onChange={e=>handleO(e.target.value)} onFocus={()=>sugg.length>0&&setShowS(true)} onBlur={()=>setTimeout(()=>setShowS(false),200)} />
          {showS&&sugg.length>0&&<div className="ac">{sugg.map((s,i)=><div key={i} className="ac-i" onMouseDown={()=>selCity(s)}><span>{s.label}</span><span className="ac-c">{s.iata}</span></div>)}</div>}
        </div></div>
        <div className="dr" style={{marginBottom:16}}>
          <div className="ig" style={{marginBottom:0}}><div className="il">Departure</div><div style={{position:"relative"}}><div className="inp-i"><Calendar size={18}/></div><input type="date" className="inp" value={depDate} onChange={e=>setDepDate(e.target.value)} /></div></div>
          <div className="ig" style={{marginBottom:0}}><div className="il">Return</div><div style={{position:"relative"}}><div className="inp-i"><Calendar size={18}/></div><input type="date" className="inp" value={retDate} onChange={e=>setRetDate(e.target.value)} /></div></div>
        </div>
        <div className="ig"><div className="il">Climate Preference</div><ClimateSlider min={climateMin} max={climateMax} setMin={setClimateMin} setMax={setClimateMax} /></div>
        <button className="cta" onClick={onSearch}>Find My Climate <ArrowRight size={18}/></button>
      </div>
      <div className="sec fu fu3"><div className="sh"><div className="st">Trending Escapes</div><div className="sa">View all <ChevronRight size={14}/></div></div><p style={{fontSize:13,color:C.text2,marginTop:-8,marginBottom:16}}>Destinations matching your current local mood.</p></div>
      <div className="car">{TREND.map((t,i)=><div key={t.id} className={`ci fu fu${i+3}`} onClick={()=>onSelectDest(t)}><img src={t.img} alt={t.name} /><div className="dc-ov"><div style={{fontSize:10,color:"rgba(255,255,255,.7)",textTransform:"uppercase",letterSpacing:1}}>{t.region}</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:600,color:"#fff"}}>{t.name}</div></div><div className="tp"><Sun size={13} color="#F5A623"/> {t.temp}°C</div></div>)}</div>
    </div>
  );
}

// ─── SCREEN 2: RESULTS ──────────────────────────────────────────────────────
function ResultsScreen({climateMin,climateMax,destinations,loading,filterBudget,setFilterBudget,filterDirect,setFilterDirect,onBack,onSelect}){
  let filtered=[...destinations];
  if(filterBudget) filtered=filtered.filter(d=>d.price<400);
  if(filterDirect) filtered=filtered.filter(d=>parseFloat(d.flightTime)<=5);
  return(
    <div className="scr as">
      <button className="bk" onClick={onBack}><ChevronLeft size={18}/> Back to search</button>
      <div style={{padding:"0 20px"}} className="fu"><div style={{fontSize:32,fontWeight:700}}>{climateMin}°C — {climateMax}°C</div><div style={{fontSize:14,color:C.text2,marginTop:6}}>Destinations matching your perfect climate</div></div>
      <div style={{padding:"16px 20px 0"}}><div className="chips fu fu1">
        <button className={`ch ${filterBudget?"on":""}`} onClick={()=>setFilterBudget(!filterBudget)}><Plane size={14}/> Under $400</button>
        <button className={`ch ${filterDirect?"on":""}`} onClick={()=>setFilterDirect(!filterDirect)}><Clock size={14}/> Short haul (&lt;5h)</button>
        <button className="ch on"><SlidersHorizontal size={14}/> Filters</button>
      </div></div>
      <div style={{padding:"0 20px",display:"flex",flexDirection:"column",gap:16}}>
        {loading ? <LoadingCards count={4}/> : filtered.length===0 ? (
          <div className="empty fu"><AlertCircle size={40} color={C.textM}/><div style={{fontSize:16,fontWeight:600}}>No exact matches</div><div style={{fontSize:13,color:C.text2}}>Try broadening your temperature range or relaxing filters</div><button className="cta" style={{width:"auto",padding:"12px 32px"}} onClick={onBack}>Adjust Search</button></div>
        ) : filtered.map((d,i)=>(
          <div key={d.id} className={`dc fu fu${Math.min(i+2,6)}`} onClick={()=>onSelect(d)}>
            <img src={d.img} alt={d.name}/><div className="dc-ov"><div className="dc-r">{d.region}</div><div className="dc-n">{d.name}</div></div>
            {i===0&&d.badge==="Best Climate Match" ? <div className="clp"><div style={{fontSize:24,fontWeight:700,color:"#fff"}}>{d.temp}°C</div><div style={{fontSize:10,fontWeight:500,color:"rgba(255,255,255,.8)",textTransform:"uppercase",letterSpacing:.5}}>{d.weather}</div></div> : <div className="tp"><WIcon type="sun" size={13}/> {d.temp}°C</div>}
            <div className="ptg"><span style={{fontSize:11,fontWeight:500,opacity:.8}}>FROM</span><br/>${d.price}</div>
            {d.badge&&i!==0&&<div className="bdg">{d.badge}</div>}
            <div className="mc"><ThermometerSun size={12}/> {d.matchPct}% match</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SCREEN 3: FLIGHTS ──────────────────────────────────────────────────────
function FlightsScreen({dest,flights,forecast,loading,depDate,retDate,onBack,onSelect}){
  const [sortBy,setSortBy]=useState("cheapest");
  if(!dest) return null;
  const sorted=[...flights].sort((a,b)=>sortBy==="cheapest"?a.price-b.price:0);
  const dateRange=depDate&&retDate ? `${new Date(depDate+"T00:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})} – ${new Date(retDate+"T00:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})}` : "Flexible dates";
  return(
    <div className="scr as">
      <button className="bk" onClick={onBack}><ChevronLeft size={18}/> Back to search</button>
      <div className="fh fu"><img src={dest.img} alt={dest.name}/>
        <div className="fh-ov">
          <div style={{fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:"rgba(255,255,255,.7)",marginBottom:4}}>IDEAL TRAVEL PERIOD</div>
          <div style={{fontSize:18,fontWeight:600,color:"#fff",marginBottom:8}}>{dateRange}</div>
          <div><span style={{fontFamily:"'Playfair Display',serif",fontSize:36,fontWeight:600,color:"#fff"}}>{dest.name}</span><span style={{fontSize:16,color:"rgba(255,255,255,.7)",marginLeft:8}}>{dest.region}</span></div>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"rgba(255,255,255,.8)",marginTop:8}}><Sun size={14} color="#F5A623"/> Forecast: {dest.temp-1}°C – {dest.temp+3}°C</div>
        </div>
      </div>
      <div className="sec fu fu1"><div className="st">Select Your Journey</div><p style={{fontSize:13,color:C.text2,marginTop:6,lineHeight:1.5}}>{loading?"Finding optimal flights...":flights.length>0?`We've found ${flights.length} optimal flight paths. Prices include all taxes.`:"Loading..."}</p></div>
      <div style={{display:"flex",gap:8,padding:"12px 20px 16px"}}><button className="ch"><SlidersHorizontal size={14}/> Filters</button><button className={`ch ${sortBy==="cheapest"?"on":""}`} onClick={()=>setSortBy("cheapest")}>Cheapest ▾</button></div>
      <div style={{padding:"0 20px"}}>
        {loading ? <LoadingCards count={3}/> : sorted.map((f,i)=>(
          <div key={f.id} className={`fc fu fu${Math.min(i+2,6)} ${f.label==="Best Value"?"bv":""} ${f.label==="Most Comfortable"?"mc2":""}`}>
            <div className="ai"><Plane size={14} color={C.primary}/></div>
            <div className="fr"><div><div className="ft">{f.depTime}</div><div className="fa">{f.depAirport} ({f.depCity})</div></div>
              <div className="fl"><div className="fd">{f.duration}</div><div className="fds"/><div className="fst">{f.stops}</div></div>
              <div style={{textAlign:"right"}}><div className="ft">{f.arrTime}</div><div className="fa">{f.arrAirport} ({f.arrCity})</div></div></div>
            <div className="fff"><div><div className="fcl">{f.class}</div><div className="fp">${f.price}</div></div><button className="fs" onClick={()=>onSelect(f)}>Select Flight</button></div>
          </div>
        ))}
      </div>
      {!loading&&forecast.length>0&&<div className="sec fu fu5"><div className="st" style={{marginBottom:16}}>Climate Forecast for your stay</div>
        <div className="fg">{forecast.map((d,i)=><div key={i} className={`fdy ${i===2?"hi":""}`}><div style={{fontSize:10,fontWeight:600,color:C.textM,textTransform:"uppercase"}}>{d.day}</div><WIcon type={d.icon} size={22}/><div style={{fontSize:18,fontWeight:700}}>{d.high}°</div><div style={{fontSize:9,color:C.text2}}>{d.label}</div></div>)}</div>
      </div>}
    </div>
  );
}

// ─── SCREEN 4: BOOKING ──────────────────────────────────────────────────────
function BookingScreen({dest,flight,forecast,depDate,confirmed,onConfirm,fmtDate}){
  if(!flight||!dest) return null;
  const warm=dest.temp>15;
  if(confirmed) return(
    <div className="scr as"><div className="suc">
      <div className="suc-ck"><Check size={36} color="#fff" strokeWidth={3}/></div>
      <div style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:600}}>Booking Confirmed!</div>
      <div style={{fontSize:14,color:C.text2,lineHeight:1.6}}>Your trip to <strong>{dest.name}</strong> is locked in.<br/>{flight.airline} {flight.code} on {fmtDate(depDate)}</div>
      <div style={{background:"#fff",borderRadius:16,padding:20,width:"100%",boxShadow:"0 2px 12px rgba(0,0,0,.04)",marginTop:8}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}><div><div style={{fontSize:24,fontWeight:700}}>{flight.depTime}</div><div style={{fontSize:12,color:C.text2}}>{flight.depAirport}</div></div><Plane size={20} color={C.primary}/><div style={{textAlign:"right"}}><div style={{fontSize:24,fontWeight:700}}>{flight.arrTime}</div><div style={{fontSize:12,color:C.text2}}>{flight.arrAirport}</div></div></div>
      </div>
      <div className="tp" style={{position:"static"}}><WIcon type={warm?"sun":"snow"} size={14}/> {dest.temp}°C at arrival</div>
    </div></div>
  );
  return(
    <div className="scr as">
      <div className="bh"><div className="ck"><Check size={28} color="#fff" strokeWidth={3}/></div><div className="bt">Ready for Lift‑off</div><div style={{fontSize:14,color:C.text2}}>Review your itinerary for {dest.name}</div></div>
      <div className="smc fu fu2" style={{position:"relative"}}><div className="sml">OUTGOING FLIGHT</div><div style={{fontSize:16,fontWeight:700,marginBottom:2}}>{flight.airline}</div><div style={{fontSize:13,color:C.text2,marginBottom:16}}>• {flight.code}</div>
        <div className="tpill">{warm?<Sun size={12} color="#F5A623"/>:<Snowflake size={12}/>} {dest.temp}° Target</div>
        <div className="ir2"><div><div className="it">{flight.depTime}</div><div style={{fontSize:12,color:C.text2,marginTop:4}}>{flight.depAirport}, {flight.depCity}</div></div>
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,padding:"0 12px"}}><div style={{fontSize:11,fontWeight:600,color:C.textM}}>{flight.duration}</div><Plane size={16} color={C.textM}/><div style={{fontSize:10,color:C.textM,textTransform:"uppercase"}}>{flight.stops}</div></div>
          <div style={{textAlign:"right"}}><div className="it">{flight.arrTime}</div><div style={{fontSize:12,color:C.text2,marginTop:4}}>{flight.arrAirport}, {dest.name}</div></div></div>
        <div className="mr"><div><div className="ml">Date</div><div className="mv">{fmtDate(depDate)}</div></div><div><div className="ml">Class</div><div className="mv">{flight.class}</div></div><div><div className="ml">Terminal</div><div className="mv">T5, Gate 24</div></div></div>
      </div>
      <div className="smc fu fu3"><div className="sml">Traveler Information</div><div style={{display:"flex",alignItems:"center",gap:14}}><div style={{width:44,height:44,borderRadius:"50%",background:C.primaryLight,display:"flex",alignItems:"center",justifyContent:"center"}}><User size={20} color={C.primary}/></div><div><div style={{fontSize:15,fontWeight:600}}>Julian Alexander Vance</div><div style={{fontSize:12,color:C.textM,marginTop:2}}>Passport: *********2941 • Seat: 14A</div></div></div></div>
      <div className="smc fu fu3" style={{paddingBottom:16}}><div className="pl"><span>Flight Base Fare</span><span style={{fontWeight:600,color:C.text1}}>${flight.price.toFixed(2)}</span></div><div className="pl"><span>Taxes & Fuel Surcharge</span><span style={{fontWeight:600,color:C.text1}}>$84.50</span></div><div className="ptl"><span>Total Amount</span><span style={{fontSize:24,color:C.accent}}>${(flight.price+84.50).toFixed(2)}</span></div></div>
      <div className="cc fu fu4"><img src={dest.img} alt={dest.name}/><div className="cc-ov"><div style={{fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:1.5,color:"rgba(255,255,255,.7)",marginBottom:8}}>DESTINATION ATMOSPHERE</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:600,color:"#fff"}}>{dest.name}</div><div style={{fontSize:48,fontWeight:300,color:"#fff",lineHeight:1,marginTop:4}}>{dest.temp}°C</div><div style={{fontSize:13,color:"rgba(255,255,255,.8)",marginTop:4}}>{warm?"Warm and tropical, perfect conditions":"Scattered snow flurries expected"}</div></div><div style={{position:"absolute",top:20,right:20}}>{warm?<Sun size={28} color="#F5A623"/>:<Snowflake size={28} color="#fff"/>}</div></div>
      {forecast.length>0&&<div style={{padding:"0 20px 12px"}}><div style={{fontSize:10,fontWeight:600,textTransform:"uppercase",letterSpacing:1,color:C.textM,marginBottom:10}}>5-DAY SHIFT</div><div className="fg">{forecast.slice(0,5).map((d,i)=><div key={i} className="fdy"><div style={{fontSize:10,fontWeight:600,color:C.textM,textTransform:"uppercase"}}>{d.day}</div><WIcon type={d.icon} size={20}/><div style={{fontSize:18,fontWeight:700}}>{d.high}°</div></div>)}</div></div>}
      <div style={{padding:"8px 20px"}}><button className="cta cta-o fu fu5" onClick={onConfirm}>Confirm Booking <ArrowRight size={18}/></button></div>
      <div className="leg">By clicking confirm, you agree to HorizonShift's Atmosphere Guarantee and Terms of Service.</div>
    </div>
  );
}

// ─── SAVED SCREEN ───────────────────────────────────────────────────────────
function SavedScreen({savedTrips}){return(
  <div className="scr as"><div className="sec"><div className="st">Saved Trips</div><p style={{fontSize:13,color:C.text2,marginTop:6}}>Your confirmed bookings appear here.</p></div>
    {savedTrips.length===0 ? <div className="empty"><Bookmark size={40} color={C.textM}/><div style={{fontSize:16,fontWeight:600}}>No saved trips yet</div><div style={{fontSize:13,color:C.text2}}>Book a flight to get started.</div></div>
    : <div style={{padding:"16px 20px",display:"flex",flexDirection:"column",gap:12}}>{savedTrips.map((t,i)=><div key={i} className="smc fu" style={{animationDelay:`${i*.1}s`,display:"flex",alignItems:"center",gap:16}}><img src={t.dest.img} alt={t.dest.name} style={{width:60,height:60,borderRadius:12,objectFit:"cover"}}/><div style={{flex:1}}><div style={{fontSize:16,fontWeight:600}}>{t.dest.name}</div><div style={{fontSize:12,color:C.text2}}>{t.flight.airline} {t.flight.code}</div><div style={{fontSize:11,color:C.textM,marginTop:2}}>{t.date||"Flexible"}</div></div><div className="tp" style={{position:"static"}}><WIcon type="sun" size={13}/> {t.dest.temp}°C</div></div>)}</div>}
  </div>
);}

// ─── PROFILE SCREEN ─────────────────────────────────────────────────────────
function ProfileScreen(){return(
  <div className="scr as"><div className="sec"><div className="st">Profile</div></div>
    <div style={{padding:20,textAlign:"center"}}><div style={{width:80,height:80,borderRadius:"50%",background:C.primaryLight,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px"}}><User size={36} color={C.primary}/></div><div style={{fontSize:20,fontWeight:600,marginBottom:4}}>Julian Vance</div><div style={{fontSize:13,color:C.text2,marginBottom:24}}>Climate Explorer since 2024</div></div>
    {[{label:"Default Climate",value:"18°C – 28°C",icon:ThermometerSun},{label:"Home Airport",value:"LHR – London Heathrow",icon:Plane},{label:"Trips Booked",value:"3 destinations",icon:Globe}].map(({label,value,icon:I},i)=><div key={i} className="smc fu" style={{animationDelay:`${i*.1}s`,display:"flex",alignItems:"center",gap:14}}><div style={{width:40,height:40,borderRadius:12,background:C.primaryLight,display:"flex",alignItems:"center",justifyContent:"center"}}><I size={18} color={C.primary}/></div><div style={{flex:1}}><div style={{fontSize:12,color:C.textM,marginBottom:2}}>{label}</div><div style={{fontSize:15,fontWeight:600}}>{value}</div></div><ChevronRight size={18} color={C.textM}/></div>)}
  </div>
);}
