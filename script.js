const API = "https://api.open-meteo.com/v1/forecast";
const GEO = "https://geocoding-api.open-meteo.com/v1/search";
const $ = (id) => document.getElementById(id);
let unit = "c";
let latest = null;
let activePlace = null;

const weatherCodes = {
  0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],
  45:["Fog","🌫️"],48:["Depositing rime fog","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Dense drizzle","🌧️"],
  56:["Freezing drizzle","🌧️"],57:["Heavy freezing drizzle","🌧️"],61:["Slight rain","🌦️"],63:["Moderate rain","🌧️"],65:["Heavy rain","🌧️"],
  66:["Freezing rain","🌧️"],67:["Heavy freezing rain","🌧️"],71:["Slight snow","🌨️"],73:["Moderate snow","🌨️"],75:["Heavy snow","❄️"],
  77:["Snow grains","❄️"],80:["Rain showers","🌦️"],81:["Moderate showers","🌧️"],82:["Violent showers","⛈️"],
  85:["Snow showers","🌨️"],86:["Heavy snow showers","❄️"],95:["Thunderstorm","⛈️"],96:["Thunderstorm, hail","⛈️"],99:["Severe thunderstorm","⛈️"]
};
function weather(code){return weatherCodes[code] || ["Weather conditions","🌡️"];}
function temp(c){return Math.round(unit==="c"?c:(c*9/5)+32);}
function windSpeed(v){return unit==="c"?`${Math.round(v)} km/h`:`${Math.round(v/1.609)} mph`;}
function timeLabel(iso){return new Date(iso).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});}
function dayLabel(iso, options={weekday:"short"}){return new Date(iso+"T12:00:00").toLocaleDateString([],options);}
function setStatus(message="",error=false){$("status").textContent=message;$("status").style.color=error?"#ffaaaa":"#9ba9c8";}
function setLoading(loading){$("searchButton").disabled=loading;$("searchButton").textContent=loading?"Loading…":"Search ↗";}

async function searchCity(query){
  if(!query.trim()){setStatus("Please enter a city name.",true);return;}
  setLoading(true);setStatus("Finding your city…");
  try{
    const response=await fetch(`${GEO}?name=${encodeURIComponent(query.trim())}&count=1&language=en&format=json`);
    if(!response.ok)throw new Error("City search is temporarily unavailable.");
    const data=await response.json();
    if(!data.results?.length)throw new Error(`We couldn't find "${query}". Check the spelling and try again.`);
    await loadWeather(data.results[0]);
  }catch(error){setStatus(error.message,true);}
  finally{setLoading(false);}
}
async function loadWeather(place){
  setLoading(true);setStatus("Fetching live weather…");
  try{
    const params=new URLSearchParams({
      latitude:place.latitude,longitude:place.longitude,
      current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m",
      hourly:"temperature_2m,precipitation_probability,weather_code,visibility",
      daily:"weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max",
      timezone:"auto",forecast_days:"7"
    });
    const response=await fetch(`${API}?${params}`);
    if(!response.ok)throw new Error("Weather service couldn't respond. Please try again.");
    const data=await response.json();
    if(!data.current)throw new Error("Weather data is unavailable for this location.");
    activePlace=place;latest=data;render(data,place);setStatus(`Updated just now · Local time ${timeLabel(data.current.time)}`);
  }catch(error){setStatus(error.message,true);}
  finally{setLoading(false);}
}
function render(data,place){
  const c=data.current,d=data.daily,h=data.hourly;
  const [description,icon]=weather(c.weather_code);
  $("cityName").textContent=place.name;
  $("countryName").textContent=[place.admin1,place.country].filter(Boolean).join(", ");
  $("currentDate").textContent=new Date().toLocaleDateString([], {weekday:"long",month:"short",day:"numeric"});
  $("mainIcon").textContent=icon;
  $("temperature").innerHTML=`${temp(c.temperature_2m)}<span>°</span>`;
  $("condition").textContent=description;
  $("feelsLike").textContent=`Feels like ${temp(c.apparent_temperature)}° · ${c.is_day?"Daytime":"Nighttime"}`;
  $("humidity").textContent=`${c.relative_humidity_2m}%`;
  $("wind").textContent=windSpeed(c.wind_speed_10m);
  $("windDirection").textContent=`${Math.round(c.wind_direction_10m)}° direction`;
  $("pressure").textContent=`${Math.round(c.pressure_msl)} hPa`;
  const nearestHour=Math.max(0,h.time.findIndex(t=>t>=c.time));
  const visibilityMeters=h.visibility?.[nearestHour];
  $("visibility").textContent=Number.isFinite(visibilityMeters)?`${(visibilityMeters/1000).toFixed(1)} km`:"— km";
  $("cloud").textContent=`${c.cloud_cover}%`;
  $("uv").textContent=d.uv_index_max?.[0]?.toFixed(1)??"—";
  const uv=Number(d.uv_index_max?.[0]??0);
  $("uvLabel").textContent=uv<3?"Low exposure":uv<6?"Moderate exposure":uv<8?"High exposure":uv<11?"Very high":"Extreme exposure";
  $("sunrise").textContent=timeLabel(d.sunrise[0]);$("sunset").textContent=timeLabel(d.sunset[0]);
  $("daylightLabel").textContent=`${Math.round((new Date(d.sunset[0])-new Date(d.sunrise[0]))/3600000)}h daylight`;
  const now=new Date(c.time),rise=new Date(d.sunrise[0]),set=new Date(d.sunset[0]);
  const progress=Math.max(0,Math.min(100,(now-rise)/(set-rise)*100));$("sunProgress").style.width=`${progress}%`;
  renderHourly(h,c.time);renderDaily(d);
}
function renderHourly(hourly,currentTime){
  const start=Math.max(0,hourly.time.findIndex(t=>t>=currentTime));
  const times=hourly.time.slice(start,start+24);
  $("hourlyList").innerHTML=times.filter((_,i)=>i%2===0).slice(0,12).map((time,i)=>{
    const index=start+i*2, [desc,icon]=weather(hourly.weather_code[index]);
    return `<div class="hour-item"><div class="time">${i===0?"Now":timeLabel(time)}</div><div class="icon" title="${desc}">${icon}</div><strong>${temp(hourly.temperature_2m[index])}°</strong><small>💧 ${hourly.precipitation_probability[index]??0}%</small></div>`;
  }).join("");
}
function renderDaily(daily){
  $("dailyList").innerHTML=daily.time.map((date,i)=>{
    const [desc,icon]=weather(daily.weather_code[i]);
    return `<div class="day-row"><span class="day-name">${i===0?"Today":dayLabel(date)}</span><span class="day-condition"><span class="day-icon">${icon}</span>${desc}</span><span class="rain-chance">💧 ${daily.precipitation_probability_max[i]??0}%</span><span class="day-temps">${temp(daily.temperature_2m_max[i])}° <span>${temp(daily.temperature_2m_min[i])}°</span></span></div>`;
  }).join("");
}
$("searchForm").addEventListener("submit",e=>{e.preventDefault();searchCity($("cityInput").value);});
$("unitToggle").addEventListener("click",()=>{
  unit=unit==="c"?"f":"c";
  document.querySelectorAll("[data-unit]").forEach(el=>el.classList.toggle("active",el.dataset.unit===unit));
  if(latest&&activePlace)render(latest,activePlace);
});
$("locationButton").addEventListener("click",()=>{
  if(!navigator.geolocation){setStatus("Your browser does not support location detection.",true);return;}
  setStatus("Requesting your location…");
  navigator.geolocation.getCurrentPosition(async pos=>{
    const place={name:"Your location",admin1:"Current position",country:"",latitude:pos.coords.latitude,longitude:pos.coords.longitude};
    await loadWeather(place);
  },()=>setStatus("Location access was denied. Search for a city instead.",true),{enableHighAccuracy:true,timeout:10000});
});
$("cityInput").value="Hyderabad";
searchCity("Hyderabad");
