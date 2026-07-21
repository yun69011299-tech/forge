/* ===========================
   FORGE · 主应用逻辑
   =========================== */

/* ============ Store ============ */
const Store = {
  K: {
    profile:'gym.v1.profile',
    weight:'gym.v1.weight',
    diet:'gym.v1.diet',
    training:'gym.v1.training',
    facility:'gym.v1.facility',
    measurements:'gym.v1.measurements',
    favorites:'gym.v1.favorites',
    foods:'gym.v1.foods', // 用户自定义食物
  },
  _cache: {}, // 内存缓存，避免重复 JSON.parse
  get(key, def){
    if(this._cache[key] !== undefined) return this._cache[key];
    try{
      const v = localStorage.getItem(key);
      const parsed = v ? JSON.parse(v) : (def !== undefined ? def : null);
      this._cache[key] = parsed;
      return parsed;
    }catch(e){ return def; }
  },
  set(key, val){
    this._cache[key] = val;
    localStorage.setItem(key, JSON.stringify(val));
  },
  /* Profile */
  getProfile(){
    const p = this.get(this.K.profile);
    if(!p){
      this.set(this.K.profile, SEED.DEFAULT_PROFILE);
      return SEED.DEFAULT_PROFILE;
    }
    return { ...SEED.DEFAULT_PROFILE, ...p };
  },
  saveProfile(p){ this.set(this.K.profile, p); },
  /* Weight */
  getWeights(){ return this.get(this.K.weight, []); },
  addWeight(date, weight, note){
    const arr = this.getWeights().filter(w => w.date !== date);
    arr.push({ date: String(date).slice(0,10), weight: +weight || 0, note: String(note||'').slice(0,500) });
    arr.sort((a,b) => a.date.localeCompare(b.date));
    this.set(this.K.weight, arr);
  },
  getLatestWeight(){
    const arr = this.getWeights();
    if(arr.length) return arr[arr.length-1];
    const p = this.getProfile();
    return { date: p.startDate, weight: p.startWeightKg };
  },
  /* Diet */
  getDiet(date){ return this.get(this.K.diet, []).filter(d => d.date === date); },
  addDiet(item){
    const arr = this.get(this.K.diet, []);
    // 数据层净化：防止畸形数据注入
    const clean = {
      date:     String(item.date||'').slice(0,10),
      meal:     String(item.meal||'').slice(0,20),
      foodId:   String(item.foodId||'').slice(0,50),
      foodName: String(item.foodName||'').slice(0,50),
      qty:      String(item.qty||'').slice(0,30),
      kcal:     +item.kcal || 0,
      p:        +item.p || 0,
      c:        +item.c || 0,
      f:        +item.f || 0,
    };
    clean.id = 'd_' + Date.now() + '_' + Math.floor(Math.random()*1000);
    arr.push(clean);
    this.set(this.K.diet, arr);
    return clean;
  },
  delDiet(id){
    const arr = this.get(this.K.diet, []).filter(d => d.id !== id);
    this.set(this.K.diet, arr);
  },
  getDietRange(from, to){
    return this.get(this.K.diet, []).filter(d => d.date >= from && d.date <= to);
  },
  /* Training */
  getTraining(date){ return this.get(this.K.training, []).filter(t => t.date === date); },
  getTrainingRange(from, to){
    return this.get(this.K.training, []).filter(t => t.date >= from && t.date <= to);
  },
  addTraining(item){
    const arr = this.get(this.K.training, []);
    // 数据层净化
    const clean = {
      date:      String(item.date||'').slice(0,10),
      planId:    String(item.planId||'').slice(0,30),
      planName:  String(item.planName||'').slice(0,100),
      completed: !!item.completed,
      rpe:       Math.max(1, Math.min(10, +item.rpe || 5)),
      duration:  Math.max(0, Math.min(600, +item.duration || 0)),
      note:      String(item.note||'').slice(0,500),
    };
    clean.id = 't_' + Date.now();
    const idx = arr.findIndex(x => x.date === clean.date && x.planId === clean.planId);
    if(idx >= 0) arr[idx] = clean;
    else arr.push(clean);
    this.set(this.K.training, arr);
    return clean;
  },
  /* Facility */
  getFacilityRange(from, to){
    return this.get(this.K.facility, []).filter(f => f.date >= from && f.date <= to);
  },
  addFacility(item){
    const arr = this.get(this.K.facility, []);
    arr.push({ ...item, id:'f_'+Date.now() });
    this.set(this.K.facility, arr);
  },
  /* Measurements */
  getMeasurements(){ return this.get(this.K.measurements, []); },
  addMeasurement(item){
    const arr = this.getMeasurements().filter(m => m.date !== item.date);
    arr.push(item);
    arr.sort((a,b) => a.date.localeCompare(b.date));
    this.set(this.K.measurements, arr);
  },
  /* Favorites */
  getFavs(){ return this.get(this.K.favorites, []); },
  toggleFav(id){
    const arr = this.getFavs();
    const idx = arr.indexOf(id);
    if(idx >= 0) arr.splice(idx, 1);
    else arr.push(id);
    this.set(this.K.favorites, arr);
  },
  /* Custom Foods */
  getCustomFoods(){ return this.get(this.K.foods, []); },
  addCustomFood(f){
    const arr = this.getCustomFoods();
    const clean = {
      name: String(f.name||'').slice(0,50),
      cat:  String(f.cat||'').slice(0,20),
      unit: String(f.unit||'1份').slice(0,20),
      kcal: Math.max(0, Math.min(10000, +f.kcal || 0)),
      p:    Math.max(0, Math.min(500, +f.p || 0)),
      c:    Math.max(0, Math.min(500, +f.c || 0)),
      f:    Math.max(0, Math.min(500, +f.f || 0)),
    };
    clean.id = 'f_custom_' + Date.now();
    arr.push(clean);
    this.set(this.K.foods, arr);
    return clean;
  },
  /* All Foods (built-in + custom) */
  allFoods(){ return [...SEED.FOODS, ...this.getCustomFoods()]; },
  /* Reset */
  resetAll(){
    Object.values(this.K).forEach(k => localStorage.removeItem(k));
    this._cache = {};
  },
};

/* ============ Utils ============ */
const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 输入净化：去除控制字符、限制长度、防止 Null Byte 注入
const sanitize = (s, maxLen = 200) => String(s ?? '')
  .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // 去除控制字符（保留 \t \n \r）
  .replace(/\u0000/g, '')                              // 去除 Null Byte
  .trim()
  .slice(0, maxLen);
// 数值净化：确保返回有限正数，防止 NaN/Infinity 注入
const sanitizeNum = (v, min = 0, max = 1e6) => {
  const n = +v;
  if(!isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
};
const todayStr = () => SEED.fmtDate(new Date());
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate()-n); return SEED.fmtDate(d); };
// 防抖：避免搜索框每次按键都触发全量重渲染
function debounce(fn, wait){
  let t;
  return function(...args){
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), wait || 180);
  };
}

function toast(msg, isErr){
  const el = $('#toast');
  el.textContent = msg;
  el.classList.toggle('err', !!isErr);
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2200);
}

function modal(title, bodyHTML, footerHTML){
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = bodyHTML;
  $('#modalBackdrop').classList.add('show');
}
function closeModal(){ $('#modalBackdrop').classList.remove('show'); }

/* ============ Icons ============ */
const Icon = {
  fire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
  run: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4" r="2"/><path d="M5 21l3-7 4-3 2 5 4 2"/><path d="M9 11l-2 4"/></svg>',
  scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h18M3 7l-1 5a3 3 0 0 0 6 0L7 7M9 7l-1 5a3 3 0 0 0 6 0L13 7M15 7l-1 5a3 3 0 0 0 6 0l-1-5M5 21h14M7 17v4M17 17v4M12 14v7"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15 9 22 9.5 17 14.5 18.5 22 12 18 5.5 22 7 14.5 2 9.5 9 9"/></svg>',
  starEmpty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15 9 22 9.5 17 14.5 18.5 22 12 18 5.5 22 7 14.5 2 9.5 9 9"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
};

/* ============ Router & Layout ============ */
const PAGES = {
  dashboard: { title:'总览仪表盘', render: renderDashboard },
  diet:      { title:'饮食管理',   render: renderDiet },
  training:  { title:'训练计划',   render: renderTraining },
  tutorials: { title:'动作教程',   render: renderTutorials },
  progress:  { title:'进度追踪',   render: renderProgress },
  export:    { title:'数据导出',   render: renderExport },
};

function router(){
  const hash = location.hash.replace('#/','') || 'dashboard';
  const [route, ...params] = hash.split('/');
  const page = PAGES[route] || PAGES.dashboard;
  $('#topbarTitle').textContent = page.title;
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.route === route));
  $('#content').innerHTML = '';
  try{
    page.render(params);
  }catch(e){
    console.error(e);
    $('#content').innerHTML = `<div class="empty-state"><div>页面渲染出错：${esc(e.message)}</div></div>`;
  }
  // 关闭移动端侧栏
  $('#sidebar').classList.remove('open');
  $('#overlay').classList.remove('show');
  // 滚动到顶部
  $('#content').scrollTo(0,0);
  window.scrollTo(0,0);
}

function updateTopbarMeta(){
  const profile = Store.getProfile();
  const info = SEED.getProgressInfo(profile);
  const latest = Store.getLatestWeight();
  $('#dayNum').textContent = info.day;
  $('#weightNum').textContent = (+latest.weight).toFixed(1);
}

/* ============ Dashboard ============ */
function renderDashboard(){
  const profile = Store.getProfile();
  const info = SEED.getProgressInfo(profile);
  const latest = Store.getLatestWeight();
  const startWeight = profile.startWeightKg;
  const currentWeight = +latest.weight;
  const targetWeight = profile.targetWeightKg;
  const totalLoss = startWeight - targetWeight;
  const lost = startWeight - currentWeight;
  const lostPct = (lost / totalLoss * 100).toFixed(1);

  const today = todayStr();
  const todayPlan = SEED.getTodayPlan(profile);
  const todayTrainLog = Store.getTraining(today);
  const todayTrainDone = todayTrainLog.find(t => t.completed);
  const todayDiet = Store.getDiet(today);
  const sumKcal = todayDiet.reduce((s,d) => s + (+d.kcal), 0);
  const targets = SEED.calcTargets(currentWeight, info.phase);

  // 阶段进度
  const stageEls = SEED.PHASES.map((p, i) => {
    let fillPct = 0, cls = '';
    if(i < info.phaseIdx){ fillPct = 100; cls = 'done'; }
    else if(i === info.phaseIdx){
      cls = 'current';
      fillPct = (info.weekInPhase / p.weeks) * 100;
    }
    return `<div class="stage ${cls}">
      <div class="stage-fill" style="width:${fillPct}%"></div>
      <span>${p.name} · W${p.startWeek}-${p.endWeek}</span>
    </div>`;
  }).join('');

  // 设施使用热力图 (30天 x 5区域) - 预计算计数映射避免 150 次 filter
  const from = daysAgo(29);
  const facLogs = Store.getFacilityRange(from, today);
  const facCountMap = {};
  for(const l of facLogs){
    const k = l.date + '|' + l.zone;
    facCountMap[k] = (facCountMap[k] || 0) + 1;
  }
  // 预生成 30 天日期数组（避免 150 次 daysAgo 调用）
  const heatDates = [];
  for(let i=29; i>=0; i--) heatDates.push(daysAgo(i));
  const heatRows = SEED.FACILITIES.map(fac => {
    const cells = heatDates.map(d => {
      const count = facCountMap[d + '|' + fac.id] || 0;
      const level = count >= 2 ? 'l4' : count === 1 ? 'l2' : '';
      const min = count > 0 ? `${count}次` : '无';
      return `<div class="heat-cell ${level}" title="${fac.name} · ${d} · ${min}"></div>`;
    });
    return `<div class="heat-row-label">${fac.icon} ${fac.name}</div><div class="heat-row">${cells.join('')}</div>`;
  }).join('');

  // 7日体重差
  const weights = Store.getWeights();
  let weekDelta = 0;
  if(weights.length >= 1){
    const last = weights[weights.length-1].weight;
    const weekAgo = weights.find(w => w.date <= daysAgo(7));
    weekDelta = weekAgo ? (last - weekAgo.weight) : 0;
  }

  const html = `
    <div class="hero">
      <div class="hero-left">
        <div class="hero-eyebrow">DAY ${info.day} / ${info.totalDays} · ${info.phase.name}</div>
        <div class="hero-title">${(+currentWeight).toFixed(1)}<span style="font-size:32px;color:var(--fg-3);margin-left:8px">KG</span></div>
        <div class="hero-sub">已减重 <strong style="color:var(--accent)">${lost.toFixed(1)}kg</strong>，距目标 ${targetWeight}kg 还差 <strong>${(currentWeight-targetWeight).toFixed(1)}kg</strong>。${info.phase.strategy}</div>
      </div>
      <div class="hero-stats">
        <div class="hero-stat">
          <div class="hero-stat-label">本周体重</div>
          <div class="hero-stat-value ${weekDelta<=0?'accent':'orange'}">${weekDelta>=0?'+':''}${weekDelta.toFixed(1)}kg</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-label">目标进度</div>
          <div class="hero-stat-value accent">${lostPct}%</div>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-label">剩余天数</div>
          <div class="hero-stat-value">${info.remainingDays}</div>
        </div>
      </div>
    </div>

    <div class="section-title">今日关键指标</div>
    <div class="grid grid-4">
      <div class="stat-card orange">
        <div class="stat-icon">${Icon.fire}</div>
        <div class="stat-label">今日热量摄入</div>
        <div class="stat-value">${sumKcal}<span class="stat-unit">kcal</span></div>
        <div class="stat-foot">目标 ${targets.kcal} kcal · 剩余 ${targets.kcal - sumKcal}</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">${Icon.run}</div>
        <div class="stat-label">今日训练</div>
        <div class="stat-value" style="font-size:20px">${todayTrainDone ? '已完成' : (todayPlan.type === 'rest' ? '休息日' : '待完成')}</div>
        <div class="stat-foot">${todayPlan.name}</div>
      </div>
      <div class="stat-card blue">
        <div class="stat-icon">${Icon.scale}</div>
        <div class="stat-label">当前体重</div>
        <div class="stat-value">${(+currentWeight).toFixed(1)}<span class="stat-unit">kg</span></div>
        <div class="stat-foot">起始 ${startWeight}kg · 目标 ${targetWeight}kg</div>
      </div>
      <div class="stat-card purple">
        <div class="stat-icon">${Icon.target}</div>
        <div class="stat-label">距目标</div>
        <div class="stat-value">${(currentWeight-targetWeight).toFixed(1)}<span class="stat-unit">kg</span></div>
        <div class="stat-foot">已减 ${lost.toFixed(1)}kg (${lostPct}%)</div>
      </div>
    </div>

    <div class="section-title">阶段进度</div>
    <div class="card">
      <div class="stages">${stageEls}</div>
      <div class="divider"></div>
      <div class="kpi-row">
        ${SEED.PHASES.map((p,i) => `
          <div class="kpi">
            <div class="kpi-label">${p.name} (${p.startWeek}-${p.endWeek}周)</div>
            <div class="kpi-val ${i===info.phaseIdx?'orange':(i<info.phaseIdx?'accent':'')}">${i===info.phaseIdx?'进行中':(i<info.phaseIdx?'已完成':'未开始')}</div>
            <div style="font-size:11px;color:var(--fg-3);margin-top:4px">${p.goal}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="section-title">今日待办</div>
    <div class="grid grid-2">
      <div class="card">
        <div class="card-title">今日训练 <span class="badge ${todayTrainDone?'accent':(todayPlan.type==='rest'?'muted':'orange')}">${todayTrainDone?'已完成':(todayPlan.type==='rest'?'休息':'待打卡')}</span></div>
        <div style="font-weight:700;font-size:18px;margin-bottom:8px">${todayPlan.name}</div>
        <div style="color:var(--fg-2);font-size:13px;margin-bottom:14px">${todayPlan.focus}</div>
        <div class="kpi-row" style="margin-bottom:14px">
          <div class="kpi"><div class="kpi-label">类型</div><div class="kpi-val" style="font-size:16px">${todayPlan.type}</div></div>
          <div class="kpi"><div class="kpi-label">时长</div><div class="kpi-val" style="font-size:16px">${todayPlan.duration}min</div></div>
          <div class="kpi"><div class="kpi-label">区域</div><div class="kpi-val" style="font-size:16px">${todayPlan.zone}</div></div>
        </div>
        <div class="flex gap-sm" style="display:flex;gap:8px">
          <button class="btn btn-primary" onclick="location.hash='#/training'">查看训练详情</button>
          ${!todayTrainDone && todayPlan.type !== 'rest' ? `<button class="btn" onclick="quickCheckinToday()">一键打卡</button>` : ''}
        </div>
      </div>
      <div class="card">
        <div class="card-title">今日饮食 <span class="badge ${sumKcal>targets.kcal?'orange':'accent'}">${sumKcal}/${targets.kcal} kcal</span></div>
        ${['早餐','午餐','晚餐','加餐'].map(meal => {
          const items = todayDiet.filter(d => d.meal === meal);
          const kcal = items.reduce((s,d) => s + (+d.kcal), 0);
          return `<div class="list">
            <div>
              <span><strong>${meal}</strong> <span style="color:var(--fg-3);font-size:12px">${items.length}项</span></span>
              <span style="font-family:var(--font-num);color:var(--accent);font-weight:600">${kcal} kcal</span>
            </div>
          </div>`;
        }).join('')}
        <button class="btn btn-primary" style="width:100%;margin-top:12px" onclick="location.hash='#/diet'">记录饮食</button>
      </div>
    </div>

    <div class="section-title">设施使用热力图（近 30 天）</div>
    <div class="card">
      <div class="heatmap" style="grid-template-columns:90px 1fr">
        ${heatRows}
      </div>
      <div class="heat-legend">
        <span>少</span>
        <div class="heat-legend-cells">
          <div class="heat-cell"></div>
          <div class="heat-cell l1"></div>
          <div class="heat-cell l2"></div>
          <div class="heat-cell l3"></div>
          <div class="heat-cell l4"></div>
        </div>
        <span>多</span>
      </div>
    </div>
  `;
  $('#content').innerHTML = html;
  // 注册快速打卡
  window.quickCheckinToday = () => {
    const t = SEED.getTodayPlan(profile);
    Store.addTraining({
      date: todayStr(),
      planId: `${t.phaseId}_d${t.dayOfWeek}_w${t.week}`,
      planName: t.name,
      completed: true,
      rpe: 6,
      duration: t.duration,
      note: '一键打卡',
    });
    // 自动记录设施使用
    const zoneMap = { cardio:'cardio', strength:'strength', rest:null, mobility:'stretch' };
    const z = zoneMap[t.type];
    if(z) Store.addFacility({ date: todayStr(), zone: z, minutes: t.duration });
    toast('训练打卡成功！');
    updateTopbarMeta();
    router();
  };
}

/* ============ Diet Page ============ */
let dietCurrentDate = todayStr();

function renderDiet(){
  const profile = Store.getProfile();
  const info = SEED.getProgressInfo(profile);
  const weight = Store.getLatestWeight().weight;
  const targets = SEED.calcTargets(weight, info.phase);

  const date = dietCurrentDate;
  const items = Store.getDiet(date);
  const sumKcal = items.reduce((s,d) => s + (+d.kcal), 0);
  const sumP = items.reduce((s,d) => s + (+d.p), 0);
  const sumC = items.reduce((s,d) => s + (+d.c), 0);
  const sumF = items.reduce((s,d) => s + (+d.f), 0);

  // 营养环 SVG
  const ringR = [62, 50, 38];
  const ringC = [2*Math.PI*ringR[0], 2*Math.PI*ringR[1], 2*Math.PI*ringR[2]];
  const ringP = [
    Math.min(1, sumKcal / targets.kcal),
    Math.min(1, sumP / targets.protein),
    Math.min(1, sumC / targets.carb),
  ];
  // 三环：碳水(蓝) 外圈 / 蛋白(绿) 中圈 / 脂肪(橙) 内圈
  const ringColors = ['#4DA8FF', '#C6FF3D', '#FF6B35'];
  const ringVals = [sumC, sumP, sumF];
  const ringTargets = [targets.carb, targets.protein, targets.fat];
  const ringLabels = ['碳水','蛋白质','脂肪'];

  const ringsSVG = `
    <svg viewBox="0 0 160 160" width="160" height="160" class="ring-svg" style="transform:rotate(-90deg)">
      ${ringR.map((r,i) => `
        <circle cx="80" cy="80" r="${r}" fill="none" stroke="var(--bg-3)" stroke-width="8"/>
        <circle cx="80" cy="80" r="${r}" fill="none" stroke="${ringColors[i]}" stroke-width="8"
          stroke-linecap="round" stroke-dasharray="${ringC[i]*ringP[i]} ${ringC[i]}"
        />
      `).join('')}
    </svg>
    <div class="ring-center">
      <div class="num">${sumKcal}</div>
      <div class="label">/ ${targets.kcal} KCAL</div>
    </div>
  `;

  const mealIcons = {'早餐':'🍳','午餐':'🍱','晚餐':'🍲','加餐':'🥜'};

  const mealCards = ['早餐','午餐','晚餐','加餐'].map(meal => {
    const mealItems = items.filter(d => d.meal === meal);
    const kcal = mealItems.reduce((s,d) => s + (+d.kcal), 0);
    const iconCls = meal === '早餐' ? 'orange' : (meal === '午餐' ? '' : (meal === '晚餐' ? 'blue' : 'purple'));
    return `<div class="meal-card">
      <div class="meal-head" onclick="this.parentElement.classList.toggle('expanded')">
        <div class="meal-title">
          <div class="meal-icon ${iconCls}">${mealIcons[meal]}</div>
          <div>
            <div class="meal-name">${meal}</div>
            <div style="font-size:11px;color:var(--fg-3)">${mealItems.length} 项</div>
          </div>
        </div>
        <div class="meal-kcal">${kcal}<span class="unit">kcal</span></div>
      </div>
      <div class="meal-body">
        ${mealItems.length === 0 ? '<div class="empty-hint">还没有记录，点击下方添加</div>' :
          mealItems.map(d => `
            <div class="meal-item">
              <div class="meal-item-name">
                <span>${esc(d.foodName)}</span>
                <span class="qty">${esc(d.qty || '')} · P${d.p}g/C${d.c}g/F${d.f}g</span>
              </div>
              <div style="display:flex;align-items:center;gap:8px">
                <span class="meal-item-kcal">${d.kcal}</span>
                <button class="meal-item-del" onclick="delDietItem('${d.id}')" title="删除">${Icon.trash}</button>
              </div>
            </div>
          `).join('')
        }
      </div>
      <div class="meal-add">
        <button class="btn btn-sm" style="width:100%" onclick="openAddDiet('${meal}','${date}')">${Icon.plus} 添加${meal}</button>
      </div>
    </div>`;
  }).join('');

  const html = `
    <div class="card" style="margin-bottom:18px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:10px">
          <button class="icon-btn" onclick="changeDietDate(-1)" title="前一天">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div style="font-family:var(--font-display);font-size:22px;letter-spacing:1px;min-width:160px;text-align:center">${SEED.fmtDateDisplay(date)}</div>
          <button class="icon-btn" onclick="changeDietDate(1)" title="后一天">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          ${date !== todayStr() ? `<button class="btn btn-sm" onclick="dietCurrentDate=todayStr();router()">回到今天</button>` : ''}
        </div>
        <button class="btn btn-sm" onclick="openCustomFood()">${Icon.plus} 自定义食物</button>
      </div>
    </div>

    <div class="grid grid-12" style="margin-bottom:18px">
      <div class="col-5">
        <div class="card">
          <div class="card-title">营养摄入 <span class="card-title-accent">${info.phase.name}阶段</span></div>
          <div class="ring-wrap">
            <div class="ring-stack">${ringsSVG}</div>
            <div class="ring-legend">
              ${[0,1,2].map(i => `
                <div class="ring-legend-item">
                  <div class="ring-dot" style="background:${ringColors[i]}"></div>
                  <div class="ring-legend-label">${ringLabels[i]}</div>
                  <div class="ring-legend-val">${ringVals[i]}g<span class="ring-legend-target">/ ${ringTargets[i]}g</span></div>
                </div>
              `).join('')}
              <div class="divider" style="margin:6px 0"></div>
              <div style="font-size:12px;color:var(--fg-3)">目标来自当前阶段配方（${targets.kcal} kcal/天）</div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-7">
        <div class="card" style="height:100%">
          <div class="card-title">本周饮食概览</div>
          ${renderDietWeekly(targets)}
        </div>
      </div>
    </div>

    <div class="section-title">餐次记录</div>
    <div class="grid grid-2">${mealCards}</div>

    <div class="section-title">食物库快捷选择</div>
    <div class="card">
      ${renderFoodLibrary(date)}
    </div>
  `;
  $('#content').innerHTML = html;
}

function renderDietWeekly(targets){
  const weekDates = SEED.getWeekDates();
  const today = todayStr();
  // 批量查询本周饮食数据（1 次取全部，避免 7 次 filter）
  const from = SEED.fmtDate(weekDates[0]);
  const to = SEED.fmtDate(weekDates[6]);
  const allDiet = Store.getDietRange(from, to);
  const kcalByDate = {};
  const countByDate = {};
  for(const d of allDiet){
    kcalByDate[d.date] = (kcalByDate[d.date] || 0) + (+d.kcal);
    countByDate[d.date] = (countByDate[d.date] || 0) + 1;
  }
  const rows = weekDates.map(d => {
    const ds = SEED.fmtDate(d);
    const kcal = kcalByDate[ds] || 0;
    const cnt = countByDate[ds] || 0;
    const isToday = ds === today;
    const over = kcal > targets.kcal;
    const pct = Math.min(100, kcal / targets.kcal * 100);
    return `<div class="list">
      <div style="flex:1">
        <div style="font-weight:${isToday?'700':'500'}">${SEED.fmtDateDisplay(ds)}${isToday?' · 今天':''}</div>
        <div style="font-size:11px;color:var(--fg-3)">${cnt} 项记录</div>
      </div>
      <div style="width:200px;max-width:30vw">
        <div class="progress" style="margin-bottom:4px">
          <div class="progress-fill ${over?'orange':''}" style="width:${pct}%"></div>
        </div>
      </div>
      <div style="font-family:var(--font-num);font-weight:600;color:${over?'var(--orange)':'var(--accent)'};min-width:80px;text-align:right">${kcal} kcal</div>
    </div>`;
  }).join('');
  return `<div class="list">${rows}</div>`;
}

function renderFoodLibrary(date){
  const allFoods = Store.allFoods();
  const cats = ['蛋白','主食','蔬菜','水果','外卖','坚果','饮品'];
  const catFoods = c => allFoods.filter(f => f.cat === c);
  return `
    <div class="filters">
      <input type="text" class="search-input" id="foodSearch" placeholder="搜索食物（名称/类别）" oninput="debouncedFilterFoods()" />
      <div class="filter-grp" id="foodCatFilter">
        <button class="filter-btn active" data-cat="all">全部</button>
        ${cats.map(c => `<button class="filter-btn" data-cat="${c}">${c}</button>`).join('')}
      </div>
    </div>
    <div id="foodGrid" class="ex-grid">
      ${allFoods.slice(0, 24).map(f => foodCardHTML(f, date)).join('')}
    </div>
    <div id="foodEmpty" class="empty-state" style="display:none">
      <div>未找到匹配的食物</div>
    </div>
  `;
}

function foodCardHTML(f, date){
  return `<div class="ex-card" onclick="openAddDietQuick('${f.id}','${date}')">
    <div class="ex-head">
      <div class="ex-name">${esc(f.name)}</div>
      <div class="ex-fav" style="color:var(--fg-3)">${Icon.plus}</div>
    </div>
    <div class="ex-tags">
      <span class="tag">${f.cat}</span>
      <span class="tag muted">${esc(f.unit)}</span>
    </div>
    <div class="ex-foot">
      <span style="font-family:var(--font-num);font-weight:600;color:var(--accent)">${f.kcal} kcal</span>
      <span>P${f.p} · C${f.c} · F${f.f}</span>
    </div>
  </div>`;
}

function filterFoods(){
  const q = $('#foodSearch').value.toLowerCase();
  const activeCat = $('#foodCatFilter')?.querySelector('.filter-btn.active')?.dataset.cat || 'all';
  const all = Store.allFoods();
  let list = all.filter(f =>
    (activeCat === 'all' || f.cat === activeCat) &&
    (!q || f.name.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q))
  );
  const grid = $('#foodGrid');
  const empty = $('#foodEmpty');
  if(!grid) return;
  if(list.length === 0){
    grid.innerHTML = '';
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    grid.innerHTML = list.slice(0, 60).map(f => foodCardHTML(f, dietCurrentDate)).join('');
  }
}
const debouncedFilterFoods = debounce(filterFoods, 180);

function changeDietDate(delta){
  const d = new Date(dietCurrentDate);
  d.setDate(d.getDate() + delta);
  dietCurrentDate = SEED.fmtDate(d);
  router();
}

function openAddDiet(meal, date){
  const all = Store.allFoods();
  modal(`添加${meal}`, `
    <div class="filters">
      <input type="text" class="search-input" id="dietFoodSearch" placeholder="搜索食物" oninput="debouncedFilterDietFood()" />
    </div>
    <div id="dietFoodList" style="max-height:400px;overflow-y:auto">
      ${all.map(f => `
        <div class="meal-item" style="cursor:pointer" onclick="selectDietFood('${f.id}','${meal}','${date}')">
          <div class="meal-item-name">
            <strong>${esc(f.name)}</strong>
            <span class="qty">${f.cat} · ${esc(f.unit)}</span>
          </div>
          <div class="meal-item-kcal">${f.kcal} kcal · P${f.p}/C${f.c}/F${f.f}</div>
        </div>
      `).join('')}
    </div>
  `);
}

function filterDietFoodList(){
  const q = $('#dietFoodSearch')?.value.toLowerCase() || '';
  const all = Store.allFoods();
  const list = all.filter(f => !q || f.name.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q));
  const el = $('#dietFoodList');
  if(!el) return;
  el.innerHTML = list.map(f => `
    <div class="meal-item" style="cursor:pointer" onclick="selectDietFood('${f.id}','','')">
      <div class="meal-item-name"><strong>${esc(f.name)}</strong><span class="qty">${f.cat} · ${esc(f.unit)}</span></div>
      <div class="meal-item-kcal">${f.kcal} kcal · P${f.p}/C${f.c}/F${f.f}</div>
    </div>
  `).join('');
}
const debouncedFilterDietFood = debounce(filterDietFoodList, 180);

function selectDietFood(foodId, meal, date){
  const f = Store.allFoods().find(x => x.id === foodId);
  if(!f) return toast('食物未找到', true);
  modal(`添加到餐次`, `
    <div class="form-row">
      <label class="form-label">食物</label>
      <div style="font-weight:700">${esc(f.name)} <span style="color:var(--fg-3);font-size:12px">${esc(f.unit)} = ${f.kcal}kcal</span></div>
    </div>
    <div class="form-grid-2">
      <div class="form-row">
        <label class="form-label">餐次</label>
        <select class="form-select" id="dietMeal">
          ${['早餐','午餐','晚餐','加餐'].map(m => `<option value="${m}" ${m===meal?'selected':''}>${m}</option>`).join('')}
        </select>
      </div>
      <div class="form-row">
        <label class="form-label">份数 (1 = ${esc(f.unit)})</label>
        <input type="number" class="form-input" id="dietQty" value="1" step="0.5" min="0.1" />
      </div>
    </div>
    <div class="form-row">
      <label class="form-label">日期</label>
      <input type="date" class="form-input" id="dietDate" value="${date || dietCurrentDate}" />
    </div>
    <div class="card" style="background:var(--bg-2);margin-top:10px">
      <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--fg-2)">
        <span>预计热量</span><span id="dietKcalPreview" style="font-family:var(--font-num);color:var(--accent);font-weight:600">${f.kcal} kcal</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--fg-2);margin-top:4px">
        <span>营养素</span><span id="dietMacroPreview" style="font-family:var(--font-num)">P${f.p} · C${f.c} · F${f.f} g</span>
      </div>
    </div>
    <div style="display:flex;gap:8px;margin-top:14px">
      <button class="btn btn-primary" style="flex:1" onclick="confirmAddDiet('${f.id}')">添加</button>
      <button class="btn" onclick="closeModal()">取消</button>
    </div>
  `);
  $('#dietQty').addEventListener('input', e => {
    const q = +e.target.value || 0;
    $('#dietKcalPreview').textContent = (f.kcal * q).toFixed(0) + ' kcal';
    $('#dietMacroPreview').textContent = `P${(f.p*q).toFixed(1)} · C${(f.c*q).toFixed(1)} · F${(f.f*q).toFixed(1)} g`;
  });
}

function openAddDietQuick(foodId, date){
  selectDietFood(foodId, '', date);
}

function confirmAddDiet(foodId){
  const f = Store.allFoods().find(x => x.id === foodId);
  const meal = sanitize($('#dietMeal').value, 20);
  const qty = sanitizeNum($('#dietQty').value, 0.1, 100);
  const date = sanitize($('#dietDate').value, 10);
  Store.addDiet({
    date, meal, foodId: sanitize(foodId, 50), foodName: f.name,
    qty: `${qty} × ${f.unit}`,
    kcal: +(f.kcal * qty).toFixed(0),
    p: +(f.p * qty).toFixed(1),
    c: +(f.c * qty).toFixed(1),
    f: +(f.f * qty).toFixed(1),
  });
  closeModal();
  toast('已添加饮食记录');
  router();
}

function delDietItem(id){
  Store.delDiet(id);
  toast('已删除');
  router();
}

function openCustomFood(){
  modal('自定义食物', `
    <div class="form-row">
      <label class="form-label">食物名称</label>
      <input type="text" class="form-input" id="cf_name" placeholder="如：妈妈做的红烧排骨" />
    </div>
    <div class="form-grid-2">
      <div class="form-row">
        <label class="form-label">类别</label>
        <select class="form-select" id="cf_cat">
          ${['蛋白','主食','蔬菜','水果','外卖','坚果','饮品'].map(c => `<option value="${c}">${c}</option>`).join('')}
        </select>
      </div>
      <div class="form-row">
        <label class="form-label">单位</label>
        <input type="text" class="form-input" id="cf_unit" placeholder="如：1份 / 100g" value="1份" />
      </div>
    </div>
    <div class="form-grid-2">
      <div class="form-row">
        <label class="form-label">热量 (kcal)</label>
        <input type="number" class="form-input" id="cf_kcal" placeholder="kcal" />
      </div>
      <div class="form-row">
        <label class="form-label">蛋白质 (g)</label>
        <input type="number" class="form-input" id="cf_p" placeholder="g" step="0.1" />
      </div>
    </div>
    <div class="form-grid-2">
      <div class="form-row">
        <label class="form-label">碳水 (g)</label>
        <input type="number" class="form-input" id="cf_c" placeholder="g" step="0.1" />
      </div>
      <div class="form-row">
        <label class="form-label">脂肪 (g)</label>
        <input type="number" class="form-input" id="cf_f" placeholder="g" step="0.1" />
      </div>
    </div>
    <div style="display:flex;gap:8px;margin-top:14px">
      <button class="btn btn-primary" style="flex:1" onclick="confirmCustomFood()">保存</button>
      <button class="btn" onclick="closeModal()">取消</button>
    </div>
  `);
}

function confirmCustomFood(){
  const f = {
    name: sanitize($('#cf_name').value, 50),
    cat:  sanitize($('#cf_cat').value, 20),
    unit: sanitize($('#cf_unit').value, 20) || '1份',
    kcal: sanitizeNum($('#cf_kcal').value, 0, 10000),
    p:    sanitizeNum($('#cf_p').value, 0, 500),
    c:    sanitizeNum($('#cf_c').value, 0, 500),
    f:    sanitizeNum($('#cf_f').value, 0, 500),
  };
  if(!f.name) return toast('请填写名称', true);
  if(!f.kcal) return toast('请填写热量', true);
  Store.addCustomFood(f);
  closeModal();
  toast('食物已加入食物库');
  router();
}

/* ============ Training Page ============ */
let trainingWeekOffset = 0;

function renderTraining(){
  const profile = Store.getProfile();
  const info = SEED.getProgressInfo(profile);

  // 阶段总览
  const phasesHTML = SEED.PHASES.map((p,i) => {
    const isCurrent = i === info.phaseIdx;
    const isDone = i < info.phaseIdx;
    return `<div class="card" style="border-left:3px solid ${isCurrent?'var(--orange)':(isDone?'var(--accent)':'var(--line)')}">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
        <div>
          <div style="font-family:var(--font-display);font-size:22px;letter-spacing:1px">${p.name}</div>
          <div style="font-size:11px;color:var(--fg-3)">W${p.startWeek} - W${p.endWeek} · ${p.weeks}周</div>
        </div>
        <span class="badge ${isCurrent?'orange':(isDone?'accent':'muted')}">${isCurrent?'进行中':(isDone?'已完成':'未开始')}</span>
      </div>
      <div style="font-size:13px;color:var(--fg-2);margin-bottom:8px">${p.goal}</div>
      <div style="font-size:12px;color:var(--fg-3);line-height:1.6">${p.strategy}</div>
      <div class="kpi-row" style="margin-top:12px">
        <div><div class="kpi-label">热量目标</div><div style="font-family:var(--font-num);font-weight:600">${p.dailyKcalTarget} kcal</div></div>
        <div><div class="kpi-label">蛋白/kg</div><div style="font-family:var(--font-num);font-weight:600">${p.proteinPerKg}g</div></div>
      </div>
    </div>`;
  }).join('');

  // 周历 - 计算指定周的排课
  const weekDates = SEED.getWeekDates();
  const refWeek = (() => {
    const d = new Date();
    d.setDate(d.getDate() + trainingWeekOffset * 7);
    return d;
  })();
  const refWeekDates = SEED.getWeekDates(refWeek);
  const today = todayStr();

  const cycleWeek = ((info.week - 1 + trainingWeekOffset) % 36) + 1;
  const phaseId = cycleWeek <= 12 ? 'p1' : (cycleWeek <= 24 ? 'p2' : 'p3');
  const weekTpl = SEED.WEEK_TEMPLATES[phaseId];

  const typeMap = {
    cardio:   { cls:'type-cardio',   label:'有氧' },
    strength: { cls:'type-strength', label:'力量' },
    rest:     { cls:'type-rest',     label:'休息' },
    mobility: { cls:'type-mobility', label:'拉伸' },
  };

  // 批量查询本周训练打卡（1 次取全部，避免 7 次 filter）
  const weekFrom = SEED.fmtDate(refWeekDates[0]);
  const weekTo = SEED.fmtDate(refWeekDates[6]);
  const weekLogs = Store.getTrainingRange(weekFrom, weekTo).filter(t => t.completed);
  const logByDate = {};
  for(const l of weekLogs) logByDate[l.date] = l;

  const weekCells = refWeekDates.map((d, i) => {
    const ds = SEED.fmtDate(d);
    const tpl = weekTpl[i];
    const log = logByDate[ds];
    const isToday = ds === today;
    const t = typeMap[tpl.type] || typeMap.rest;
    const dayName = ['周一','周二','周三','周四','周五','周六','周日'][i];
    return `<div class="day-cell ${isToday?'today':''} ${log?'done':''}" onclick="openTrainingDetail('${ds}', ${i}, '${phaseId}')">
      <div class="day-head">
        <div>
          <div class="day-name">${dayName}</div>
          <div class="day-date">${d.getMonth()+1}/${d.getDate()}</div>
        </div>
        <div class="day-check ${log?'done':''}">${log?Icon.check:''}</div>
      </div>
      <span class="day-type ${t.cls}">${t.label}</span>
      <div class="day-title">${tpl.name}</div>
      <div class="day-foot">${tpl.duration > 0 ? tpl.duration+'min · ' : ''}${tpl.zone}</div>
    </div>`;
  }).join('');

  const html = `
    <div class="section-title">三阶段计划总览</div>
    <div class="grid grid-3">${phasesHTML}</div>

    <div class="section-title">
      <span>本周排课 · 第 ${cycleWeek} 周 (${phaseId.toUpperCase()} · ${SEED.PHASES.find(p=>p.id===phaseId).name})</span>
      <div style="display:flex;gap:6px">
        <button class="btn btn-sm" onclick="trainingWeekOffset--;router()">← 上周</button>
        <button class="btn btn-sm" onclick="trainingWeekOffset=0;router()">本周</button>
        <button class="btn btn-sm" onclick="trainingWeekOffset++;router()">下周 →</button>
      </div>
    </div>
    <div class="week-cal">${weekCells}</div>

    <div class="section-title">乐刻设施使用统计 (本周)</div>
    <div class="card">
      ${renderFacilityWeekly(refWeekDates)}
    </div>

    <div class="section-title">训练打卡记录 (近 30 天)</div>
    <div class="card">
      ${renderTrainingLogList()}
    </div>
  `;
  $('#content').innerHTML = html;
}

function renderFacilityWeekly(weekDates){
  const from = SEED.fmtDate(weekDates[0]);
  const to = SEED.fmtDate(weekDates[6]);
  const logs = Store.getFacilityRange(from, to);
  const stats = SEED.FACILITIES.map(fac => {
    const fLogs = logs.filter(l => l.zone === fac.id);
    const min = fLogs.reduce((s,l) => s + (+l.minutes||0), 0);
    return { ...fac, count: fLogs.length, minutes: min };
  });
  const total = stats.reduce((s,x) => s + x.minutes, 0);
  if(total === 0){
    return '<div class="empty-hint">本周暂无设施使用记录（完成训练打卡后会自动记录）</div>';
  }
  return `<div class="grid grid-5" style="gap:12px">
    ${stats.map(s => `
      <div style="text-align:center;padding:14px;background:var(--bg-2);border-radius:10px;border:1px solid var(--line)">
        <div style="font-size:24px">${s.icon}</div>
        <div style="font-size:12px;color:var(--fg-3);margin-top:4px">${s.name}</div>
        <div style="font-family:var(--font-num);font-size:20px;font-weight:600;margin-top:6px">${s.minutes}</div>
        <div style="font-size:10px;color:var(--fg-3)">分钟 · ${s.count} 次</div>
      </div>
    `).join('')}
  </div>
  <div style="margin-top:14px;text-align:center;color:var(--fg-2);font-size:13px">本周设施使用总时长：<strong style="color:var(--accent);font-family:var(--font-num);font-size:18px">${total}</strong> 分钟</div>`;
}

function renderTrainingLogList(){
  const from = daysAgo(29);
  const logs = Store.getTrainingRange(from, todayStr()).filter(t => t.completed).sort((a,b) => b.date.localeCompare(a.date));
  if(logs.length === 0) return '<div class="empty-hint">还没有训练打卡记录，去完成第一次训练吧！</div>';
  return `<div class="list">${logs.map(l => `
    <div>
      <div>
        <div style="font-weight:600">${esc(l.planName)}</div>
        <div style="font-size:11px;color:var(--fg-3)">${l.date} · ${l.duration}min · RPE ${l.rpe}/10</div>
      </div>
      <div style="display:flex;align-items:center;gap:10px">
        ${l.note ? `<span style="font-size:11px;color:var(--fg-3);max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(l.note)}</span>` : ''}
        <span class="badge accent">已完成</span>
      </div>
    </div>
  `).join('')}</div>`;
}

function openTrainingDetail(date, dayIdx, phaseId){
  const tpl = SEED.WEEK_TEMPLATES[phaseId][dayIdx];
  const log = Store.getTraining(date).find(t => t.completed);
  const exercises = (tpl.exercises || []).map(id => SEED.EXERCISES.find(e => e.id === id)).filter(Boolean);
  const html = `
    <div style="margin-bottom:14px">
      <div style="font-family:var(--font-display);font-size:24px;letter-spacing:1px">${tpl.name}</div>
      <div style="color:var(--fg-2);margin-top:4px">${SEED.fmtDateDisplay(date)} · ${tpl.zone} · ${tpl.duration}min</div>
      <div style="margin-top:8px"><span class="tag ${tpl.type==='cardio'?'orange':(tpl.type==='strength'?'accent':(tpl.type==='rest'?'':'blue'))}">${tpl.type}</span></div>
    </div>
    <div style="margin-bottom:14px;padding:12px;background:var(--bg-2);border-radius:8px;font-size:13px;color:var(--fg-2)">${tpl.focus}</div>
    ${exercises.length === 0 ? '<div class="empty-hint">休息日，无具体动作</div>' : `
      <div class="card-title">动作列表 (${exercises.length})</div>
      <div class="list">
        ${exercises.map((e, i) => `
          <div>
            <div style="display:flex;align-items:center;gap:10px">
              <span class="list-num">${i+1}</span>
              <div>
                <div style="font-weight:600">${e.name}</div>
                <div style="font-size:11px;color:var(--fg-3)">${e.muscle} · ${e.equipment} · 难度${'★'.repeat(e.difficulty)}</div>
              </div>
            </div>
            <button class="btn btn-sm" onclick="location.hash='#/tutorials';setTimeout(()=>openExerciseDetail('${e.id}'),100)">查看教程</button>
          </div>
        `).join('')}
      </div>
    `}
    ${tpl.type !== 'rest' ? `
      <div class="divider"></div>
      <div class="form-row">
        <label class="form-label">主观强度 RPE (1-10)</label>
        <input type="range" min="1" max="10" value="${log?.rpe || 6}" id="trainRPE" oninput="$('#rpeVal').textContent=this.value" style="width:100%" />
        <div style="text-align:center;font-family:var(--font-num);font-size:18px;font-weight:600;color:var(--accent)"><span id="rpeVal">${log?.rpe || 6}</span>/10</div>
      </div>
      <div class="form-row">
        <label class="form-label">实际用时 (分钟)</label>
        <input type="number" class="form-input" id="trainDuration" value="${log?.duration || tpl.duration}" />
      </div>
      <div class="form-row">
        <label class="form-label">训练感受</label>
        <textarea class="form-textarea" id="trainNote" placeholder="如：状态不错，深蹲加了 5kg">${esc(log?.note || '')}</textarea>
      </div>
      <div style="display:flex;gap:8px;margin-top:14px">
        <button class="btn btn-primary" style="flex:1" onclick="confirmTraining('${date}', ${dayIdx}, '${phaseId}')">${log?'更新打卡':'完成打卡'}</button>
        ${log ? `<button class="btn btn-danger" onclick="cancelTraining('${date}', ${dayIdx}, '${phaseId}')">取消打卡</button>` : ''}
        <button class="btn" onclick="closeModal()">关闭</button>
      </div>
    ` : '<button class="btn" onclick="closeModal()" style="width:100%;margin-top:14px">关闭</button>'}
  `;
  modal(tpl.name, html);
}

function confirmTraining(date, dayIdx, phaseId){
  const tpl = SEED.WEEK_TEMPLATES[phaseId][dayIdx];
  const rpe = sanitizeNum($('#trainRPE').value, 1, 10);
  const duration = sanitizeNum($('#trainDuration').value, 0, 600);
  const note = sanitize($('#trainNote').value, 500);
  Store.addTraining({
    date: sanitize(date, 10),
    planId: `${phaseId}_d${dayIdx+1}`,
    planName: tpl.name,
    completed: true,
    rpe, duration, note,
  });
  // 自动记录设施使用
  const zoneMap = { cardio:'cardio', strength:'strength', rest:null, mobility:'stretch' };
  const z = zoneMap[tpl.type];
  if(z){
    Store.addFacility({ date, zone: z, minutes: duration });
  }
  closeModal();
  toast('训练打卡成功！');
  updateTopbarMeta();
  router();
}

function cancelTraining(date, dayIdx, phaseId){
  const tpl = SEED.WEEK_TEMPLATES[phaseId][dayIdx];
  const arr = Store.get(Store.K.training, []).filter(t => !(t.date === date && t.planId === `${phaseId}_d${dayIdx+1}`));
  Store.set(Store.K.training, arr);
  closeModal();
  toast('已取消打卡');
  router();
}

/* ============ Tutorials Page ============ */
let tutFilter = { muscle:'all', equipment:'all', q:'', favOnly:false };

function renderTutorials(){
  const favs = Store.getFavs();
  const muscles = ['all', ...Array.from(new Set(SEED.EXERCISES.map(e => e.muscle)))];
  const equipments = ['all', ...Array.from(new Set(SEED.EXERCISES.map(e => e.equipment)))];

  const filtered = SEED.EXERCISES.filter(e => {
    if(tutFilter.muscle !== 'all' && e.muscle !== tutFilter.muscle) return false;
    if(tutFilter.equipment !== 'all' && e.equipment !== tutFilter.equipment) return false;
    if(tutFilter.favOnly && !favs.includes(e.id)) return false;
    if(tutFilter.q && !e.name.toLowerCase().includes(tutFilter.q.toLowerCase())) return false;
    return true;
  });

  const html = `
    <div class="filters">
      <input type="text" class="search-input" placeholder="搜索动作名称" value="${esc(tutFilter.q)}" oninput="tutFilter.q=this.value;debouncedRefreshTutList()" />
      <div class="filter-grp">
        <button class="filter-btn ${tutFilter.favOnly?'':'active'}" onclick="tutFilter.favOnly=false;refreshTutFilters()">全部</button>
        <button class="filter-btn ${tutFilter.favOnly?'active':''}" onclick="tutFilter.favOnly=true;refreshTutFilters()">★ 收藏</button>
      </div>
      <div class="filter-grp" id="muscleFilter">
        ${muscles.map(m => `<button class="filter-btn ${tutFilter.muscle===m?'active':''}" data-muscle="${m}">${m==='all'?'全部肌群':m}</button>`).join('')}
      </div>
      <div class="filter-grp" id="equipmentFilter">
        ${equipments.map(eq => `<button class="filter-btn ${tutFilter.equipment===eq?'active':''}" data-eq="${eq}">${eq==='all'?'全部器械':eq}</button>`).join('')}
      </div>
      <div style="font-size:12px;color:var(--fg-3);align-self:center">共 ${filtered.length} 个动作</div>
    </div>
    <div class="ex-grid" id="tutGrid">
      ${filtered.length === 0 ? '<div class="empty-state" style="grid-column:1/-1"><div class="empty-state-title">未找到匹配动作</div><div>试试调整筛选条件</div></div>' :
        filtered.map(e => tutorialCardHTML(e, favs.includes(e.id))).join('')
      }
    </div>
  `;
  $('#content').innerHTML = html;
  // 绑定筛选事件
  $('#muscleFilter').addEventListener('click', e => {
    if(e.target.dataset.muscle){
      tutFilter.muscle = e.target.dataset.muscle;
      refreshTutFilters();
    }
  });
  $('#equipmentFilter').addEventListener('click', e => {
    if(e.target.dataset.eq){
      tutFilter.equipment = e.target.dataset.eq;
      refreshTutFilters();
    }
  });
}

function refreshTutFilters(){ renderTutorials(); }
function refreshTutList(){
  const favs = Store.getFavs();
  const filtered = SEED.EXERCISES.filter(e => {
    if(tutFilter.muscle !== 'all' && e.muscle !== tutFilter.muscle) return false;
    if(tutFilter.equipment !== 'all' && e.equipment !== tutFilter.equipment) return false;
    if(tutFilter.favOnly && !favs.includes(e.id)) return false;
    if(tutFilter.q && !e.name.toLowerCase().includes(tutFilter.q.toLowerCase())) return false;
    return true;
  });
  const grid = $('#tutGrid');
  if(!grid) return;
  grid.innerHTML = filtered.length === 0 ?
    '<div class="empty-state" style="grid-column:1/-1"><div class="empty-state-title">未找到匹配动作</div></div>' :
    filtered.map(e => tutorialCardHTML(e, favs.includes(e.id))).join('');
}
const debouncedRefreshTutList = debounce(refreshTutList, 180);

function tutorialCardHTML(e, isFav){
  const muscleColor = e.muscle === '胸' ? 'orange' : e.muscle === '背' ? 'accent' : e.muscle === '腿' ? 'blue' : e.muscle === '肩' ? 'purple' : '';
  return `<div class="ex-card ${isFav?'fav':''}" onclick="openExerciseDetail('${e.id}')">
    <div class="ex-head">
      <div class="ex-name">${e.name}</div>
      <button class="ex-fav ${isFav?'on':''}" onclick="event.stopPropagation();toggleFavEx('${e.id}')" title="收藏">${isFav?Icon.star:Icon.starEmpty}</button>
    </div>
    <div class="ex-tags">
      <span class="tag ${muscleColor}">${e.muscle}</span>
      <span class="tag">${e.equipment}</span>
      ${e.compound?'<span class="tag accent">复合</span>':''}
    </div>
    <div class="ex-foot">
      <span class="ex-stars">${'★'.repeat(e.difficulty)}${'☆'.repeat(5-e.difficulty)}</span>
      <span>${e.steps.length} 步</span>
    </div>
  </div>`;
}

function toggleFavEx(id){
  Store.toggleFav(id);
  renderTutorials();
}

function openExerciseDetail(id){
  const e = SEED.EXERCISES.find(x => x.id === id);
  if(!e) return;
  const isFav = Store.getFavs().includes(id);
  const muscleColor = e.muscle === '胸' ? 'orange' : e.muscle === '背' ? 'accent' : e.muscle === '腿' ? 'blue' : e.muscle === '肩' ? 'purple' : '';
  modal(e.name, `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <div class="ex-tags">
        <span class="tag ${muscleColor}">${e.muscle}</span>
        <span class="tag">${e.equipment}</span>
        ${e.compound?'<span class="tag accent">复合动作</span>':''}
        <span class="tag muted">${'★'.repeat(e.difficulty)}${'☆'.repeat(5-e.difficulty)}</span>
      </div>
      <button class="btn btn-sm ${isFav?'btn-primary':''}" onclick="toggleFavEx('${id}');closeModal()">${isFav?'★ 已收藏':'☆ 收藏'}</button>
    </div>
    <div class="tut-section">
      <div class="tut-section-title">动作步骤</div>
      ${e.steps.map((s,i) => `
        <div class="tut-step">
          <div class="tut-step-num">${i+1}</div>
          <div class="tut-step-body"><div class="tut-step-text">${esc(s)}</div></div>
        </div>
      `).join('')}
    </div>
    <div class="tut-section">
      <div class="tut-section-title">要点提示</div>
      <div class="tut-tip">${e.tips.map(t => `• ${esc(t)}`).join('<br>')}</div>
    </div>
    <div class="tut-section">
      <div class="tut-section-title">常见错误</div>
      <div class="tut-warn">${e.errors.map(t => `• ${esc(t)}`).join('<br>')}</div>
    </div>
    <div class="tut-section">
      <div class="tut-section-title">进退阶</div>
      <div class="grid grid-2">
        <div class="card" style="background:var(--bg-2);padding:14px">
          <div style="font-size:11px;color:var(--fg-3);letter-spacing:1px">退阶 (更简单)</div>
          <div style="font-weight:600;margin-top:4px">${esc(e.regress)}</div>
        </div>
        <div class="card" style="background:var(--bg-2);padding:14px">
          <div style="font-size:11px;color:var(--fg-3);letter-spacing:1px">进阶 (更难)</div>
          <div style="font-weight:600;margin-top:4px">${esc(e.progress)}</div>
        </div>
      </div>
    </div>
    <button class="btn" onclick="closeModal()" style="margin-top:14px;width:100%">关闭</button>
  `);
}

/* ============ Progress Page ============ */
function renderProgress(){
  const profile = Store.getProfile();
  const weights = Store.getWeights();
  const measurements = Store.getMeasurements();

  const html = `
    <div class="section-title">体重趋势</div>
    <div class="card">
      ${weights.length === 0 ? '<div class="empty-hint">还没有体重记录，先添加一次体重吧</div>' : renderWeightChart(weights, profile)}
      <div class="divider"></div>
      <div class="form-row">
        <label class="form-label">添加体重记录</label>
        <div style="display:flex;gap:8px;align-items:flex-end">
          <div style="flex:1">
            <input type="date" class="form-input" id="wDate" value="${todayStr()}" />
          </div>
          <div style="flex:1">
            <input type="number" class="form-input" id="wWeight" step="0.1" placeholder="体重 kg" value="${weights.length?weights[weights.length-1].weight:''}" />
          </div>
          <div style="flex:2">
            <input type="text" class="form-input" id="wNote" placeholder="备注 (选填)" />
          </div>
          <button class="btn btn-primary" onclick="addWeightRecord()">添加</button>
        </div>
      </div>
    </div>

    <div class="section-title">围度记录</div>
    <div class="card">
      ${measurements.length === 0 ? '<div class="empty-hint">还没有围度记录</div>' : renderMeasurementTable(measurements)}
      <div class="divider"></div>
      <div class="form-row">
        <label class="form-label">添加围度记录 (单位 cm，未测量留空)</label>
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px">
          <input type="date" class="form-input" id="mDate" value="${todayStr()}" />
          <input type="number" class="form-input" id="mWaist" step="0.1" placeholder="腰围" />
          <input type="number" class="form-input" id="mHip" step="0.1" placeholder="臀围" />
          <input type="number" class="form-input" id="mChest" step="0.1" placeholder="胸围" />
          <input type="number" class="form-input" id="mThigh" step="0.1" placeholder="大腿" />
          <input type="number" class="form-input" id="mArm" step="0.1" placeholder="上臂" />
        </div>
        <button class="btn btn-primary" onclick="addMeasurementRecord()" style="margin-top:8px">添加围度记录</button>
      </div>
    </div>

    <div class="section-title">关键里程碑</div>
    <div class="grid grid-4">
      ${renderMilestones(weights, profile)}
    </div>
  `;
  $('#content').innerHTML = html;
}

function renderWeightChart(weights, profile){
  // 取最近 N 条
  const data = weights.slice(-60);
  const w = 800, h = 280, padL = 50, padR = 20, padT = 20, padB = 30;
  const innerW = w - padL - padR, innerH = h - padT - padB;

  const allVals = [...data.map(d => d.weight), profile.targetWeight, profile.startWeight];
  const min = Math.min(...allVals) - 2;
  const max = Math.max(...allVals) + 2;
  const yScale = v => padT + innerH - (v - min) / (max - min) * innerH;
  const xScale = i => padL + (data.length === 1 ? innerW/2 : i / (data.length - 1) * innerW);

  // 折线
  const path = data.map((d,i) => `${i===0?'M':'L'} ${xScale(i)} ${yScale(d.weight)}`).join(' ');
  // 面积
  const areaPath = path + ` L ${xScale(data.length-1)} ${padT+innerH} L ${xScale(0)} ${padT+innerH} Z`;
  // 移动平均 (5 点)
  const ma = data.map((_, i) => {
    const start = Math.max(0, i-2), end = Math.min(data.length, i+3);
    const slice = data.slice(start, end);
    return slice.reduce((s,d) => s + d.weight, 0) / slice.length;
  });
  const maPath = ma.map((v,i) => `${i===0?'M':'L'} ${xScale(i)} ${yScale(v)}`).join(' ');
  // 目标线
  const targetY = yScale(profile.targetWeight);
  // Y 轴刻度
  const yTicks = [];
  for(let i=0; i<=4; i++){
    const v = min + (max - min) * i / 4;
    yTicks.push(`<line class="chart-grid" x1="${padL}" x2="${padL+innerW}" y1="${yScale(v)}" y2="${yScale(v)}"/><text class="chart-label" x="${padL-8}" y="${yScale(v)+3}" text-anchor="end">${v.toFixed(0)}</text>`);
  }
  // X 轴标签 (取 5 个)
  const xLabels = [];
  const step = Math.max(1, Math.floor(data.length / 5));
  for(let i=0; i<data.length; i+=step){
    xLabels.push(`<text class="chart-label" x="${xScale(i)}" y="${h-padB+18}" text-anchor="middle">${SEED.fmtDateDisplay(data[i].date)}</text>`);
  }

  return `<div class="chart-wrap">
    <svg viewBox="0 0 ${w} ${h}" class="chart-svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#C6FF3D" stop-opacity="0.4"/>
          <stop offset="100%" stop-color="#C6FF3D" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${yTicks.join('')}
      ${xLabels.join('')}
      <line class="chart-axis" x1="${padL}" x2="${padL+innerW}" y1="${padT+innerH}" y2="${padT+innerH}"/>
      <line class="chart-target" x1="${padL}" x2="${padL+innerW}" y1="${targetY}" y2="${targetY}"/>
      <text class="chart-label" x="${padL+innerW-4}" y="${targetY-4}" text-anchor="end" fill="#FF6B35">目标 ${profile.targetWeight}kg</text>
      <path class="chart-area" d="${areaPath}"/>
      <path class="chart-line" d="${path}"/>
      <path class="chart-ma" d="${maPath}"/>
      ${data.map((d,i) => `<circle class="chart-point" cx="${xScale(i)}" cy="${yScale(d.weight)}" r="4"><title>${d.date}: ${d.weight}kg</title></circle>`).join('')}
    </svg>
    <div style="display:flex;gap:18px;justify-content:center;margin-top:8px;font-size:11px;color:var(--fg-3)">
      <span><span style="display:inline-block;width:12px;height:2px;background:var(--accent);vertical-align:middle;margin-right:4px"></span>体重</span>
      <span><span style="display:inline-block;width:12px;height:2px;background:var(--blue);vertical-align:middle;margin-right:4px;border-top:1px dashed var(--blue)"></span>5点移动平均</span>
      <span><span style="display:inline-block;width:12px;height:2px;background:var(--orange);vertical-align:middle;margin-right:4px;border-top:1px dashed var(--orange)"></span>目标线</span>
    </div>
  </div>
  <div class="kpi-row" style="margin-top:14px">
    <div class="kpi"><div class="kpi-label">最新体重</div><div class="kpi-val accent">${data[data.length-1].weight}kg</div></div>
    <div class="kpi"><div class="kpi-label">起始体重</div><div class="kpi-val">${profile.startWeight}kg</div></div>
    <div class="kpi"><div class="kpi-label">已减重</div><div class="kpi-val accent">${(profile.startWeight - data[data.length-1].weight).toFixed(1)}kg</div></div>
    <div class="kpi"><div class="kpi-label">距目标</div><div class="kpi-val orange">${(data[data.length-1].weight - profile.targetWeight).toFixed(1)}kg</div></div>
    <div class="kpi"><div class="kpi-label">总记录数</div><div class="kpi-val">${weights.length}</div></div>
  </div>`;
}

function renderMeasurementTable(measurements){
  const recent = measurements.slice(-8).reverse();
  return `<table style="width:100%;border-collapse:collapse;font-size:13px">
    <thead>
      <tr style="color:var(--fg-3);font-size:11px;letter-spacing:1px">
        <th style="text-align:left;padding:8px 6px;border-bottom:1px solid var(--line)">日期</th>
        <th style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--line)">腰围</th>
        <th style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--line)">臀围</th>
        <th style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--line)">胸围</th>
        <th style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--line)">大腿</th>
        <th style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--line)">上臂</th>
      </tr>
    </thead>
    <tbody>
      ${recent.map(m => `
        <tr>
          <td style="padding:8px 6px;border-bottom:1px solid var(--line-soft)">${m.date}</td>
          <td style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--line-soft);font-family:var(--font-num)">${m.waist||'-'}</td>
          <td style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--line-soft);font-family:var(--font-num)">${m.hip||'-'}</td>
          <td style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--line-soft);font-family:var(--font-num)">${m.chest||'-'}</td>
          <td style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--line-soft);font-family:var(--font-num)">${m.thigh||'-'}</td>
          <td style="text-align:right;padding:8px 6px;border-bottom:1px solid var(--line-soft);font-family:var(--font-num)">${m.arm||'-'}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>`;
}

function renderMilestones(weights, profile){
  const latest = weights.length ? weights[weights.length-1].weight : profile.startWeight;
  const total = profile.startWeight - profile.targetWeight;
  const lost = profile.startWeight - latest;
  const milestones = [
    { label:'5kg', val:5,  pct: 5/total*100 },
    { label:'15kg', val:15, pct: 15/total*100 },
    { label:'30kg', val:30, pct: 30/total*100 },
    { label:'45kg', val:45, pct: 45/total*100 },
  ];
  return milestones.map(m => {
    const reached = lost >= m.val;
    const pct = Math.min(100, lost/m.val*100);
    return `<div class="stat-card ${reached?'':'blue'}">
      <div class="stat-icon" style="${reached?'':'background:rgba(77,168,255,.15);color:var(--blue)'}">${reached?Icon.check:Icon.target}</div>
      <div class="stat-label">减重里程碑</div>
      <div class="stat-value">${m.val}<span class="stat-unit">kg</span></div>
      <div class="progress" style="margin-top:8px"><div class="progress-fill ${reached?'':'blue'}" style="width:${pct}%"></div></div>
      <div class="stat-foot">${reached?'已达成':'还差 '+(m.val-lost).toFixed(1)+'kg'}</div>
    </div>`;
  }).join('');
}

function addWeightRecord(){
  const date = sanitize($('#wDate').value, 10);
  const weight = sanitizeNum($('#wWeight').value, 20, 500);
  const note = sanitize($('#wNote').value, 500);
  if(!date || !weight) return toast('请填写日期和体重', true);
  Store.addWeight(date, weight, note);
  toast('体重记录已添加');
  updateTopbarMeta();
  router();
}

function addMeasurementRecord(){
  const m = {
    date: sanitize($('#mDate').value, 10),
    waist: sanitizeNum($('#mWaist').value, 0, 300),
    hip:   sanitizeNum($('#mHip').value, 0, 300),
    chest: sanitizeNum($('#mChest').value, 0, 300),
    thigh: sanitizeNum($('#mThigh').value, 0, 300),
    arm:   sanitizeNum($('#mArm').value, 0, 300),
  };
  if(!m.date) return toast('请选择日期', true);
  if(!m.waist && !m.hip && !m.chest && !m.thigh && !m.arm) return toast('至少填写一项围度', true);
  Store.addMeasurement(m);
  toast('围度记录已添加');
  router();
}

/* ============ Export Page ============ */
function renderExport(){
  const profile = Store.getProfile();
  const html = `
    <div class="grid grid-2">
      <div class="card">
        <div class="card-title">导出报告 (HTML 打印版) <span class="card-title-accent">PDF 可另存</span></div>
        <p style="font-size:13px;color:var(--fg-2);margin-bottom:14px">生成可在浏览器中打印或另存为 PDF 的健身报告，包含体重趋势、饮食统计、训练打卡、围度数据。</p>
        <div class="form-row">
          <label class="form-label">时间范围</label>
          <select class="form-select" id="exportRange">
            <option value="7">最近 7 天</option>
            <option value="30" selected>最近 30 天</option>
            <option value="90">最近 90 天</option>
            <option value="365">最近 1 年</option>
            <option value="all">全部数据</option>
          </select>
        </div>
        <div class="form-row">
          <label class="form-label">报告内容</label>
          <div style="display:flex;flex-direction:column;gap:6px;font-size:13px">
            <label><input type="checkbox" id="incSummary" checked> 个人档案与阶段总结</label>
            <label><input type="checkbox" id="incWeight" checked> 体重趋势</label>
            <label><input type="checkbox" id="incDiet" checked> 饮食统计</label>
            <label><input type="checkbox" id="incTraining" checked> 训练打卡</label>
            <label><input type="checkbox" id="incMeasure" checked> 围度记录</label>
            <label><input type="checkbox" id="incFacility" checked> 设施使用</label>
          </div>
        </div>
        <button class="btn btn-primary" style="width:100%;margin-top:14px" onclick="generateReport()">${Icon.print} 生成报告并打印</button>
      </div>
      <div class="card">
        <div class="card-title">导出数据 (JSON 备份) <span class="card-title-accent">完整数据</span></div>
        <p style="font-size:13px;color:var(--fg-2);margin-bottom:14px">导出全部本地数据为 JSON 文件，可用于备份或迁移到其他设备。包含所有饮食、训练、体重、围度记录。</p>
        <div class="form-row">
          <label class="form-label">数据预览</label>
          <div id="dataPreview" style="font-family:var(--font-num);font-size:11px;background:var(--bg-2);padding:10px;border-radius:8px;color:var(--fg-2);max-height:200px;overflow:auto"></div>
        </div>
        <button class="btn btn-primary" style="width:100%" onclick="exportJSON()">${Icon.download} 下载 JSON 备份</button>
        <div class="divider"></div>
        <div class="form-row">
          <label class="form-label">导入数据 (覆盖当前)</label>
          <input type="file" id="importFile" accept=".json" style="font-size:12px" />
          <button class="btn" style="width:100%;margin-top:8px" onclick="importJSON()">导入并覆盖</button>
        </div>
      </div>
    </div>

    <div class="section-title">定期导出提醒</div>
    <div class="card">
      <div style="display:flex;align-items:flex-start;gap:14px">
        <div style="font-size:36px">📅</div>
        <div style="flex:1">
          <div style="font-weight:700;margin-bottom:6px">建议导出节奏</div>
          <div style="color:var(--fg-2);font-size:13px;line-height:1.7">
            • <strong>每周日</strong>：导出周报，复盘本周训练与饮食执行情况<br>
            • <strong>每月 1 号</strong>：导出月报，对比月度体重与围度变化<br>
            • <strong>每阶段结束 (W12 / W24 / W36)</strong>：导出阶段报告，作为长期档案<br>
            • <strong>每季度</strong>：下载 JSON 备份，防止数据丢失
          </div>
        </div>
      </div>
    </div>
  `;
  $('#content').innerHTML = html;
  updateDataPreview();
}

function updateDataPreview(){
  const data = collectAllData();
  const summary = {
    profile: data.profile,
    counts: {
      weight: data.weight.length,
      diet: data.diet.length,
      training: data.training.length,
      facility: data.facility.length,
      measurements: data.measurements.length,
      favorites: data.favorites.length,
      customFoods: data.customFoods.length,
    },
  };
  $('#dataPreview').textContent = JSON.stringify(summary, null, 2);
}

function collectAllData(){
  return {
    profile: Store.getProfile(),
    weight: Store.getWeights(),
    diet: Store.get(Store.K.diet, []),
    training: Store.get(Store.K.training, []),
    facility: Store.get(Store.K.facility, []),
    measurements: Store.getMeasurements(),
    favorites: Store.getFavs(),
    customFoods: Store.getCustomFoods(),
    exportedAt: new Date().toISOString(),
  };
}

function exportJSON(){
  const data = collectAllData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `forge-backup-${todayStr()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast('JSON 备份已下载');
}

// JSON 导入数据校验：验证结构和类型，拒绝恶意/畸形数据
function validateImportData(data){
  if(typeof data !== 'object' || data === null || Array.isArray(data)){
    throw new Error('根节点必须是对象');
  }
  const isArr = v => Array.isArray(v);
  const isStr = v => typeof v === 'string';
  const isNum = v => typeof v === 'number' && isFinite(v);
  const MAX_ITEMS = 10000;

  // profile
  if('profile' in data && data.profile){
    const p = data.profile;
    if(typeof p !== 'object') throw new Error('profile 必须是对象');
    if('height' in p && !isNum(p.height)) throw new Error('profile.height 必须是数字');
    if('startWeightKg' in p && !isNum(p.startWeightKg)) throw new Error('profile.startWeightKg 必须是数字');
    if('targetWeightKg' in p && !isNum(p.targetWeightKg)) throw new Error('profile.targetWeightKg 必须是数字');
    if('startDate' in p && !isStr(p.startDate)) throw new Error('profile.startDate 必须是字符串');
  }
  // 数组类数据
  const arrayKeys = ['weight','diet','training','facility','measurements','favorites'];
  for(const k of arrayKeys){
    if(k in data && data[k] !== undefined && data[k] !== null){
      if(!isArr(data[k])) throw new Error(`${k} 必须是数组`);
      if(data[k].length > MAX_ITEMS) throw new Error(`${k} 超过最大条数限制 ${MAX_ITEMS}`);
    }
  }
  // customFoods
  if('customFoods' in data && data.customFoods){
    if(!isArr(data.customFoods)) throw new Error('customFoods 必须是数组');
    if(data.customFoods.length > MAX_ITEMS) throw new Error('customFoods 超过最大条数限制');
    for(const f of data.customFoods){
      if(typeof f !== 'object') throw new Error('customFoods 项必须是对象');
      if(!isStr(f.name)) throw new Error('customFoods 项缺少 name');
      if(!isNum(f.kcal)) throw new Error('customFoods 项 kcal 必须是数字');
    }
  }
  return true;
}

function importJSON(){
  const file = $('#importFile').files[0];
  if(!file) return toast('请选择文件', true);
  // 文件大小限制（10MB）
  if(file.size > 10 * 1024 * 1024) return toast('文件过大（>10MB），请检查是否选错文件', true);
  const reader = new FileReader();
  reader.onload = e => {
    try{
      const data = JSON.parse(e.target.result);
      validateImportData(data);
      if(data.profile)      Store.set(Store.K.profile, data.profile);
      if(data.weight)       Store.set(Store.K.weight, data.weight);
      if(data.diet)         Store.set(Store.K.diet, data.diet);
      if(data.training)     Store.set(Store.K.training, data.training);
      if(data.facility)     Store.set(Store.K.facility, data.facility);
      if(data.measurements) Store.set(Store.K.measurements, data.measurements);
      if(data.favorites)    Store.set(Store.K.favorites, data.favorites);
      if(data.customFoods)  Store.set(Store.K.foods, data.customFoods);
      toast('数据导入成功');
      updateTopbarMeta();
      router();
    }catch(err){
      toast('导入失败：' + (err.message || '文件格式错误'), true);
    }
  };
  reader.onerror = () => toast('文件读取失败', true);
  reader.readAsText(file);
}

function generateReport(){
  const range = $('#exportRange').value;
  const inc = {
    summary: $('#incSummary').checked,
    weight: $('#incWeight').checked,
    diet: $('#incDiet').checked,
    training: $('#incTraining').checked,
    measure: $('#incMeasure').checked,
    facility: $('#incFacility').checked,
  };
  const profile = Store.getProfile();
  const info = SEED.getProgressInfo(profile);

  let from;
  if(range === 'all') from = profile.startDate;
  else from = daysAgo(+range - 1);
  const to = todayStr();

  const weights = Store.getWeights().filter(w => w.date >= from && w.date <= to);
  const diet = Store.getDietRange(from, to);
  const training = Store.getTrainingRange(from, to).filter(t => t.completed);
  const facility = Store.getFacilityRange(from, to);
  const measurements = Store.getMeasurements().filter(m => m.date >= from && m.date <= to);

  // 统计
  const dietDays = new Set(diet.map(d => d.date)).size || 1;
  const avgKcal = (diet.reduce((s,d) => s + (+d.kcal), 0) / dietDays).toFixed(0);
  const avgP = (diet.reduce((s,d) => s + (+d.p), 0) / dietDays).toFixed(0);
  const avgC = (diet.reduce((s,d) => s + (+d.c), 0) / dietDays).toFixed(0);
  const avgF = (diet.reduce((s,d) => s + (+d.f), 0) / dietDays).toFixed(0);

  const latestW = weights.length ? weights[weights.length-1].weight : profile.startWeight;
  const startW = weights.length ? weights[0].weight : profile.startWeight;
  const deltaW = (latestW - startW).toFixed(1);

  const facByZone = {};
  SEED.FACILITIES.forEach(f => facByZone[f.id] = 0);
  facility.forEach(f => facByZone[f.zone] = (facByZone[f.zone] || 0) + (+f.minutes || 0));

  const reportHTML = `
    <!DOCTYPE html>
    <html lang="zh-CN"><head><meta charset="UTF-8"><title>FORGE 健身报告 ${from} ~ ${to}</title>
    <style>
      body{font-family:'Noto Sans SC',-apple-system,sans-serif;background:#fff;color:#222;margin:0;padding:32px;line-height:1.6}
      h1{font-family:'Bebas Neue',sans-serif;font-size:48px;margin:0 0 4px;letter-spacing:2px;color:#0E1116}
      h2{font-size:18px;margin:24px 0 10px;border-bottom:2px solid #0E1116;padding-bottom:4px}
      .meta{color:#666;font-size:13px;margin-bottom:18px}
      .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:12px 0}
      .card{border:1px solid #ddd;border-radius:8px;padding:14px}
      .card .label{font-size:11px;color:#666;letter-spacing:1px;text-transform:uppercase}
      .card .value{font-size:24px;font-weight:700;margin-top:4px;color:#0E1116}
      .card.accent .value{color:#5B9B00}
      table{width:100%;border-collapse:collapse;font-size:13px;margin:8px 0}
      th,td{padding:6px 8px;text-align:left;border-bottom:1px solid #eee}
      th{background:#f5f5f5;font-size:11px;color:#666;letter-spacing:1px}
      .badge{display:inline-block;padding:2px 8px;border-radius:99px;background:#5B9B00;color:#fff;font-size:11px}
      .phase{display:inline-block;padding:4px 10px;border-radius:6px;background:#0E1116;color:#fff;font-weight:700;font-size:12px}
      .footer{margin-top:32px;padding-top:14px;border-top:1px solid #ddd;color:#999;font-size:11px;text-align:center}
    </style></head>
    <body>
      <h1>FORGE · 健身报告</h1>
      <div class="meta">报告周期：${from} ~ ${to} · 生成时间：${new Date().toLocaleString('zh-CN')} · <span class="phase">${info.phase.name} 第 ${info.weekInPhase} 周</span></div>

      ${inc.summary ? `
        <h2>个人档案</h2>
        <div class="grid">
          <div class="card"><div class="label">身高</div><div class="value">${profile.heightCm} cm</div></div>
          <div class="card"><div class="label">起始体重</div><div class="value">${profile.startWeightKg} kg</div></div>
          <div class="card accent"><div class="label">当前体重</div><div class="value">${latestW} kg</div></div>
          <div class="card"><div class="label">目标体重</div><div class="value">${profile.targetWeightKg} kg</div></div>
          <div class="card"><div class="label">已减重</div><div class="value">${(profile.startWeightKg - latestW).toFixed(1)} kg</div></div>
          <div class="card"><div class="label">距目标</div><div class="value">${(latestW - profile.targetWeightKg).toFixed(1)} kg</div></div>
          <div class="card"><div class="label">累计天数</div><div class="value">${info.day} 天</div></div>
          <div class="card"><div class="label">剩余天数</div><div class="value">${info.remainingDays} 天</div></div>
        </div>
        <p>当前阶段：<strong>${info.phase.name}</strong> (W${info.phase.startWeek}-W${info.phase.endWeek}) · ${info.phase.goal}</p>
        <p>策略：${info.phase.strategy}</p>
      `:''}

      ${inc.weight && weights.length ? `
        <h2>体重记录 (${weights.length} 条)</h2>
        <table><thead><tr><th>日期</th><th>体重 (kg)</th><th>备注</th></tr></thead><tbody>
          ${weights.slice(-20).map(w => `<tr><td>${w.date}</td><td>${w.weight}</td><td>${esc(w.note||'')}</td></tr>`).join('')}
        </tbody></table>
        <p>本期体重变化：<strong style="color:${deltaW<=0?'#5B9B00':'#FF6B35'}">${deltaW>=0?'+':''}${deltaW} kg</strong></p>
      `:''}

      ${inc.diet ? `
        <h2>饮食统计</h2>
        <div class="grid">
          <div class="card"><div class="label">记录天数</div><div class="value">${dietDays}</div></div>
          <div class="card accent"><div class="label">日均热量</div><div class="value">${avgKcal} kcal</div></div>
          <div class="card"><div class="label">日均蛋白</div><div class="value">${avgP} g</div></div>
          <div class="card"><div class="label">日均碳水</div><div class="value">${avgC} g</div></div>
          <div class="card"><div class="label">日均脂肪</div><div class="value">${avgF} g</div></div>
        </div>
        <p>本期饮食记录共 ${diet.length} 条 · 阶段目标：${info.phase.dailyKcalTarget} kcal/天</p>
      `:''}

      ${inc.training ? `
        <h2>训练打卡 (${training.length} 次)</h2>
        <table><thead><tr><th>日期</th><th>训练</th><th>时长</th><th>RPE</th><th>备注</th></tr></thead><tbody>
          ${training.sort((a,b) => b.date.localeCompare(a.date)).map(t => `<tr><td>${t.date}</td><td>${esc(t.planName)}</td><td>${t.duration}min</td><td>${t.rpe}/10</td><td>${esc(t.note||'')}</td></tr>`).join('')}
        </tbody></table>
      `:''}

      ${inc.facility ? `
        <h2>设施使用统计</h2>
        <div class="grid">
          ${SEED.FACILITIES.map(f => `<div class="card"><div class="label">${f.name}</div><div class="value">${facByZone[f.id]||0} <span style="font-size:13px;color:#666">分钟</span></div></div>`).join('')}
        </div>
      `:''}

      ${inc.measure && measurements.length ? `
        <h2>围度记录 (${measurements.length} 条)</h2>
        <table><thead><tr><th>日期</th><th>腰围</th><th>臀围</th><th>胸围</th><th>大腿</th><th>上臂</th></tr></thead><tbody>
          ${measurements.slice(-10).map(m => `<tr><td>${m.date}</td><td>${m.waist||'-'}</td><td>${m.hip||'-'}</td><td>${m.chest||'-'}</td><td>${m.thigh||'-'}</td><td>${m.arm||'-'}</td></tr>`).join('')}
        </tbody></table>
      `:''}

      <div class="footer">由 FORGE · 1095 DAY PLAN 生成 · 数据存储于本地浏览器 · 建议每周生成一次</div>
    </body></html>
  `;

  const win = window.open('', '_blank');
  if(!win){ return toast('请允许弹出窗口以生成报告', true); }
  win.document.write(reportHTML);
  win.document.close();
  setTimeout(() => {
    try{ win.focus(); win.print(); }catch(e){}
  }, 600);
  toast('报告已在新窗口生成');
}

/* ============ Init ============ */
function init(){
  // 检查初始化数据
  const profile = Store.getProfile();
  // 如果是首次启动且无体重记录，添加起始体重
  if(Store.getWeights().length === 0){
    Store.addWeight(profile.startDate, profile.startWeightKg, '起始体重');
  }

  updateTopbarMeta();

  // 事件绑定
  $('#modalClose').addEventListener('click', closeModal);
  $('#modalBackdrop').addEventListener('click', e => {
    if(e.target === $('#modalBackdrop')) closeModal();
  });
  $('#resetData').addEventListener('click', () => {
    if(confirm('确定要重置所有数据吗？此操作不可恢复！')){
      Store.resetAll();
      toast('数据已重置，3 秒后刷新');
      setTimeout(() => location.reload(), 1000);
    }
  });
  $('#menuToggle').addEventListener('click', () => {
    $('#sidebar').classList.toggle('open');
    $('#overlay').classList.toggle('show');
  });
  $('#overlay').addEventListener('click', () => {
    $('#sidebar').classList.remove('open');
    $('#overlay').classList.remove('show');
  });

  window.addEventListener('hashchange', router);
  if(!location.hash) location.hash = '#/dashboard';
  router();
}

document.addEventListener('DOMContentLoaded', init);
