"use client";

import { useEffect, useMemo, useState } from "react";
import { getSupabase } from "../lib/supabase";

type Place = {
  id: string;
  name: string;
  area: string;
  current: { icon: string; label: string; temp: number; high: number; low: number; rain: number };
  days: { day: string; date: string; icon: string; label: string; high: number; low: number; rain: number }[];
};

const PLACES: Place[] = [
  {
    id: "tokyo", name: "東京", area: "東京都",
    current: { icon: "☀️", label: "晴れ", temp: 29, high: 32, low: 25, rain: 10 },
    days: [
      { day: "今日", date: "8/12", icon: "☀️", label: "晴れ", high: 32, low: 25, rain: 10 },
      { day: "明日", date: "8/13", icon: "🌤️", label: "晴れ時々くもり", high: 31, low: 25, rain: 20 },
      { day: "金", date: "8/14", icon: "☁️", label: "くもり", high: 29, low: 24, rain: 30 },
      { day: "土", date: "8/15", icon: "🌧️", label: "雨", high: 27, low: 23, rain: 70 },
      { day: "日", date: "8/16", icon: "🌦️", label: "雨のち晴れ", high: 30, low: 23, rain: 50 },
      { day: "月", date: "8/17", icon: "☀️", label: "晴れ", high: 33, low: 25, rain: 10 },
      { day: "火", date: "8/18", icon: "🌤️", label: "晴れ時々くもり", high: 32, low: 26, rain: 20 },
    ],
  },
  {
    id: "osaka", name: "大阪", area: "大阪府",
    current: { icon: "🌤️", label: "晴れ時々くもり", temp: 30, high: 34, low: 27, rain: 20 },
    days: [
      { day: "今日", date: "8/12", icon: "🌤️", label: "晴れ時々くもり", high: 34, low: 27, rain: 20 },
      { day: "明日", date: "8/13", icon: "☀️", label: "晴れ", high: 35, low: 27, rain: 10 },
      { day: "金", date: "8/14", icon: "☀️", label: "晴れ", high: 34, low: 26, rain: 10 },
      { day: "土", date: "8/15", icon: "☁️", label: "くもり", high: 31, low: 25, rain: 30 },
      { day: "日", date: "8/16", icon: "🌧️", label: "雨", high: 29, low: 24, rain: 70 },
      { day: "月", date: "8/17", icon: "🌤️", label: "晴れ時々くもり", high: 32, low: 25, rain: 20 },
      { day: "火", date: "8/18", icon: "☀️", label: "晴れ", high: 34, low: 26, rain: 10 },
    ],
  },
  {
    id: "sapporo", name: "札幌", area: "北海道",
    current: { icon: "☁️", label: "くもり", temp: 23, high: 26, low: 20, rain: 30 },
    days: [
      { day: "今日", date: "8/12", icon: "☁️", label: "くもり", high: 26, low: 20, rain: 30 },
      { day: "明日", date: "8/13", icon: "🌦️", label: "雨のち晴れ", high: 25, low: 19, rain: 50 },
      { day: "金", date: "8/14", icon: "☀️", label: "晴れ", high: 27, low: 19, rain: 10 },
      { day: "土", date: "8/15", icon: "🌤️", label: "晴れ時々くもり", high: 28, low: 20, rain: 20 },
      { day: "日", date: "8/16", icon: "☁️", label: "くもり", high: 26, low: 20, rain: 30 },
      { day: "月", date: "8/17", icon: "🌧️", label: "雨", high: 24, low: 19, rain: 70 },
      { day: "火", date: "8/18", icon: "🌤️", label: "晴れ時々くもり", high: 26, low: 19, rain: 20 },
    ],
  },
  {
    id: "fukuoka", name: "福岡", area: "福岡県",
    current: { icon: "☀️", label: "晴れ", temp: 31, high: 35, low: 27, rain: 10 },
    days: [
      { day: "今日", date: "8/12", icon: "☀️", label: "晴れ", high: 35, low: 27, rain: 10 },
      { day: "明日", date: "8/13", icon: "☀️", label: "晴れ", high: 36, low: 28, rain: 10 },
      { day: "金", date: "8/14", icon: "🌤️", label: "晴れ時々くもり", high: 34, low: 27, rain: 20 },
      { day: "土", date: "8/15", icon: "🌦️", label: "雨のち晴れ", high: 32, low: 26, rain: 50 },
      { day: "日", date: "8/16", icon: "☁️", label: "くもり", high: 32, low: 25, rain: 30 },
      { day: "月", date: "8/17", icon: "☀️", label: "晴れ", high: 35, low: 27, rain: 10 },
      { day: "火", date: "8/18", icon: "☀️", label: "晴れ", high: 36, low: 28, rain: 10 },
    ],
  },
];

const ISHIKAWA_CITIES = [
  ["kanazawa", "金沢市", 0], ["hakusan", "白山市", -1], ["suzu", "珠洲市", -2],
  ["nanao", "七尾市", -1], ["komatsu", "小松市", 0], ["kaga", "加賀市", 0],
  ["wajima", "輪島市", -2], ["kahoku", "かほく市", -1], ["nonoichi", "野々市市", 0],
  ["noto", "能登町", -2], ["tsubata", "津幡町", -1], ["uchinada", "内灘町", -1],
] as const;

const baseForecast = PLACES[0];
ISHIKAWA_CITIES.forEach(([id, name, offset]) => {
  PLACES.push({
    id, name, area: "石川県",
    current: { ...baseForecast.current, temp: baseForecast.current.temp + offset, high: baseForecast.current.high + offset, low: baseForecast.current.low + offset },
    days: baseForecast.days.map((day) => ({ ...day, high: day.high + offset, low: day.low + offset })),
  });
});

const PREFECTURES = ["すべて", ...Array.from(new Set(PLACES.map((place) => place.area)))];

const COORDINATES: Record<string, [number, number]> = {
  tokyo: [35.6762, 139.6503], osaka: [34.6937, 135.5023], sapporo: [43.0618, 141.3545], fukuoka: [33.5902, 130.4017],
  kanazawa: [36.5613, 136.6562], hakusan: [36.5144, 136.5658], suzu: [37.4363, 137.2604], nanao: [37.0431, 136.9675],
  komatsu: [36.4083, 136.4455], kaga: [36.3028, 136.3146], wajima: [37.3906, 136.8992], kahoku: [36.7199, 136.7067],
  nonoichi: [36.5195, 136.6098], noto: [37.3068, 137.1499], tsubata: [36.6688, 136.7289], uchinada: [36.6535, 136.6450],
};

function weatherFromCode(code: number) {
  if (code === 0) return { icon: "☀️", label: "晴れ" };
  if (code <= 2) return { icon: "🌤️", label: "晴れ時々くもり" };
  if (code === 3 || code === 45 || code === 48) return { icon: "☁️", label: code === 3 ? "くもり" : "霧" };
  if (code <= 67 || (code >= 80 && code <= 82)) return { icon: "🌧️", label: "雨" };
  if (code <= 77 || code >= 85) return { icon: "🌨️", label: "雪" };
  return { icon: "⛈️", label: "雷雨" };
}

function formatDay(dateText: string, index: number) {
  if (index === 0) return "今日";
  if (index === 1) return "明日";
  return new Intl.DateTimeFormat("ja-JP", { weekday: "short" }).format(new Date(`${dateText}T12:00:00`)).replace("曜日", "");
}

function PlusIcon() {
  return <span aria-hidden="true" className="plus-icon">＋</span>;
}

function storedPlaces() {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem("soramiru-places") ?? "[]");
    return Array.isArray(value) ? value.filter((id) => PLACES.some((place) => place.id === id)) : [];
  } catch {
    return [];
  }
}

function deviceId() {
  const existing = window.localStorage.getItem("soramiru-device-id");
  if (existing) return existing;
  const created = crypto.randomUUID();
  window.localStorage.setItem("soramiru-device-id", created);
  return created;
}

export default function Home() {
  const [saved, setSaved] = useState<string[]>(storedPlaces);
  const [selected, setSelected] = useState(() => storedPlaces()[0] ?? "");
  const [isAdding, setIsAdding] = useState(false);
  const [query, setQuery] = useState("");
  const [prefecture, setPrefecture] = useState("すべて");
  const [liveWeather, setLiveWeather] = useState<Place | null>(null);
  const [weatherStatus, setWeatherStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");

  const place = PLACES.find((item) => item.id === selected);
  const displayPlace = liveWeather?.id === selected ? liveWeather : place;
  const choices = useMemo(() => PLACES.filter((item) =>
    !saved.includes(item.id) &&
    (prefecture === "すべて" || item.area === prefecture) &&
    `${item.name}${item.area}`.includes(query.trim())
  ), [saved, query, prefecture]);

  useEffect(() => {
    window.localStorage.setItem("soramiru-places", JSON.stringify(saved));
  }, [saved]);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    const id = deviceId();
    supabase.from("saved_places").select("place_id").eq("device_id", id).then(({ data, error }) => {
      if (!error) {
        const remote = (data ?? []).map((row) => row.place_id).filter((placeId) => PLACES.some((place) => place.id === placeId));
        const merged = Array.from(new Set([...saved, ...remote]));
        setSaved(merged);
        setSelected((current: string) => current || merged[0] || "");
        if (merged.length) void supabase.from("saved_places").upsert(merged.map((placeId) => ({ device_id: id, place_id: placeId })));
      }
    });
  }, []);

  useEffect(() => {
    if (!place) return;
    const coordinates = COORDINATES[place.id];
    if (!coordinates) return;
    const controller = new AbortController();
    const [latitude, longitude] = coordinates;
    setLiveWeather(null);
    setWeatherStatus("loading");
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,precipitation,rain,showers&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTokyo&forecast_days=7`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("weather request failed");
        return response.json();
      })
      .then((data) => {
        const isRaining = Number(data.current.precipitation ?? 0) > 0 || Number(data.current.rain ?? 0) > 0 || Number(data.current.showers ?? 0) > 0;
        const currentCondition = isRaining ? { icon: "🌧️", label: "雨" } : weatherFromCode(data.current.weather_code);
        setLiveWeather({
          ...place,
          current: {
            ...currentCondition,
            temp: Math.round(data.current.temperature_2m),
            high: Math.round(data.daily.temperature_2m_max[0]),
            low: Math.round(data.daily.temperature_2m_min[0]),
            rain: Math.round(data.daily.precipitation_probability_max[0] ?? 0),
          },
          days: data.daily.time.map((date: string, index: number) => ({
            day: formatDay(date, index),
            date: new Intl.DateTimeFormat("ja-JP", { month: "numeric", day: "numeric" }).format(new Date(`${date}T12:00:00`)),
            ...weatherFromCode(data.daily.weather_code[index]),
            high: Math.round(data.daily.temperature_2m_max[index]),
            low: Math.round(data.daily.temperature_2m_min[index]),
            rain: Math.round(data.daily.precipitation_probability_max[index] ?? 0),
          })),
        });
        setWeatherStatus("ready");
      })
      .catch((error) => {
        if (error.name !== "AbortError") setWeatherStatus("error");
      });
    return () => controller.abort();
  }, [place]);

  function addPlace(id: string) {
    setSaved((items) => items.includes(id) ? items : [...items, id]);
    setSelected(id);
    setIsAdding(false);
    setQuery("");
    setPrefecture("すべて");
    const supabase = getSupabase();
    if (supabase) void supabase.from("saved_places").upsert({ device_id: deviceId(), place_id: id });
  }

  function removePlace() {
    if (!place) return;
    const next = saved.filter((id) => id !== place.id);
    setSaved(next);
    setSelected(next[0] ?? "");
    const supabase = getSupabase();
    if (supabase) void supabase.from("saved_places").delete().eq("device_id", deviceId()).eq("place_id", place.id);
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="そらみる ホーム">
          <span className="brand-mark" aria-hidden="true">☀</span>
          <span>そらみる</span>
        </a>
        <button className="add-top" onClick={() => setIsAdding(true)}><PlusIcon /> 地域を追加</button>
      </header>

      {saved.length === 0 ? (
        <section className="empty" id="top">
          <div className="empty-sky" aria-hidden="true"><span>☀️</span><span>☁️</span></div>
          <p className="eyebrow">毎日の天気を、かんたんに</p>
          <h1>天気を見たい地域を<br />追加しましょう</h1>
          <p className="lead">よく見る地域を登録すると、今日から1週間の天気がすぐに分かります。</p>
          <button className="primary-button" onClick={() => setIsAdding(true)}><PlusIcon /> 地域を追加する</button>
          <p className="hint">あとから何か所でも追加できます</p>
        </section>
      ) : place ? (
        <div className="weather-page" id="top">
          <nav className="place-tabs" aria-label="登録した地域">
            {saved.map((id) => {
              const item = PLACES.find((candidate) => candidate.id === id)!;
              return <button key={id} className={id === selected ? "active" : ""} onClick={() => setSelected(id)}>{item.name}</button>;
            })}
            <button className="tab-add" onClick={() => setIsAdding(true)} aria-label="地域を追加">＋</button>
          </nav>

          {weatherStatus === "loading" && !displayPlace ? (
            <section className="loading-card" aria-live="polite">
              <div className="loading-symbol" aria-hidden="true">☁️</div>
              <h1>{place.name}の天気を確認中</h1>
              <p>最新の気象データを読み込んでいます…</p>
            </section>
          ) : weatherStatus === "error" && !displayPlace ? (
            <section className="loading-card error-card" role="alert">
              <div className="loading-symbol" aria-hidden="true">⚠️</div>
              <h1>天気を取得できませんでした</h1>
              <p>通信状況を確認して、画面を読み込み直してください。</p>
            </section>
          ) : displayPlace ? <>
          <section className="current-card">
            <div className="place-heading">
              <div><p className="today-label">今日の天気</p><h1>{displayPlace.name}</h1><p>{displayPlace.area} ・ {new Intl.DateTimeFormat("ja-JP", { month: "long", day: "numeric", weekday: "short" }).format(new Date())}</p></div>
              <button className="remove-button" onClick={removePlace}>この地域を削除</button>
            </div>
            <div className="current-main">
              <div className="current-weather"><span className="current-icon" aria-hidden="true">{displayPlace.current.icon}</span><div><strong>{displayPlace.current.temp}<small>℃</small></strong><p>{displayPlace.current.label}</p></div></div>
              <dl className="today-stats">
                <div><dt>最高</dt><dd className="high">{displayPlace.current.high}℃</dd></div>
                <div><dt>最低</dt><dd className="low">{displayPlace.current.low}℃</dd></div>
                <div><dt>降水確率</dt><dd>{displayPlace.current.rain}%</dd></div>
              </dl>
            </div>
            {weatherStatus === "ready" && <p className="advice">最新の気象データを表示しています。外出前に降水確率をご確認ください。</p>}
          </section>

          <section className="weekly" aria-labelledby="weekly-title">
            <div className="section-title"><div><p className="eyebrow">週間予報</p><h2 id="weekly-title">これから7日間の天気</h2></div><p className="updated">Open-Meteo 提供</p></div>
            <div className="forecast-list">
              {displayPlace.days.map((day, index) => (
                <article className={index < 2 ? "forecast-day featured" : "forecast-day"} key={day.date}>
                  <div className="day-date"><strong>{day.day}</strong><span>{day.date}</span></div>
                  <span className="weather-icon" aria-hidden="true">{day.icon}</span>
                  <p className="weather-label">{day.label}</p>
                  <div className="temps"><span className="high">{day.high}℃</span><span className="low">{day.low}℃</span></div>
                  <p className="rain"><span aria-hidden="true">💧</span> {day.rain}%</p>
                </article>
              ))}
            </div>
          </section>
          </> : null}
        </div>
      ) : null}

      {isAdding && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsAdding(false); }}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button className="close-button" onClick={() => setIsAdding(false)} aria-label="閉じる">×</button>
            <p className="eyebrow">地域を追加</p>
            <h2 id="modal-title">天気を見たい地域は？</h2>
            <label htmlFor="prefecture-select">都道府県から選ぶ</label>
            <select id="prefecture-select" value={prefecture} onChange={(event) => setPrefecture(event.target.value)}>
              {PREFECTURES.map((item) => <option key={item} value={item}>{item === "すべて" ? "すべての都道府県" : item}</option>)}
            </select>
            <label className="search-label" htmlFor="place-search">市区町村名で検索</label>
            <input id="place-search" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="例：金沢市、白山市、珠洲市" />
            <p className="choice-label">{prefecture === "すべて" ? "選べる地域" : `${prefecture}の市区町村`}</p>
            <div className="choices">
              {choices.map((item) => <button key={item.id} onClick={() => addPlace(item.id)}><span><strong>{item.name}</strong><small>{item.area}</small></span><span aria-hidden="true">追加 ＋</span></button>)}
              {choices.length === 0 && <p className="no-result">該当する地域がありません</p>}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
