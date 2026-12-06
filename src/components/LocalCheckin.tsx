"use client";

/* eslint-disable @next/next/no-img-element -- 本地压缩照片直接从浏览器数据 URL 显示。 */

import { useState } from "react";
import { getDailyGuide,shiftDate } from "@/lib/daily-guide";
import { LocalCheckin as CheckinRecord,getStreak,readPhoto,useCurrentDate,useLocalData } from "@/lib/local-data";
import { downloadDailyCard } from "@/lib/daily-card";

const EMPTY_RECORDS: CheckinRecord[]=[];

export default function LocalCheckin() {
  const [records,saveRecords]=useLocalData("cyber-almanac:checkins",EMPTY_RECORDS);
  const [note,setNote]=useState("");
  const [photo,setPhoto]=useState<File|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const today=useCurrentDate();
  const guide=getDailyGuide(today||"2000-01-01");
  const streak=getStreak(records,today);
  const completed=records.some((record) => record.date===today);
  const days=Array.from({ length: 7 },(_,index) => shiftDate(today,index-6));

  const checkIn=async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if(busy||completed) return;
    setBusy(true);
    try {
      const image=photo? await readPhoto(photo):undefined;
      // 文字继续保存，仅保留最近 14 次记录的照片以节省本地空间。
      const older=records.map((record,index) => index<13? record:{ date: record.date,note: record.note });
      const next=[{ date: today,note: note.trim()||guide.action,image },...older];
      if(!saveRecords(next)) throw new Error("浏览器空间不足，请先不附照片打卡。");
      setNote("");
      setPhoto(null);
      setMessage("这一天，已经被你好好收下了。");
    } catch(error) {
      setMessage(error instanceof Error? error.message:"打卡失败，请再试一次。");
    } finally { setBusy(false); }
  };

  const downloadReward=async () => {
    try { await downloadDailyCard(guide); setMessage("专属日签已生成。"); }
    catch { setMessage("图片生成失败，请再试一次。"); }
  };

  if(!today) return <div className="daily-loading">正在打开生活记录…</div>;

  return (
    <div className="collection-page">
      <section className="page-intro">
        <div>
          <p className="eyebrow">把认真生活的证据，一点点收好</p>
          <h1>好日子，<em>记下来。</em>
          </h1>
          <p className="intro-note">一件小事也值得记录，文字和照片保存在当前浏览器。</p>
        </div>
      </section>
      <div className="checkin-grid">
        <section className="paper-card checkin-summary">
          <p className="eyebrow">已经连续认真生活</p>
          <div className="streak-number">{streak}<span>天</span>
          </div>
          <p>每一天，都算数。</p>
          <div className="week-calendar">{days.map((day) =>
            <div key={day} className={records.some((record) => record.date===day)? "checked":day===today? "is-today":""}>
              <span>{Number(day.slice(5,7))}/{Number(day.slice(8))}</span>
              <strong>{records.some((record) => record.date===day)? "✓":"·"}</strong>
            </div>)}</div>
          <div className="reward-track">
            <span style={{ width: `${Math.min(streak/7,1)*100}%` }} />
          </div>
          <p className="reward-note">{streak>=7? "七天的小坚持，换一张属于自己的日签。":`再积攒 ${7-streak} 天，解锁专属日签。`}</p>
          {streak>=7&&<button className="button button-outline" onClick={downloadReward}>收下七日奖励 ↓</button>}
        </section>
        <section className="paper-card checkin-writing">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{today} · {guide.weekday}</p>
              <h2>{completed? "今天，已经好好记住了":"今天有什么小小的好事？"}</h2>
            </div>
            <span className="luck-star" aria-hidden="true">✧</span>
          </div>
          {completed? <div className="checkin-done">
            <span>✓</span>
            <p>{records.find((record) => record.date===today)?.note}</p>
            <small>明天再来，把好日子继续写下去。</small>
          </div>:<form onSubmit={checkIn}>
            <label className="note-label" htmlFor="daily-note">写一句话给今天的自己</label>
            <textarea id="daily-note" maxLength={120} value={note} onChange={(event) => setNote(event.target.value)} placeholder={`也可以从这件小事开始：${guide.action}`} />
            <div className="note-counter">{note.length} / 120</div>
            <label className="photo-attachment">＋ {photo? photo.name:"附一张照片（可选）"}<input aria-label="打卡照片" type="file" accept="image/*" onChange={(event) => setPhoto(event.target.files?.[0]??null)} />
            </label>
            <button className="button button-primary" disabled={busy}>{busy? "正在保存…":"收下今天的小美好 ✓"}</button>
          </form>}
        </section>
      </div>
      <p className="inline-status" role="status">{message}</p>
      <div className="collection-heading">
        <h2>日子留下的痕迹</h2>
        <span>共 {records.length} 天</span>
      </div>
      {records.length? <div className="memory-grid">{records.map((record) =>
        <article className="paper-card memory-card" key={record.date}>{record.image&&<img src={record.image} alt={`${record.date}的生活记录`} />}<time>{record.date}</time>
          <p>{record.note}</p>
        </article>)}</div>:<div className="paper-card empty-memory">
        <p>这里会慢慢装满，属于你的普通又珍贵的日子。</p>
      </div>}
    </div>
  );
}
