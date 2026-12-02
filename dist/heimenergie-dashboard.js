/* HeimEnergie Dashboard - v0.4.0-alpha.13 (MIT). No external dependencies. */
(() => {
  "use strict";
  const HISTORY_HOURS = 12;
  const HISTORY_WINDOW_MS = HISTORY_HOURS * 60 * 60 * 1000;
  const VERSION = "0.4.0-alpha.13";
  const STRATEGY = "heimenergie";
  const PERIODS = [
    ["today", "Heute"], ["week", "Woche"],
    ["month", "Monat"], ["year", "Jahr"],
  ];
  const PERIOD_FIELDS = {
    today: ["energy_today", "cost_today"],
    week: ["energy_week", "cost_week"],
    month: ["energy_month", "cost_month"],
    year: ["energy_year", "cost_year"],
  };
  const ENTITY_FIELDS = [
    ["power", "Momentanleistung (W)"],
    ["energy_today", "Energie heute (kWh)"],
    ["energy_week", "Energie Woche (kWh)"],
    ["energy_month", "Energie Monat (kWh)"],
    ["energy_year", "Energie Jahr (kWh)"],
    ["cost_today", "Kosten heute (€) – optional"],
    ["cost_week", "Kosten Woche (€) – optional"],
    ["cost_month", "Kosten Monat (€) – optional"],
    ["cost_year", "Kosten Jahr (€) – optional"],
  ];
  const CSS = `
    :host { display:block; color:var(--primary-text-color); }
    ha-card { padding:18px; border-radius:var(--ha-card-border-radius,18px); overflow:hidden; }
    .head { display:flex; gap:10px; align-items:center; justify-content:space-between; flex-wrap:wrap; margin:0 0 16px; }
    .head h2 { font-size:21px; margin:0; line-height:1.2; }
    .muted { color:var(--secondary-text-color); }
    .small { font-size:12px; }
    .grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
    .stats { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-bottom:16px; }
    .tile { padding:14px; background:var(--secondary-background-color,rgba(127,127,127,.1)); border-radius:var(--ha-card-border-radius,13px); min-width:0; }
    .tile .key { color:var(--secondary-text-color); font-size:12px; line-height:1.3; }
    .tile .value { font-size:23px; font-weight:650; line-height:1.4; overflow-wrap:anywhere; }
    .tile .sub { font-size:12px; color:var(--secondary-text-color); }
    .device { position:relative; text-align:left; border:1px solid var(--ha-card-border-color,var(--divider-color)); background:var(--ha-card-background,var(--card-background-color)); border-radius:var(--ha-card-border-radius,13px); color:inherit; min-width:0; overflow:hidden; }
    .device-main { display:block; width:100%; padding:14px 12px 10px; background:transparent; border:0; color:inherit; text-align:left; cursor:pointer; font:inherit; }
    .device-link { position:absolute; top:6px; right:6px; z-index:1; width:34px; height:34px; display:grid; place-items:center; border:1px solid transparent; background:var(--ha-card-background,var(--card-background-color)); border-radius:10px; color:var(--secondary-text-color); cursor:pointer; }
    .device-link:hover,.device-link:focus-visible { color:var(--primary-color); border-color:var(--divider-color); }
    .device-main:hover { background:var(--secondary-background-color,rgba(127,127,127,.05)); }
    [data-balance-details] summary{padding:12px 0;cursor:pointer;font-weight:600}[data-balance-details]{border-block:1px solid var(--divider-color);margin-block:12px 24px}.detail-history{margin:20px 0}.detail-history h3{font-size:16px;font-weight:500}.detail-chart{display:block;width:100%;max-height:360px}.detail-chart text{fill:var(--secondary-text-color);font-size:11px}.detail-chart .spark-path{vector-effect:non-scaling-stroke}
    .device .spark-wrap { margin-top:8px; height:50px; }
    .device .spark { display:block; width:100%; height:43px; overflow:visible; }
    .spark-path { fill:none; stroke:var(--accent-color,var(--primary-color)); stroke-width:2.4; stroke-linejoin:round; stroke-linecap:round; vector-effect:non-scaling-stroke; }
    .device .spark-empty { height:43px; display:flex; align-items:center; color:var(--secondary-text-color); font-size:11px; }
    .device .spark-label { color:var(--secondary-text-color); font-size:10px; }
    .device .name { padding-right:30px; }
    .native-detail { width:100%; margin:6px 0 12px; display:flex; align-items:center; justify-content:flex-end; }
    .native-detail button { display:flex; gap:4px; align-items:center; border-radius:9px; border:1px solid var(--divider-color); background:var(--ha-card-background,var(--card-background-color)); color:inherit; font:inherit; font-size:13px; padding:9px; cursor:pointer; }
    .device:focus-within, button:focus-visible { outline:2px solid var(--primary-color); outline-offset:2px; }
    .device .name { font-weight:600; font-size:14px; overflow-wrap:anywhere; }
    .device .value { font-size:21px; font-weight:650; margin:5px 0 1px; }
    .tabs { display:flex; gap:5px; flex-wrap:wrap; margin:0 0 14px; }
    .tabs button, .actions button { border:1px solid var(--divider-color); border-radius:9px; padding:9px 12px; background:var(--card-background-color); color:inherit; cursor:pointer; font:inherit; font-size:13px; }
    .tabs button[aria-pressed=true] { background:var(--primary-color); color:var(--text-primary-color,#fff); border-color:var(--primary-color); }
    .actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin:12px 0; }
    input, select { min-width:0; box-sizing:border-box; width:100%; border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); padding:10px; border-radius:9px; font:inherit; }
    .row { display:flex; justify-content:space-between; gap:10px; align-items:center; }
    .stack { display:grid; gap:10px; }
    .hr { border-top:1px solid var(--divider-color); margin:14px 0; }
    .bar { height:9px; border-radius:9px; overflow:hidden; background:var(--secondary-background-color); margin:7px 0 4px; }
    .bar span { display:block; height:100%; border-radius:9px; background:var(--primary-color); }
    .note { padding:12px; border-radius:10px; background:var(--secondary-background-color); color:var(--secondary-text-color); margin:10px 0; line-height:1.45; font-size:13px; }
    .editor-device { border:1px solid var(--divider-color); border-radius:12px; margin:10px 0; padding:12px; }
    .editor-device summary { cursor:pointer; font-weight:600; }
    label { display:grid; gap:5px; font-size:13px; margin:10px 0; }
    .empty { padding:26px 12px; text-align:center; color:var(--secondary-text-color); }
    .source { font-size:12px; color:var(--secondary-text-color); margin-bottom:10px; }
    .device .meta { margin-top:7px; }
    .minor { font-size:12px; opacity:.86; }
    .summary-heading { font-size:15px; font-weight:650; margin:14px 0 10px; }
    .warn { border-left:3px solid var(--warning-color,#e6a23c); }
    .device-icon { vertical-align:middle; margin-right:6px; color:var(--primary-color); }
    @media(min-width:720px) { .stats { grid-template-columns:repeat(4,minmax(0,1fr)); } .grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
    @media(max-width:360px) { .tile .value { font-size:19px; } .grid { gap:7px; } ha-card { padding:12px; } }
  `;

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[ch]);
  const numeric = (hass, entity) => {
    if (!entity) return null;
    const state = hass?.states?.[entity]?.state;
    if (!state || ["unknown", "unavailable", "none"].includes(String(state).toLowerCase())) return null;
    const num = Number(state);
    return Number.isFinite(num) ? num : null;
  };
  const inWatts = (hass, entity) => {
    const value = numeric(hass, entity);
    if (value === null) return null;
    const unit = String(hass?.states?.[entity]?.attributes?.unit_of_measurement || "W").toLowerCase();
    if (unit === "kw") return value * 1000;
    if (unit === "mw") return value / 1000; // milliwatts
    return value;
  };
  const inKwh = (hass, entity) => {
    const value = numeric(hass, entity);
    if (value === null) return null;
    const unit = String(hass?.states?.[entity]?.attributes?.unit_of_measurement || "kWh").toLowerCase();
    if (unit === "wh") return value / 1000;
    if (unit === "mwh") return value * 1000; // megawatt hours
    return value;
  };
  const fmt = (n, digits=2) => n === null || !Number.isFinite(n)
    ? "—" : new Intl.NumberFormat("de-DE", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  const euro = (n) => n === null ? "— €" : `${fmt(n)} €`;
  const kwh = (n) => n === null ? "— kWh" : `${fmt(n)} kWh`;
  const watts = (n) => n === null ? "— W" : `${fmt(n,1)} W`;
  const tariff = (hass, cfg) => {
    const live = numeric(hass, cfg.tariff_entity);
    if (live !== null) return live;
    const fallback = cfg.tariff_fixed;
    if (fallback === undefined || fallback === null || String(fallback).trim() === "") return null;
    const value = Number(fallback);
    return Number.isFinite(value) && value >= 0 ? value : null;
  };
  const measure = (hass, device, period, price) => {
    const [energyField, costField] = PERIOD_FIELDS[period];
    const energy = inKwh(hass, device[energyField]);
    const explicitCost = numeric(hass, device[costField]);
    const cost = explicitCost !== null ? explicitCost : (energy !== null && price !== null ? energy * price : null);
    return { energy, cost, power:inWatts(hass, device.power) };
  };
  const sumKnown = (list, field) => {
    const vals = list.map((x) => x[field]).filter((v) => v !== null);
    return { value: vals.length ? vals.reduce((a,b) => a+b, 0) : null, known: vals.length, total:list.length };
  };
  const noteCoverage = (aggregate, unit) => aggregate.known < aggregate.total
    ? `<div class="small muted">${aggregate.known} von ${aggregate.total} Geräten mit ${unit}-Werten · Teilsumme</div>` : "";
  const detailStyle = `
    .detail-page {
      --heim-surface: linear-gradient(120deg,#082c34,#123e40);
      --heim-highlight: #96f5cf;
    }
    .detail-page > .head:first-child {
      background:var(--heim-surface); color:#effbf7;
      border-radius:18px; padding:16px 20px; margin-bottom:14px;
    }
    .detail-page > .head:first-child .muted { color:#c0dbd6; }
    .detail-page > .head:first-child button { color:inherit; }
    .detail-page .tabs button[aria-pressed=true] {
      background:#14574f; border-color:#358576; color:#f0fff9;
    }
    .detail-page .stats .tile:first-child {
      background:var(--heim-surface); color:var(--heim-highlight);
    }
    .detail-page .stats .tile:first-child :is(.key,.sub) { color:#c0dbd6; }
    .detail-page .tile, .detail-page .device { border-radius:14px; }
    .detail-page .bar span { background:#329f83; }
    .detail-page .value { font-variant-numeric:tabular-nums; }
  `;
  const style = () => `<style>${CSS} ${detailStyle} section{padding:10px 0 14px;border-bottom:1px solid var(--divider-color)} .home-link{display:flex;justify-content:space-between;align-items:center;font-size:1.15rem;font-weight:650;min-height:44px}.home-link,.energy-device{color:var(--primary-text-color);text-decoration:none}.home-link span{color:var(--primary-color)} .energy-hero{background:linear-gradient(120deg,#082c34,#123e40);color:#effbf7;border-radius:22px;padding:24px;margin-bottom:24px}.energy-hero h2{font-size:30px;margin:4px 0 22px}.energy-hero strong{display:block;color:#96f5cf;font-size:clamp(40px,10vw,68px);line-height:1.2;font-variant-numeric:tabular-nums}.energy-hero small,.hero-date{color:#c0dbd6}.energy-device{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:46px;background:transparent;border:0;border-bottom:1px solid var(--divider-color);border-radius:0;color:var(--primary-text-color)}.balance-strip{display:flex;height:12px;background:#dc856d;border-radius:6px;overflow:hidden;margin:12px 0}.balance-strip i{background:#329f83}
</style>`;
  const icon = (name) => `<ha-icon icon="${esc(name)}" style="--mdc-icon-size:20px"></ha-icon>`;
  const displayName = (d) => d.name || d.power || "Unbenannt";
  const safeDevices = (cfg) => Array.isArray(cfg.devices) ? cfg.devices.filter((d) => d && typeof d === "object") : [];

  // The catalog contains only entity references and display metadata. Values are
  // always read from the currently authenticated Home Assistant state object;
  // the public JavaScript contains no installation-specific device IDs.
  const DEFAULT_CATALOG = "sensor.heimenergie_katalog";
  const CONSUMER_ICONS = {
    fridge:"mdi:fridge-outline", dishwasher:"mdi:dishwasher", washing_machine:"mdi:washing-machine",
    vacuum:"mdi:robot-vacuum", printer:"mdi:printer", server:"mdi:server", television:"mdi:television",
    other:"mdi:power-plug",
  };
  const consumerIcon = (d) => CONSUMER_ICONS[d.consumer_type] || CONSUMER_ICONS.other;
  function loadSource(hass, cfg) {
    if (cfg.source !== "manual") {
      const entity = cfg.catalog_entity || DEFAULT_CATALOG;
      const state = hass?.states?.[entity];
      const attrs = state?.attributes || {};
      if (Number(attrs.heimenergie_catalog_version) >= 1 && Array.isArray(attrs.devices)) {
        return {
          mode:"backend", entity, devices:attrs.devices.filter(d=>d && typeof d === "object"),
          fixed:attrs.fixed && typeof attrs.fixed === "object" ? attrs.fixed : {},
          priceEntity:attrs.price_entity || "", priceFixed:attrs.price_fixed,
          baseMonthly:attrs.base_monthly, archived:Number(attrs.archived_consumers)||0,
        };
      }
    }
    // Preserve manually configured v0.1.x dashboards as an explicit legacy mode
    // or a safe fallback when the backend catalog is temporarily unavailable.
    const devices=safeDevices(cfg);
    return { mode:devices.length ? "manual" : "missing", devices, fixed:{}, archived:0 };
  }
  function effectivePrice(hass, cfg, source) {
    if (source.mode === "backend") return tariff(hass,{
      tariff_entity:source.priceEntity,tariff_fixed:source.priceFixed,
    });
    return tariff(hass,cfg);
  }
  function fixedTotals(hass, source, period, values) {
    const energy=sumKnown(values,"energy"), variable=sumKnown(values,"cost");
    if(source.mode!=="backend") return { energy:energy.value,variable:variable.value,base:null,combined:null,energyCoverage:energy,costCoverage:variable };
    const f=source.fixed;
    const en=numeric(hass,f[`total_energy_${period}`]);
    const co=numeric(hass,f[`total_cost_${period}`]);
    const base=numeric(hass,f[`base_${period}`]);
    const included=numeric(hass,f[`cost_incl_base_${period}`]);
    return {
      energy:en!==null?en:energy.value,
      variable:co!==null?co:variable.value,
      base,
      combined:included!==null?included:(base!==null && (co!==null || variable.value!==null)?base+(co!==null?co:variable.value):null),
      energyCoverage:energy,costCoverage:variable,
    };
  }

  // HA returns compact Recorder states: {s:state, lu:unix_seconds, a:attributes}.
  // The live state is read separately. Never fabricate a zero when Recorder has no history.
  function normalizeHistory(rows, hass, entity) {
    if (!Array.isArray(rows)) return [];
    const unit=String(hass?.states?.[entity]?.attributes?.unit_of_measurement||"W").toLowerCase();
    const factor=unit==="kw"?1000:unit==="mw"?0.001:1;
    const points=[];
    for (const r of rows) {
      const rawTime=r?.lu ?? r?.lc ?? r?.last_updated ?? r?.last_changed;
      const t=typeof rawTime==="number" ? (rawTime<1e11?rawTime*1000:rawTime) : Date.parse(rawTime);
      if (!Number.isFinite(t)) continue;
      const raw=String(r?.s ?? r?.state ?? "");
      const numericValue=Number(raw);
      const v=raw.trim()!=="" && !["unknown","unavailable","none"].includes(raw.toLowerCase()) && Number.isFinite(numericValue) ? numericValue*factor : null;
      points.push({t,v});
    }
    return points.sort((a,b)=>a.t-b.t);
  }
  // Min/max decimation preserves spikes, even on phones with many Zigbee samples.
  function thinHistory(points, max=110) {
    if (points.length<=max) return points;
    const result=[points[0]], stride=Math.ceil((points.length-2)/Math.floor((max-2)/2));
    for(let k=1;k<points.length-1;k+=stride) {
      const section=points.slice(k,Math.min(k+stride,points.length-1));
      const valid=section.filter(p=>p.v!==null);
      if (!valid.length) { result.push(section[0]); continue; }
      const min=valid.reduce((a,b)=>a.v<b.v?a:b),maxP=valid.reduce((a,b)=>a.v>b.v?a:b);
      if(min.t===maxP.t) result.push(min);
      else result.push(...(min.t<maxP.t?[min,maxP]:[maxP,min]));
      const missing=section.find(p=>p.v===null);
      if(missing) result.push(missing);
    }
    result.push(points.at(-1));
    return result;
  }
  function sparkline(points, now=Date.now(), detail=false, timeZone) {
    const start=now-HISTORY_WINDOW_MS;
    const recent=(points||[]).filter(p=>p.t>=start && p.t<=now+60000);
    const valid=recent.filter(p=>p.v!==null);
    if(valid.length<2) return "";
    let maximum=1,minimum=0;
    for(const p of valid) {maximum=Math.max(maximum,p.v);minimum=Math.min(minimum,p.v);}
    const range=Math.max(0.001,maximum-minimum);
    const width=detail?280:160, height=detail?150:36;
    const pathsBySegment=[];
    let chunk=[];
    function finish() {
      if (chunk.length >= 2) {
        const samples = thinHistory(chunk);
        const x = t => Math.max(0,Math.min(width,width*(t-start)/(now-start))).toFixed(2);
        const y = v => (height+4-height*(v-minimum)/range).toFixed(2);
        let path = `M ${x(samples[0].t)} ${y(samples[0].v)}`;
        for (const sample of samples.slice(1)) path += ` H ${x(sample.t)} V ${y(sample.v)}`;
        pathsBySegment.push(`<path class="spark-path" d="${path}"></path>`);
      }
      chunk=[];
    }
    for (const point of recent) {
      if (point.v === null) {
        if (chunk.length) chunk.push({t:point.t,v:chunk.at(-1).v});
        finish();
      } else chunk.push(point);
    }
    finish();
    const paths=pathsBySegment.join("");
    if (!paths) return "";
    if(!detail) return paths;
    const formatter=new Intl.DateTimeFormat("de-DE",{hour:"2-digit",minute:"2-digit",...(timeZone?{timeZone}:{})});
    const grid=[0,0.5,1].map(fraction=>{
      const y=4+height*(1-fraction);
      const value=new Intl.NumberFormat("de-DE",{maximumFractionDigits:1}).format(minimum+range*fraction);
      return `<line x1="0" x2="${width}" y1="${y}" y2="${y}" stroke="var(--divider-color)" /><text x="-8" y="${y+4}" text-anchor="end">${value} W</text>`;
    }).join("");
    const times=[0,0.5,1].map(fraction=>`<text x="${width*fraction}" y="${height+26}" text-anchor="${fraction===0?"start":fraction===1?"end":"middle"}">${esc(formatter.format(new Date(start+HISTORY_WINDOW_MS*fraction)))}</text>`).join("");
    return `<svg class="detail-chart" viewBox="0 0 352 200" role="img" aria-label="Leistungsverlauf der letzten ${HISTORY_HOURS} Stunden, Watt und Uhrzeit"><g transform="translate(64 12)">${grid}${paths}${times}</g></svg>`;

  }

  class HeimCard extends HTMLElement {
    constructor() {
      super(); this.attachShadow({mode:"open"}); this._config = {}; this._hass = null;
      this._period = "month"; this._search = ""; this._sort = "name"; this._detail = "";
      this.shadowRoot.addEventListener("click", (e) => this.onClick(e));
      this.shadowRoot.addEventListener("input", (e) => this.onInput(e));
      this.shadowRoot.addEventListener("change", (e) => this.onChange(e));
      this.shadowRoot.addEventListener("focusout", () => {
        if (this._pendingHassRender) { this._pendingHassRender=false; this.render(); }
      });
    }
    setConfig(cfg) { this._config = cfg || {}; this.render(); }
    set hass(hass) {
      this._hass = hass;
      // Do not destroy the focused search input on Android while HA pushes updates.
      if (this.shadowRoot?.activeElement?.matches?.("input,select")) {
        this._pendingHassRender=true; return;
      }
      this.render();
    }
    getCardSize() { return 8; }
    getLayoutOptions() { return { grid_columns:4, grid_rows:8 }; }
    onClick(e) {
      const b = e.target.closest("[data-action]"); if (!b) return;
      if (b.dataset.action === "period") this._period = b.dataset.value;
      if (b.dataset.action === "detail") this._detail = b.dataset.value;
      if (b.dataset.action === "back") this._detail = "";
      if (b.dataset.action === "native-device") {
        // Navigate only to a device ID returned by HA's own entity registry.
        const id=b.dataset.value;
        if (!id || !Object.values(this._deviceMap||{}).includes(id)) return;
        window.location.assign(`/config/devices/device/${encodeURIComponent(id)}`);
        return;
      }
      if (b.dataset.action === "entity-info") {
        const entity=b.dataset.value;
        if (entity && this._source?.devices?.some(d=>d.power===entity)) {
          this.dispatchEvent(new CustomEvent("hass-more-info",{bubbles:true,composed:true,detail:{entityId:entity}}));
        }
        return;
      }
      this.render();
    }
    onInput(e) {
      if (e.target.dataset.action !== "search") return;
      this._search = e.target.value;
      this.render();
      const field = this.shadowRoot.querySelector("[data-action=search]");
      if (field) { field.focus(); field.setSelectionRange(this._search.length,this._search.length); }
    }
    onChange(e) { if (e.target.dataset.action === "sort") { this._sort = e.target.value; this.render(); } }
    render() {
      if (!this.shadowRoot || !this._hass) return;
      const cfg=this._config, hass=this._hass;
      const source=loadSource(hass,cfg);
      this._source=source;
      const price=effectivePrice(hass,cfg,source);
      const devices=source.devices;
      const values=devices.map(d=>({device:d,...measure(hass,d,this._period,price)}));
      const body=source.mode==="missing"
        ? `<div class="head"><h2>⚡ HeimEnergie</h2></div><div class="note warn">Kein HeimEnergie-Katalog gefunden. Bitte zuerst die HeimEnergie-Integration unter Einstellungen → Geräte & Dienste einrichten. Der Standard-Katalog ist ${esc(cfg.catalog_entity||DEFAULT_CATALOG)}.</div>`
        : this.view(values,devices,price);
      const sourceLabel=source.mode==="backend" ? "Automatisch aus HeimEnergie-Integration" : source.mode==="manual" ? "Manuelle Alt-Konfiguration" : "Keine Datenquelle";
      this.shadowRoot.innerHTML=style()+`<ha-card class="${this instanceof HeimOverview ? "" : "detail-page"}">${body}<div class="hr"></div><div class="small muted">HeimEnergie v${VERSION} · ${devices.length} ${devices.length===1?"Gerät":"Geräte"} · ${sourceLabel} · Nur überwachte Geräte</div></ha-card>`;
    }
    periodTabs() { return `<div class="tabs" aria-label="Zeitraum">${PERIODS.map(([key,label])=>
      `<button data-action="period" data-value="${key}" aria-pressed="${this._period===key}">${label}</button>`).join("")}</div>`; }
    summary(values,price) {
      const p=sumKnown(values,"power"), totals=fixedTotals(this._hass,this._source,this._period,values);
      const e=totals.energyCoverage;
      const periodLabel=PERIODS.find(x=>x[0]===this._period)?.[1]||"Zeitraum";
      return `<div class="stats">
        <div class="tile"><div class="key">Momentanleistung</div><div class="value">${watts(p.value)}</div><div class="sub">${p.known}/${p.total} Geräte</div></div>
        <div class="tile"><div class="key">Verbrauch · ${esc(periodLabel)}</div><div class="value">${kwh(totals.energy)}</div><div class="sub">${e.known}/${e.total} Geräte</div></div>
      </div>${noteCoverage(e,"Energie")}`;
    }
    view(values,devices,price) { return ""; }
  }

  class HeimDevices extends HeimCard {
    constructor() {
      super();
      this._historyData={};this._historyStatus="idle";this._historyKey="";
      this._historyRequestedAt=0;this._historySeq=0;this._historyPending=false;
      this._deviceMap={};this._registryStatus="idle";this._registryKey="";
      this._registryRequestedAt=0;this._registryPending=false;this._registrySeq=0;
    }
    prepare(devices) {
      this.loadHistory(devices);
      this.loadRegistry(devices);
    }
    loadRegistry(devices) {
      if(typeof this._hass?.callWS!=="function") return;
      const key=[...new Set(devices.map(d=>d.power).filter(Boolean))].sort().join("|");
      if(this._registryPending && key===this._registryKey) return;
      if(key===this._registryKey && Date.now()-this._registryRequestedAt<1800000) return;
      this._registryKey=key;this._registryRequestedAt=Date.now();
      this._registryPending=true;this._registryStatus="loading";
      const seq=++this._registrySeq;
      this._hass.callWS({type:"config/entity_registry/list_for_display"}).then(data=>{
        if(seq!==this._registrySeq) return;
        const map={};
        for(const row of data?.entities||[]) if(typeof row?.ei==="string" && typeof row?.di==="string" && row.di) map[row.ei]=row.di;
        this._deviceMap=map;this._registryStatus="ready";this._registryPending=false;this.render();
      }).catch(()=>{if(seq!==this._registrySeq)return;this._registryStatus="error";this._registryPending=false;this.render();});
    }
    loadHistory(devices) {
      if(typeof this._hass?.callWS!=="function") {this._historyStatus="unavailable";return;}
      const ids=[...new Set(devices.map(d=>d.power).filter(id=>typeof id==="string" && id.startsWith("sensor.")))].sort();
      const key=ids.join("|");
      const now=Date.now();
      if(!ids.length) {this._historyData={};this._historyStatus="empty";return;}
      if(this._historyPending && this._historyKey===key) return;
      if(this._historyKey===key && this._historyStatus==="ready" && now-this._historyRequestedAt<300000) return;
      if(this._historyKey===key && this._historyStatus==="error" && now-this._historyRequestedAt<300000) return;
      this._historyKey=key;this._historyRequestedAt=now;
      this._historyStatus="loading";this._historyPending=true;
      const seq=++this._historySeq;
      const end=new Date(now),start=new Date(now-HISTORY_WINDOW_MS);
      this._hass.callWS({
        type:"history/history_during_period",entity_ids:ids,
        start_time:start.toISOString(),end_time:end.toISOString(),
        include_start_time_state:true,significant_changes_only:false,
        minimal_response:true,no_attributes:true,
      }).then(result=>{
        if(seq!==this._historySeq) return;
        const history={};
        for(const id of ids) history[id]=normalizeHistory(result?.[id],this._hass,id);
        this._historyData=history;this._historyStatus="ready";this._historyPending=false;this.render();
      }).catch(()=>{
        if(seq!==this._historySeq) return;
        this._historyStatus="error";this._historyPending=false;this.render();
      });
    }
    nativeButton(d,detail=false) {
      const sensor=d.power;
      const deviceId=this._deviceMap[sensor];
      const action=deviceId?"native-device":"entity-info";
      const value=deviceId||sensor||"";
      const text=deviceId?"Home-Assistant-Gerät öffnen":"Sensorinformationen öffnen";
      if(!value) return "";
      return detail
        ? `<div class="native-detail"><button type="button" data-action="${action}" data-value="${esc(value)}" aria-label="${text}">${icon(deviceId?"mdi:open-in-new":"mdi:information-outline")} ${text}</button></div>`
        : `<button type="button" class="device-link" data-action="${action}" data-value="${esc(value)}" title="${text}" aria-label="${text}">${icon(deviceId?"mdi:open-in-new":"mdi:information-outline")}</button>`;
    }
    chartFor(d,detail=false) {
      const history=this._historyData[d.power]||[];
      const current=inWatts(this._hass,d.power);
      const end=Date.now();
      const start=end-HISTORY_WINDOW_MS;
      const live=this._hass.states?.[d.power];
      const changed=Date.parse(live?.last_changed);
      const events=history.slice();
      // last_changed also supplies an anchor for an unchanged live state.
      if (Number.isFinite(changed) && changed<=end) events.push({t:changed,v:current});
      events.sort((a,b)=>a.t-b.t);
      let anchor;
      const points=[];
      for (const point of events) {
        if (point.t<=start) anchor=point;
        else if (point.t<=end) points.push(point);
      }
      if (anchor) points.unshift({t:start,v:anchor.v});
      // Carry a recorded state only across the period actually queried.
      const tail=points.at(-1);
      if (tail && tail.v!==null) {
        const until=live && tail.v===current ? end : Math.min(end,this._historyRequestedAt);
        if (until>tail.t) points.push({t:until,v:tail.v});
      }
      const path=sparkline(points,end,detail,this._hass.config?.time_zone);
      if(detail && path) return `<div class="detail-history"><h3>Leistung · letzte ${HISTORY_HOURS} h</h3>${path}</div>`;
      if(path) return `<div class="spark-wrap"><svg class="spark" viewBox="0 0 160 44" preserveAspectRatio="none" role="img" aria-label="Leistungsverlauf der letzten ${HISTORY_HOURS} Stunden">${path}</svg><div class="spark-label">Leistung · letzte ${HISTORY_HOURS} h</div></div>`;
      const label=this._historyStatus==="loading"?"Verlauf wird geladen …":
        this._historyStatus==="error"?"Verlauf nicht verfügbar":"Keine Verlaufsdaten";
      return `<div class="spark-wrap"><div class="spark-empty">${label}</div><div class="spark-label">Leistung · letzte ${HISTORY_HOURS} h</div></div>`;
    }
    view(values,devices,price) {
      this.prepare(devices);
      let sorted = values.filter((x)=>displayName(x.device).toLowerCase().includes(this._search.toLowerCase()));
      if (this._sort==="power") sorted.sort((a,b)=>(b.power??-Infinity)-(a.power??-Infinity));
      else if (this._sort==="cost") sorted.sort((a,b)=>(b.cost??-Infinity)-(a.cost??-Infinity));
      else sorted.sort((a,b)=>displayName(a.device).localeCompare(displayName(b.device),"de"));
      if (!this._openedLink && window.location?.search) { this._openedLink=true; this._detail=new URLSearchParams(window.location.search).get("geraet")||""; }
      const chosen = values.find((x)=>x.device.power===this._detail);
      if (chosen && this._detail) return `<div class="head"><h2>${icon(consumerIcon(chosen.device))} ${esc(displayName(chosen.device))}</h2><button data-action="back" class="device-main" style="width:auto;border:1px solid var(--divider-color);border-radius:10px">← Alle Geräte</button></div>
        ${this.periodTabs()}<div class="stats">
        <div class="tile"><div class="key">Momentanleistung</div><div class="value">${watts(chosen.power)}</div></div>
        <div class="tile"><div class="key">Energie</div><div class="value">${kwh(chosen.energy)}</div></div>
        <div class="tile"><div class="key">Kosten</div><div class="value">${euro(chosen.cost)}</div></div>
        </div>${this.chartFor(chosen.device,true)}${this.nativeButton(chosen.device,true)}<div class="note">${this._source.mode==="backend" ? `Messgerät: ${esc(chosen.device.meter_name||chosen.device.power||"—")}. Sensoren und Verbraucher verwaltest du unter Einstellungen → Geräte & Dienste → HeimEnergie.` : "Zeitraumsensoren können in der manuellen Dashboard-Konfiguration zugeordnet werden."}</div>`;
      return `<div class="head"><h2>🔌 Geräte</h2><span class="small muted">${devices.length} eingerichtet</span></div>
        ${this.periodTabs()}
        <div class="actions"><input aria-label="Geräte suchen" data-action="search" placeholder="Geräte suchen…" value="${esc(this._search)}" style="flex:2;min-width:150px">
        <select aria-label="Sortierung" data-action="sort" style="flex:1;min-width:130px">
          ${[["name","Name"],["power","Leistung"],["cost","Kosten"]].map(([id,label])=>`<option value="${id}" ${this._sort===id?"selected":""}>${label}</option>`).join("")}
        </select></div>
        ${sorted.length ? `<div class="grid">${sorted.map((x)=>`<div class="device">
          <button type="button" class="device-main" data-action="detail" data-value="${esc(x.device.power||"")}" aria-label="HeimEnergie-Details ${esc(displayName(x.device))}">
            <div class="name">${icon(consumerIcon(x.device))} ${esc(displayName(x.device))}</div><div class="value">${watts(x.power)}</div>
            <div class="small muted">${kwh(x.energy)}</div><div class="small muted">${euro(x.cost)}</div>${this.chartFor(x.device)}
          </button>${this.nativeButton(x.device)}</div>`).join("")}</div>` : `<div class="empty">Keine passenden Geräte gefunden.</div>`}`;
    }
  }

  const HOUR = 3600000;
  const DAY = 24 * HOUR;

  function localDateNumber(ms, zone) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      year:"numeric", month:"numeric", day:"numeric", timeZone:zone
    }).formatToParts(ms);
    const part = type => Number(parts.find(p => p.type === type).value);
    return Date.UTC(part("year"), part("month") - 1, part("day"));
  }

  // Find local midnight across DST changes, including dates with a skipped midnight.
  const midnightCache = new Map();
  function midnight(day, zone) {
    const key = zone + "/" + day;
    if (midnightCache.has(key)) return midnightCache.get(key);
    let lo = day - DAY, hi = day + DAY;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (localDateNumber(mid, zone) < day) lo = mid;
      else hi = mid;
    }
    if (midnightCache.size >= 128) midnightCache.clear();
    midnightCache.set(key,hi);
    return hi;
  }

  function balanceWindow(points, mode, offset, zone) {
    const last = points.length - 1;
    if (mode === "interval") {
      const i = last - offset;
      return i > 0 ? [points[i-1][0], points[i][0]] : null;
    }
    const anchor = new Date(localDateNumber(points[last][0], zone));
    let start, end;
    if (mode === "week") {
      start = +anchor - ((anchor.getUTCDay()+6)%7 + offset*7)*DAY;
      end = start + 7*DAY;
    } else {
      start = Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth()-offset, 1);
      end = Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth()-offset+1, 1);
    }
    return [midnight(start, zone), midnight(end, zone)];
  }

  function readingAt(points, time) {
    const i = points.findIndex(p => p[0] >= time);
    if (i < 0) return null;
    const [t,b] = points[i];
    if (t === time) return b;
    if (!i) return null;
    const [start,a] = points[i-1];
    return a + (b-a)*(time-start)/(t-start);
  }

  function hourlyEnergy(rows, start, end) {
    const first = Math.floor(start/HOUR)*HOUR;
    const byHour = new Map((rows || []).map(r => [r.start,r.sum]));
    let total = 0;
    for (let t=first; t<end; t+=HOUR) {
      const prev = byHour.get(t-HOUR), curr = byHour.get(t);
      if (!Number.isFinite(prev) || !Number.isFinite(curr) || curr < prev) return null;
      total += (curr-prev)*(Math.min(t+HOUR,end)-Math.max(start,t))/HOUR;
    }
    return total;
  }

  // Separate manual and TermuMeter sources: never mix unrelated registers.
  function householdEntry(hass) {
    const entries = Object.entries(hass?.states || {});
    return entries.find(([,s]) => s.state !== "unavailable" && s.attributes?.termumeter_register === "1.8.0") ||
      entries.find(([,s]) => s.state !== "unavailable" && s.attributes?.heimenergie_manual_meter === true);
  }
  function manualLocalTime(ms) {
    const date = new Date(ms);
    return new Date(ms - date.getTimezoneOffset()*60000).toISOString().slice(0,19);
  }
  function manualUTC(value) {
    const normalized = value.length === 16 ? value + ":00" : value;
    const date = new Date(normalized);
    if (!Number.isFinite(date.getTime()) || manualLocalTime(date.getTime()) !== normalized)
      throw new Error("Ungültiger lokaler Ablesezeitpunkt (ggf. Zeitumstellung).");
    return date.toISOString();
  }
  function historyMonth(now, zone, offset) {
    const local = new Date(localDateNumber(now,zone));
    const month = local.getUTCMonth()-offset;
    return [midnight(Date.UTC(local.getUTCFullYear(),month,1),zone),
            midnight(Date.UTC(local.getUTCFullYear(),month+1,1),zone)];
  }
  function historicDeviceCost(energy, recorded, price) {
    if (Number.isFinite(recorded) && recorded >= 0)
      return {value:recorded,kind:"recorded"};
    if (Number.isFinite(energy) && energy >= 0 && Number.isFinite(price) && price >= 0)
      return {value:energy*price,kind:"estimated"};
    return {value:null,kind:"missing"};
  }
  // Calendar windows and tariff boundaries use the HA time zone, not the browser zone.
  const validRate = v => typeof v === "number" && Number.isFinite(v) && v >= 0;
  function tariffDate(day) { return new Date(day).toISOString().slice(0,10); }
  function costWindow(now,zone,period,offset=0) {
    const day=localDateNumber(now,zone), d=new Date(day), y=d.getUTCFullYear(), m=d.getUTCMonth();
    let a,b;
    if(period==="today") {a=day-offset*DAY;b=a+DAY;}
    else if(period==="week") {a=day-((d.getUTCDay()+6)%7+offset*7)*DAY;b=a+7*DAY;}
    else if(period==="year") {a=Date.UTC(y-offset,0,1);b=Date.UTC(y-offset+1,0,1);}
    else {a=Date.UTC(y,m-offset,1);b=Date.UTC(y,m-offset+1,1);}
    return [midnight(a,zone),midnight(b,zone)];
  }
  function tariffSegments(start,end,zone,rows,price,base) {
    if(!(end>start)) return [];
    const dated=(rows||[]).map(r=>({at:midnight(Date.parse(r.date+"T00:00:00Z"),zone),price:Number(r.price),base:Number(r.base)}))
      .filter(r=>Number.isFinite(r.at)&&validRate(r.price)&&validRate(r.base)).sort((a,b)=>a.at-b.at);
    const boundaries=[start,...dated.filter(r=>r.at>start&&r.at<end).map(r=>r.at),end];
    return boundaries.slice(0,-1).map((a,i)=>{
      const rate=dated.filter(r=>r.at<=a).at(-1);
      return {start:a,end:boundaries[i+1],price:rate?.price??price,base:rate?.base??base,fallback:!rate};
    });
  }
  function tariffEnergyCost(segments,energyAt) {
    if(!segments.length) return null;
    let result=0;
    for(const s of segments) {
      const energy=energyAt(s.start,s.end);
      if(!validRate(energy)||!validRate(s.price)) return null;
      result+=energy*s.price;
    }
    return result;
  }
  function tariffBaseCost(segments,zone) {
    if(!segments.length) return null;
    let result=0;
    for(const s of segments) {
      if(!validRate(s.base)) return null;
      const civil=t=>{const day=localDateNumber(t,zone),a=midnight(day,zone),b=midnight(day+DAY,zone);return day/DAY+(b>a?(t-a)/(b-a):0);};
      let a=s.start;
      while(a<s.end) {
        const d=new Date(localDateNumber(a,zone)), next=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1);
        const b=Math.min(s.end,midnight(next,zone));
        if(b<=a)return null;
        const count=new Date(next-DAY).getUTCDate();
        result+=s.base*(civil(b)-civil(a))/count;
        a=b;
      }
    }
    return result;
  }
  function coveredMeterEnergy(points,start,end) {
    if(!Array.isArray(points)||points.length<2||!(end>start)) return null;
    const v=[readingAt(points,start),...points.filter(p=>p[0]>start&&p[0]<end).map(p=>p[1]),readingAt(points,end)];
    return v.some((n,i)=>!validRate(n)||(i>0&&n<v[i-1]))?null:v.at(-1)-v[0];
  }
  class HeimAnalysis extends HeimCard {
    // HA state pushes rebuild the DOM. Preserve the user's expansion state,
    // including across temporary loading/error views without a details node.
    render() {
      if (this._tariffDraft && loadSource(this._hass,this._config).entity !== this._tariffDraft.entity) this._tariffDraft=null;
      if (this._tariffDraft && !this._tariffForce && this.shadowRoot?.querySelector("[data-tariff-form]")) return;
      if (this._manualDraft && householdEntry(this._hass)?.[0] !== this._manualDraft.entity) this._manualDraft=null;
      if (this._manualDraft && !this._manualForce && this.shadowRoot?.querySelector("[data-manual-form]")) return;
      const previous = this.shadowRoot?.querySelector("[data-balance-details]");
      if (previous) this._balanceDetailsOpen = previous.open;
      super.render();
      const current = this.shadowRoot?.querySelector("[data-balance-details]");
      if (current) current.open = this._balanceDetailsOpen === true;
    }
    refreshManual() {
      this._manualForce = true;
      try { this.render(); } finally { this._manualForce = false; }
    }
    onInput(event) {
      const tariffField=event.target.dataset?.tariffField;
      if (tariffField && this._tariffDraft && !this._tariffDraft.busy) { this._tariffDraft[tariffField]=event.target.value; return; }
      const field = event.target.dataset?.manualField;
      if (field && this._manualDraft && !this._manualDraft.busy) {
        this._manualDraft[field] = event.target.value;
        return;
      }
      super.onInput(event);
    }
    onChange(event) {
      if (event.target.dataset?.manualField || event.target.dataset?.tariffField) { this.onInput(event); return; }
      super.onChange(event);
    }
    manualPanel() {
      const entry = householdEntry(this._hass);
      if (this._source?.mode !== "backend" || !entry?.[1].attributes?.heimenergie_manual_meter) return "";
      const [entity,state] = entry;
      const admin = this._hass.user?.is_admin === true;
      const revision = state.attributes.manual_revision;
      const rows = Array.isArray(this._archive) ? this._archive : [];
      const draft = this._manualDraft;
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Gerätezeit";
      const date = t => new Date(t).toLocaleString("de-DE",{dateStyle:"short",timeStyle:"medium"});
      const form = admin && draft ? `<div class="tile" data-manual-form>
        <h3>${draft.oldAt ? "Ablesung korrigieren" : "Zählerstand erfassen"}</h3>
        <label>Zählerstand in kWh (ohne Tausendertrennzeichen)<input data-manual-field="kwh" type="text" inputmode="decimal" value="${esc(draft.kwh)}" ${draft.busy?"disabled":""}></label>
        <label>Ablesezeitpunkt (${esc(zone)})<input data-manual-field="when" type="datetime-local" step="1" value="${esc(draft.when)}" ${draft.busy?"disabled":""}></label>
        <div class="small muted">Datum und Uhrzeit entsprechen der Zeitzone dieses Geräts. Bei doppelten Uhrzeiten der Zeitumstellung gilt der frühere Zeitpunkt.</div>
        ${draft.error?`<div class="note warn">${esc(draft.error)}</div>`:""}
        <div class="actions"><button data-manual-action="save" ${draft.busy?"disabled":""}>${draft.busy?"Speichere …":"Speichern"}</button>
          <button data-manual-action="cancel" ${draft.busy?"disabled":""}>Abbrechen</button>
          ${draft.oldAt?`<button data-manual-action="delete" ${draft.busy?"disabled":""}>Löschen</button>`:""}</div></div>` : "";
      const list = rows.slice().reverse().map(([t,value])=>`<div class="tile"><div class="row"><span>${esc(date(t))}</span><b>${kwh(value)}</b></div>${admin?`<div class="actions"><button data-manual-action="edit" data-time="${t}" ${draft?"disabled":""}>Korrigieren</button></div>`:""}</div>`).join("");
      return `<div class="hr"></div><h3>Manueller Haushaltszähler</h3>
        <div class="small muted">Optional · Keine TermuMeter-Verbindung erforderlich</div>
        ${admin?`<div class="actions"><button data-manual-action="add" ${draft || !Number.isInteger(revision)?"disabled":""}>+ Zählerstand erfassen</button></div>`:"<p class=\"small muted\">Zählerstände können nur Administratoren ändern.</p>"}
        ${form}<h3>Zählerstandshistorie (${rows.length})</h3>
        ${list || `<p class="muted">${this._archive===null?"Historie wird geladen …":this._archive===false?"Historie nicht abrufbar.":"Noch keine Ablesungen vorhanden."}</p>`}
        <div class="note">Ein Zählerwechsel wird in dieser Entwicklungsstufe noch nicht unterstützt. Keine sinkenden Zählerstände eintragen.</div>`;
    }
    async manualAction(button) {
      const entry=householdEntry(this._hass);
      if (!entry?.[1].attributes?.heimenergie_manual_meter || this._hass.user?.is_admin !== true) return;
      const [entity,state]=entry;
      const action=button.dataset.manualAction;
      if (this._manualDraft?.busy) return;
      if (action==="add" || action==="edit") {
        const row=action==="edit" && this._archive?.find?.(r=>r[0]===Number(button.dataset.time));
        if (action==="edit" && !row) return;
        this._manualDraft={entity,revision:state.attributes.manual_revision,
          oldAt:row?new Date(row[0]).toISOString():null,
          kwh:row?String(row[1]).replace(".",","):"",when:manualLocalTime(row?row[0]:Date.now()),originalWhen:row?manualLocalTime(row[0]):null,error:"",busy:false};
        this.refreshManual(); return;
      }
      if (action==="cancel") { this._manualDraft=null;this.refreshManual();return; }
      const draft=this._manualDraft;
      if (!draft || draft.entity!==entity || !["save","delete"].includes(action)) return;
      if (action==="delete" && (!draft.oldAt || !window.confirm("Diese Ablesung dauerhaft löschen?"))) return;
      const msg={type:"heimenergie/manual_meter_change",entity_id:entity,revision:draft.revision,
        action:action==="delete"?"delete":draft.oldAt?"edit":"add"};
      if (draft.oldAt) msg.old_at=draft.oldAt;
      try {
        if (action!=="delete") {
          msg.read_at=draft.oldAt && draft.when===draft.originalWhen ? draft.oldAt : manualUTC(draft.when);
          msg.kwh=draft.kwh.trim();
          if (!/^[0-9]{1,9}([,.][0-9]{1,6})?$/.test(msg.kwh)) throw new Error("Ungültiger Zählerstand.");
        }
        draft.busy=true;draft.error="";this.refreshManual();
        await this._hass.callWS(msg);
        this._manualDraft=null;this._archiveKey=null;this._statsKey=null;
      } catch(err) {
        draft.busy=false;draft.error=String(err?.message || "Speichern fehlgeschlagen. Bitte Historie neu laden.");
      }
      this.refreshManual();
    }
    refreshTariff() {
      this._tariffForce=true;
      try { this.render(); } finally { this._tariffForce=false; }
    }
    tariffPanel(price,zone) {
      if(this._source?.mode!=="backend" || !this._hass.callWS) return "";
      const data=this._tariffHistory, rows=Array.isArray(data?.rows)?data.rows:[];
      const admin=this._hass.user?.is_admin===true, draft=this._tariffDraft;
      const today=tariffDate(localDateNumber(Date.now(),zone));
      const active=rows.filter(r=>r.date<=today).at(-1)?.date;
      const button=`<div class="actions"><button data-tariff-action="toggle">${this._tariffOpen?"Tarife schließen":"Stromtarife verwalten"}</button></div>`;
      if(!this._tariffOpen) return button;
      const list=rows.map(r=>`<div class="tile"><div class="row"><b>${esc(r.date)}</b>${admin&&!draft?`<button data-tariff-action="edit" data-date="${esc(r.date)}">Bearbeiten</button>`:""}</div><div>${fmt(Number(r.price),4)} €/kWh · ${euro(Number(r.base))}/Monat</div><div class="small muted">${r.date===active?"Aktiv":r.date>today?"Geplant":"Historisch"}</div></div>`).join("");
      const editor=draft?`<div class="tile" data-tariff-form><b>${draft.oldDate?"Tarif bearbeiten":"Neuer Tarif"}</b>
        <label>Gültig ab (HA-Zeitzone)<input type="date" data-tariff-field="date" value="${esc(draft.date)}" ${draft.busy?"disabled":""}></label>
        <label>Arbeitspreis (€/kWh)<input inputmode="decimal" data-tariff-field="price" value="${esc(draft.price)}" ${draft.busy?"disabled":""}></label>
        <label>Monatlicher Grundpreis (€)<input inputmode="decimal" data-tariff-field="base" value="${esc(draft.base)}" ${draft.busy?"disabled":""}></label>
        ${draft.error?`<p class="note warn">${esc(draft.error)}</p>`:""}
        <div class="actions"><button data-tariff-action="save" ${draft.busy?"disabled":""}>Speichern</button><button data-tariff-action="cancel" ${draft.busy?"disabled":""}>Abbrechen</button>${draft.oldDate?`<button data-tariff-action="delete" ${draft.busy?"disabled":""}>Löschen</button>`:""}</div></div>`:"";
      return button+`<h3>Tarifhistorie</h3>${data===false?'<p class="note warn">Tarifhistorie nicht abrufbar. Integration aktualisieren oder erneut laden.</p>':data==null?'<p>Tarife werden geladen …</p>':`<div class="stack">${list||'<p class="small muted">Noch keine Tarifstichtage gespeichert.</p>'}${editor}</div>${admin&&!draft?'<div class="actions"><button data-tariff-action="add">+ Tarif hinzufügen</button></div>':""}`}
        <div class="small muted">Gültig bis zum nächsten Stichtag. Vor dem ersten Eintrag wird der aktuelle Tarif nur als Schätzung verwendet. Diese Historie steuert die Kostenansicht; die bestehenden Live-Sensoren und Tarifeinstellungen bleiben unverändert.</div>`;
    }
    async tariffAction(button) {
      const action=button.dataset.tariffAction, data=this._tariffHistory, entity=this._source?.entity;
      if(action==="toggle") {if(this._tariffDraft?.busy)return;this._tariffOpen=!this._tariffOpen;this._tariffDraft=null;this.refreshTariff();return;}
      if(this._hass.user?.is_admin!==true || !entity || !Array.isArray(data?.rows))return;
      if(action==="add"||action==="edit") {
        const r=data.rows.find(r=>r.date===button.dataset.date);
        if(action==="edit"&&!r)return;
        const zone=this._hass.config?.time_zone||"UTC", price=effectivePrice(this._hass,this._config,this._source);
        this._tariffDraft={entity,revision:data.revision,oldDate:r?.date,date:r?.date||tariffDate(localDateNumber(Date.now(),zone)),price:r?.price??(validRate(price)?String(price):""),base:r?.base??(validRate(this._source.baseMonthly)?String(this._source.baseMonthly):""),busy:false,error:""};
        this.refreshTariff();return;
      }
      const d=this._tariffDraft;
      if(!d||d.busy||d.entity!==entity)return;
      if(action==="cancel") {this._tariffDraft=null;this.refreshTariff();return;}
      if(!["save","delete"].includes(action))return;
      if(action==="delete"&&(!d.oldDate||!window.confirm("Tarif löschen? Historische Kosten können sich dadurch ändern.")))return;
      if(action==="save"&&d.oldDate&&!window.confirm("Tarif ändern? Historische Kosten werden neu berechnet."))return;
      d.busy=true;d.error="";this.refreshTariff();
      try {
        const msg={type:"heimenergie/tariff_change",entity_id:entity,revision:d.revision,action:action==="delete"?"delete":d.oldDate?"edit":"add"};
        if(d.oldDate)msg.old_date=d.oldDate;
        if(action==="save")Object.assign(msg,{date:d.date,price:d.price.trim(),base:d.base.trim()});
        await this._hass.callWS(msg);
        this._tariffDraft=null;this._tariffEpoch=(this._tariffEpoch||0)+1;this._tariffHistoryKey=null;
      } catch(err) {d.busy=false;d.error=String(err?.message||"Speichern fehlgeschlagen. Abbrechen und neu laden.");}
      this.refreshTariff();
    }
    unifiedCosts(devices,price) {
      const zone=this._hass.config?.time_zone||Intl.DateTimeFormat().resolvedOptions().timeZone;
      const period=this._period||"month", offset=this._costPeriodOffset||0, now=Date.now();
      const limit={today:366,week:104,month:60,year:5}[period]||60;
      const [start,calendarEnd]=costWindow(now,zone,period,offset);
      // Recorder's most recent completed hour can take a few minutes to appear.
      const end=Math.min(calendarEnd,Math.floor((now-5*60000)/HOUR)*HOUR);
      const date=t=>new Date(t).toLocaleString("de-DE",{dateStyle:"short",timeStyle:"short",timeZone:zone});
      const label=period==="month"?new Date(start).toLocaleDateString("de-DE",{month:"long",year:"numeric",timeZone:zone}):period==="year"?new Date(start).toLocaleDateString("de-DE",{year:"numeric",timeZone:zone}):period==="week"?"Woche ab "+new Date(start).toLocaleDateString("de-DE",{timeZone:zone}):new Date(start).toLocaleDateString("de-DE",{timeZone:zone});
      const head=`<div class="head"><h2>Kostenübersicht</h2></div><div class="tabs">${[["today","Tag"],["week","Woche"],["month","Monat"],["year","Jahr"]].map(([p,l])=>`<button data-cost-period="${p}" aria-pressed="${p===period}">${l}</button>`).join("")}</div><div class="actions"><button data-cost-history="older" ${offset>=limit?"disabled":""}>‹ Früher</button><b>${esc(label)}</b><button data-cost-history="newer" ${offset===0?"disabled":""}>Später ›</button><button data-cost-history="retry" aria-label="Neu laden">↻</button></div>`;
      if(!this._hass.callWS)return head+'<p>Statistik-API nicht verfügbar.</p>';
      if(this._source?.mode==="backend")this.requestData("_tariffHistory",JSON.stringify([this._source.entity,this._tariffEpoch||0,Math.floor(now/300000)]),{type:"heimenergie/tariff_history",entity_id:this._source.entity},data=>data);
      else this._tariffHistory={rows:[]};
      const panel=this.tariffPanel(price,zone);
      if(end<=start)return head+'<p>Noch keine abgeschlossene Statistikstunde im Zeitraum.</p>'+panel;
      const keys=devices.map(d=>d.energy_month||d.energy_today||"");
      const unique=[...new Set(keys.filter(Boolean))];
      const first=Math.floor(start/HOUR)*HOUR-HOUR,until=Math.ceil(end/HOUR)*HOUR;
      if(unique.length)this.requestData("_unifiedEnergy",JSON.stringify([unique,first,until,this._tariffEpoch||0]),{type:"recorder/statistics_during_period",period:"hour",types:["sum"],start_time:new Date(first).toISOString(),end_time:new Date(until).toISOString(),statistic_ids:unique,units:{energy:"kWh"}},data=>data);
      else this._unifiedEnergy={};
      const costKeys=devices.map(d=>["€","EUR"].includes(this._hass.states?.[d.cost_month]?.attributes?.unit_of_measurement)?d.cost_month:"");
      const costIds=[...new Set(costKeys.filter(Boolean))];
      const useRecorded=this._tariffHistory===false||(Array.isArray(this._tariffHistory?.rows)&&this._tariffHistory.rows.length===0);
      if(useRecorded&&costIds.length)this.requestData("_unifiedRecorded",JSON.stringify([costIds,first,until,this._tariffEpoch||0]),{type:"recorder/statistics_during_period",period:"hour",types:["sum"],start_time:new Date(first).toISOString(),end_time:new Date(until).toISOString(),statistic_ids:costIds},data=>data);
      else {this._unifiedRecorded={};this._unifiedRecordedKey=null;}
      const meter=householdEntry(this._hass);
      if(meter) {
        const [entity,state]=meter, a=state.attributes;
        this.requestData("_costArchive",JSON.stringify([entity,a.reading_id,a.history_count,a.monthly_count,a.manual_revision,this._tariffEpoch||0]),{type:a.heimenergie_manual_meter===true?"heimenergie/manual_meter_history":"heimenergie/meter_history",entity_id:entity},rows=>{
          const map=new Map(rows.filter(r=>r[1]!==null&&r[1]!=="").map(([t,v,s])=>[Date.parse(t),[Date.parse(t),Number(v),s]]));return [...map.values()].filter(p=>Number.isFinite(p[0])&&validRate(p[1])).sort((a,b)=>a[0]-b[0]);
        });
      } else {this._costArchive=[];this._costArchiveKey=null;}
      const range=`<p class="small muted">${esc(date(start))} – ${esc(date(end))}${end<calendarEnd?" · bis zur letzten abgeschlossenen Statistikstunde":""}</p>`;
      if(this._unifiedEnergy===null||this._tariffHistory===null||this._costArchive===null||this._unifiedRecorded===null)return head+range+"<p>Statistiken werden geladen …</p>"+panel;
      const tariffRows=Array.isArray(this._tariffHistory?.rows)?this._tariffHistory.rows:[];
      const tariffEntity=this._source?.mode==="backend"?this._source.priceEntity:this._config?.tariff_entity;
      const fallback=tariffEntity?numeric(this._hass,tariffEntity):price;
      const segments=(a,b)=>tariffSegments(a,b,zone,tariffRows,fallback,this._source?.baseMonthly);
      const energyAt=(key,a,b)=>key&&keys.filter(k=>k===key).length===1?hourlyEnergy(this._unifiedEnergy?.[key],a,b):null;
      const rowsFor=(a,b,allowRecorded=false)=>{const s=segments(a,b);return devices.map((device,i)=>{
        const key=keys[i],costKey=costKeys[i],duplicate=key&&keys.filter(k=>k===key).length>1;
        const recorded=allowRecorded&&useRecorded&&!duplicate&&costKey&&costKeys.filter(k=>k===costKey).length===1?hourlyEnergy(this._unifiedRecorded?.[costKey],a,b):null;
        return {device,energy:energyAt(key,a,b),cost:validRate(recorded)?recorded:tariffEnergyCost(s,(x,y)=>energyAt(key,x,y)),recorded:validRate(recorded)};
      });};
      const sum=(rows,key)=>{const values=rows.map(r=>r[key]).filter(validRate);return {known:values.length,value:values.length?values.reduce((a,b)=>a+b,0):null};};
      const all=rowsFor(start,end,true), e=sum(all,"energy"), c=sum(all,"cost"), complete=c.known===devices.length&&devices.length>0;
      const base=tariffBaseCost(segments(start,end),zone);
      const tile=(key,value,sub="")=>`<div class="tile"><div class="key">${esc(key)}</div><div class="value">${value}</div>${sub?`<div class="sub">${esc(sub)}</div>`:""}</div>`;
      const pts=this._costArchive;
      let house="", householdFull=false;
      if(Array.isArray(pts)&&pts.length>=2){
        const a=Math.max(start,pts[0][0]),b=Math.min(end,pts.at(-1)[0]);
        if(b>a){
          const ss=segments(a,b), h=coveredMeterEnergy(pts,a,b), variable=tariffEnergyCost(ss,(x,y)=>coveredMeterEnergy(pts,x,y)), fixed=tariffBaseCost(ss,zone);
          const compare=rowsFor(a,b), ce=sum(compare,"energy"), cc=sum(compare,"cost");
          const full=ce.known===devices.length&&cc.known===devices.length&&devices.length>0;
          const rest=full&&validRate(h)&&ce.value<=h+1e-8&&validRate(variable)&&cc.value<=variable+1e-8?Math.max(0,variable-cc.value):null;
          const total=validRate(variable)&&validRate(fixed)?variable+fixed:null;
          householdFull=a===start&&b===end&&total!==null;
          const estimated=ss.some(s=>s.fallback||!pts.some(p=>p[0]===s.start)||!pts.some(p=>p[0]===s.end));
          house=`<div class="stats">${tile(householdFull?"Haushaltskosten":"Haushaltskosten · Teilzeitraum",euro(total),estimated?"Geschätzt":"Aus Zählerstand und Tarif berechnet")}${tile("Netzbezug",kwh(h))}${tile("Nicht erfasster Verbrauch",euro(rest),rest===null?"Nicht sicher bestimmbar":"Zum Haushaltstarif")}${tile("Grundpreis Haushalt",euro(fixed))}</div><p class="small muted">Haushaltsbilanz: ${esc(date(a))} – ${esc(date(b))}${!householdFull?" · abweichender Zeitraum":""}. ${estimated?"Tarif oder Zählergrenzen geschätzt.":""} ${full?"Erfasste Geräte zum Haushaltstarif in diesem Zeitraum: "+euro(cc.value)+".":""}</p>`;
        }
      }
      if(!house)house=`<p class="small muted">${this._costArchive===false?"Zählerhistorie nicht abrufbar.":"Keine ausreichende Zählerhistorie für Haushaltsgesamtkosten."}</p>`;
      const max=Math.max(0,...all.map(r=>r.cost??0));
      const list=all.sort((a,b)=>(b.cost??-1)-(a.cost??-1)).map(r=>`<div class="tile"><div class="row"><b>${icon(consumerIcon(r.device))} ${esc(displayName(r.device))}</b><b>${euro(r.cost)}</b></div><div class="bar"><span style="width:${max&&validRate(r.cost)?Math.max(0,Math.min(100,r.cost/max*100)):0}%"></span></div><div class="small muted">${kwh(r.energy)}${r.cost===null?" · Statistik oder Tarif fehlt":r.recorded?" · aufgezeichnete Kosten":""}</div></div>`).join("");
      const fallbackUsed=segments(start,end).some(s=>s.fallback);
      const partialHours=start%HOUR!==0||end%HOUR!==0;
      return head+range+house+`<div class="stats">${tile(complete?"Erfasste Gerätekosten":"Gerätekosten · Teilsumme",euro(c.value),`${c.known}/${devices.length} Geräte${fallbackUsed||partialHours?" · geschätzt/teilweise geschätzt":""}`)}${tile("Erfasste Energie",kwh(e.value),`${e.known}/${devices.length} Geräte`)}${!householdFull?tile("Grundpreis (einmalig)",euro(base),"Für gewählten Zeitraum")+(complete&&validRate(base)?tile("Erfasst inkl. Grundpreis",euro(c.value+base)):""):""}</div><h3>Verbrauchskosten je Gerät</h3><div class="stack">${list||"Keine Geräte konfiguriert."}</div>${this._unifiedEnergy===false||this._tariffHistory===false||this._unifiedRecorded===false?'<p class="note warn">Ein Datenabruf ist fehlgeschlagen. Bitte neu laden.</p>':""}<details class="note"><summary>Berechnung und Datenqualität</summary>Nur aktuell zugeordnete Verbraucher. Fehlende Stunden sind keine Nullwerte. Ohne gespeicherte Tarifhistorie haben vorhandene aufgezeichnete Gerätekosten Vorrang; die Haushaltsbilanz verwendet einheitlich den Haushaltstarif. ${fallbackUsed?"Vor dem ersten Tarifstichtag wird der aktuelle Tarif als Schätzung verwendet. ":"Gespeicherte Tarifstichtage verwendet. "}Kosten und Grundpreis sind zeitanteilig bis zum angezeigten Ende gerechnet. Angebrochene Statistikstunden und interpolierte Zählerstände sind Schätzungen. Dynamische Tarife werden nicht automatisch historisiert.</details>`+panel;
    }
    onClick(event) {
      const tariffButton=event.target.closest("[data-tariff-action]");
      if(tariffButton) {this.tariffAction(tariffButton);return;}
      const periodButton=event.target.closest("[data-cost-period]");
      if(periodButton) {
        if(this._tariffDraft)return;
        this._period=periodButton.dataset.costPeriod;this._costPeriodOffset=0;this.render();return;
      }
      const manual=event.target.closest("[data-manual-action]");
      if (manual) { this.manualAction(manual); return; }
      const cost=event.target.closest("[data-cost-history]");
      if (cost) {
        if(this._tariffDraft)return;
        if(this._config.section==="costs" && this._hass.callWS) {
          const limit={today:366,week:104,month:60,year:5}[this._period]||60;
          if(cost.dataset.costHistory==="older")this._costPeriodOffset=Math.min(limit,(this._costPeriodOffset||0)+1);
          else if(cost.dataset.costHistory==="newer")this._costPeriodOffset=Math.max(0,(this._costPeriodOffset||0)-1);
          else {this._tariffEpoch=(this._tariffEpoch||0)+1;this._tariffHistoryKey=null;this._unifiedEnergyKey=null;this._unifiedRecordedKey=null;this._costArchiveKey=null;}
        } else {
          if (cost.dataset.costHistory==="older") this._costOffset=Math.min(12,(this._costOffset||1)+1);
          else if (cost.dataset.costHistory==="newer") this._costOffset=Math.max(1,(this._costOffset||1)-1);
          else { this._costEnergyKey=null;this._costRecordedKey=null; }
        }
        this.render();return;
      }
      const b = event.target.closest("[data-balance]");
      if (!b) { super.onClick(event); return; }
      const action = b.dataset.balance;
      if (action === "older") this._offset++;
      else if (action === "newer") this._offset = Math.max(0,this._offset-1);
      else if (action === "retry") { this._archiveKey = null; this._statsKey = null; }
      else { this._balanceMode = action; this._offset = 0; }
      this.render();
    }

    requestData(slot, key, message, transform) {
      const keyField = slot+"Key";
      if (this[keyField] === key) return;
      this[keyField] = key;
      this[slot] = null;
      this._hass.callWS(message).then(data => {
        if (this[keyField] === key) { this[slot] = transform(data); this.render(); }
      }).catch(() => {
        if (this[keyField] === key) { this[slot] = false; this.render(); }
      });
    }

    balance(devices,compact=false) {
      const meter = householdEntry(this._hass);
      if (!meter || !this._hass.callWS) return "";
      const [entity, state] = meter;
      const attrs = state.attributes;
      const heading = '<div class="head"><h2>Haushaltsbilanz</h2></div>';
      const retry = '<button data-balance="retry">Erneut laden</button>';
      const manual=attrs.heimenergie_manual_meter===true;
      this.requestData("_archive", JSON.stringify([entity,attrs.reading_id,attrs.history_count,attrs.monthly_count,attrs.manual_revision]), {
        type:manual?"heimenergie/manual_meter_history":"heimenergie/meter_history", entity_id:entity
      }, rows => {
        const byTime = new Map(rows.map(([t,v,source]) => [Date.parse(t),[Date.parse(t),Number(v),source || "reading"]]));
        return [...byTime.values()].sort((a,b) => a[0]-b[0]);
      });
      if (!this._archive) return heading + (this._archive === false ? "Historie nicht abrufbar. "+retry : "Auslesungen werden geladen …");
      const points = this._archive;
      if (points.length < 2) return heading + `<p>${points.length} von mindestens 2 verschiedenen Stichtagen vorhanden. ${manual?"Weitere Zählerstände in der Haushaltsbilanz erfassen.":"In TermuMeter „Jetzt abgleichen“ wählen."}</p>` + retry;
      const mode = compact ? "month" : this._balanceMode || (this._config?.section==="balance" ? "month" : "interval");
      this._offset ??= 0;
      const zone = this._hass.config?.time_zone || Intl.DateTimeFormat().resolvedOptions().timeZone;
      const [from,to] = balanceWindow(points,mode,this._offset,zone) || [0,0];
      const older = balanceWindow(points,mode,this._offset+1,zone);
      const controls = '<div class="tabs">'+[["interval","Zählerstände"],["week","Woche"],["month","Monat"]].map(
        ([id,label]) => `<button data-balance="${id}" aria-pressed="${id===mode}">${label}</button>`).join("")+'</div>';
      const date = ms => new Date(ms).toLocaleString("de-DE",{dateStyle:"short",timeStyle:"short",timeZone:zone});
      const range = (a,b) => esc(date(a)+" – "+date(b));
      const title = mode === "month" ? new Date(from).toLocaleString("de-DE",{month:"long",year:"numeric",timeZone:zone}) :
                    mode === "week" ? "Woche ab "+new Date(from).toLocaleDateString("de-DE",{timeZone:zone}) : "Zählerintervall";
      const nav = `<div class="row"><button data-balance="older" aria-label="Früher" ${!older || older[1]<=points[0][0]?"disabled":""}>‹ Früher</button><b>${esc(title)}</b><button data-balance="newer" ${!this._offset?"disabled":""}>Später ›</button></div>`;
      const start = Math.max(from,points[0][0]), end = Math.min(to,points.at(-1)[0]);
      const top = compact ? heading : heading+controls+nav;
      if (compact && start>from) return heading+'<p>Monatsanfang nicht durch Zählerstände abgedeckt.</p>';
      if (start>=end) return top+'<p>Kein abgedeckter Zeitraum.</p>';
      const details = `<p>${start!==from || end!==to ? "Teilzeitraum · " : ""}${range(start,end)}</p>`;
      const sourceLabel = t => {
        const source=points.find(p=>p[0]===t)?.[2];
        return ({monthly:"Monatsvorwert",reading:"Auslesung",interval:"Vorstand aus Ablesedifferenz",manual:"Manuelle Ablesung"})[source] || "interpoliert";
      };
      const sources = `<p class="small muted">${sourceLabel(start)} → ${sourceLabel(end)}</p>`;
      const ids = devices.map(d => d.energy_month || d.energy_today || "");
      const first = Math.floor(start/HOUR)*HOUR-HOUR;
      const until = Math.ceil(end/HOUR)*HOUR;
      const unique = [...new Set(ids.filter(Boolean))];
      if (unique.length) {
        this.requestData("_stats", JSON.stringify([unique,first,until,Math.floor(Date.now()/(5*60000))]),{
          type:"recorder/statistics_during_period",start_time:new Date(first).toISOString(),
          end_time:new Date(until).toISOString(),period:"hour",statistic_ids:unique,
          units:{energy:"kWh"},types:["sum"]
        }, data => data);
      }
      const meterValues = [readingAt(points,start), ...points.filter(p=>p[0]>start && p[0]<end).map(p=>p[1]), readingAt(points,end)];
      if (meterValues.some((v,i)=>v===null || (i && v<meterValues[i-1]))) return top+details+"Zählerstand im Zeitraum rückläufig. Bilanz nicht verfügbar.";
      const household = meterValues.at(-1)-meterValues[0];
      const estimated = !points.some(p=>p[0]===start) || !points.some(p=>p[0]===end);
      const partialHour = start%HOUR!==0 || end%HOUR!==0;
      const values = ids.map(id => hourlyEnergy(this._stats?.[id], start, end));
      const known = values.filter(v=>v!==null);
      const complete = ids.length>0 && known.length===ids.length && unique.length===ids.length;
      const sum = known.reduce((a,b)=>a+b,0);
      const tile = (label,value) => `<div class="tile"><div class="key">${label}</div><div class="value">${value}</div></div>`;
      let note = estimated ? "Zählerstand an der Kalendergrenze linear zwischen Ablesungen geschätzt. " : "";
      if (partialHour) note += "Angebrochene Gerätestunden zeitanteilig geschätzt. ";
      if (!complete) note += `${known.length}/${ids.length} Geräte mit vollständiger Stundenreihe. `;
      if (unique.length !== ids.length && ids.every(Boolean)) note += "Gerätezähler mehrfach zugeordnet. ";
      if (complete && household<sum) note += "Gerätesumme übersteigt den Netzbezug. ";
      const wait = unique.length && !this._stats ? (this._stats===false ? "Statistikabruf fehlgeschlagen. "+retry : "Gerätestatistik wird geladen …") : "";
      if(compact) {
        const share=complete && household>0 && sum>=0 && sum<=household ? 100*sum/household : null;
        return heading+details+`<div class="row"><span>Netzbezug</span><strong>${kwh(household)}</strong></div>
          ${share===null?"":`<div class="balance-strip"><i style="width:${share}%"></i></div>`}
          <div class="row"><span>Erfasste Geräte</span><b>${kwh(complete?sum:null)}</b></div>
          <div class="row"><span>Übriger Verbrauch</span><b>${kwh(complete?household-sum:null)}</b></div>
          <p class="small muted">${esc(note)}${wait}</p>`;
      }
      const breakdown = devices.map((d,i) =>
        `<div class="row"><span>${esc(displayName(d))}</span><strong>${values[i]===null?"Daten fehlen":kwh(values[i])}</strong></div>`).join("");
      return top+details+'<div class="stats">'+tile("Netzbezug",kwh(household))+tile("Erfasste Geräte",kwh(complete?sum:null))+
        tile("Nicht erfasster Verbrauch",kwh(complete?household-sum:null))+'</div>'+sources+'<p class="small muted">'+esc(note)+wait+'</p><details data-balance-details><summary>Geräte im Vergleichszeitraum <span class="small muted">('+known.length+'/'+devices.length+' mit Daten)</span></summary>'+breakdown+'</details>';
    }

    monthHistory(devices,price) {
      const zone=this._hass.config?.time_zone || Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (!this._hass.callWS || !devices.length) return "";
      const offset=this._costOffset || 1;
      const [start,end]=historyMonth(Date.now(),zone,offset);
      const energyKeys=devices.map(d=>d.energy_month || d.energy_today || "");
      const costKeys=devices.map(d=>{
        const id=d.cost_month;
        const unit=this._hass.states?.[id]?.attributes?.unit_of_measurement;
        return unit==="€" || unit==="EUR" ? id : "";
      });
      const ids=keys=>[...new Set(keys.filter(Boolean))];
      const energyIds=ids(energyKeys),costIds=ids(costKeys);
      const first=Math.floor(start/HOUR)*HOUR-HOUR;
      const until=Math.ceil(end/HOUR)*HOUR;
      const request=(slot,keys,units)=>{
        if (!keys.length) { this[slot]={};this[slot+"Key"]=null;return; }
        this.requestData(slot,JSON.stringify([keys,first,until]),{
          type:"recorder/statistics_during_period",period:"hour",types:["sum"],
          start_time:new Date(first).toISOString(),end_time:new Date(until).toISOString(),
          statistic_ids:keys,...(units?{units}:{}),
        },data=>data);
      };
      request("_costEnergy",energyIds,{energy:"kWh"});
      request("_costRecorded",costIds);
      // Do not assume a fallback tariff if a configured live tariff is unavailable.
      const tariffEntity=this._source?.mode==="backend"?this._source.priceEntity:this._config?.tariff_entity;
      const estimatePrice=tariffEntity?numeric(this._hass,tariffEntity):price;
      const heading=`<h3>Historische Gerätekosten</h3><div class="actions"><button data-cost-history="older" ${offset>=12?"disabled":""}>‹ Früher</button><b>${esc(new Date(start).toLocaleDateString("de-DE",{month:"long",year:"numeric",timeZone:zone}))}</b><button data-cost-history="newer" ${offset<=1?"disabled":""}>Später ›</button></div>`;
      if (this._costEnergy===null || this._costRecorded===null) return heading+"<p>Historische Statistiken werden geladen …</p>";
      const rows=devices.map((d,i)=>{
        const e=energyKeys[i],c=costKeys[i];
        // Duplicate statistics cannot be counted for multiple consumers.
        const energy=e && energyKeys.filter(k=>k===e).length===1?hourlyEnergy(this._costEnergy?.[e],start,end):null;
        const duplicateEnergy=e && energyKeys.filter(k=>k===e).length>1;
        const recorded=!duplicateEnergy && c && costKeys.filter(k=>k===c).length===1?hourlyEnergy(this._costRecorded?.[c],start,end):null;
        return {device:d,energy,...historicDeviceCost(energy,recorded,estimatePrice)};
      });
      const known=rows.filter(r=>r.value!==null),complete=known.length===devices.length;
      const estimated=known.some(r=>r.kind==="estimated");
      const sum=known.length?known.reduce((a,r)=>a+r.value,0):null;
      const base=this._source?.baseMonthly;
      const validBase=typeof base==="number"&&Number.isFinite(base)&&base>=0;
      const label={recorded:"Aufgezeichnete Kostenstatistik",estimated:"Schätzung zum heutigen Arbeitspreis",missing:"Keine vollständige Statistik"};
      const failed=this._costEnergy===false || this._costRecorded===false;
      const summary=`<div class="stats"><div class="tile"><div class="key">${complete?"Gerätekosten":"Gerätekosten · Teilsumme"}</div><div class="value">${euro(sum)}</div><div class="sub">${known.length}/${devices.length} Geräte${estimated?" · geschätzt/teilweise geschätzt":""}</div></div>
        ${validBase?`<div class="tile"><div class="key">Grundpreis (heutiger Tarif)</div><div class="value">${euro(base)}</div><div class="sub">Schätzung · einmalig</div></div>${complete?`<div class="tile"><div class="key">Erfasste Kosten inkl. Grundpreis</div><div class="value">${euro(sum+base)}</div><div class="sub">Schätzung</div></div>`:""}`:""}</div>`;
      return heading+(failed?`<div class="note warn">Ein Statistikabruf ist fehlgeschlagen. <button data-cost-history="retry">Erneut laden</button></div>`:"")+summary+
        `<div class="stack">${rows.map(r=>`<div class="tile"><div class="row"><b>${esc(displayName(r.device))}</b><b>${euro(r.value)}</b></div><div class="small muted">${kwh(r.energy)} · ${label[r.kind]}</div></div>`).join("")}</div>
        <div class="note">Nur abgeschlossene Monate und die aktuell zugeordneten Verbraucher. Fehlende Stunden werden nicht als null Verbrauch gewertet. Historische Tarife sind noch nicht gespeichert; Schätzungen verwenden den heutigen Tarif${Number.isFinite(estimatePrice)&&estimatePrice>=0?" ("+fmt(estimatePrice,4)+" €/kWh)":""}. Keine vollständige Haushaltsstromrechnung.</div>`;
    }
    view(values,devices,price) {
      if (this._config.section==="balance") {
        const content=this.balance(devices) || '<div class="head"><h2>Haushaltsbilanz</h2></div><p>Kein Haushaltszähler verbunden.</p>';
        return content+this.manualPanel();
      }
      if (this._config.section==="costs" && this._hass.callWS) return this.unifiedCosts(devices,price);
      const totals=fixedTotals(this._hass,this._source,this._period,values);
      const rows=values.filter(x=>x.cost!==null||x.energy!==null).sort((a,b)=>(b.cost??-1)-(a.cost??-1));
      const max=Math.max(0,...rows.map(x=>x.cost??0));
      return `<div class="head"><h2>${this._config.section==="costs"?"Kostenübersicht":"Auswertung"}</h2><span class="small muted">Erfasste Geräte</span></div>
        ${this._config.section==="costs" ? this.monthHistory(devices,price) : this.balance(devices)}
        <div class="head"><h2>Geräte und Kosten</h2></div>
        ${this.periodTabs()}
        <div class="stats">
          <div class="tile"><div class="key">Energie der überwachten Geräte</div><div class="value">${kwh(totals.energy)}</div><div class="sub">${totals.energyCoverage.known}/${devices.length} Geräte</div></div>
          <div class="tile"><div class="key">Verbrauchskosten</div><div class="value">${euro(totals.variable)}</div><div class="sub">Ohne Grundpreis</div></div>
          ${this._source.mode==="backend"?`<div class="tile"><div class="key">Grundpreis (einmalig)</div><div class="value">${euro(totals.base)}</div></div>
            <div class="tile"><div class="key">Erfasste Kosten inkl. Grundpreis</div><div class="value">${euro(totals.combined)}</div></div>`:""}
        </div>
        <div class="head"><h2 style="font-size:17px">Verbrauchskosten je Gerät</h2></div>
        ${rows.length?`<div class="stack">${rows.map(x=>`<div class="tile">
          <div class="row"><strong>${icon(consumerIcon(x.device))} ${esc(displayName(x.device))}</strong><span>${euro(x.cost)}</span></div>
          <div class="bar"><span style="width:${x.cost===null||max===0?0:Math.max(0,Math.min(100,(x.cost/max)*100))}%"></span></div>
          <div class="small muted">${kwh(x.energy)}</div>
        </div>`).join("")}</div>`:`<div class="empty">Für diesen Zeitraum sind noch keine geeigneten Daten vorhanden.</div>`}
        ${noteCoverage(totals.costCoverage,"Kosten")}${noteCoverage(totals.energyCoverage,"Energie")}
        <div class="note">Der Grundpreis wird nur einmal zum Tarif addiert, nicht auf einzelne Verbraucher verteilt. Ohne Netzbezugszähler sind die Werte keine vollständige Haushaltsstromrechnung.</div>`;
    }
  }

  function suggestSensors(hass) {
    const states = Object.entries(hass?.states||{});
    return states.filter(([id,s])=>id.startsWith("sensor.") &&
      (s.attributes?.device_class==="power" || (/(?:_power|_current_power|derzeitiger_verbrauch)$/.test(id) &&
      (s.attributes?.unit_of_measurement||"").toLowerCase()==="w")))
      .sort((a,b)=>a[0].localeCompare(b[0]));
  }
  function eligibleEntities(hass, field) {
    return Object.entries(hass?.states||{})
      .filter(([id,s])=> {
        if (!id.startsWith("sensor.") && !id.startsWith("input_number.")) return false;
        const unit = (s.attributes?.unit_of_measurement||"").toLowerCase();
        if (field==="power") return s.attributes?.device_class==="power" || unit==="w";
        if (field.startsWith("energy")) return ["wh","kwh","mwh"].includes(unit);
        if (field.startsWith("cost")) return unit==="€" || unit==="eur" || s.attributes?.device_class==="monetary";
        return true;
      }).sort((a,b)=>a[0].localeCompare(b[0]));
  }
  function pickOptions(items, current) {
    const opts = `<option value="">— Nicht zugeordnet —</option>`+items.map(([id,s])=>`<option value="${esc(id)}" ${current===id?"selected":""}>${esc(s.attributes?.friendly_name||id)} (${esc(id)})</option>`).join("");
    return current && !items.some(([id])=>id===current)
      ? opts+`<option selected value="${esc(current)}">${esc(current)} (derzeit nicht gefunden)</option>` : opts;
  }

  class HeimOverview extends HeimAnalysis {
    householdMeter() {
      const meter = householdEntry(this._hass)?.[1];
      if (!meter) return "";
      const attrs = meter.attributes;
      const date = raw => {
        const dt = new Date(raw);
        if (!raw || !Number.isFinite(dt.getTime())) return "—";
        return dt.toLocaleString("de-DE", {dateStyle:"short", timeStyle:"short", timeZone:this._hass.config?.time_zone});
      };
      const number = raw => raw != null && raw !== "" && Number.isFinite(Number(raw))
        ? Number(raw).toLocaleString("de-DE", {maximumFractionDigits:3}) + " kWh" : "—";
      return `<div class="head"><h2 style="font-size:17px">Haushaltszähler</h2></div>
        <div class="stats"><div class="tile"><div class="key">Zählerstand · Bezug</div>
        <div class="value">${esc(number(meter.state))}</div><div class="sub">Abgelesen ${esc(date(attrs.read_at))}</div></div>
        <div class="tile"><div class="key">Seit vorheriger Auslesung</div><div class="value">${esc(number(attrs.interval_kwh))}</div>
        <div class="sub">${attrs.previous_at ? "Seit " + esc(date(attrs.previous_at)) : "Kein Vergleichswert"}</div></div></div>`;
    }
    view(values,devices,price) {
      const power=sumKnown(values,"power");
      const active=values.filter(x=>x.power>0).sort((a,b)=>b.power-a.power);
      const totals=fixedTotals(this._hass,this._source,this._period,values);
      const date=new Date().toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long",timeZone:this._hass.config?.time_zone});
      const root=(window.location?.pathname||"").split("/").filter(Boolean)[0]||"lovelace";
      const link=(path,label)=>`<a class="home-link" href="/${esc(root)}/${path}">${label} <span aria-hidden="true">›</span></a>`;
      const balance=this.balance(devices,true);
      return `<header class="energy-hero" style="padding:16px 20px;margin-bottom:12px"><small>${esc(date)}</small>
        <div>Geräteleistung jetzt</div><strong>${watts(power.value)}</strong>
        <small>${power.known} von ${power.total} Geräten mit Leistungswert</small></header>
        <section>${link("haushaltsbilanz","Haushaltsbilanz")}${balance.replace(/^<div class="head"><h2>Haushaltsbilanz<\/h2><\/div>/,"")||"Kein Haushaltszähler verbunden."}</section>
        <section>${link("geraete","Aktive Geräte")}${active.map(({device,power})=>`<a class="energy-device" href="/${esc(root)}/geraete?geraet=${encodeURIComponent(device.power)}"><span>${icon(consumerIcon(device))} ${esc(displayName(device))}</span><b>${watts(power)}</b></a>`).join("")||"Keine aktiven Geräte gemeldet."}</section>
        <section>${link("auswertung","Kosten im laufenden Monat")}<div class="row"><span>Erfasste Geräte</span><b>${totals.variable===null?"Keine Kostendaten":euro(totals.variable)}</b></div>
        ${totals.base!=null?`<div class="row"><span>Grundpreis</span><b>${euro(totals.base)}</b></div>`:""}
        ${totals.combined!=null?`<div class="row"><strong>Erfasst inkl. Grundpreis</strong><b>${euro(totals.combined)}</b></div>`:""}${noteCoverage(totals.costCoverage,"Kosten")}</section>`;
    }
  }

  class HeimEditor extends HTMLElement {
    constructor() {
      super(); this.attachShadow({mode:"open"}); this._config={type:`custom:${STRATEGY}`,devices:[],tariff_fixed:"",source:"auto",catalog_entity:DEFAULT_CATALOG};
      this._hass=null;
      this._rendered=false;
      this.shadowRoot.addEventListener("click",(e)=>this.onClick(e));
      this.shadowRoot.addEventListener("change",(e)=>this.onChange(e));
    }
    // HA publishes frequent hass updates (sometimes several per second). Replacing
    // input/select elements on each update dismisses the Android IME and picker.
    // An open editor needs stable DOM nodes; the sensor list refreshes when the
    // editor is first opened or its actual configuration is changed externally.
    set hass(hass) {
      const firstHass = !this._hass;
      this._hass = hass;
      if (firstHass || !this._rendered) this.render();
    }
    setConfig(cfg) {
      const incoming = {...cfg, devices: Array.isArray(cfg.devices)?cfg.devices.map(x=>({...x})):[]};
      // The dashboard echoes config-changed back through setConfig. Never destroy
      // the focused input/select when the data are unchanged.
      if (this._rendered && JSON.stringify(incoming) === JSON.stringify(this._config)) return;
      this._config = incoming;
      this.render();
    }
    updated(rebuild=false) {
      if (rebuild) this.render();
      // Notify HA without rebuilding the fields being edited. Using 'change'
      // (not per-keystroke 'input') keeps the Android keyboard stable.
      this.dispatchEvent(new CustomEvent("config-changed",{
        detail:{config:{...this._config,devices:this._config.devices.map(x=>({...x}))}},
        bubbles:true,composed:true,
      }));
    }
    onClick(e) {
      const btn = e.target.closest("[data-action]"); if (!btn) return;
      if (btn.dataset.action==="add") {
        const items=suggestSensors(this._hass).filter(([id])=>!this._config.devices.some(d=>d.power===id));
        if (items.length) this._config.devices.push({power:items[0][0],name:items[0][1].attributes?.friendly_name||items[0][0]});
        else this._config.devices.push({power:"",name:"Neues Gerät"});
      }
      if (btn.dataset.action==="scan") {
        const current=new Set(this._config.devices.map(d=>d.power));
        for(const [id,s] of suggestSensors(this._hass)) if(!current.has(id)) {
          this._config.devices.push({power:id,name:s.attributes?.friendly_name||id}); current.add(id);
        }
      }
      if (btn.dataset.action==="remove") this._config.devices.splice(Number(btn.dataset.index),1);
      // Adding/removing devices changes the editor structure, so rebuild here.
      this.updated(true);
    }
    onChange(e) {
      const el=e.target; const field=el.dataset.field;
      if (!field) return;
      if (el.dataset.index!==undefined) {
        const dev=this._config.devices[Number(el.dataset.index)];
        if (!dev) return;
        dev[field]=el.value;
      } else this._config[field]=el.value;
      if (field==="source") { this.updated(true); return; }
      if (field==="name") {
        const summary = el.closest("details.editor-device")?.querySelector("summary");
        if (summary) summary.textContent=el.value||"Unbenannt";
      }
      this.updated();
    }
    render() {
      if(!this.shadowRoot) return;
      const cfg=this._config, hass=this._hass, devices=safeDevices(cfg);
      const prices=Object.entries(hass?.states||{}).filter(([id,s])=>
        (id.startsWith("input_number.")||id.startsWith("sensor.")) &&
        (id===cfg.tariff_entity || /strompreis|electricity_price|energy_price|tariff/.test(id)))
        .sort((a,b)=>a[0].localeCompare(b[0]));
      const expanded = [...this.shadowRoot.querySelectorAll("details.editor-device[open]")]
        .map((el) => Number(el.dataset.index));
      const catalogs=Object.entries(hass?.states||{}).filter(([id,s])=>
        Number(s.attributes?.heimenergie_catalog_version)>=1 && Array.isArray(s.attributes?.devices));
      const manual=cfg.source==="manual";
      const catalogId=cfg.catalog_entity||DEFAULT_CATALOG;
      const catalogFound=!!hass?.states?.[catalogId]?.attributes?.heimenergie_catalog_version;
      this.shadowRoot.innerHTML=style()+`<ha-card>
        <div class="head"><h2>⚡ HeimEnergie einrichten</h2></div>
        <label>Datenquelle
          <select data-field="source">
            <option value="auto" ${!manual?"selected":""}>Automatisch: HeimEnergie Integration</option>
            <option value="manual" ${manual?"selected":""}>Manuell: bisherige Sensorzuordnung (Legacy)</option>
          </select>
        </label>
        ${manual ? `<div class="note">Manueller Modus für ältere Installationen ohne HeimEnergie Backend. Für die automatische Geräteverwaltung bitte „Automatisch“ wählen.</div>
          <label>Strompreis-Entität (optional)<select data-field="tariff_entity">${pickOptions(prices,cfg.tariff_entity)}</select></label>
          <label>Fester Ersatz-Strompreis (€/kWh)<input data-field="tariff_fixed" type="number" min="0" step="0.0001" value="${esc(cfg.tariff_fixed??"")}"></label>
          <div class="head"><h2 style="font-size:17px">Geräte (${devices.length})</h2></div>
          <div class="actions"><button data-action="scan">Leistungssensoren erkennen</button><button data-action="add">+ Gerät hinzufügen</button></div>
          ${devices.map((d,i)=>`<details class="editor-device" data-index="${i}" ${expanded.includes(i)?"open":""}>
            <summary>${esc(displayName(d))}</summary>
            <label>Anzeigename<input data-field="name" data-index="${i}" value="${esc(d.name||"")}"></label>
            ${ENTITY_FIELDS.map(([field,label])=>`<label>${label}<select data-field="${field}" data-index="${i}">${pickOptions(eligibleEntities(hass,field),d[field]||"")}</select></label>`).join("")}
            <div class="actions"><button data-action="remove" data-index="${i}">Gerät entfernen</button></div>
          </details>`).join("")}
          ${devices.length?"":`<div class="empty">Bitte mindestens ein Gerät hinzufügen.</div>`}` : `
          <div class="note">Verbraucher, Sensoren und Stromtarif werden ausschließlich in der HeimEnergie-Integration unter Einstellungen → Geräte & Dienste verwaltet. Hier ist keine zweite Gerätezuordnung erforderlich.</div>
          <label>HeimEnergie-Katalog
            <select data-field="catalog_entity">${pickOptions(catalogs,catalogId)}</select>
          </label>
          <div class="note ${catalogFound?"":"warn"}">${catalogFound
            ? `Katalog erkannt: ${esc(hass.states[catalogId].attributes.devices.length)} Geräte. Alle Dashboard-Ansichten aktualisieren sich automatisch bei Änderungen.`
            : `Noch kein Katalog unter ${esc(catalogId)} gefunden. Bitte HeimEnergie-Integration einrichten oder eine andere Katalog-Entität wählen.`}</div>`}
        <div class="small muted">Die Auswahl wird im Home-Assistant-Dashboard gespeichert. Keine persönlichen Gerätezuordnungen werden nach GitHub übertragen.</div>
      </ha-card>`;
      this._rendered = true;
    }
  }

  class HeimDashboardStrategy extends HTMLElement {
    static configRequired = true;
    static registryDependencies = [];
    static getCreateSuggestions() { return {title:"HeimEnergie",icon:"mdi:lightning-bolt"}; }
    static getConfigElement() { return document.createElement("heimenergie-strategy-editor"); }
    static async generate(config) {
      const devices=safeDevices(config);
      const shared={
        source:config.source||"auto",catalog_entity:config.catalog_entity||DEFAULT_CATALOG,
        devices,tariff_entity:config.tariff_entity||"",tariff_fixed:config.tariff_fixed??"",
      };
      return { title:"HeimEnergie", views:[
        { title:"Übersicht",path:"uebersicht",icon:"mdi:view-dashboard",type:"panel",cards:[{type:"custom:heimenergie-overview",...shared}] },
        { title:"Haushaltsbilanz",path:"haushaltsbilanz",icon:"mdi:scale-balance",type:"panel",cards:[{type:"custom:heimenergie-analysis",section:"balance",...shared}] },
        { title:"Geräte",path:"geraete",icon:"mdi:power-plug",type:"panel",cards:[{type:"custom:heimenergie-devices",...shared}] },
        { title:"Kosten",path:"auswertung",icon:"mdi:chart-bar",type:"panel",cards:[{type:"custom:heimenergie-analysis",section:"costs",...shared}] },
      ]};
    }
  }

  for(const [tag,ctor] of [
    ["heimenergie-strategy-editor",HeimEditor],
    ["heimenergie-overview",HeimOverview],
    ["heimenergie-devices",HeimDevices],
    ["heimenergie-analysis",HeimAnalysis],
    ["ll-strategy-dashboard-heimenergie",HeimDashboardStrategy],
  ]) if(!customElements.get(tag)) customElements.define(tag,ctor);

  window.customStrategies = window.customStrategies || [];
  if(!window.customStrategies.some(x=>x.type===STRATEGY && x.strategyType==="dashboard")) {
    window.customStrategies.push({
      type:STRATEGY,strategyType:"dashboard",name:"HeimEnergie",
      description:"Automatisches HeimEnergie-Dashboard – 8 oder mehr Geräte, kWh, Kosten und Grundpreis",
    });
  }
  console.info(`[HeimEnergie] v${VERSION} ready`);
})();
