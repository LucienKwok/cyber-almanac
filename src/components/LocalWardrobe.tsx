"use client";

/* eslint-disable @next/next/no-img-element -- 本地压缩照片直接从浏览器数据 URL 显示。 */

import { useState } from "react";
import { getDailyGuide,shiftDate } from "@/lib/daily-guide";
import { LocalClothing,readPhoto,useCurrentDate,useLocalData } from "@/lib/local-data";

const EMPTY_ITEMS: LocalClothing[]=[];
const COLORS=["白","黑","灰","黄","绿","蓝","粉","棕","红"];
const COLOR_HEX: Record<string,string>={ 白: "#F3EFE5",黑: "#46413C",灰: "#B3AEA7",黄: "#DFC381",绿: "#9AAA86",蓝: "#94AAB8",粉: "#C89D95",棕: "#B48B61",红: "#BC6A53" };

export default function LocalWardrobe() {
  const [items,saveItems]=useLocalData("cyber-almanac:wardrobe",EMPTY_ITEMS);
  const [showForm,setShowForm]=useState(false);
  const [file,setFile]=useState<File|null>(null);
  const [category,setCategory]=useState("上衣");
  const [color,setColor]=useState("白");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [matching,setMatching]=useState(false);
  const today=useCurrentDate();
  const guide=getDailyGuide(today? shiftDate(today,1):"2000-01-01");
  const matched=items.filter((item) => item.color===guide.palette.color);
  const neutral=items.filter((item) => ["白","黑","灰"].includes(item.color));
  const visible=matching? (matched.length? matched:neutral):items;

  const addItem=async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if(!file||busy) return;
    if(items.length>=5) { setMessage("这一版小衣橱可以收纳 5 件衣服，先整理一下再添加吧。"); return; }
    setBusy(true);
    try {
      const image=await readPhoto(file);
      const next=[...items,{ id: crypto.randomUUID(),image,category,color }];
      if(!saveItems(next)) throw new Error("浏览器空间不足，换一张更小的图片试试。");
      setShowForm(false);
      setFile(null);
      setMessage("衣服已放好，下次打开还在这里。");
    } catch(error) {
      setMessage(error instanceof Error? error.message:"添加失败，请重试。");
    } finally { setBusy(false); }
  };

  const deleteItem=(item: LocalClothing) => {
    if(window.confirm(`把这件${item.color}色${item.category}移出衣橱吗？`)) {
      setMessage(saveItems(items.filter((entry) => entry.id!==item.id))? "衣服已移出衣橱。":"保存失败，请重试。");
    }
  };

  if(!today) return <div className="daily-loading">正在整理小衣橱…</div>;

  return (
    <div className="collection-page">
      <section className="page-intro">
        <div>
          <p className="eyebrow">让喜欢的衣服，多一点出场机会</p>
          <h1>我的<em>小衣橱。</em>
          </h1>
          <p className="intro-note">照片和标签保存在当前浏览器，随时搭一身自己的颜色。</p>
        </div>
        <button className="button button-primary" onClick={() => { setShowForm(!showForm); setMessage(""); }}>{showForm? "收起":"+ 添加一件衣服"}</button>
      </section>
      <div className="wardrobe-banner">
        <div className="wardrobe-palette" style={{ background: guide.palette.hex }} />
        <div>
          <span>明日配色</span>
          <strong>{guide.palette.name} · {guide.palette.phrase}</strong>
        </div>
        <button className="button button-outline" disabled={items.length===0} onClick={() => setMatching(!matching)}>{matching? "查看全部衣服":"帮我挑一身"}</button>
      </div>
      {showForm&&<form className="paper-card clothing-form" onSubmit={addItem}>
        <h2>给衣橱添件新衣</h2>
        <label className="upload-area">
          <span>＋</span>
          <strong>{file? file.name:"选一张衣服照片"}</strong>
          <small>支持图片，最大 12 MB</small>
          <input aria-label="衣服照片" type="file" accept="image/*" required onChange={(event) => setFile(event.target.files?.[0]??null)} />
        </label>
        <div className="form-row">
          <label>品类<select value={category} onChange={(event) => setCategory(event.target.value)}>{["上衣","裤子","裙子","外套","连衣裙","鞋子","配饰"].map((item) =>
            <option key={item}>{item}</option>)}</select>
          </label>
          <label>主色<select value={color} onChange={(event) => setColor(event.target.value)}>{COLORS.map((item) =>
            <option key={item}>{item}</option>)}</select>
          </label>
        </div>
        <button className="button button-primary" disabled={!file||busy}>{busy? "正在整理照片…":"放进衣橱"}</button>
      </form>}
      <p className="inline-status" role="status">{message}</p>
      {matching&&<p className="match-note">{matched.length? "先看看和明日主题色相配的这几件。":"还没有主题色衣物，先试试这些百搭的中性色。"}</p>}
      <div className="collection-heading">
        <h2>{matching? "为你挑的颜色":"日常常穿"}</h2>
        <span>{items.length} / 5 件</span>
      </div>
      {visible.length? <div className="wardrobe-grid">{visible.map((item) =>
        <article key={item.id} className="clothing-card">
          <div className="clothing-photo">
            <img src={item.image} alt={`${item.color}色${item.category}`} />
            <button aria-label={`移出${item.color}色${item.category}`} onClick={() => deleteItem(item)}>×</button>
          </div>
          <div className="clothing-caption">
            <h3>{item.category}</h3>
            <span>
              <i style={{ background: COLOR_HEX[item.color] }} />{item.color}色</span>
          </div>
        </article>)}</div>:<div className="paper-card empty-wardrobe">
        <span aria-hidden="true">♧</span>
        <h2>{matching? "这一身，等你慢慢凑齐":"把第一件喜欢的衣服放进来"}</h2>
        <p>{matching? "添加一件主题色或中性色衣服，再来试试搭配。":"拍一张照片，记下颜色，让明天的搭配少一点纠结。"}</p>
        <button className="button button-outline" onClick={() => setShowForm(true)}>添加衣服 ↗</button>
      </div>}
    </div>
  );
}
