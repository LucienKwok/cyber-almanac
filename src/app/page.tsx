"use client";

import Link from "next/link";
import { useEffect,useRef,useState } from "react";
import { getDailyGuide,parseDate,SCENES,Scene,shiftDate } from "@/lib/daily-guide";
import { downloadDailyCard } from "@/lib/daily-card";
import { useCurrentDate,useLocalData } from "@/lib/local-data";
import { fetchWeather,WeatherData } from "@/lib/weather";

const EMPTY_DATES: string[]=[];
import CITIES from "@/lib/china-cities.json";

const PROVINCES=Array.from(new Set(CITIES.map((item) => item.province)));

export default function HomePage() {
  const today=useCurrentDate();
  const [chosenDate,setChosenDate]=useState("");
  const [scene,setScene]=useState<Scene>("daily");
  const [message,setMessage]=useState("");
  const [exporting,setExporting]=useState(false);
  const [saved,saveDates]=useLocalData("cyber-almanac:saved-dates",EMPTY_DATES);
  const [province,setProvince]=useState("湖北");
  const [city,setCity]=useState("CN101200101");
  const [citySearch,setCitySearch]=useState("");
  const [weather,setWeather]=useState<WeatherData|null>(null);
  const [weatherStatus,setWeatherStatus]=useState("");
  const [weatherLoading,setWeatherLoading]=useState(false);
  const weatherRequest=useRef(0);
  const [traditional,setTraditional]=useState<{ lunarDate: string; yi: string[]; ji: string[]; }|null>(null);
  const [traditionalStatus,setTraditionalStatus]=useState("");
  const [traditionalOpen,setTraditionalOpen]=useState(false);
  const [traditionalDate,setTraditionalDate]=useState("");
  const traditionalRequest=useRef(0);
  const date=chosenDate||(today? shiftDate(today,1):"2000-01-01");
  const guide=getDailyGuide(date,scene);
  const currentWeather=weather?.date===date&&weather.city===city? weather:null;
  const matchingCities=CITIES.filter((item) => item.province===province&&`${item.prefecture}${item.name}`.includes(citySearch.trim()));
  const relative=date===today? "今日":date===shiftDate(today,1)? "明日":"当日";
  const isSaved=saved.includes(`${date}:${scene}`);

  useEffect(() => {
    if(!message) return;
    const timeout=window.setTimeout(() => setMessage(""),4000);
    return () => window.clearTimeout(timeout);
  },[message]);

  const saveCard=async () => {
    setExporting(true);
    try {
      await downloadDailyCard(guide);
      setMessage("日签图片已生成，愿好心情陪你一整天。");
    } catch(error) {
      setMessage(error instanceof Error? error.message:"图片生成失败，请重试。");
    } finally { setExporting(false); }
  };

  const toggleSaved=() => {
    const key=`${date}:${scene}`;
    const next=isSaved? saved.filter((item) => item!==key):[...saved,key];
    const success=saveDates(next);
    setMessage(success? (isSaved? "已取消收藏。":"已收藏这一天，可在日期栏下方回看。"):"浏览器存储空间不足，暂时无法收藏。");
  };

  const loadWeather=async () => {
    const selectedCity=CITIES.find((item) => item.id===city);
    if(!selectedCity) return;
    const request=++weatherRequest.current;
    setWeatherLoading(true);
    setWeatherStatus("");
    try {
      const result=await fetchWeather(selectedCity.latitude,selectedCity.longitude,date);
      if(request===weatherRequest.current) setWeather({ ...result,city: selectedCity.id });
    } catch(error) {
      if(request===weatherRequest.current) setWeatherStatus(error instanceof Error? error.message:"天气获取失败，请稍后重试。");
    } finally {
      if(request===weatherRequest.current) setWeatherLoading(false);
    }
  };

  const loadTraditional=async () => {
    const request=++traditionalRequest.current;
    setTraditionalOpen(true);
    setTraditionalStatus("正在读取传统黄历…");
    setTraditionalDate(date);
    try {
      const response=await fetch(`/api/almanac?date=${date}`,{ signal: AbortSignal.timeout(10000) });
      const result=await response.json();
      if(!response.ok||!result.success) throw new Error();
      if(request!==traditionalRequest.current) return;
      setTraditional(result.data);
      setTraditionalStatus("");
    } catch {
      if(request!==traditionalRequest.current) return;
      setTraditional(null);
      setTraditionalStatus("传统黄历服务暂不可用，你仍可使用上方的生活日签。");
    }
  };

  if(!today) return <div className="daily-loading" aria-label="正在打开日签">好日子，慢慢来。</div>;

  return (
    <div className="daily-page">
      <section className="page-intro">
        <div>
          <p className="eyebrow">给平常日子，一点小小期待</p>
          <h1>日子慢慢，<em>好事发生。</em>
          </h1>
          <p className="intro-note">一张日签，一身喜欢的颜色，一件值得做的小事。</p>
        </div>
        <button className="button button-primary" aria-label="保存这张日签" title="保存这张日签" onClick={saveCard} disabled={exporting}>
          <span aria-hidden="true">↓</span>{exporting? "正在生成…":"保存这张日签"}
        </button>
      </section>
      <div className="day-toolbar">
        <div className="scene-tabs" aria-label="日签场景">
          {SCENES.map((item) => (
            <button key={item.id} aria-pressed={scene===item.id} className={scene===item.id? "selected":""} onClick={() => setScene(item.id)}>{item.label}</button>
          ))}
        </div>
        <div className="date-tools">
          <button className={date===today? "date-shortcut active":"date-shortcut"} onClick={() => setChosenDate(today)}>今天</button>
          <button className={date===shiftDate(today,1)? "date-shortcut active":"date-shortcut"} onClick={() => setChosenDate("")}>明天</button>
          <span className="toolbar-divider" />
          <button className="date-arrow" aria-label="前一天" disabled={date<="1901-01-01"} onClick={() => setChosenDate(shiftDate(date,-1))}>‹</button>
          <input aria-label="选择日签日期" type="date" min="1901-01-01" max="2099-12-31" value={date} onChange={(event) => { if(parseDate(event.target.value)) setChosenDate(event.target.value); }} />
          <button className="date-arrow" aria-label="后一天" disabled={date>="2099-12-31"} onClick={() => setChosenDate(shiftDate(date,1))}>›</button>
        </div>
      </div>

      {saved.length>0&&(
        <div className="saved-strip">
          <span>收藏的日子</span>
          {saved.slice(-5).reverse().map((key) => {
            const [savedDate,savedScene]=key.split(":");
            return <button key={key} onClick={() => { setChosenDate(savedDate); setScene(savedScene as Scene); }}>{savedDate.slice(5).replace("-",".")} · {SCENES.find((item) => item.id===savedScene)?.label}</button>;
          })}
        </div>
      )}

      <div className="daily-grid">
        <section className="date-card paper-card">
          <div className="date-card-top">
            <span className="paper-label">{relative}签</span>
            <button className={isSaved? "favorite saved":"favorite"} onClick={toggleSaved} aria-label={isSaved? "取消收藏日签":"收藏日签"} aria-pressed={isSaved}>{isSaved? "♥":"♡"}</button>
          </div>
          <div className="date-display">
            <span className="date-number">{date.slice(8)}</span>
            <div className="date-aside">
              <span>{Number(date.slice(5,7))} 月 · {guide.weekday}</span>
              <strong>{guide.lunar}</strong>
              <span>{date.slice(0,4)} 年{guide.weekend? " · 周末慢生活":""}</span>
            </div>
            <span className="red-seal">万事<br />顺意</span>
          </div>
          <div className="date-quote">
            <span className="quote-mark" aria-hidden="true">“</span>
            <h2>{guide.blessing}</h2>
            <p>{guide.special}</p>
          </div>
          <div className="date-card-footer">
            <span className="small-sun" aria-hidden="true">☼</span>
            <span>把生活的主动权，轻轻放回自己手里。</span>
            <span className="footer-flower" aria-hidden="true">✳</span>
          </div>
        </section>
        <section className="palette-card paper-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">穿搭灵感</p>
              <h2>{relative}的颜色</h2>
            </div>
            <span className="palette-symbol" aria-hidden="true">◒</span>
          </div>
          <div className="palette-swatch">
            <div className="primary-swatch" style={{ backgroundColor: guide.palette.hex }} />
            <div className="palette-caption">
              <strong>{guide.palette.name}</strong>
              <span>{guide.palette.hex}</span>
            </div>
            <p>{guide.palette.phrase}</p>
          </div>
          <div className="companion-colors">{guide.palette.companions.map((color) =>
            <div key={color.name}>
              <span style={{ backgroundColor: color.hex }} />
              <span>{color.name}</span>
            </div>)}</div>
          <p className="outfit-copy">{guide.palette.outfit}</p>
          <Link className="text-link" href="/wardrobe">去衣橱，找一身喜欢的搭配 <span>↗</span>
          </Link>
        </section>
        <section className="activities-card paper-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{SCENES.find((item) => item.id===scene)?.label}</p>
              <h2>{relative}宜与忌</h2>
            </div>
            <span className="section-aside">给生活换个轻松的说法</span>
          </div>
          <div className="activities-columns">
            <div className="activity-column good-column">
              <h3>
                <span>宜</span>值得试试</h3>
              {guide.good.map((item) =>
                <div className="activity-item" key={item.title}>
                  <h4>{item.title}</h4>
                  <p>{item.good}</p>
                </div>)}
            </div>
            <div className="activity-column bad-column">
              <h3>
                <span>忌</span>少一点内耗</h3>
              {guide.bad.map((item) =>
                <div className="activity-item" key={item.title}>
                  <h4>{item.title}</h4>
                  <p>{item.bad}</p>
                </div>)}
            </div>
          </div>
        </section>
        <section className="little-luck paper-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">一些微小的仪式感</p>
              <h2>日常小幸运</h2>
            </div>
            <span className="luck-star" aria-hidden="true">✧</span>
          </div>
          <div className="luck-row">
            <span className="luck-icon" aria-hidden="true">♧</span>
            <div>
              <span>一杯好心情</span>
              <strong>{guide.drink}</strong>
            </div>
          </div>
          <div className="luck-row">
            <span className="luck-icon" aria-hidden="true">▱</span>
            <div>
              <span>给自己找个位子</span>
              <strong>{guide.seat}</strong>
            </div>
          </div>
          <div className="luck-row">
            <span className="luck-icon" aria-hidden="true">✺</span>
            <div>
              <span>灵感电量</span>
              <strong className="inspiration">
                <span>{"✦".repeat(guide.inspiration)}</span>
                <span className="empty-stars">{"✦".repeat(5-guide.inspiration)}</span>
                <small>{guide.inspiration===5? "想到就记下来":"先做一点点也好"}</small>
              </strong>
            </div>
          </div>
        </section>
        <section className="action-card">
          <span className="action-flower" aria-hidden="true">✳</span>
          <div>
            <p className="eyebrow">给自己的一件小事</p>
            <h2>{guide.action}</h2>
            <p>不用等到准备好，就从这一点点开始。</p>
          </div>
          <Link href="/checkin" className="button button-outline">记下我的一天 <span>↗</span>
          </Link>
        </section>
        <section className="weather-panel paper-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">出门前看一眼</p>
              <h2>天气与穿搭</h2>
            </div>

          </div>
          <div className="weather-location">
            <select aria-label="选择省份" value={province} onChange={(event) => {
              const nextProvince=event.target.value;
              weatherRequest.current++;
              setWeatherLoading(false);
              setProvince(nextProvince);
              setCitySearch("");
              setCity(CITIES.find((item) => item.province===nextProvince)?.id||"");
              setWeatherStatus("");
            }}>{PROVINCES.map((item) => <option key={item} value={item}>{item}</option>)}</select>
            <input aria-label="搜索城市或区县" placeholder="搜索城市或区县" value={citySearch} onChange={(event) => {
              weatherRequest.current++;
              setWeatherLoading(false);
              setCitySearch(event.target.value);
              setCity("");
              setWeatherStatus("");
            }} />
            <select aria-label="选择城市或区县" value={city} onChange={(event) => {
              weatherRequest.current++;
              setWeatherLoading(false);
              setCity(event.target.value);
              setWeatherStatus("");
            }}>
              <option value="">{matchingCities.length? "请选择城市或区县":"没有找到匹配地点"}</option>
              {matchingCities.map((item) => <option key={item.id} value={item.id}>{item.prefecture===item.name? item.name:`${item.prefecture} · ${item.name}`}</option>)}
            </select>
          </div>
          {currentWeather? <div className="weather-details">
            <strong>{currentWeather.tempMin}° <span>—</span> {currentWeather.tempMax}°</strong>
            <p>{currentWeather.weatherDesc} · {currentWeather.precipProb===null? "暂无降水概率":`降水概率 ${currentWeather.precipProb}%`}</p>
            <p>{currentWeather.tempAvg<10? "多添一件保暖外套，把围巾也带上。":currentWeather.tempAvg<20? "适合叠穿，早晚带一件轻外套。":"选择轻薄透气的衣服，出门注意防晒。"}</p>
          </div>:<p className="weather-empty">选好城市，看看这一天该带外套还是带伞。</p>}
          <div className="weather-bottom">
            <span>{weatherStatus||`预报日期 ${date}`}</span>
            <button className="text-link" onClick={loadWeather} disabled={weatherLoading||!city}>{weatherLoading? "读取中…":currentWeather? "刷新天气 ↻":"查看天气 ↗"}</button>
          </div>
        </section>
        <section className="traditional-panel paper-card">
          <div className="traditional-header">
            <div>
              <h2>传统黄历</h2>
              <p>农历日期之外，再看看传统宜忌。</p>
            </div>
            <button className="text-link" onClick={() => traditionalOpen&&traditionalDate===date? setTraditionalOpen(false):loadTraditional()}>{traditionalOpen&&traditionalDate===date? "收起 −":"展开 +"}</button>
          </div>
          {traditionalOpen&&traditionalDate===date&&<div className="traditional-content">{traditionalStatus? <p>{traditionalStatus}</p>:traditional&&<>
            <p>{traditional.lunarDate}</p>
            <p>
              <b>宜</b> {traditional.yi.join(" · ")||"暂无记录"}</p>
            <p>
              <b>忌</b> {traditional.ji.join(" · ")||"暂无记录"}</p>
          </>}</div>}
        </section>
      </div>
      <footer className="page-footer">
        <p>生活日签与配色为趣味灵感，按日期固定生成，仅供娱乐。</p>
        <span>赛博黄历 · 愿你每天都有自己的好天气</span>
      </footer>
      <div className="toast" role="status" aria-live="polite" hidden={!message}>{message}</div>
    </div>
  );
}
