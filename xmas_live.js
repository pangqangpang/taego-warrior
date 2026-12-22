/* ═══════════════════════════════════════════════════════════════════════════
   🎄 태고의 성탄제 · 🔮 룬(소환·장착) · 🎅 썰매 산타 · 🐉 산타 드래곤 · 🦌 루돌프 포탑
   · 본게임(index.html v16.13.0)의 실제 세이브(S)·전투 엔진과 연동
   · 세이브 필드: S.xmas { coins, own, buy, eq:{skin,aura,pet,turret}, seeded }
                 S.runes { seq, inv:[{id,t,g,lv}], eq:[id|null x6] }   (v16.13.2 : 같은 (t,g) 중복은 lv 합산)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var X = window.__XMAS = window.__XMAS || {};
  function C() { return window.__CAVE__ || null; }
  function S() { var c = C(); return c ? c.S : null; }
  function T() { return performance.now() / 1000; }
  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) { t = clamp(t, 0, 1); var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function comma(n) { try { return Number(n || 0).toLocaleString('en-US'); } catch (e) { return String(n); } }
  function fmtN(n) { try { var c = C(); if (c && c.fmtS) return c.fmtS(n); } catch (e) {} return comma(Math.round(n)); }
  function rnd01(s) { var x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function toast(t) { try { C().toast(t); } catch (e) {} }

  /* ══════════════════════════════════════════════════════════════════
     세이브 상태
     ══════════════════════════════════════════════════════════════════ */
  /* v16.13.2 : 매 프레임 drawBack/drawFront/drawAfterHero 에서 불리므로 정규화 결과를 캐시한다 */
  var _xmasSCache = null, _xmasXCache = null;
  function xmasState() {
    var s = S();
    if (!s) return { coins: 0, own: {}, buy: {}, eq: { skin: '', aura: false, pet: '', turret: false }, seeded: false };
    if (s === _xmasSCache && s.xmas === _xmasXCache && _xmasXCache) return _xmasXCache;
    if (!s.xmas || typeof s.xmas !== 'object') s.xmas = {};
    var x = s.xmas;
    if (typeof x.coins !== 'number' || !isFinite(x.coins)) x.coins = Number(x.coins) || 0;
    if (x.coins < 0) x.coins = 0;
    if (!x.own || typeof x.own !== 'object') x.own = {};
    if (!x.buy || typeof x.buy !== 'object') x.buy = {};
    if (!x.eq || typeof x.eq !== 'object') x.eq = {};
    if (typeof x.eq.skin !== 'string') x.eq.skin = '';
    if (x.eq.skin === 'snowman') x.eq.skin = '';   /* 눈사람 스킨 제거 → 기본 외형으로 복귀 */
    x.eq.aura = !!x.eq.aura;
    if (typeof x.eq.pet !== 'string') x.eq.pet = '';
    if (typeof x.eq.turret !== 'boolean') x.eq.turret = false;
    /* 예전 저장값(l.eq.pet==='rudolph') 은 루돌프 포탑 장착으로 자동 이전 */
    if (x.eq.pet === 'rudolph') { x.eq.pet = ''; x.eq.turret = true; if (x.own) x.own.rudolph = true; }
    if (x.eq.pet !== '' && x.eq.pet !== 'santadragon') x.eq.pet = '';
    _xmasSCache = s; _xmasXCache = x;
    return x;
  }
  /* 🔮 v16.13.2 : 보유 룬 '유물처럼 쌓이면 레벨업' 개편
     - 같은 (종류+등급) 룬을 얻으면 새 카드 대신 기존 룬의 lv +1
     - 레벨 1당 룬 효과 +8% (1 + 0.08 × (lv-1))
     - v16.13.3 : 신속의 룬(쿨감) 제거 — 6종 룬 × 6등급 = 36종을 넘지 않는다 */
  var RUNE_LV_STEP = 0.08;
  var RUNE_LV_CAP = 999999;
  function runeLvOf(it) { var lv = Math.floor(Number(it && it.lv)); return (!isFinite(lv) || lv < 1) ? 1 : lv; }
  function runeVal(t, g, lv) {
    var def = RT[t]; if (!def) return 0;
    var base = def.vals[clamp(g | 0, 0, 5)];
    var v = base * (1 + RUNE_LV_STEP * (runeLvOf({ lv: lv }) - 1));
    return Math.round(v * 10) / 10;
  }
  function fmtPct(v) { var r = Math.round((Number(v) || 0) * 10) / 10; return (r % 1 === 0) ? String(r) : r.toFixed(1); }
  function runeKey(t, g) { return t + ':' + g; }
  function runeState() {
    var s = S();
    if (!s) return { seq: 0, inv: [], eq: [null, null, null, null, null, null] };
    if (!s.runes || typeof s.runes !== 'object') s.runes = {};
    var r = s.runes;
    if (typeof r.seq !== 'number' || !isFinite(r.seq)) r.seq = 0;
    if (!Array.isArray(r.inv)) r.inv = [];
    if (!Array.isArray(r.eq)) r.eq = [];
    var old = r.eq.slice();
    r.eq = [0, 1, 2, 3, 4, 5].map(function (i) { return old[i] || null; });
    /* 🔮 7종 개편 마이그레이션 : 기존 집중(치명타 확률) 룬은 마력의 룬으로 자동 변환
       🔮 v16.13.2 마이그레이션 : 쌓여 있던 같은 (종류+등급) 룬은 대표 1개로 통합하고 개수만큼 lv 합산 */
    var byKey = {}, merged = [], idMap = {};
    for (var q = 0; q < r.inv.length; q++) {
      var it = r.inv[q];
      if (!it || typeof it !== 'object' || !it.id) continue;
      if (it.t === 'cdr') continue;   /* v16.13.3 : 신속의 룬 제거 — 보유 목록에서 삭제, 장착 슬롯은 아래 idMap 매핑에서 null 처리 */
      if (it.t === 'crit' || it.t === 'critRate') it.t = 'skillDmg';
      else if (typeof RT === 'object' && RT && !RT[it.t]) it.t = 'skillDmg';
      var gg = Number(it.g); if (!isFinite(gg)) gg = 0;
      it.g = clamp(gg | 0, 0, 5);
      it.lv = runeLvOf(it);
      var k = runeKey(it.t, it.g);
      var rep = byKey[k];
      if (!rep) { byKey[k] = it; merged.push(it); rep = it; }
      else { rep.lv = Math.min(RUNE_LV_CAP, rep.lv + it.lv); }
      idMap[it.id] = rep.id;
    }
    if (merged.length !== r.inv.length) r.inv = merged;
    /* 장착 슬롯 ID 를 통합 대표 룬 ID 로 안전하게 매핑 — 같은 룬 중복 장착은 해제 */
    var used = {};
    for (var i = 0; i < 6; i++) {
      var eid = r.eq[i]; if (!eid) continue;
      var mapped = idMap[eid] || null;
      if (mapped && !used[mapped]) { r.eq[i] = mapped; used[mapped] = true; }
      else r.eq[i] = null;
    }
    return r;
  }
  /* 룬 1개 획득 — 같은 (t,g) 가 이미 있으면 lv +1 (Lv.UP), 없으면 Lv.1 신규 */
  function runeGrant(t, g) {
    var r = runeState();
    if (!RT[t]) t = 'skillDmg';
    g = clamp(Number(g) | 0, 0, 5);
    for (var i = 0; i < r.inv.length; i++) {
      var it = r.inv[i];
      if (it && it.t === t && it.g === g) {
        it.lv = Math.min(RUNE_LV_CAP, runeLvOf(it) + 1);
        return { id: it.id, t: it.t, g: it.g, lv: it.lv, up: true };
      }
    }
    r.seq++;
    var nw = { id: 'r' + r.seq, t: t, g: g, lv: 1 };
    r.inv.push(nw);
    return { id: nw.id, t: t, g: g, lv: 1, up: false };
  }
  function findShop(id) { for (var i = 0; i < XSHOP.length; i++) if (XSHOP[i].id === id) return XSHOP[i]; return null; }

  /* ══════════════════════════════════════════════════════════════════
     ① 크리스마스 스킨 — HUD/시트 눈 + 꼬마전구 가랜드 + 전장 눈발
     ══════════════════════════════════════════════════════════════════ */
  function snowPathD(width, height, seed, amp) {
    var N = Math.ceil(width / 4), pts = [];
    for (var i = 0; i <= N; i++) {
      var x = width * i / N;
      var y = height * 0.44
        + Math.sin(x * 0.043 + seed) * height * 0.20 * amp
        + Math.sin(x * 0.107 + seed * 2.3) * height * 0.16 * amp
        + Math.abs(Math.sin(x * 0.23 + seed * 3.7)) * height * 0.22 * amp;
      pts.push([x, clamp(y, 1.5, height - 0.5)]);
    }
    var d = 'M0,0 H' + width + ' L' + width + ',' + pts[N][1].toFixed(1);
    for (var j = N; j >= 0; j--) d += ' L' + pts[j][0].toFixed(1) + ',' + pts[j][1].toFixed(1);
    return d + ' Z';
  }
  function snowBankSVG(cls, height, seed, amp) {
    var d = snowPathD(432, height, seed, amp);
    var gid = 'xmGrad_' + cls;
    return '<svg class="' + cls + '" viewBox="0 0 432 ' + height + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#EDF5FE"/><stop offset="1" stop-color="#C6DAF0"/>' +
      '</linearGradient></defs>' +
      '<path d="' + d + '" fill="#7FA0C2" opacity=".55" transform="translate(0,1.7)"/>' +
      '<path d="' + d + '" fill="url(#' + gid + ')"/>' +
      '<path d="' + snowPathD(432, height * 0.62, seed + 0.7, amp * 0.7) + '" fill="#FFFFFF" opacity=".85"/>' +
      '</svg>';
  }
  var BULB_COLS = ['#FF5646', '#FFD15A', '#FFF1C4', '#FF7A4A'];
  function garlandSVG(cls, height, swags, sag, y0, perSwag) {
    var W = 432, step = W / swags, d = '', bulbs = [], s, k;
    for (s = 0; s < swags; s++) {
      var x0 = s * step, x1 = (s + 1) * step;
      var cx = (x0 + x1) / 2, cy = y0 + sag * 2;
      d += (s === 0 ? 'M' + x0 + ',' + y0 : ' L' + x0 + ',' + y0) + ' Q' + cx.toFixed(1) + ',' + cy.toFixed(1) + ' ' + x1.toFixed(1) + ',' + y0;
      for (k = 0; k < perSwag; k++) {
        var tt = (k + 0.5 + (s % 2 ? 0.12 : -0.08)) / perSwag;
        tt = clamp(tt, 0.08, 0.92);
        var bx = (1 - tt) * (1 - tt) * x0 + 2 * (1 - tt) * tt * cx + tt * tt * x1;
        var by = (1 - tt) * (1 - tt) * y0 + 2 * (1 - tt) * tt * cy + tt * tt * y0;
        bulbs.push({ x: bx, y: by, c: BULB_COLS[(s * perSwag + k) % BULB_COLS.length], ph: (s * 1.37 + k * 0.83).toFixed(2) });
      }
    }
    var html = '<svg class="' + cls + '" viewBox="0 0 432 ' + height + '" aria-hidden="true">';
    html += '<path d="' + d + '" fill="none" stroke="#14361F" stroke-width="3.2" stroke-linecap="round" opacity=".92"/>';
    html += '<path d="' + d + '" fill="none" stroke="#3E7C46" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2.5 3.2" opacity=".95"/>';
    for (var i = 0; i < bulbs.length; i++) {
      var b = bulbs[i];
      html += '<g class="xmBulb" data-ph="' + b.ph + '" opacity="1">' +
        '<line x1="' + b.x.toFixed(1) + '" y1="' + b.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + (b.y + 2.2).toFixed(1) + '" stroke="#0E0B0A" stroke-width="1"/>' +
        '<circle cx="' + b.x.toFixed(1) + '" cy="' + (b.y + 3.9).toFixed(1) + '" r="5.4" fill="' + b.c + '" opacity=".30"/>' +
        '<circle cx="' + b.x.toFixed(1) + '" cy="' + (b.y + 3.9).toFixed(1) + '" r="2.45" fill="' + b.c + '"/>' +
        '<circle cx="' + (b.x - 0.7).toFixed(1) + '" cy="' + (b.y + 3.1).toFixed(1) + '" r=".75" fill="#FFFFFF" opacity=".9"/>' +
        '</g>';
    }
    html += '</svg>';
    return html;
  }
  function hollySVG(cls, flip) {
    return '<svg class="' + cls + '" viewBox="0 0 40 26" aria-hidden="true"' + (flip ? ' style="transform:scaleX(-1)"' : '') + '>' +
      '<path d="M6,16 C2,9 7,4 12,7 C11,2 19,1 19,8 C26,4 29,10 22,14 C27,18 20,23 16,17 C12,22 5,22 6,16 Z" fill="#2F7A44" stroke="#153B24" stroke-width="1.4"/>' +
      '<path d="M8,14 C10,10 14,8 18,9 M18,9 C21,10 23,12 22,14" fill="none" stroke="#63B070" stroke-width="1" opacity=".8"/>' +
      '<circle cx="14" cy="15.5" r="2.6" fill="#E5382C" stroke="#7C140D" stroke-width="1"/>' +
      '<circle cx="19.4" cy="17.2" r="2.3" fill="#FF4A3A" stroke="#7C140D" stroke-width="1"/>' +
      '<circle cx="16.6" cy="20.2" r="2.1" fill="#D72B21" stroke="#7C140D" stroke-width="1"/>' +
      '<circle cx="13.4" cy="14.8" r=".8" fill="#FFD3CC" opacity=".9"/>' +
      '</svg>';
  }
  var BULBS = [], BULB_PH = [];
  function buildSkin() {
    var hud = $('hud'), sheet = $('sheet');
    if (hud && !hud.querySelector('.xmDecor')) {
      var d1 = document.createElement('div');
      d1.className = 'xmDecor';
      d1.innerHTML = snowBankSVG('xmSnowHud', 16, 1.3, 1.0) + garlandSVG('xmGarlandHud', 26, 4, 7.5, 3.5, 4);
      hud.insertBefore(d1, hud.firstChild);
    }
    if (sheet && !sheet.querySelector('.xmDecor')) {
      var d2 = document.createElement('div');
      d2.className = 'xmDecor';
      d2.innerHTML = snowBankSVG('xmSnowSheet', 15, 2.6, 1.0) + garlandSVG('xmGarlandSheet', 24, 3, 6.2, 3.2, 5) +
        hollySVG('xmHolly xmHollyL', false) + hollySVG('xmHolly xmHollyR', true);
      sheet.insertBefore(d2, sheet.firstChild);
    }
    BULBS = [].slice.call(document.querySelectorAll('.xmBulb'));
    BULB_PH = BULBS.map(function (b) { return parseFloat(b.getAttribute('data-ph')) || 0; });
    try {
      var ev = $('btnEvent');
      if (ev && ev.getAttribute('data-xm') !== '1') {
        ev.setAttribute('data-xm', '1');
        ev.setAttribute('aria-label', '태고의 성탄제 이벤트');
        ev.innerHTML = '🎄 이벤트<i class="dot" id="evtDot"></i>';
      }
    } catch (e) {}
  }
  /* v16.13.2 최적화 : 눈 입자 84 → 42개(앞 7 · 뒤 35), 앞/뒤 배열을 분리해 매 프레임 분기 제거 */
  var SNOW_BACK = [], SNOW_FRONT = [];
  (function () {
    for (var i = 0; i < 42; i++) {
      var front = i >= 35;
      (front ? SNOW_FRONT : SNOW_BACK).push({
        x: rnd01(i * 1.31 + 1), y: rnd01(i * 2.17 + 7),
        r: front ? (1.6 + rnd01(i * 3.3) * 1.3) : (0.75 + rnd01(i * 3.3 + 2) * 1.4),
        sp: front ? (34 + rnd01(i * 4.1) * 22) : (14 + rnd01(i * 4.1 + 5) * 26),
        sw: 5 + rnd01(i * 5.7) * 13,
        ph: rnd01(i * 6.1 + 3) * 6.283,
        al: front ? (0.16 + rnd01(i * 7.3) * 0.10) : (0.36 + rnd01(i * 7.3 + 1) * 0.36)
      });
    }
  })();
  function drawSnowLayer(ctx, V, t, front) {
    var W = V.W, H = V.H;
    var list = front ? SNOW_FRONT : SNOW_BACK;
    var H20 = H + 20;
    ctx.save();
    ctx.fillStyle = '#F6FBFF';
    for (var i = 0; i < list.length; i++) {
      var f = list[i];
      var y = ((f.y * H20 + t * f.sp) % H20) - 10;
      var x = ((f.x * W + Math.sin(t * 0.85 + f.ph) * f.sw + t * 4) % W + W) % W;
      var tw = 0.82 + 0.18 * Math.sin(t * 1.9 + f.ph * 2.1);
      ctx.globalAlpha = f.al * tw;
      ctx.beginPath(); ctx.arc(x, y, f.r, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  }

  /* drawBattle 훅 */
  X.drawBack = function (ctx, V, t) {
    var x = xmasState();
    if (x.eq && x.eq.aura) { try { drawBlizzardBack(ctx, V, t); } catch (e) {} }
    drawSnowLayer(ctx, V, t, false);
  };
  X.drawFront = function (ctx, V, t) {
    var x = xmasState();
    if (x.eq && x.eq.aura) { try { drawBlizzardFront(ctx, V, t); } catch (e) {} }
    drawSnowLayer(ctx, V, t, true);
  };
  X.drawAfterHero = function (ctx, V, t) {
    var x = xmasState(); var eq = x.eq || {};
    if (eq.skin === 'santa') { try { drawSantaSleigh(ctx, V, t); } catch (e) {} }
    if (x.own && x.own.rudolph && eq.turret) { try { drawRudolphTurret(ctx, V, t); } catch (e) {} }
    if (eq.pet === 'santadragon' && x.own && x.own.santadragon) { try { drawSantaDragon(ctx, V, t); } catch (e) {} }
  };

  /* ══════════════════════════════════════════════════════════════════
     ② 🎄 태고의 성탄제 — 교환소 (실제 S.xmas 연동)
     ══════════════════════════════════════════════════════════════════ */
  var XSHOP = [
    /* v16.12.15 : 한정 4종 총 60,000❄️ (20,000 + 16,000 + 12,000 + 12,000) + 남는 눈꽃 소비용 실속 교환 상품 */
    { id: 'santa',       ic: '🎅', img: 'art/santa_sleigh.webp', n: '🎅 썰매 산타', d: '한정 외형 · 하늘을 나는 썰매 산타 · 공격력 +8%', cost: 20000, badge: '한정',  cls: 'lim',   kind: 'skin',   lim: 1 },
    { id: 'santadragon', ic: '🐉', img: 'art/santa_dragon_a.webp', n: '🎅 산타 드래곤', d: '한정 펫 · 비행하며 함께 공격', cost: 16000, badge: '한정', cls: 'lim', kind: 'pet', lim: 1 },
    { id: 'aura',        ic: '🌨️', n: '눈보라 오라',      d: '한정 오라 · 공격력 +12%',     cost: 12000, badge: '한정',  cls: 'lim',   kind: 'aura',   lim: 1 },
    { id: 'rudolph',     ic: '🦌', n: '🦌 루돌프 포탑',   d: '한정 포탑 스킨 · 자동 포격',   cost: 12000, badge: '한정',  cls: 'lim',   kind: 'turret', lim: 1 },
    { id: 'runebox',     ic: '🔮', n: '성탄 룬 상자',     d: '눈꽃으로 룬 1개 랜덤 소환 · 무제한', cost: 1500, badge: '무제한', cls: 'unlim', kind: 'runebox', lim: 0 },
    { id: 'summon30',    ic: '⚔️', n: '무기·장신구 소환권 30회', d: '무기 15회 + 장신구 15회 즉시 소환 · 5회', cost: 3500, badge: '실속', cls: '', kind: 'summon30', lim: 5 },
    { id: 'skill10',     ic: '✨', n: '스킬 강화권 10회', d: '보유 스킬을 무작위로 10회 강화 (최대 Lv.10) · 3회', cost: 2500, badge: '실속', cls: '', kind: 'skill10', lim: 3 },
    { id: 'ticket',      ic: '🎫', n: '던전 티켓 5장',    d: '골드 던전 입장권 +5 · 3회',    cost: 400,  badge: '',        cls: '',      kind: 'ticket', lim: 3 },
    { id: 'gem',         ic: '💎', n: '다이아 10,000',    d: '눈꽃 코인으로 다이아 교환 · 5회', cost: 4000, badge: '한정 5회', cls: 'lim',   kind: 'gem',    lim: 5 },
    { id: 'cry',         ic: '🧿', n: '고대 결정 3개',    d: '고급 성장 재료 · 10회',      cost: 1500, badge: '한정 10회', cls: 'lim',  kind: 'cry',    lim: 10 }
  ];
  var EVENT_END = new Date('2026-12-31T23:59:59+09:00').getTime();
  function eventLeftTxt() {
    var d = EVENT_END - Date.now();
    if (d <= 0) return '종료';
    var day = Math.floor(d / 86400000), hr = Math.floor((d % 86400000) / 3600000);
    return 'D-' + day + ' · ' + hr + '시간';
  }
  function shopCardHTML(it) {
    var x = xmasState(), cnt = x.buy[it.id] || 0;
    var sold = it.lim > 0 && cnt >= it.lim;
    var owned = (it.kind === 'skin' || it.kind === 'aura' || it.kind === 'pet' || it.kind === 'turret') && !!x.own[it.id];
    var eq = false;
    if (it.kind === 'skin') eq = x.eq.skin === it.id;
    else if (it.kind === 'aura') eq = !!x.eq.aura;
    else if (it.kind === 'pet') eq = x.eq.pet === it.id;
    else if (it.kind === 'turret') eq = !!x.eq.turret;
    var afford = x.coins >= it.cost;
    var h = '<div class="xmEvCard ' + (it.cls || '') + (owned || (sold && it.lim > 0) ? ' sold' : '') + '" data-id="' + it.id + '">';
    if (it.badge) h += '<span class="xmEvBadge2">' + it.badge + '</span>';
    if (owned) h += '<span class="xmEvCnt">보유</span>';
    else if (it.lim > 1) h += '<span class="xmEvCnt">' + cnt + '/' + it.lim + '</span>';
    h += '<div class="xmEvIc' + (it.img ? ' pic' : '') + '">' + (it.img ? '<img src="' + it.img + '" alt="" draggable="false">' : it.ic) + '</div>' +
      '<div class="xmEvN">' + it.n + '</div>' +
      '<div class="xmEvD">' + it.d + '</div>' +
      '<div class="xmEvC"><i>❄️</i>' + comma(it.cost) + '</div>';
    if (owned) {
      h += '<button class="xmEvOwn' + (eq ? ' on' : '') + '" data-xmact="evToggle" data-id="' + it.id + '" aria-label="' + (eq ? it.n + ' 장착 해제' : it.n + ' 장착') + '">' + (eq ? '✓ 장착 중 · 해제' : '장착') + '</button>';
    } else if (sold) {
      h += '<span class="xmEvOwn">✓ 교환 완료</span>';
    } else {
      h += '<button class="xmEvBuy' + (afford ? '' : ' no') + '" data-xmact="evBuy" data-id="' + it.id + '">교환</button>';
    }
    h += '</div>';
    return h;
  }
  function evEquipLine() {
    var x = xmasState(), out = [];
    if (x.eq.skin === 'santa') out.push('🎅 썰매 산타');
    if (x.eq.aura) out.push('🌨️ 눈보라 오라');
    if (x.eq.pet === 'santadragon') out.push('🎅 산타 드래곤');
    if (x.eq.turret) out.push('🦌 루돌프 포탑');
    return out.length ? ('장착 중: ' + out.join(' · ')) : '장착 중인 성탄 아이템 없음';
  }
  function eventHTML() {
    var x = xmasState();
    var h = '';
    h += '<div class="xmEvHero">' +
      '<div class="xmEvSnowRow">' + snowBankSVG('xmEvSnow', 26, 4.1, 1.15) + '</div>' +
      '<div class="xmEvTop">' +
        '<span class="xmEvBadge">🎄</span>' +
        '<div class="xmEvTt"><b>태고의 성탄제</b><em>12월 한정 · 눈꽃 코인으로 크리스마스 보상 교환</em></div>' +
        '<span class="xmEvTchip"><b>남은 시간</b><u>⏳ ' + eventLeftTxt() + '</u></span>' +
      '</div>' +
      '<div class="xmEvCoinRow">' +
        '<div class="xmEvCoinMain"><span class="xmEvCoinIc">❄️</span><div><em>보유 눈꽃 코인</em><b id="xmEvCoin">' + comma(x.coins) + '</b></div></div>' +
        '<div class="xmEvGet">' +
          '<span>⚔️ 일반 사냥 <b>(10%) +10</b></span><span>👑 보스 처치 <b>(10%) +100</b></span>' +
        '</div>' +
      '</div>' +
      '<div class="xmEvRule"><i>❄️</i><span><b>눈꽃 코인 획득</b> — 일반 사냥 · 보스 처치에서 모아 <b>한정 보상</b>과 교환! <em style="font-style:normal;color:#9FE6FF">(' + evEquipLine() + ')</em></span></div>' +
    '</div>';
    h += '<div class="xmEvSec"><b>🛒 크리스마스 교환소</b><em>❄️ 눈꽃 코인으로 교환</em></div>';
    h += '<div class="xmEvShop">';
    XSHOP.forEach(function (it) { h += shopCardHTML(it); });
    h += '</div>';
    h += '<div class="xmEvNote">※ 눈꽃 코인은 성탄제 기간이 끝나면 소멸해요. 한정 상품은 기간 중 1회 교환!</div>';
    return h;
  }
  var XEV = X.event = { open: false, popState: null };
  function ensureEvPop() {
    var bs = $('bs'); if (!bs) return null;
    var p = $('xmEvPop');
    if (!p) { p = document.createElement('div'); p.id = 'xmEvPop'; p.className = 'xmEvPop'; bs.appendChild(p); }
    return p;
  }
  function evPop(text, dur) {
    var p = ensureEvPop(); if (!p) return;
    p.innerHTML = text;
    XEV.popState = { t0: T(), dur: dur || 1.7 };
  }
  function renderEventBody() {
    var bo = $('bsBody'); if (!bo) return;
    var st = bo.scrollTop || 0;
    bo.innerHTML = eventHTML();
    try { bo.scrollTop = st; } catch (e) {}
  }
  X.openEvent = function () {
    var c = C(); if (!c) return;
    var wrap = $('bsWrap'); if (!wrap) return;
    try { c.openSheet('🎄 태고의 성탄제', '<div id="xmEvRoot"></div>'); } catch (e) { wrap.hidden = false; }
    wrap.classList.remove('xmSheetRune');
    wrap.classList.add('xmSheetEv');
    var ti = $('bsTitle'); if (ti) ti.innerHTML = '<span class="xmEvTitle">🎄 태고의 성탄제</span>';
    var bo = $('bsBody'); if (bo) { bo.innerHTML = eventHTML(); try { bo.scrollTop = 0; } catch (e) {} }
    XEV.open = true; RU.isOpen = false;
    var p = ensureEvPop(); if (p) p.style.opacity = '0';
  };
  X.evBuy = function (id) {
    var it = findShop(id), x = xmasState(), s = S();
    if (!it || !s) return false;
    var cnt = x.buy[id] || 0;
    if (it.lim > 0 && cnt >= it.lim) { evPop('이미 교환 한도만큼 받았어요!', 1.4); return false; }
    if (x.coins < it.cost) { evPop('❄️ 눈꽃 코인이 부족해요!', 1.4); return false; }
    var popTxt = '', extraDelay = 1.9;
    /* 스킬 강화권 : 이미 모든 보유 스킬이 MAX 면 눈꽃을 차감하지 않고 안내 */
    var _cS = C(), _lvMax = _cS.SKILL_LV_MAX || 10, _skList = _cS.SKILLS || [];
    var _lvOf = function (k) { return _cS.skillLv ? _cS.skillLv(k) : clamp(Math.floor(Number(s.skill.lv[k]) || 1), 1, _lvMax); };
    if (it.kind === 'skill10') {
      var ownedIds = Object.keys(s.skill.owned || {}).filter(function (k) { return s.skill.owned[k] && _lvOf(k) < _lvMax; });
      if (!ownedIds.length) { evPop('✨ 이미 보유한 모든 스킬이 MAX 레벨이에요!', 1.6); return false; }
    }
    x.coins -= it.cost; x.buy[id] = cnt + 1;
    if (it.kind === 'skin') { x.own[id] = true; x.eq.skin = id; }
    else if (it.kind === 'aura') { x.own.aura = true; x.eq.aura = true; }
    else if (it.kind === 'pet') { x.own[id] = true; x.eq.pet = id; }
    else if (it.kind === 'turret') { x.own.rudolph = true; x.eq.turret = true; }
    else if (it.kind === 'ticket') { try { C().tickAdd('g', 5); } catch (e) {} }
    else if (it.kind === 'gem') { s.gems = (s.gems || 0) + 10000; }
    else if (it.kind === 'cry') { s.crystal = Math.max(0, Math.floor(Number(s.crystal) || 0)) + 3; }   /* 스테이지와 무관하게 고대 결정 지급 */
    else if (it.kind === 'runebox') {
      /* 🔮 성탄 룬 상자 — 눈꽃으로 룬 1개 랜덤 소환 (기존 룬 확률·등급 그대로, 중복이면 Lv.UP) */
      var o = rollOne(), gr = runeGrant(o.t, o.g);
      var rgc = RG[clamp(o.g, 0, 5)].c;
      popTxt = '🔮 <b>성탄 룬 상자</b> → <span style="color:' + rgc + ';font-weight:800">' + RG[o.g].n + ' ' + RT[o.t].n + ' Lv.' + gr.lv + '</span> (' + effectText(o.t, o.g, gr.lv) + ')' + (gr.up ? ' <b style="color:#FFD25A">★ Lv.UP!</b>' : '!') + ' <em>❄️ -' + comma(it.cost) + '</em>';
      extraDelay = 2.1;
      refreshMainPanelIfNeeded();
    }
    else if (it.kind === 'summon30') {
      /* ⚔️ 무기·장신구 소환권 30회 — 무기 15회 + 장신구 15회 즉시 소환 */
      var cS = C(), wRes = null, aRes = null;
      try { wRes = cS.summonWeapons ? cS.summonWeapons(15) : null; } catch (e) { wRes = null; }
      try { aRes = cS.summonAcc ? cS.summonAcc(15) : null; } catch (e) { aRes = null; }
      var wG = 0, aG = 0;
      try { wG = wRes ? wRes.reduce(function (n2, x2) { return n2 + (x2.isNew ? 1 : 0); }, 0) : 0; } catch (e) {}
      try { aG = aRes ? aRes.reduce(function (n2, x2) { return n2 + (x2.isNew ? 1 : 0); }, 0) : 0; } catch (e) {}
      popTxt = '⚔️ <b>무기 15회 + 장신구 15회 소환 완료!</b> <em>신규 무기 ' + wG + '종 · 신규 장신구 ' + aG + '종 · ❄️ -' + comma(it.cost) + '</em>';
      extraDelay = 2.2;
    }
    else if (it.kind === 'skill10') {
      /* ✨ 스킬 강화권 10회 — 보유 스킬 무작위 10회 레벨업 (최대 Lv.10) */
      var up = 0, names = {}, guardN = 0;
      while (up < 10 && guardN++ < 200) {
        var cand = Object.keys(s.skill.owned || {}).filter(function (k) { return s.skill.owned[k] && _lvOf(k) < _lvMax; });
        if (!cand.length) break;
        var pickId = cand[Math.floor(Math.random() * cand.length)];
        var cur = clamp(Math.floor(Number(s.skill.lv[pickId]) || 1), 1, _lvMax);
        s.skill.lv[pickId] = Math.min(_lvMax, cur + 1);
        up++; names[pickId] = (names[pickId] || 0) + 1;
      }
      var nameTxt = Object.keys(names).map(function (k) {
        var sk = _skList.find(function (q) { return q.id === k; });
        return (sk ? sk.name : k) + ' +' + names[k];
      }).join(' · ');
      popTxt = '✨ <b>스킬 강화권 ' + up + '회 적용!</b> <em>' + (nameTxt || '강화 가능한 스킬 없음') + ' · ❄️ -' + comma(it.cost) + '</em>';
      extraDelay = 2.2;
    }
    try { C().recalc(); C().save(); C().updateHUD(); } catch (e) {}
    renderEventBody();
    evPop(popTxt || ('🎁 <b>' + it.n + '</b> 교환 완료! <em>❄️ -' + comma(it.cost) + '</em>'), extraDelay);
    return true;
  };
  X.evToggle = function (id) {
    var x = xmasState();
    if (!x.own[id]) return false;
    if (id === 'santa') x.eq.skin = (x.eq.skin === id) ? '' : id;
    else if (id === 'aura') x.eq.aura = !x.eq.aura;
    else if (id === 'santadragon') x.eq.pet = (x.eq.pet === id) ? '' : id;
    else if (id === 'rudolph') x.eq.turret = !x.eq.turret;
    else return false;
    try { C().recalc(); C().save(); C().updateHUD(); } catch (e) {}
    renderEventBody();
    var nowOn = id === 'aura' ? !!x.eq.aura : (id === 'santadragon' ? x.eq.pet === 'santadragon' : (id === 'rudolph' ? !!x.eq.turret : x.eq.skin === id));
    var nm = findShop(id) ? findShop(id).n : id;
    evPop((nowOn ? '✨ <b>' : '↩️ <b>') + nm + (nowOn ? '</b> 장착!' : '</b> 장착 해제 · 기본 상태로 복귀'), 1.5);
    return true;
  };

  /* ══════════════════════════════════════════════════════════════════
     ②-b 눈꽃 코인 드랍 — 일반 사냥 10% +1 · 스테이지 보스 10% +10
     ══════════════════════════════════════════════════════════════════ */
  function rr(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  function addSnow(n) {
    var x = xmasState();
    x.coins = Math.max(0, Math.round((Number(x.coins) || 0) + n));
    try { C().save(); } catch (e) {}
    var el = $('xmEvCoin'); if (el && XEV.open) el.textContent = comma(x.coins);
    return x.coins;
  }
  var XMAS_DROP_MON = 0.10, XMAS_DROP_BOSS = 0.10;
  var XMAS_SNOW_MON = 10, XMAS_SNOW_BOSS = 100;   /* v16.13.0 밸런스 : 10% 확률 유지 · 실제 획득량 상향 (일반 +10 · 보스 +100) — 6만❄️ 한정 4종을 10일 이벤트 기간 안에 노려볼 수 있게 */
  X.onMonsterKill = function (m) {
    var s = S(); if (!s) return;
    if (Math.random() >= XMAS_DROP_MON) return;
    addSnow(XMAS_SNOW_MON);
    try { var c = C(); c.addText(m.x, c.V.GY - 74 * c.V.S * (m.scale || 1), '❄️+' + XMAS_SNOW_MON, false, '#BFE9FF', 'heal'); } catch (e) {}
  };
  X.onBossKill = function (m) {
    var s = S(); if (!s) return;
    if (Math.random() >= XMAS_DROP_BOSS) return;
    addSnow(XMAS_SNOW_BOSS);
    try { var c = C(); c.addText(c.V.W * .5, c.V.GY - 120 * c.V.S, '❄️+' + XMAS_SNOW_BOSS, false, '#BFE9FF', 'heal'); } catch (e) {}
  };

  /* ══════════════════════════════════════════════════════════════════
     ❄️ 눈보라 오라 — 바닥 얼음 마법진 · 눈보라 소용돌이 · 얼음 결정 파편 · 서리 안개
     ══════════════════════════════════════════════════════════════════ */
  /* v16.13.2 최적화 : 매 프레임 만들던 PASSES·점 배열을 상수/재사용 버퍼로 이동 (객체 할당 0) */
  var BLIZZ_PASSES = [
    { w: 9.0, a: 0.17, c: '110,190,255' },
    { w: 4.6, a: 0.44, c: '170,230,255' },
    { w: 1.6, a: 0.95, c: '246,252,255' }
  ];
  var BLIZZ_N = 20;
  var BLIZZ_PX = new Float32Array(4 * (BLIZZ_N + 1));
  var BLIZZ_PY = new Float32Array(4 * (BLIZZ_N + 1));
  var BLIZZ_PU = new Float32Array(4 * (BLIZZ_N + 1));
  var BLIZZ_HX = new Float32Array(6), BLIZZ_HY = new Float32Array(6);
  function drawBlizzardVortex(ctx, V, t, strandOff, alphaMul) {
    var sc = V.S, N = BLIZZ_N;
    ctx.lineCap = 'round';
    for (var s = 0; s < 4; s++) {
      var k = s + strandOff * 0.37;
      var base = t * 1.7 + k * 1.5708;
      var off = s * (N + 1);
      var radMul = sc * (0.93 + 0.07 * Math.sin(t * 2.2 + k));
      for (var i = 0; i <= N; i++) {
        var u = i / N;
        var ang = base + u * 3.10;
        var rad = (50 - 16 * u) * radMul;
        BLIZZ_PX[off + i] = V.PX + Math.cos(ang) * rad;
        BLIZZ_PY[off + i] = V.GY - (6 + u * 132) * sc + Math.sin(ang) * rad * 0.30;
        BLIZZ_PU[off + i] = u;
      }
      for (var ps = 0; ps < BLIZZ_PASSES.length; ps++) {
        var P = BLIZZ_PASSES[ps];
        for (var j = 0; j < N; j++) {
          var u2 = (BLIZZ_PU[off + j] + BLIZZ_PU[off + j + 1]) * 0.5;
          var al = Math.sin(Math.PI * Math.min(1, u2 * 1.05)) * P.a * alphaMul;
          if (al < 0.012) continue;
          ctx.strokeStyle = 'rgba(' + P.c + ',' + Math.min(1, al).toFixed(3) + ')';
          ctx.lineWidth = P.w * (1 - 0.50 * u2) * sc;
          ctx.beginPath(); ctx.moveTo(BLIZZ_PX[off + j], BLIZZ_PY[off + j]); ctx.lineTo(BLIZZ_PX[off + j + 1], BLIZZ_PY[off + j + 1]); ctx.stroke();
        }
      }
    }
  }
  function drawBlizzardBack(ctx, V, t) {
    var sc = V.S, cx = V.PX + 2 * sc, gy = V.GY + 1 * sc;
    var R = 60 * sc;
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    /* ① 바닥에 회전하는 푸른 얼음 서리 마법진 (이중 링 + 글로우) */
    ctx.save();
    ctx.translate(cx, gy);
    ctx.scale(1, 0.36);
    var gg = ctx.createRadialGradient(0, 0, R * 0.08, 0, 0, R * 1.20);
    gg.addColorStop(0, 'rgba(165,232,255,.32)');
    gg.addColorStop(.45, 'rgba(90,180,255,.18)');
    gg.addColorStop(.82, 'rgba(60,130,255,.06)');
    gg.addColorStop(1, 'rgba(60,130,255,0)');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.20, 0, 6.2832); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    var pulse = 1 + 0.022 * Math.sin(t * 3.1);
    var r1 = R * pulse, r2 = R * (2 - pulse) * 0.80;
    ctx.shadowColor = 'rgba(120,210,255,.95)'; ctx.shadowBlur = 10 * sc;
    ctx.strokeStyle = 'rgba(178,236,255,.95)'; ctx.lineWidth = 2.1 * sc;
    ctx.beginPath(); ctx.arc(0, 0, r1, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = 'rgba(110,196,255,.76)'; ctx.lineWidth = 1.35 * sc;
    ctx.beginPath(); ctx.arc(0, 0, r2, 0, 6.2832); ctx.stroke();
    ctx.shadowBlur = 0;
    /* 회전하는 눈금 + 여덟 방향 얼음 결정 룬 */
    ctx.save(); ctx.rotate(t * 0.42);
    ctx.strokeStyle = 'rgba(214,246,255,.85)'; ctx.lineWidth = 1.2 * sc;
    for (var i = 0; i < 24; i++) {
      var a = i * 6.2832 / 24, long = (i % 3) === 0;
      var ra = R * (long ? 0.885 : 0.918), rb = R * 0.968;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * ra, Math.sin(a) * ra);
      ctx.lineTo(Math.cos(a) * rb, Math.sin(a) * rb); ctx.stroke();
    }
    for (var j = 0; j < 8; j++) {
      var aj = j * 6.2832 / 8 + 0.3927;
      ctx.save(); ctx.translate(Math.cos(aj) * R * 0.848, Math.sin(aj) * R * 0.848); ctx.rotate(aj + 1.5708);
      var s = 2.9 * sc;
      ctx.fillStyle = 'rgba(222,248,255,.96)';
      ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.lineTo(s * 0.72, 0); ctx.lineTo(0, s * 1.5); ctx.lineTo(-s * 0.72, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    /* 안쪽 역회전 마법진 — 6각 별 + 결정 축 (점 배열은 BLIZZ_HX/HY 재사용) */
    ctx.save(); ctx.rotate(-t * 0.62);
    ctx.strokeStyle = 'rgba(144,222,255,.78)'; ctx.lineWidth = 1.5 * sc;
    var rr = R * 0.60;
    for (var h = 0; h < 6; h++) { var ah = h * 1.0472; BLIZZ_HX[h] = Math.cos(ah) * rr * pulse; BLIZZ_HY[h] = Math.sin(ah) * rr * pulse; }
    ctx.beginPath();
    for (var h2 = 0; h2 < 6; h2++) { var hq = (h2 + 2) % 6; ctx.moveTo(BLIZZ_HX[h2], BLIZZ_HY[h2]); ctx.lineTo(BLIZZ_HX[hq], BLIZZ_HY[hq]); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(210,244,255,.62)'; ctx.lineWidth = 1.15 * sc;
    for (var h3 = 0; h3 < 6; h3++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(BLIZZ_HX[h3], BLIZZ_HY[h3]); ctx.stroke(); }
    for (var h4 = 0; h4 < 6; h4++) {
      var ah2 = h4 * 1.0472 + 0.5236;
      ctx.beginPath(); ctx.arc(Math.cos(ah2) * R * 0.36, Math.sin(ah2) * R * 0.36, 2.1 * sc, 0, 6.2832);
      ctx.fillStyle = 'rgba(226,248,255,.92)'; ctx.fill();
    }
    ctx.restore();
    /* 중심 냉기 */
    var cg = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.52);
    cg.addColorStop(0, 'rgba(200,240,255,.20)'); cg.addColorStop(1, 'rgba(120,200,255,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, R * 0.52, 0, 6.2832); ctx.fill();
    ctx.restore();   /* 마법진 좌표계 끝 */

    /* ② 전사 뒤를 감싸는 은은한 푸른 냉기 글로우 */
    ctx.globalCompositeOperation = 'lighter';
    var ag = ctx.createRadialGradient(V.PX, V.GY - 62 * sc, 4 * sc, V.PX, V.GY - 62 * sc, 62 * sc);
    ag.addColorStop(0, 'rgba(150,220,255,.16)'); ag.addColorStop(.55, 'rgba(90,170,255,.07)'); ag.addColorStop(1, 'rgba(90,170,255,0)');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(V.PX, V.GY - 62 * sc, 62 * sc, 0, 6.2832); ctx.fill();

    /* ③ 상승·회전하는 눈보라 소용돌이 (뒤쪽 리본 2벌) */
    drawBlizzardVortex(ctx, V, t, 0, 1.0);
    drawBlizzardVortex(ctx, V, t, 1.6, 0.62);

    /* ④ 서리 안개 — 바닥 주위로 낮게 흐른다 */
    for (var m = 0; m < 6; m++) {
      var mp = ((t * 0.22 + m / 6) % 1 + 1) % 1;
      var ma = m * 1.0472 + t * 0.55;
      var mx = cx + Math.cos(ma) * (42 + 10 * Math.sin(m * 1.7)) * sc;
      var my = gy - (2 + 12 * mp) * sc + Math.sin(ma) * 8 * sc;
      var mg = ctx.createRadialGradient(mx, my, 1, mx, my, 25 * sc);
      var mAl = Math.sin(Math.PI * mp) * 0.20;
      mg.addColorStop(0, 'rgba(214,240,255,' + mAl.toFixed(3) + ')'); mg.addColorStop(1, 'rgba(150,210,255,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(mx, my, 27 * sc, 11 * sc, 0, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  }
  /* 앞 레이어 — 얇은 소용돌이 한 줄기 + 반짝이는 얼음 결정 파편/눈꽃 (데미지 숫자·전사 얼굴은 가리지 않게) */
  function drawBlizzardFront(ctx, V, t) {
    var sc = V.S;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    drawBlizzardVortex(ctx, V, t, 2.6, 0.42);
    for (var i = 0; i < 16; i++) {
      var seed = i * 1.31 + 0.7;
      var p = ((t * (0.34 + (i % 4) * 0.05) + rnd01(seed)) % 1 + 1) % 1;
      var ang = seed * 2.3 + t * (1.2 + (i % 3) * 0.25) + p * 1.6;
      var rad = (31 + 16 * rnd01(seed + 5.1)) * (1 - 0.42 * p) * sc;
      var x = V.PX + Math.cos(ang) * rad;
      var y = V.GY - (10 + p * 142) * sc + Math.sin(ang) * rad * 0.22;
      var a = Math.sin(Math.PI * p) * (i < 5 ? 0.95 : 0.72);
      var sz = (i < 5 ? 5.6 : 3.9) * sc * (0.78 + 0.4 * rnd01(seed + 9.3));
      if (i < 5) {
        var pg = ctx.createRadialGradient(x, y, 0, x, y, sz * 2.6);
        pg.addColorStop(0, 'rgba(200,240,255,' + (a * 0.42).toFixed(3) + ')'); pg.addColorStop(1, 'rgba(120,200,255,0)');
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(x, y, sz * 2.6, 0, 6.2832); ctx.fill();
      }
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang * 0.7 + i);
      if (i % 3 === 0) {
        /* 6각 눈꽃 */
        ctx.strokeStyle = 'rgba(232,252,255,' + a.toFixed(3) + ')'; ctx.lineWidth = Math.max(1.2, 1.15 * sc);
        for (var f = 0; f < 3; f++) {
          ctx.rotate(1.0472);
          ctx.beginPath(); ctx.moveTo(0, -sz); ctx.lineTo(0, sz); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, -sz * 0.55); ctx.lineTo(sz * 0.34, -sz * 0.8);
          ctx.moveTo(0, -sz * 0.55); ctx.lineTo(-sz * 0.34, -sz * 0.8); ctx.stroke();
        }
      } else {
        /* 얼음 결정 파편 (마름모) */
        var ig = ctx.createLinearGradient(0, -sz * 1.5, 0, sz * 1.5);
        ig.addColorStop(0, 'rgba(255,255,255,' + Math.min(1, a * 1.2).toFixed(3) + ')');
        ig.addColorStop(.5, 'rgba(150,225,255,' + a.toFixed(3) + ')');
        ig.addColorStop(1, 'rgba(70,150,255,' + (a * 0.85).toFixed(3) + ')');
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.moveTo(0, -sz * 1.5); ctx.lineTo(sz * 0.62, 0); ctx.lineTo(0, sz * 1.5); ctx.lineTo(-sz * 0.62, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(240,252,255,' + (a * 0.95).toFixed(3) + ')'; ctx.lineWidth = Math.max(1.0, 0.7 * sc); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  /* ══════════════════════════════════════════════════════════════════
     🎅 썰매 산타 — 전사 왼쪽 위 하늘을 둥실둥실 날아다니는
     「루돌프가 끄는 썰매 + 산타할아버지」 (전사 몸/투구/날개와 겹치지 않는 공중 연출)
     · 기존 산타 모자·망토 오버레이(HEADFIX)는 완전히 제거
     ══════════════════════════════════════════════════════════════════ */
  var SL_IMG = null, SL_ASP = 400 / 680;
  function slImg() {
    if (!SL_IMG) { try { SL_IMG = new Image(); SL_IMG.src = 'art/santa_sleigh.webp'; } catch (e) { SL_IMG = null; } }
    return SL_IMG;
  }
  function slLayout(V, opt) {
    opt = opt || {};
    var sc = V.S || 1;
    var top = (opt.top !== undefined) ? opt.top : ((V.BT || 0) + 3);
    var gy = V.GY || (top + 300);
    var heroTop = gy - 150 * sc;               /* 전사 투구 꼭대기 */
    var gap = heroTop - top;
    /* 서랍이 열려 하늘이 좁을 때(전사 위 틈 < 46px) : 전사 왼쪽 위 빈 공중으로 비켜서 배치 */
    if (gap < 46 && !opt.noChip) {
      var maxW = Math.max(50, V.PX - 34 * sc - 8);
      var lw = Math.min(clamp(166 * sc, 72, 150), maxW);
      var lh = lw * SL_ASP;
      var lt = top;
      if (sdActive()) {
        var lcY = null; try { if (C().petChipY) lcY = C().petChipY(); } catch (e) {}
        if (lcY !== null) lt = Math.max(lt, lcY + 20 + 3);
      }
      var lb = gy - 68 * sc;                   /* 캠프·포탑 머리 위까지 */
      if (lb - lt < lh) { lh = Math.max(26, lb - lt); lw = lh / SL_ASP; }
      /* v16.12.16 : 살짝 아래(0.18 → 0.34)로 내리되 캠프·포탑 머리선(lb) 위는 유지 */
      var lcy = lt + lh * 0.5 + Math.max(0, (lb - lt - lh)) * 0.34;
      lcy = Math.min(lcy + 3 * sc, lb - lh * 0.5);
      return { x: 6 + lw * 0.5, y: lcy, w: lw, h: lh, sc: sc, tilt: 0 };
    }
    var wPx = clamp(166 * sc, 72, 150);
    var hPx = wPx * SL_ASP;
    if (gap < hPx + 4) {                       /* 하늘 칸이 좁으면 썰매를 살짝 줄여서 들어간다 */
      hPx = Math.max(34, gap - 4);
      wPx = hPx / SL_ASP;
    }
    /* v16.12.16 : 하늘 위로 살짝 아래(0.20 → 0.36) — 전사 투구·날개 위 여유는 남긴다 */
    var cy = (gap >= hPx + 4)
      ? (top + hPx * 0.5 + Math.max(0, gap - hPx) * 0.36)
      : (top + hPx * 0.5);
    cy = Math.min(cy + 5 * sc, heroTop - hPx * 0.5 - 3 * sc);
    var cx = clamp(V.PX - wPx * 0.62, 6 + wPx * 0.5, Math.max(6 + wPx * 0.5, V.PX - wPx * 0.5 - 6));
    /* 🎅 산타 드래곤 이름 칩(왼쪽 위)과 겹치면 그 아래로 비켜 준다 */
    if (!opt.noChip && sdActive()) {
      var chipY = null; try { if (C().petChipY) chipY = C().petChipY(); } catch (e) {}
      if (chipY !== null) {
        var chipTop = chipY, chipBot = chipY + 20, chipRight = 10 + Math.min(150, V.W * 0.40);
        if (cy + hPx * 0.5 > chipTop && cy - hPx * 0.5 < chipBot && cx - wPx * 0.5 < chipRight) {
          var cy2 = chipBot + hPx * 0.5 + 4;
          if (cy2 + hPx * 0.5 < heroTop - 2) cy = cy2;
          else cx = Math.min(V.W - 6 - wPx * 0.5, Math.max(cx, chipRight + wPx * 0.5 + 4));
        }
      }
    }
    return { x: cx, y: cy, w: wPx, h: hPx, sc: sc, tilt: 0 };
  }
  function drawSleighFx(ctx, cx, cy, w, t, tilt, front) {
    var cs = Math.cos(tilt), sn = Math.sin(tilt);
    function lp(lx, ly) { return [cx + (lx * cs - ly * sn) * w, cy + (lx * sn + ly * cs) * w]; }
    var i, seed, p, a, sz, q;
    /* v16.12.16 : 이랴이랴 2박자 — 뒷발 별빛 먼지·고삐 당김 반짝임·뒤로 흐르는 별빛 잔상 */
    var beatK = Math.max(0, Math.sin(t * 5.4));
    if (!front) {
      for (var sk = 0; sk < 4; sk++) {
        var sph = ((t * 2.7 + sk * 0.25) % 1 + 1) % 1;
        var hq = lp(0.13 + sk * 0.055 - sph * (0.14 + sk * 0.02), 0.175 + (sk % 2) * 0.02 + Math.sin(Math.PI * sph) * 0.05 - sph * 0.02);
        var ha = Math.sin(Math.PI * sph) * 0.58;
        if (ha < 0.02) continue;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ha;
        ctx.strokeStyle = (sk % 2) ? 'rgba(255,236,190,.95)' : 'rgba(232,248,255,.95)';
        ctx.lineWidth = Math.max(1.1, w * 0.007); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(hq[0], hq[1]); ctx.lineTo(hq[0] - w * 0.055 * (1 - sph * 0.4), hq[1] - w * 0.018); ctx.stroke();
        ctx.restore();
      }
      for (var ks = 0; ks < 3; ks++) {
        var kp = ((t * 1.15 + ks * 0.33) % 1 + 1) % 1;
        var ky = -0.10 + ks * 0.10 + Math.sin(t * 2.1 + ks) * 0.012;
        var kq = lp(-0.30 - kp * 0.24, ky);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(Math.PI * kp) * 0.36;
        ctx.strokeStyle = ks === 1 ? '#FFF3CF' : '#CDEBFF'; ctx.lineWidth = Math.max(1.2, w * (0.008 - ks * 0.001)); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(kq[0], kq[1]); ctx.lineTo(kq[0] - w * 0.10, kq[1] + w * 0.012); ctx.stroke();
        ctx.restore();
      }
    }
    if (front) {
      var rq = lp(0.045 + 0.012 * beatK, -0.085 - 0.010 * beatK);
      var ra = 0.35 + 0.45 * beatK;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      var rg2 = ctx.createRadialGradient(rq[0], rq[1], 0, rq[0], rq[1], w * 0.038);
      rg2.addColorStop(0, 'rgba(255,248,210,' + (0.65 * ra).toFixed(3) + ')');
      rg2.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = rg2; ctx.beginPath(); ctx.arc(rq[0], rq[1], w * 0.038, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
    if (front) {
      /* 빨간 코 반짝임 (루돌프 코 위치) */
      var nq = lp(0.425, -0.040);
      var np = 0.72 + 0.28 * Math.sin(t * 5.2);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      var ng = ctx.createRadialGradient(nq[0], nq[1], 0, nq[0], nq[1], w * 0.075 * (0.85 + 0.25 * np));
      ng.addColorStop(0, 'rgba(255,240,220,' + (0.8 * np).toFixed(3) + ')');
      ng.addColorStop(.35, 'rgba(255,110,90,' + (0.62 * np).toFixed(3) + ')');
      ng.addColorStop(1, 'rgba(255,60,40,0)');
      ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(nq[0], nq[1], w * 0.075 * (0.85 + 0.25 * np), 0, 6.2832); ctx.fill();
      ctx.restore();
    }
    for (i = 0; i < 14; i++) {
      var isFront = (i % 2 === 0);
      if (isFront !== front) continue;
      seed = i * 1.37 + 0.31;
      var sp = 0.40 + (i % 4) * 0.07;
      p = ((t * sp + rnd01(seed)) % 1 + 1) % 1;
      /* 썰매 뒤쪽에서 왼쪽 아래로 흩날리며 사라진다 */
      var lx = -0.28 - p * (0.58 + 0.26 * rnd01(seed + 1.7));
      var ly = 0.02 + (rnd01(seed + 3.1) - 0.38) * 0.46 + p * 0.30 - Math.sin(Math.PI * p) * 0.13;
      q = lp(lx, ly);
      a = Math.sin(Math.PI * Math.min(1, p * 1.04)) * (front ? 0.95 : 0.82);
      if (a < 0.02) continue;
      sz = Math.max(1.3, w * (front ? 0.021 : 0.017) * (0.72 + 0.55 * rnd01(seed + 5.3))) * (1 - p * 0.36);
      if (i % 4 === 0) {
        /* 반짝이는 4각 별 */
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
        ctx.translate(q[0], q[1]); ctx.rotate(t * 1.1 + i);
        ctx.fillStyle = (i % 8 === 0) ? '#FFF7D8' : '#FFE3A0';
        ctx.beginPath();
        ctx.moveTo(0, -sz * 2.1); ctx.quadraticCurveTo(sz * 0.22, -sz * 0.22, sz * 2.1, 0);
        ctx.quadraticCurveTo(sz * 0.22, sz * 0.22, 0, sz * 2.1);
        ctx.quadraticCurveTo(-sz * 0.22, sz * 0.22, -sz * 2.1, 0);
        ctx.quadraticCurveTo(-sz * 0.22, -sz * 0.22, 0, -sz * 2.1);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      } else if (i % 4 === 1) {
        /* 6각 눈꽃 */
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.translate(q[0], q[1]); ctx.rotate(t * 1.3 + i * 0.7);
        ctx.strokeStyle = 'rgba(232,248,255,' + a.toFixed(3) + ')';
        ctx.lineWidth = Math.max(0.9, sz * 0.30); ctx.lineCap = 'round';
        for (var f = 0; f < 3; f++) {
          ctx.rotate(1.0472);
          ctx.beginPath(); ctx.moveTo(0, -sz * 1.25); ctx.lineTo(0, sz * 1.25); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, -sz * 0.62); ctx.lineTo(sz * 0.42, -sz * 0.95);
          ctx.moveTo(0, -sz * 0.62); ctx.lineTo(-sz * 0.42, -sz * 0.95);
          ctx.stroke();
        }
        ctx.restore();
      } else if (i % 4 === 2) {
        /* 작은 선물 상자 */
        ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.15);
        ctx.translate(q[0], q[1]); ctx.rotate(Math.sin(t * 2.6 + i) * 0.5 + (i % 2 ? 0.3 : -0.25));
        var bw = sz * 1.85, bh = sz * 1.6;
        ctx.fillStyle = (i % 8 === 2) ? '#E23A30' : '#2E9A6A';
        ctx.strokeStyle = '#3A1408'; ctx.lineWidth = Math.max(0.9, sz * 0.28); ctx.lineJoin = 'round';
        rr(ctx, -bw / 2, -bh / 2, bw, bh, sz * 0.24); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFD24A';
        ctx.fillRect(-bw * 0.11, -bh / 2, bw * 0.22, bh);
        ctx.fillRect(-bw / 2, -bh * 0.09, bw, bh * 0.20);
        ctx.beginPath(); ctx.ellipse(-bw * 0.20, -bh * 0.58, bw * 0.20, bh * 0.15, -0.5, 0, 6.2832); ctx.fill();
        ctx.beginPath(); ctx.ellipse(bw * 0.20, -bh * 0.58, bw * 0.20, bh * 0.15, 0.5, 0, 6.2832); ctx.fill();
        ctx.restore();
      } else {
        /* 금빛 가루 */
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * 0.9; ctx.fillStyle = (i % 3 === 0) ? '#FFFFFF' : '#FFE9B0';
        ctx.beginPath(); ctx.arc(q[0], q[1], sz * 0.9, 0, 6.2832); ctx.fill();
        ctx.restore();
      }
    }
  }
  function drawSantaSleigh(ctx, V, t, opt) {
    var im = slImg(); if (!im) return;
    var L = slLayout(V, opt || {});
    /* v16.12.16 : 이랴이랴 — 2박자 뜀뛰기 바운스 + 앞뒤 틸트/스웨이 + 통통 튀는 스쿼시 */
    var bt = t * 5.4;
    var beat = Math.abs(Math.sin(bt));
    var hop = Math.pow(beat, 0.85) * 8.4 * L.sc;
    var bob = Math.sin(t * 1.7) * 2.6 * L.sc + hop - 2.8 * L.sc;
    var surge = Math.sin(bt * 2 + 0.4) * 4.2 * L.sc;
    var drift = Math.sin(t * 0.85) * 3.2 * L.sc + surge;
    var tilt = Math.sin(bt + 0.5) * 0.088 + Math.sin(t * 1.7 + 0.5) * 0.028;
    var cx = L.x + drift, cy = L.y + bob;
    var w = L.w, h = L.h;
    ctx.save();
    /* 부드러운 뒤 광휘 */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var gl = ctx.createRadialGradient(cx, cy, 2, cx, cy, w * 0.82);
    gl.addColorStop(0, 'rgba(255,228,164,.26)');
    gl.addColorStop(.55, 'rgba(255,172,92,.11)');
    gl.addColorStop(1, 'rgba(255,150,80,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, w * 0.82, 0, 6.2832); ctx.fill();
    ctx.restore();
    /* 뒤 레이어 : 흩날리는 별·눈꽃·선물 + 이랴이랴 잔상 */
    drawSleighFx(ctx, cx, cy, w, t, tilt, false);
    /* 🛷 썰매 + 루돌프 + 산타할아버지 */
    if (im.complete && (im.naturalWidth || im.width)) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      var sq2 = 0.022 * Math.sin(bt);
      ctx.scale(1 + sq2, 1 - sq2);
      ctx.drawImage(im, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
    /* 앞 레이어 : 반짝임 + 빨간 코 + 고삐 반짝 */
    drawSleighFx(ctx, cx, cy, w, t, tilt, true);
    ctx.restore();
  }

  X._sleighLayout = function (V, opt) { return slLayout(V, opt || {}); };
  X.heroHidden = function () { return false; };
  X.drawDungeonSkin = function (ctx, V, t) {
    var x = xmasState();
    if (x && x.eq && x.eq.skin === 'santa') { try { drawSantaSleigh(ctx, V, t, { top: 58, noChip: true }); } catch (e) {} }
  };

  /* ══════════════════════════════════════════════════════════════════
     🎅 산타 드래곤 — 한정 펫 (5단계 비행 드래곤 펫 시스템의 특별 외형)
     · 전장을 날아다니며 주기적으로 얼음 불꽃/선물 구슬을 쏘아 실제 피해
     ══════════════════════════════════════════════════════════════════ */
  var SD_IMG = {}, SD_ATLAS_IMG = null;
  /* v16.12.16 : 산타 드래곤 1~5단계 진화 외형 연동 —
     1·2단계는 기존 산타 드래곤 스프라이트, 3·4·5단계는 images --edit으로 산타 모자·빨간 목도리·방울을
     원화 그림체 그대로 입힌 art/santa_dragon_atlas.webp(2열 × 3행)에서 잘라 쓴다. (도형 오버레이 제거) */
  var SD_META = {
    3: { a: [0, 0, 640, 573], b: [640, 0, 640, 573] },
    4: { a: [0, 573, 640, 601], b: [640, 573, 640, 601] },
    5: { a: [0, 1174, 640, 622], b: [640, 1174, 640, 622] }
  };
  function sdImg(f) {
    if (SD_IMG[f]) return SD_IMG[f];
    try { var im = new Image(); im.src = 'art/santa_dragon_' + f + '.webp'; SD_IMG[f] = im; return im; } catch (e) { return null; }
  }
  function sdAtlas() {
    if (SD_ATLAS_IMG) return SD_ATLAS_IMG;
    try { var im = new Image(); im.src = 'art/santa_dragon_atlas.webp'; SD_ATLAS_IMG = im; return im; } catch (e) { return null; }
  }
  var SDT = { flap: 0, cd: 1.0, shots: [], bursts: [], pending: [], beams: [], meteors: [], fired: 0 };
  function sdActive() { var x = xmasState(); return !!(x && x.eq && x.eq.pet === 'santadragon' && x.own && x.own.santadragon); }
  X.petOverride = function () { return sdActive(); };   /* 장착 시 기본 드래곤 펫 대신 산타 드래곤이 난다 */
  function sdStageInfo() {
    var c = C(), st = 1, lv = 1, unlocked = false;
    try { unlocked = (Math.floor(Number(S().reborn && S().reborn.n) || 0) >= 8); } catch (e) {}
    try { if (unlocked && c && c.petState) { lv = c.petLv(); st = c.petStage(); } } catch (e) {}
    return { unlocked: unlocked, st: unlocked ? clamp(st, 1, 5) : 1, lv: unlocked ? lv : 1 };
  }
  var SD_DEF = [
    { h: 86,  bob: 4.0, gy: 168, ax: 52, hz: 4.6 },
    { h: 102, bob: 5.0, gy: 182, ax: 54, hz: 4.2 },
    { h: 124, bob: 6.0, gy: 194, ax: 58, hz: 3.8 },
    { h: 142, bob: 7.0, gy: 204, ax: 54, hz: 3.4 },
    { h: 160, bob: 8.0, gy: 212, ax: 38, hz: 3.0 }
  ];
  var SD_NAMES = ['', '해츨링', '유년기', '성체', '패왕', '성룡'];
  /* 단계별 스킬 : 1~2 구슬 · 3 화염 브레스(전체) · 4 메테오(3연타 전체) · 5 초열 브레스(2연타 전체) */
  var SD_SKILL = [null,
    { cd: 2.6, mul: 3.5, hits: 1, all: false, kind: 'ball' },
    { cd: 2.4, mul: 2.4, hits: 2, all: false, kind: 'ball' },
    { cd: 2.2, mul: 3.4, hits: 1, all: true,  kind: 'breath' },
    { cd: 2.0, mul: 2.8, hits: 3, all: true,  kind: 'meteor' },
    { cd: 1.8, mul: 4.8, hits: 2, all: true,  kind: 'super' }
  ];
  function sdGeom(V) {
    var info = sdStageInfo(), def = SD_DEF[info.st - 1] || SD_DEF[0];
    return { info: info, def: def };
  }
  function sdBasePose(V, t) {
    var G0 = sdGeom(V), def = G0.def, sc = V.S, info = G0.info;
    var fp = SDT.flap - Math.floor(SDT.flap);
    var bob = -Math.cos(2 * Math.PI * fp) * def.bob * sc + Math.sin(t * 2.25) * 7 * sc;
    var cx = V.PX + def.ax * sc + Math.sin(t * 1.45) * 3.0 * sc;
    var cy = V.GY - def.gy * sc + bob;
    var hpx = def.h * sc;
    var asp = info.st === 3 ? (640 / 573) : (info.st === 4 ? (640 / 601) : (info.st === 5 ? (640 / 622) : (fp < 0.5 ? (338 / 340) : (303 / 340))));
    return { G0: G0, info: info, def: def, sc: sc, fp: fp, cx: cx, cy: cy, hpx: hpx, wpx: hpx * asp };
  }
  function sdMouth(V, t) {
    var p = sdBasePose(V, t), st = p.info.st;
    var uv = st === 3 ? [0.50, 0.365] : (st === 4 ? [0.775, 0.395] : [0.825, 0.445]);
    return { x: p.cx - p.wpx / 2 + uv[0] * p.wpx, y: p.cy - p.hpx / 2 + uv[1] * p.hpx, cx: p.cx, cy: p.cy, w: p.wpx, h: p.hpx };
  }
  function sdRr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function sdDrawShots(ctx, V, t) {
    var sc = V.S;
    /* ③④⑤단계 브레스/초열 브레스 줄기 */
    for (var bm = 0; bm < SDT.beams.length; bm++) {
      var b = SDT.beams[bm], bk = clamp(b.t / b.dur, 0, 1), ben = Math.sin(Math.PI * Math.min(1, bk * 1.08));
      if (b.kind === 'breath' || b.kind === 'super') {
        var bx0 = b.x0, by0 = b.y0, len = V.W - bx0 + 30 * sc;
        var wide = (b.kind === 'super' ? 16 : 13) * sc * (0.55 + 0.55 * ben);   /* v16.12.16 : 브레스 폭 45% 축소 */
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.32 * ben;   /* v16.12.16 : 절반 이하 */
        var bg = ctx.createLinearGradient(bx0, 0, bx0 + len, 0);
        bg.addColorStop(0, 'rgba(255,250,220,.55)'); bg.addColorStop(.28, 'rgba(255,196,96,.46)');
        bg.addColorStop(.72, 'rgba(255,110,50,.28)'); bg.addColorStop(1, 'rgba(255,80,40,0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(bx0, by0 - wide * 0.16);
        ctx.quadraticCurveTo(bx0 + len * 0.5, by0 - wide * 0.75, bx0 + len, by0 - wide);
        ctx.lineTo(bx0 + len, by0 + wide);
        ctx.quadraticCurveTo(bx0 + len * 0.5, by0 + wide * 0.75, bx0, by0 + wide * 0.16);
        ctx.closePath(); ctx.fill();
        var cg2 = ctx.createLinearGradient(bx0, 0, bx0 + len * 0.9, 0);
        cg2.addColorStop(0, 'rgba(255,255,245,.50)'); cg2.addColorStop(.5, 'rgba(255,232,160,.38)'); cg2.addColorStop(1, 'rgba(255,160,80,0)');
        ctx.fillStyle = cg2;
        ctx.beginPath();
        ctx.moveTo(bx0, by0 - wide * 0.05);
        ctx.quadraticCurveTo(bx0 + len * 0.5, by0 - wide * 0.3, bx0 + len * 0.92, by0 - wide * 0.34);
        ctx.lineTo(bx0 + len * 0.92, by0 + wide * 0.34);
        ctx.quadraticCurveTo(bx0 + len * 0.5, by0 + wide * 0.3, bx0, by0 + wide * 0.05);
        ctx.closePath(); ctx.fill();
        /* 불티 */
        for (var fi = 0; fi < 8; fi++) {
          var ft = ((t * 1.6 + fi * 0.13) % 1);
          var fx = bx0 + ft * len * 0.85, fy = by0 + Math.sin(fi * 2.3 + t * 6) * wide * 0.5 * ft;
          ctx.globalAlpha = 0.28 * ben * (1 - ft * 0.7);
          ctx.fillStyle = fi % 2 ? '#FFD98A' : '#FF8A3D';
          ctx.beginPath(); ctx.arc(fx, fy, (1.0 + (fi % 3) * 0.45) * sc, 0, 6.2832); ctx.fill();
        }
        ctx.restore();
      }
    }
    /* ④ 메테오 낙하 불덩이 */
    for (var mm = 0; mm < SDT.meteors.length; mm++) {
      var mt = SDT.meteors[mm]; if (mt.t < 0) continue;
      var mk = clamp(mt.t / mt.dur, 0, 1), mx = mt.x + (1 - mk) * 46 * sc, my = mt.y + (mt.y0 - mt.y) * (1 - mk);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      /* v16.12.16 : 4단계 유성우 — 구슬 반 크기·꼬리 발광 축소·은은하게 */
      var mR = (mt.big ? 8 : 5.5) * sc;
      var mg = ctx.createRadialGradient(mx, my, 0, mx, my, mR * 1.25);
      mg.addColorStop(0, 'rgba(255,252,232,.50)'); mg.addColorStop(.35, 'rgba(255,196,96,.42)');
      mg.addColorStop(.7, 'rgba(255,100,40,.30)'); mg.addColorStop(1, 'rgba(255,70,30,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mR * 1.25, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = 'rgba(255,170,90,.26)'; ctx.lineWidth = 1.7 * sc;
      ctx.beginPath(); ctx.moveTo(mx + 5 * sc, my - 6 * sc); ctx.lineTo(mx + 17 * sc, my - 22 * sc); ctx.stroke();
      ctx.restore();
    }
    for (var i = 0; i < SDT.shots.length; i++) {
      var s = SDT.shots[i]; var p = clamp(s.t / s.dur, 0, 1); var pe = p * p * (3 - 2 * p);
      var x = s.x0 + (s.tx - s.x0) * pe;
      var y = s.y0 + (s.ty - s.y0) * pe - Math.sin(Math.PI * p) * 16 * sc;
      var R = Math.max(5, 9 * sc) * (0.8 + 0.35 * p);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      /* 꼬리 잔상 */
      for (var k = 4; k >= 1; k--) {
        var p2 = clamp(pe - k * 0.07, 0, 1);
        var qx = s.x0 + (s.tx - s.x0) * p2, qy = s.y0 + (s.ty - s.y0) * p2 - Math.sin(Math.PI * p2) * 16 * sc;
        var qr = R * (1 - k * 0.15), qa = 0.42 - k * 0.08;
        var qg = ctx.createRadialGradient(qx, qy, 0, qx, qy, qr);
        qg.addColorStop(0, 'rgba(255,246,210,' + qa.toFixed(3) + ')');
        qg.addColorStop(.5, 'rgba(255,150,90,' + (qa * 0.7).toFixed(3) + ')');
        qg.addColorStop(1, 'rgba(255,80,40,0)');
        ctx.fillStyle = qg; ctx.beginPath(); ctx.arc(qx, qy, qr, 0, 6.2832); ctx.fill();
      }
      var bg3 = ctx.createRadialGradient(x, y, 0, x, y, R * 1.7);
      if (s.kind === 0) { bg3.addColorStop(0, 'rgba(255,255,240,1)'); bg3.addColorStop(.35, 'rgba(255,214,110,.98)'); bg3.addColorStop(.7, 'rgba(255,110,44,.9)'); bg3.addColorStop(1, 'rgba(255,60,10,0)'); }
      else if (s.kind === 1) { bg3.addColorStop(0, 'rgba(255,255,255,1)'); bg3.addColorStop(.35, 'rgba(170,236,255,.98)'); bg3.addColorStop(.7, 'rgba(80,170,255,.9)'); bg3.addColorStop(1, 'rgba(40,110,255,0)'); }
      else { bg3.addColorStop(0, 'rgba(255,250,230,1)'); bg3.addColorStop(.35, 'rgba(255,196,120,.98)'); bg3.addColorStop(.7, 'rgba(255,90,70,.9)'); bg3.addColorStop(1, 'rgba(255,60,40,0)'); }
      ctx.fillStyle = bg3; ctx.beginPath(); ctx.arc(x, y, R * 1.7, 0, 6.2832); ctx.fill();
      ctx.fillStyle = 'rgba(255,253,236,.98)'; ctx.beginPath(); ctx.arc(x, y, R * 0.52, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
    for (var b2 = 0; b2 < SDT.bursts.length; b2++) {
      var bu = SDT.bursts[b2], k2 = clamp(bu.t / bu.life, 0, 1), fa = 1 - k2;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      /* v16.12.16 : 착탄 폭발·바닥 섬광 45% 축소 */
      var br = Math.max(7, 30 * sc) * (0.6 + 0.9 * k2) * (bu.big ? 1.12 : 1) * 0.5;
      var fg = ctx.createRadialGradient(bu.x, bu.y, 0, bu.x, bu.y, br);
      fg.addColorStop(0, 'rgba(255,250,228,' + (0.42 * fa).toFixed(3) + ')');
      fg.addColorStop(.4, 'rgba(170,232,255,' + (0.28 * fa).toFixed(3) + ')');
      fg.addColorStop(1, 'rgba(80,150,255,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(bu.x, bu.y, br, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = 'rgba(255,224,150,' + (0.42 * fa).toFixed(3) + ')'; ctx.lineWidth = 1.6 * (1 - k2) + 0.4;
      ctx.beginPath(); ctx.arc(bu.x, bu.y, 4 + k2 * 18 * sc, 0, 6.2832); ctx.stroke();
      ctx.restore();
    }
  }
  function drawSantaDragon(ctx, V, t) {
    if (!sdActive()) return;
    var P0 = sdBasePose(V, t), info = P0.info, def = P0.def, sc = V.S;
    var st = info.st, fp = P0.fp, cx = P0.cx, cy = P0.cy, hpx = P0.hpx, wpx = P0.wpx;
    var useBase = st >= 3;
    var imA = sdImg('a'), imB = sdImg('b');
    var im = useBase ? sdAtlas() : ((fp < 0.5) ? imA : imB);
    var rect = useBase ? (SD_META[st] ? SD_META[st][(fp < 0.5) ? 'a' : 'b'] : null) : null;
    /* 접지 그림자 */
    ctx.save(); ctx.globalAlpha = .14; ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(cx + 6, V.GY + 3, hpx * 0.42, hpx * 0.10, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
    /* 뒤 광휘 */
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    var gl = ctx.createRadialGradient(cx, cy, 2, cx, cy, hpx * (0.72 + 0.05 * st));
    if (st >= 5) { gl.addColorStop(0, 'rgba(255,224,150,.30)'); gl.addColorStop(.55, 'rgba(255,140,80,.14)'); gl.addColorStop(1, 'rgba(255,120,60,0)'); }
    else if (st >= 4) { gl.addColorStop(0, 'rgba(255,150,110,.28)'); gl.addColorStop(.55, 'rgba(255,90,60,.13)'); gl.addColorStop(1, 'rgba(255,80,60,0)'); }
    else { gl.addColorStop(0, 'rgba(255,160,120,.26)'); gl.addColorStop(.55, 'rgba(255,96,70,.12)'); gl.addColorStop(1, 'rgba(255,90,70,0)'); }
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, hpx * (0.72 + 0.05 * st), 0, 6.2832); ctx.fill();
    /* 4·5단계 상승 불티 */
    if (st >= 4) {
      for (var si = 0; si < 10; si++) {
        var sp2 = (t * 0.85 + si * 0.17) % 1;
        var sx = cx + Math.sin(si * 2.4 + t * 1.4) * wpx * 0.46, sy = cy + hpx * 0.36 - sp2 * hpx * 0.95;
        ctx.fillStyle = (st >= 5) ? 'rgba(255,232,150,' + (Math.sin(Math.PI * sp2) * 0.65).toFixed(3) + ')' : 'rgba(255,150,70,' + (Math.sin(Math.PI * sp2) * 0.65).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, 1.6 + (si % 3) * 0.6, 0, 6.2832); ctx.fill();
      }
    }
    /* 5단계 성광 황금 고리 */
    if (st >= 5) {
      ctx.save(); ctx.translate(cx, cy - hpx * 0.05); ctx.rotate(t * 0.50);
      var hr = hpx * (0.455 + 0.010 * Math.sin(t * 2.4));
      var hg = ctx.createLinearGradient(-hr, -hr, hr, hr);
      hg.addColorStop(0, '#FFF6C8'); hg.addColorStop(.5, '#FFC94A'); hg.addColorStop(1, '#B98BFF');
      ctx.globalAlpha = 0.72; ctx.strokeStyle = hg; ctx.lineWidth = Math.max(2.4, hpx * 0.022);
      ctx.beginPath(); ctx.arc(0, 0, hr, 0, 6.2832); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    if (im && (im.complete !== false) && ((im.naturalWidth || im.width) || useBase)) {
      ctx.save(); ctx.translate(cx, cy);
      ctx.rotate(Math.sin(2 * Math.PI * fp) * 0.025 + Math.sin(t * 1.7) * 0.02);
      if (useBase) {
        /* v16.12.16 : 산타 모자·목도리가 원화에 직접 그려진 아틀라스 프레임을 그대로 그린다 (도형 오버레이 없음) */
        if (rect && im.complete && im.naturalWidth) {
          ctx.drawImage(im, rect[0], rect[1], rect[2], rect[3], -wpx / 2, -hpx / 2, wpx, hpx);
        }
      } else if (im.complete && (im.naturalWidth || im.width)) {
        ctx.drawImage(im, -wpx / 2, -hpx / 2, wpx, hpx);
      }
      ctx.restore();
    }
    /* 이름 미니 칩 (드래곤 펫 칩과 같은 자리) — 진화 단계 표시 */
    ctx.save();
    var chipW = Math.min(164, V.W * 0.44), chipX = 10, chipY = 78, chipH = 19;
    try { if (C().petChipY) chipY = C().petChipY(); } catch (e) {}
    sdRr(ctx, chipX, chipY, chipW, chipH, 7); ctx.fillStyle = 'rgba(34,10,10,.74)'; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = st >= 5 ? 'rgba(255,224,150,.72)' : (st >= 4 ? 'rgba(255,170,120,.62)' : 'rgba(255,150,120,.55)'); ctx.stroke();
    ctx.fillStyle = '#FFE8DC'; ctx.font = '800 9.5px Pretendard,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('🎅 산타 드래곤 Lv.' + info.lv + ' · ' + SD_NAMES[st], chipX + 7, chipY + 10);
    ctx.restore();
    /* 투사체 · 브레스 · 폭발 */
    sdDrawShots(ctx, V, t);
  }

  function sdTick(dt, t) {
    if (!sdActive()) { SDT.shots.length = 0; SDT.bursts.length = 0; SDT.pending.length = 0; SDT.beams.length = 0; SDT.meteors.length = 0; return; }
    var c = C(); if (!c || !c.R) return;
    var R = c.R, V = c.V, sc = V.S;
    var info = sdStageInfo(), st = info.st, def = SD_DEF[st - 1] || SD_DEF[0];
    SDT.flap += dt * def.hz;
    SDT.cd -= dt;
    if (SDT.cd <= 0) {
      var targets = [];
      try {
        (R.monsters || []).forEach(function (m) { if (m && !m.dead) targets.push(m); });
        if (R.bossM && !R.bossM.dead) targets.unshift(R.bossM);
      } catch (e) {}
      if (targets.length) {
        var cfg = SD_SKILL[st] || SD_SKILL[1];
        var mul = cfg.mul * 1.10 * (1 + 0.004 * (info.lv - 1));   /* 한정 펫 보너스 +10% */
        var mouth = sdMouth(V, t);
        var lvc = 0.012 * (info.lv - 1);
        if (cfg.kind === 'ball') {
          for (var h = 0; h < cfg.hits; h++) {
            var m = targets[Math.floor(Math.random() * targets.length)];
            var x0 = mouth.x, y0 = mouth.y;
            var tx = m.x, ty = V.GY - 46 * sc * (m.scale || 1);
            var dmg = c.G.atk * mul * (0.94 + Math.random() * 0.12);
            var crit = Math.random() * 100 < (c.G.crit || 0);
            SDT.shots.push({ x0: x0, y0: y0, tx: tx, ty: ty, m: m, t: -h * 0.08, dur: 0.34, dmg: dmg, crit: crit, kind: (SDT.fired++) % 3 });
          }
        } else if (cfg.kind === 'breath' || cfg.kind === 'super') {
          SDT.beams.push({ kind: cfg.kind, x0: mouth.x, y0: V.GY - 46 * sc, t: 0, dur: cfg.kind === 'super' ? 0.62 : 0.55 });
          for (var h2 = 0; h2 < cfg.hits; h2++) {
            for (var i2 = 0; i2 < targets.length; i2++) {
              var m2 = targets[i2];
              var dmg2 = c.G.atk * mul * (0.94 + Math.random() * 0.12);
              SDT.pending.push({ at: (cfg.kind === 'super' ? 0.12 : 0.26) + h2 * 0.20 + i2 * 0.02, m: m2, dmg: dmg2, crit: Math.random() * 100 < (c.G.crit || 0) });
            }
          }
        } else if (cfg.kind === 'meteor') {
          SDT.beams.push({ kind: 'breath', x0: mouth.x, y0: V.GY - 52 * sc, t: 0, dur: 0.30 });
          for (var h3 = 0; h3 < cfg.hits; h3++) {
            for (var i3 = 0; i3 < targets.length; i3++) {
              var m3 = targets[i3];
              var ty3 = V.GY - 46 * sc * (m3.scale || 1);
              SDT.meteors.push({ x: m3.x + (Math.random() - 0.5) * 18 * sc, y: ty3, y0: -40 * sc, t: -h3 * 0.16, dur: 0.34, big: true });
              var dmg3 = c.G.atk * mul * (0.94 + Math.random() * 0.12);
              SDT.pending.push({ at: 0.20 + h3 * 0.16 + i3 * 0.015, m: m3, dmg: dmg3, crit: Math.random() * 100 < (c.G.crit || 0) });
            }
          }
        }
        SDT.cd = Math.max(0.85, cfg.cd - lvc);
      } else SDT.cd = 0.25;
    }
    /* 예약 타격 */
    for (var p = SDT.pending.length - 1; p >= 0; p--) {
      var pd = SDT.pending[p]; pd.at -= dt;
      if (pd.at <= 0) {
        SDT.pending.splice(p, 1);
        if (pd.m && !pd.m.dead) {
          try { c.dealDamage(pd.m, pd.dmg, pd.crit, pd.m.x + (Math.random() - 0.5) * 10, V.GY - 56 * sc * (pd.m.scale || 1), 'pet'); } catch (e) {}
          if (SDT.bursts.length < 24) SDT.bursts.push({ x: pd.m.x, y: V.GY - 46 * sc * (pd.m.scale || 1), t: 0, life: 0.36, big: st >= 4 });
        }
      }
    }
    for (var i = SDT.shots.length - 1; i >= 0; i--) {
      var s = SDT.shots[i]; s.t += dt; if (s.t < 0) continue;
      if (s.m && !s.m.dead) { s.tx = s.m.x; s.ty = V.GY - 46 * sc * (s.m.scale || 1); }
      if (s.t >= s.dur) {
        SDT.shots.splice(i, 1);
        if (s.m && !s.m.dead) {
          try { c.dealDamage(s.m, s.dmg, s.crit, s.m.x + (Math.random() - 0.5) * 10, V.GY - 56 * sc * (s.m.scale || 1), 'pet'); } catch (e) {}
          if (SDT.bursts.length < 24) SDT.bursts.push({ x: s.tx, y: s.ty, t: 0, life: 0.36 });
        }
      }
    }
    for (var b = SDT.beams.length - 1; b >= 0; b--) { SDT.beams[b].t += dt; if (SDT.beams[b].t >= SDT.beams[b].dur) SDT.beams.splice(b, 1); }
    for (var mm = SDT.meteors.length - 1; mm >= 0; mm--) { SDT.meteors[mm].t += dt; if (SDT.meteors[mm].t >= SDT.meteors[mm].dur) SDT.meteors.splice(mm, 1); }
    for (var j = SDT.bursts.length - 1; j >= 0; j--) { SDT.bursts[j].t += dt; if (SDT.bursts[j].t >= SDT.bursts[j].life) SDT.bursts.splice(j, 1); }
  }

  /* ══════════════════════════════════════════════════════════════════
     🦌 루돌프 포탑 — 한정 포탑 스킨 (전사 뒤쪽 보조 포탑에서 실제 포격)
     ══════════════════════════════════════════════════════════════════ */
  var RTU = { cd: 0.35, shots: [], burst: 0, anim: 0, fired: 0 };
  function rtActive() { var x = xmasState(); return !!(x && x.own && x.own.rudolph && x.eq && x.eq.turret); }
  X.turretOverride = function () { return rtActive(); };   /* 루돌프 포탑 장착 시 기존 문명 포탑(렌더·발사)을 숨기고 자리를 단독 점유 */
  function rtPos(V) { return { x: Math.max(56, V.PX - 98 * V.S), y: V.GY - 1 * V.S }; }
  function rtTick(dt, t) {
    if (!rtActive()) { RTU.shots.length = 0; return; }
    var c = C(); if (!c) return; var R = c.R;
    if (RTU.anim > 0) RTU.anim = Math.max(0, RTU.anim - dt * 5.5);
    if (RTU.burst > 0) RTU.burst = Math.max(0, RTU.burst - dt);
    RTU.cd -= dt;
    if (RTU.cd <= 0) {
      var targets = [];
      try {
        (R.monsters || []).forEach(function (m) { if (m && !m.dead) targets.push(m); });
        if (R.bossM && !R.bossM.dead) targets.unshift(R.bossM);
      } catch (e) {}
      if (targets.length) {
        var m = targets[0];
        try { if (!(R.bossM && !R.bossM.dead)) { for (var z = 0; z < targets.length; z++) if (targets[z].x < m.x) m = targets[z]; } } catch (e) {}
        var V = c.V, sc = V.S, pos = rtPos(V);
        var mx = pos.x + 30 * sc, my = pos.y - 45 * sc;
        var tx = m.x, ty = V.GY - 46 * sc * (m.scale || 1);
        var dmg = c.G.atk * 0.55 * (0.94 + Math.random() * 0.12);
        var cr = Math.random() * 100 < (c.G.crit || 0) * 0.6;
        RTU.shots.push({ x0: mx, y0: my, tx: tx, ty: ty, m: m, t: 0, dur: 0.30, dmg: dmg, crit: cr, kind: (RTU.fired++) % 3 });
        RTU.anim = 1; RTU.cd = 0.9;
      } else RTU.cd = 0.2;
    }
    for (var i = RTU.shots.length - 1; i >= 0; i--) {
      var s = RTU.shots[i]; s.t += dt;
      if (s.m && !s.m.dead) { s.tx = s.m.x; s.ty = c.V.GY - 46 * c.V.S * (s.m.scale || 1); }
      if (s.t >= s.dur) {
        RTU.shots.splice(i, 1);
        if (s.m && !s.m.dead) {
          try { c.dealDamage(s.m, s.dmg, s.crit, s.m.x + (Math.random() - .5) * 8, c.V.GY - 56 * c.V.S * (s.m.scale || 1), 'turret'); } catch (e) {}
          RTU.burst = 0.20;
        }
      }
    }
  }
  function rtDrawShots(ctx, V, t) {
    var sc = V.S;
    for (var i = 0; i < RTU.shots.length; i++) {
      var s = RTU.shots[i]; var p = clamp(s.t / s.dur, 0, 1); var pe = p * p * (3 - 2 * p);
      var x = s.x0 + (s.tx - s.x0) * pe, y = s.y0 + (s.ty - s.y0) * pe - Math.sin(Math.PI * p) * 10 * sc;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      /* 꼬리 빛줄기 */
      var gr = Math.max(4, 7 * sc);
      for (var k = 3; k >= 1; k--) {
        var p2 = clamp(pe - k * 0.09, 0, 1);
        var qx = s.x0 + (s.tx - s.x0) * p2, qy = s.y0 + (s.ty - s.y0) * p2 - Math.sin(Math.PI * p2) * 10 * sc;
        var qg = ctx.createRadialGradient(qx, qy, 0, qx, qy, gr * (1 - k * 0.16));
        if (s.kind === 0) { qg.addColorStop(0, 'rgba(255,160,140,' + (0.34 - k * 0.07).toFixed(3) + ')'); qg.addColorStop(1, 'rgba(255,60,40,0)'); }
        else if (s.kind === 1) { qg.addColorStop(0, 'rgba(170,236,255,' + (0.34 - k * 0.07).toFixed(3) + ')'); qg.addColorStop(1, 'rgba(80,160,255,0)'); }
        else { qg.addColorStop(0, 'rgba(255,226,150,' + (0.34 - k * 0.07).toFixed(3) + ')'); qg.addColorStop(1, 'rgba(255,120,60,0)'); }
        ctx.fillStyle = qg; ctx.beginPath(); ctx.arc(qx, qy, gr * (1 - k * 0.16), 0, 6.2832); ctx.fill();
      }
      var R = Math.max(4.5, 7.5 * sc);
      if (s.kind === 0) {
        /* 빛나는 빨간 코 탄 */
        var rg = ctx.createRadialGradient(x, y, 0, x, y, R * 2.1);
        rg.addColorStop(0, 'rgba(255,255,240,1)'); rg.addColorStop(.3, 'rgba(255,150,120,1)'); rg.addColorStop(.6, 'rgba(255,60,44,.92)'); rg.addColorStop(1, 'rgba(255,30,20,0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, R * 2.1, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(255,250,240,.98)'; ctx.beginPath(); ctx.arc(x - R * 0.2, y - R * 0.25, R * 0.42, 0, 6.2832); ctx.fill();
      } else if (s.kind === 1) {
        /* 눈꽃 탄 */
        var sg = ctx.createRadialGradient(x, y, 0, x, y, R * 2.0);
        sg.addColorStop(0, 'rgba(255,255,255,1)'); sg.addColorStop(.35, 'rgba(170,235,255,.92)'); sg.addColorStop(1, 'rgba(80,160,255,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, R * 2.0, 0, 6.2832); ctx.fill();
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 6 + i);
        ctx.strokeStyle = 'rgba(240,252,255,.98)'; ctx.lineWidth = Math.max(1.2, 1.4 * sc); ctx.lineCap = 'round';
        for (var f = 0; f < 3; f++) { ctx.rotate(1.0472); ctx.beginPath(); ctx.moveTo(0, -R * 1.35); ctx.lineTo(0, R * 1.35); ctx.stroke(); }
        ctx.restore();
      } else {
        /* 선물 상자 탄 */
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 8 + i) * 0.35);
        var bw = R * 1.55, bh = R * 1.4;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#E23A30'; ctx.strokeStyle = '#5A120D'; ctx.lineWidth = Math.max(1.1, 1.1 * sc);
        rr(ctx, -bw / 2, -bh / 2, bw, bh, R * 0.28); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFD24A';
        ctx.fillRect(-bw * 0.11, -bh / 2, bw * 0.22, bh);
        ctx.fillRect(-bw / 2, -bh * 0.08, bw, bh * 0.20);
        /* 리본 나비 */
        ctx.beginPath(); ctx.ellipse(-bw * 0.20, -bh * 0.52, bw * 0.20, bh * 0.16, -0.5, 0, 6.2832); ctx.fill();
        ctx.beginPath(); ctx.ellipse(bw * 0.20, -bh * 0.52, bw * 0.20, bh * 0.16, 0.5, 0, 6.2832); ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  }
  function drawRudolphTurret(ctx, V, t) {
    var pos = rtPos(V), sc = V.S;
    var anim = RTU.anim;                        /* 1 → 0 : 발사 반동 */
    var bob = Math.sin(t * 2.4) * 0.5;
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.scale(sc * 1.04, sc * 1.04);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    /* 바닥 그림자 */
    ctx.fillStyle = 'rgba(0,0,0,.30)';
    ctx.beginPath(); ctx.ellipse(0, 1.5, 27, 6.4, 0, 0, 6.2832); ctx.fill();
    /* ── 포탑 받침대 (금장 + 캔디 줄무늬) ── */
    ctx.fillStyle = '#3A2414'; ctx.strokeStyle = '#1E1008'; ctx.lineWidth = 2.0;
    rr(ctx, -22, -13, 44, 13, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#C8322A';
    for (var k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 8.4, -13); ctx.lineTo(k * 8.4 + 4.4, -13); ctx.lineTo(k * 8.4 + 2.2, 0); ctx.lineTo(k * 8.4 - 2.2, 0); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#FFD25A'; ctx.strokeStyle = '#7A5212'; ctx.lineWidth = 1.6;
    rr(ctx, -24, -17, 48, 5.2, 2.4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath(); ctx.ellipse(0, -17.6, 21, 2.4, 0, 0, 6.2832); ctx.fill();   /* 눈 얹힌 윗면 */
    /* ── 회전 기둥(목) ── */
    ctx.fillStyle = '#8E5A32'; ctx.strokeStyle = '#2E180C'; ctx.lineWidth = 2.0;
    rr(ctx, -6, -26, 12, 10, 3); ctx.fill(); ctx.stroke();
    /* ── 루돌프 머리 (발사 시 살짝 젖힘 + 반동) ── */
    ctx.save();
    ctx.translate(0, -22 + bob);
    ctx.rotate(-0.30 * anim);                    /* 발사 반동: 머리가 살짝 들림 */
    ctx.translate(-2.5 * anim, 0);
    var OL = '#2E180C', LW = 2.1;
    /* 몸통 */
    ctx.fillStyle = '#8E5A32'; ctx.strokeStyle = OL; ctx.lineWidth = LW;
    ctx.beginPath(); ctx.ellipse(-2, -6, 19, 11.5, -0.04, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#B47A48';
    ctx.beginPath(); ctx.ellipse(-3, -9.5, 13, 5.2, -0.04, 0, 6.2832); ctx.fill();
    /* 앞발/뒷발 (받침대에 얹힘) */
    ctx.strokeStyle = OL; ctx.lineWidth = 5.6;
    [[-13, -1], [-5, 0], [8, 0], [15, -2]].forEach(function (l) { ctx.beginPath(); ctx.moveTo(l[0], -6); ctx.lineTo(l[0], l[1]); ctx.stroke(); });
    ctx.strokeStyle = '#7A4C2A'; ctx.lineWidth = 3.2;
    [[-13, -1], [-5, 0], [8, 0], [15, -2]].forEach(function (l) { ctx.beginPath(); ctx.moveTo(l[0], -6); ctx.lineTo(l[0], l[1]); ctx.stroke(); });
    /* 꼬리 */
    ctx.fillStyle = '#F3E8D8'; ctx.strokeStyle = OL; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(-20, -12, 4.8, 3.8, 0.5, 0, 6.2832); ctx.fill(); ctx.stroke();
    /* 목 + 머리 */
    ctx.fillStyle = '#8E5A32'; ctx.strokeStyle = OL; ctx.lineWidth = LW;
    ctx.beginPath(); ctx.ellipse(8, -11, 8.4, 10, 0.22, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(16, -24, 11.2, 9.6, -0.10, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#B47A48';
    ctx.beginPath(); ctx.ellipse(15, -27.5, 7.4, 4.2, -0.13, 0, 6.2832); ctx.fill();
    /* 귀 */
    ctx.fillStyle = '#7A4C2A'; ctx.strokeStyle = OL; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.ellipse(7, -31, 2.9, 5.6, -0.7, 0, 6.2832); ctx.fill(); ctx.stroke();
    /* 뿔 (트리 장식처럼 금빛/은빛) */
    ctx.strokeStyle = OL; ctx.lineWidth = 4.0;
    ctx.beginPath(); ctx.moveTo(9, -31); ctx.lineTo(5, -41); ctx.moveTo(6, -36); ctx.lineTo(0, -38); ctx.moveTo(5, -41); ctx.lineTo(10, -46); ctx.moveTo(17, -32); ctx.lineTo(17, -42); ctx.moveTo(17, -37); ctx.lineTo(23, -39); ctx.moveTo(17, -42); ctx.lineTo(13, -47); ctx.stroke();
    ctx.strokeStyle = '#E8C46A'; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.moveTo(9, -31); ctx.lineTo(5, -41); ctx.moveTo(6, -36); ctx.lineTo(0, -38); ctx.moveTo(5, -41); ctx.lineTo(10, -46); ctx.moveTo(17, -32); ctx.lineTo(17, -42); ctx.moveTo(17, -37); ctx.lineTo(23, -39); ctx.moveTo(17, -42); ctx.lineTo(13, -47); ctx.stroke();
    /* 산타 모자 (작은 빨간 모자) */
    ctx.fillStyle = '#D8261F'; ctx.strokeStyle = '#4A0F0C'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(5, -31); ctx.quadraticCurveTo(9, -41, 20, -38); ctx.quadraticCurveTo(14, -35, 13, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FBFDFF';
    ctx.beginPath(); ctx.arc(-1, -34, 2.8, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FBFDFF'; ctx.strokeStyle = '#36506A'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(9, -30.6, 8.6, 2.8, -0.18, 0, 6.2832); ctx.fill(); ctx.stroke();
    /* 빨간 목도리 */
    ctx.fillStyle = '#E2332A'; ctx.strokeStyle = '#4A0F0C'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(10, -14.5, 8.8, 3.3, 0.12, 0, 6.2832); ctx.fill(); ctx.stroke();
    /* 눈 */
    ctx.fillStyle = '#1E140C'; ctx.beginPath(); ctx.arc(18, -25, 2.2, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(18.7, -25.9, 0.75, 0, 6.2832); ctx.fill();
    /* 빛나는 빨간 코 + 발사 섬광 */
    var ng = 0.75 + 0.25 * Math.sin(t * 5.2) + anim * 0.6;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    var rg = ctx.createRadialGradient(29, -21, 1, 29, -21, 13 + 9 * anim);
    rg.addColorStop(0, 'rgba(255,100,80,' + Math.min(1, 0.85 * ng).toFixed(2) + ')'); rg.addColorStop(1, 'rgba(255,60,40,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(29, -21, 13 + 9 * anim, 0, 6.2832); ctx.fill();
    if (anim > 0.05) {
      var fg = ctx.createRadialGradient(35, -21, 0, 35, -21, 16 * anim);
      fg.addColorStop(0, 'rgba(255,252,230,' + (0.95 * anim).toFixed(3) + ')'); fg.addColorStop(.45, 'rgba(255,180,120,' + (0.7 * anim).toFixed(3) + ')'); fg.addColorStop(1, 'rgba(255,90,40,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(35, -21, 16 * anim, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#FF3B30'; ctx.strokeStyle = OL; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.ellipse(28.4, -21.2, 4.2, 3.9, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFB3AC'; ctx.beginPath(); ctx.ellipse(27.3, -22.5, 1.4, 1.0, 0, 0, 6.2832); ctx.fill();
    ctx.restore();   /* 루돌프 머리 끝 */
    /* 포신 대신 코 앞에 달린 장식 총구(금테) */
    ctx.fillStyle = '#FFD25A'; ctx.strokeStyle = '#7A5212'; ctx.lineWidth = 1.4;
    rr(ctx, 18, -40, 9, 3.2, 1.4); ctx.fill(); ctx.stroke();
    ctx.restore();
    /* 투사체 */
    rtDrawShots(ctx, V, t);
  }
  /* ══════════════════════════════════════════════════════════════════
     ③ 🔮 룬 뽑기 & 장착 (실제 S.runes · recalc 연동)
     ══════════════════════════════════════════════════════════════════ */
  var RG = [
    { n: '일반', c: '#B9C6D6' }, { n: '고급', c: '#7FD8F0' }, { n: '희귀', c: '#B486F0' },
    { n: '영웅', c: '#FFB347' }, { n: '전설', c: '#FFD24A' }, { n: '신화', c: '#FF6A8A' }
  ];
  /* v16.13.0 밸런스 조정 : 최대 6칸 합산이 기존 코인 스탯 상한(치명타 피해 +295% · 스킬 피해 +150% · 보스 피해 +200% · 골드 +200%)을
     크게 넘지 않도록 등급별 수치를 다듬었다. 신화 6칸 풀세팅은 코인 스탯 상한을 웃도는 최종 목표, 전설 6칸은 스탯 상한과 비슷한 체감. */
  var RT = {
    atk:      { n: '공격의 룬', eff: '최종 공격력', vals: [4, 7, 11, 16, 24, 36],     col: '#FF8A5C' },
    critDmg:  { n: '치명의 룬', eff: '치명타 피해', vals: [10, 16, 25, 38, 56, 80],   col: '#FF5A5A' },
    bossDmg:  { n: '파괴의 룬', eff: '보스 피해',   vals: [10, 16, 24, 36, 52, 75],   col: '#FFB347' },
    gold:     { n: '황금의 룬', eff: '골드 획득',   vals: [8, 13, 20, 30, 44, 64],    col: '#FFD24A' },
    skillDmg: { n: '마력의 룬', eff: '스킬 피해',   vals: [5, 8, 12, 18, 26, 38],     col: '#B486F0' },
    exp:      { n: '지혜의 룬', eff: '경험치 획득', vals: [7, 11, 17, 26, 38, 55],    col: '#5FE0A0' }
  };
  var RTYPES = ['atk', 'critDmg', 'bossDmg', 'gold', 'skillDmg', 'exp'];
  var RTW = [21, 20, 17, 15, 15, 12];   /* 룬 종류 가중치 (합 100) — v16.13.3 : 신속(cdr) 15를 비율대로 재분배 */
  var RRATE = [55, 28, 11, 4, 1.5, 0.5];   /* 등급 가중치 (합 100) */
  var RUNE_ATLAS_IDX = { atk: 0, critDmg: 1, bossDmg: 2, gold: 4, skillDmg: 5, exp: 6 };   /* v16.13.3 : 기존 7칸 아틀라스 좌표 유지(3번 칸 미사용) */
  /* 고퀄리티 2D 룬 스톤 아틀라스(art/atlas_runes.webp · 7칸 가로) */
  function runeSVG(type, g, colOverride) {
    var gc = colOverride || RG[clamp(g | 0, 0, 5)].c;
    var idx = RUNE_ATLAS_IDX[type]; if (idx === undefined) idx = 0;
    var pos = (idx * (100 / 6)).toFixed(3) + '% 0%';
    return '<span class="xmRuneSvg xmRuneImg" aria-hidden="true" style="background-position:' + pos + ';filter:drop-shadow(0 0 3px ' + gc + 'B0) drop-shadow(0 1.5px 1px rgba(0,0,0,.55))"></span>';
  }
  function effectText(type, g, lv) {
    var v = runeVal(type, g, lv);
    return RT[type].eff + ' +' + fmtPct(v) + '%';
  }
  X.runeBannerHTML = function () {
    var r = runeState(), eqn = 0;
    for (var i = 0; i < 6; i++) if (r.eq[i]) eqn++;
    return '<div class="xmRuneBan">' +
      '<div class="xmRuneBanIc">' + runeSVG('atk', 5) + '</div>' +
      '<div class="xmRuneBanTx"><b>🔮 룬 소환 · 장착</b><em>일반~신화 6등급 · 같은 룬 중복 획득 시 <b><span style="white-space:nowrap">Lv.UP!</span></b></em></div>' +
      '<button class="xmRuneBanBtn" data-xmact="openRune">입장</button>' +
      '</div>';
  };
  var RU = X.rune = { isOpen: false, screen: 'gacha', cpBase: 0 };
  function runeSums() {
    var out = {}; for (var _ri = 0; _ri < RTYPES.length; _ri++) out[RTYPES[_ri]] = 0;
    var r = runeState(); var byId = {};
    r.inv.forEach(function (it) { if (it && it.id) byId[it.id] = it; });
    for (var i = 0; i < 6; i++) {
      var it = byId[r.eq[i]]; if (!it || !RT[it.t]) continue;
      out[it.t] += runeVal(it.t, it.g, it.lv);   /* v16.13.2 : 레벨 반영 실효 수치 */
    }
    for (var k = 0; k < RTYPES.length; k++) out[RTYPES[k]] = Math.round(out[RTYPES[k]] * 10) / 10;
    return out;
  }
  function gachaHTML() {
    var s = S() || {}, r = runeState();
    var eqn = 0; for (var q = 0; q < 6; q++) if (r.eq[q]) eqn++;
    var h = '<div class="xmR">';
    h += '<div class="xmRHero">' +
      '<div class="xmRHeroL"><div class="xmRBigIcon">' + runeSVG('atk', 5) + '</div>' +
        '<div class="xmRHeroT"><b>태고의 룬 제단</b><em>일반 ~ 신화 6등급 · 같은 룬 중복 시 Lv.UP (레벨당 효과 +8%)!</em></div></div>' +
      '<div class="xmRGemBox"><em>보유 다이아</em><b id="xmRGemN">💎 ' + comma(s.gems || 0) + '</b></div>' +
    '</div>';
    h += '<div class="xmRGrades"><span class="xmRLabel">룬 등급</span>';
    for (var i = 0; i < RG.length; i++) h += '<i class="xmRGc" style="--gc:' + RG[i].c + '">' + RG[i].n + '</i>';
    h += '</div>';
    h += '<div class="xmRTypes">';
    for (var k = 0; k < RTYPES.length; k++) {
      var ty = RTYPES[k], t = RT[ty];
      h += '<div class="xmRTType"><div class="xmRTTypeIc">' + runeSVG(ty, 5, t.col) + '</div>' +
        '<div class="xmRTTypeTx"><b>' + t.n + '</b><em>' + effectText(ty, 5) + ' <small>(신화)</small></em></div></div>';
    }
    h += '</div>';
    h += '<div class="xmRCostNote"><b>💎 룬 소환</b> — 1회 <em>2,000💎</em> · 10회 <em>20,000💎</em> · 30회 <em>60,000💎</em><br>등급 확률: 일반 55% · 고급 28% · 희귀 11% · 영웅 4% · 전설 1.5% · 신화 0.5%<br>10회 이상 소환 시 <b>영웅 이상 1개 확정</b> · 30회 시 <b>전설 이상 1개 확정</b><br>같은 룬 중복 획득 시 새 카드 대신 <b>Lv.UP</b> (레벨당 룬 효과 <b>+8%</b> · 최대 36종)</div>';
    h += '<div class="xmRBtnRow">' +
      '<button class="xmRBtn" data-xmact="runePull" data-n="1"><b>1회</b><em>💎 2,000</em></button>' +
      '<button class="xmRBtn b10" data-xmact="runePull" data-n="10"><b>10회</b><em>💎 20,000</em><span class="xmRBtnTag">추천!</span></button>' +
      '<button class="xmRBtn b30" data-xmact="runePull" data-n="30"><b>30회</b><em>💎 60,000</em></button>' +
    '</div>';
    h += '<div class="xmRFoot">장착 슬롯 <b>6칸</b> · 보유 룬 <b>' + r.inv.length + '종</b>/36 · 장착 <b>' + eqn + '/6</b></div>';
    h += '<div class="xmRResBtns"><button class="xmRConfirm" data-xmact="runeEquip">🔮 룬 장착 화면으로 →</button></div>';
    h += '</div>';
    return h;
  }
  function resultHTML() {
    var list = X._lastPull || [];
    var cnt = [0, 0, 0, 0, 0, 0], ups = 0;
    list.forEach(function (r) { cnt[r.g]++; if (r.up) ups++; });
    var sumTxt = [];
    for (var gi = 5; gi >= 0; gi--) if (cnt[gi]) sumTxt.push(RG[gi].n + ' ' + cnt[gi]);
    if (ups) sumTxt.push('★ Lv.UP ' + ups);
    var mythic = list.some(function (r) { return r.g === 5; });
    var h = '<div class="xmRRes">';
    h += '<div class="xmRResTop" style="opacity:1"><b>★ 소환 완료 · ' + list.length + '회 소환</b><span>' + (sumTxt.join(' · ') || '결과 없음') + '</span></div>';
    if (mythic) h += '<div class="xmRMythic" id="xmRMythic" style="opacity:1;top:2px;position:static;transform:none;display:inline-block;margin:0 auto;">✦ 신화 룬 등장! ✦</div>';
    h += '<div class="xmRGrid">';
    list.forEach(function (r) {
      var t = RT[r.t], gc = RG[r.g].c, lv = runeLvOf(r);
      h += '<div class="xmRCard g' + r.g + '" style="border-color:' + gc + ';box-shadow:0 0 0 1px ' + gc + '55, 0 0 14px -4px ' + gc + ', 0 3px 10px rgba(0,0,0,.4)">' +
        (r.up ? '<span class="xmRLvUp">★ Lv.UP!</span>' : '') +
        '<div class="xmRIc">' + runeSVG(r.t, r.g) + '</div>' +
        '<span class="xmRGtag" style="--gc:' + gc + '">' + RG[r.g].n + '</span>' +
        '<b class="xmRNm">' + t.n + '</b>' +
        '<em class="xmRLvTxt">Lv.' + lv + '</em>' +
        '<em class="xmREff">' + effectText(r.t, r.g, lv) + '</em>' +
        '</div>';
    });
    h += '</div>';
    h += '<div class="xmRResBtns" style="opacity:1;margin-top:4px"><button class="xmRConfirm" data-xmact="runeEquip">룬 장착하러 가기 →</button>' +
      '<button class="xmRBtnSub" data-xmact="runeGacha">다시 소환</button></div>';
    h += '</div>';
    return h;
  }
  var RUNE_TYPE_ORDER = { atk: 0, critDmg: 1, bossDmg: 2, gold: 3, skillDmg: 4, exp: 5 };
  /* v16.13.5 : 보유 룬 표시 정렬 — 높은 등급(신화→일반) → 같은 등급은 높은 레벨 → 종류(이름) 순 */
  function invSorted() {
    var r = runeState();
    var order = RUNE_TYPE_ORDER;
    return r.inv.slice().sort(function (a, b) {
      if (b.g !== a.g) return b.g - a.g;
      var la = runeLvOf(a), lb = runeLvOf(b);
      if (lb !== la) return lb - la;
      var d = (order[a.t] || 9) - (order[b.t] || 9);
      if (d) return d;
      return (b.id > a.id ? 1 : -1);
    });
  }
  /* 일괄 장착은 기존대로 '레벨이 반영된 실효 수치'가 높은 순으로 고른다 (v16.13.2 규칙 유지) */
  function invByValue() {
    var r = runeState();
    var order = RUNE_TYPE_ORDER;
    return r.inv.slice().sort(function (a, b) {
      var va = runeVal(a.t, a.g, a.lv), vb = runeVal(b.t, b.g, b.lv);
      if (vb !== va) return vb - va;
      if (b.g !== a.g) return b.g - a.g;
      var la = runeLvOf(a), lb = runeLvOf(b);
      if (lb !== la) return lb - la;
      var d = (order[a.t] || 9) - (order[b.t] || 9);
      if (d) return d;
      return (b.id > a.id ? 1 : -1);
    });
  }
  function equipHTML() {
    var s = S() || {}, r = runeState(), byId = {};
    r.inv.forEach(function (it) { byId[it.id] = it; });
    var cp = 0; try { cp = Number(C().G.cp) || 0; } catch (e) {}
    var eqn = 0; for (var q = 0; q < 6; q++) if (r.eq[q]) eqn++;
    var pct = RU.cpBase > 0 ? Math.round((cp / RU.cpBase - 1) * 100) : 0;
    var h = '<div class="xmRE">';
    h += '<div class="xmRECpCard' + (pct > 0 ? ' up' : '') + '" id="xmRECpCard">' +
      '<div class="xmRECpL"><em>⚔️ 전투력</em><b id="xmRECp">' + fmtN(cp) + '</b><span id="xmRECpD" class="' + (pct > 0 ? 'up' : '') + '">' + (pct > 0 ? '+' : '') + pct + '%</span></div>' +
      '<div class="xmRECpR"><span class="xmRESum" id="xmRESum">장착 룬 ' + eqn + ' / 6칸</span>' +
      '<div class="xmREBar"><i id="xmREBarFill" style="width:' + (eqn / 6 * 100).toFixed(1) + '%"></i></div></div>' +
    '</div>';
    h += '<div class="xmRESlots">';
    for (var i = 0; i < 6; i++) {
      var it = byId[r.eq[i]];
      var inner;
      if (!it) {
        inner = '<div class="xmRESlotIc empty"><span>+</span></div><b class="xmRESlotType">빈 슬롯</b><em class="xmRESlotVal">장착 대기</em>';
        h += '<div class="xmRESlot" id="xmRESlot' + i + '" data-i="' + i + '">' + inner + '</div>';
      } else {
        var gc = RG[clamp(it.g | 0, 0, 5)].c, tt = RT[it.t];
        inner = '<div class="xmRESlotIc" style="border-color:' + gc + ';box-shadow:0 0 12px -3px ' + gc + ',inset 0 1px 0 rgba(255,255,255,.18)">' + runeSVG(it.t, it.g) + '</div>' +
          '<span class="xmRESlotGrade" style="--gc:' + gc + '">' + RG[it.g].n + ' · Lv.' + runeLvOf(it) + '</span>' +
          '<b class="xmRESlotType">' + tt.n.replace('의 룬', '') + '</b>' +
          '<em class="xmRESlotVal">' + effectText(it.t, it.g, it.lv) + '</em>' +
          '<span class="xmRESlotUn">탭 해제</span>';
        h += '<div class="xmRESlot can" id="xmRESlot' + i + '" data-i="' + i + '" data-xmact="unequipId" data-id="' + it.id + '" role="button" aria-label="' + tt.n + ' 해제">' + inner + '</div>';
      }
    }
    h += '</div>';
    var sums = runeSums();
    h += '<div class="xmRESec">📊 룬 효과 합계</div>';
    h += '<div class="xmREStats">';
    for (var k = 0; k < RTYPES.length; k++) {
      var ty = RTYPES[k], t2 = RT[ty], v = sums[ty];
      h += '<div class="xmRERow' + (v ? ' on' : '') + '" id="xmRERow' + k + '"><span class="xmRERowIc">' + runeSVG(ty, 5, t2.col) + '</span><b>' + t2.eff + '</b>' +
        '<em id="xmRERowV' + k + '">' + (v ? ('+' + fmtPct(v) + '%') : '—') + '</em></div>';
    }
    h += '</div>';
    h += '<div class="xmREffSum">장착 효과: ' + RTYPES.map(function (ty2) { return RT[ty2].eff + ' ' + (sums[ty2] ? ('+' + fmtPct(sums[ty2])) : '0') + '%'; }).join(' · ') + '</div>';
    h += '<div class="xmRInvHead"><b>🎒 보유 룬</b><em>' + r.inv.length + '종 · 등급순</em></div>';
    var list = invSorted();
    if (!list.length) h += '<div class="xmRInvEmpty">아직 뽑은 룬이 없어요 · 위로 돌아가 룬을 소환해 보세요!</div>';
    else {
      h += '<div class="xmRInv">';
      list.forEach(function (it3) {
        var on = r.eq.indexOf(it3.id) >= 0;
        var gc3 = RG[clamp(it3.g | 0, 0, 5)].c;
        h += '<div class="xmRInvItem' + (on ? ' on' : '') + '" data-id="' + it3.id + '">' +
          '<div class="xmRInvIc">' + runeSVG(it3.t, it3.g) + '</div>' +
          '<div class="xmRInvTx"><b>' + RT[it3.t].n + '</b>' +
          '<em style="color:' + gc3 + '"><i>' + RG[it3.g].n + ' · Lv.' + runeLvOf(it3) + '</i></em> <em>' + effectText(it3.t, it3.g, it3.lv) + '</em></div>' +
          (on ? '<button class="xmRInvBtn on" data-xmact="unequipId" data-id="' + it3.id + '">✓ 해제</button>'
              : '<button class="xmRInvBtn" data-xmact="equipId" data-id="' + it3.id + '">장착</button>') +
          '</div>';
      });
      h += '</div>';
    }
    h += '<div class="xmREBtns"><button class="xmREAuto" data-xmact="equipAll">✨ 일괄 장착</button>' +
      '<button class="xmREOff" data-xmact="unequipAll">전체 해제</button>' +
      '<button class="xmREBackB" data-xmact="runeBack">뒤로</button></div>';
    h += '</div>';
    return h;
  }
  function renderRuneSheet() {
    var bo = $('bsBody'); if (!bo) return;
    var st = bo.scrollTop || 0;
    /* v16.13.5 : 보유 룬 목록(.xmRInv)은 자체 스크롤 상자 — 다시 그려도 스크롤 위치를 맨 위로 튀지 않게 유지 */
    var inv0 = bo.querySelector('.xmRInv'); var invSt = inv0 ? (inv0.scrollTop || 0) : 0;
    var gr0 = bo.querySelector('.xmGRInv'); var grSt = gr0 ? (gr0.scrollTop || 0) : 0;
    if (RU.screen === 'result') bo.innerHTML = resultHTML();
    else if (RU.screen === 'equip') bo.innerHTML = equipHTML();
    else bo.innerHTML = gachaHTML();
    try { bo.scrollTop = st; } catch (e) {}
    try { var inv1 = bo.querySelector('.xmRInv'); if (inv1) inv1.scrollTop = invSt; } catch (e) {}
    try { var gr1 = bo.querySelector('.xmGRInv'); if (gr1) gr1.scrollTop = grSt; } catch (e) {}
  }
  X.openRuneSheet = function (screen) {
    var c = C(); if (!c) return;
    var wrap = $('bsWrap'); if (!wrap) return;
    RU.screen = (screen === 'result' || screen === 'equip') ? screen : 'gacha';
    RU.isOpen = true; XEV.open = false; XEV.popState = null;
    try { var _ep = $('xmEvPop'); if (_ep) _ep.style.opacity = '0'; } catch (e) {}
    var title = RU.screen === 'result' ? '🔮 룬 소환 결과' : (RU.screen === 'equip' ? '🔮 룬 장착' : '🔮 룬 소환');
    if (RU.screen === 'equip') { try { RU.cpBase = Number(c.G.cp) || 0; } catch (e) { RU.cpBase = 0; } }
    try { c.openSheet(title, '<div id="xmRuneRoot"></div>'); } catch (e) { wrap.hidden = false; }
    wrap.classList.remove('xmSheetEv');
    wrap.classList.add('xmSheetRune');
    var ti = $('bsTitle'); if (ti) ti.innerHTML = '<span class="xmRTitle">' + title + '</span>';
    renderRuneSheet();
    try { var bo = $('bsBody'); if (bo) bo.scrollTop = 0; } catch (e) {}
  };
  function rollType() {
    var tot = 0, i; for (i = 0; i < RTW.length; i++) tot += RTW[i];
    var q = Math.random() * tot, acc = 0;
    for (i = 0; i < RTYPES.length; i++) { acc += RTW[i]; if (q < acc) return RTYPES[i]; }
    return RTYPES[RTYPES.length - 1];
  }
  function rollOne() {
    var r = Math.random() * 100, acc = 0, g = 0;
    for (var i = 0; i < RRATE.length; i++) { acc += RRATE[i]; if (r < acc) { g = i; break; } g = i; }
    return { t: rollType(), g: g };
  }
  X.runePull = function (n) {
    var s = S(); if (!s) return false;
    n = parseInt(n, 10) || 10;
    if (n !== 1 && n !== 10 && n !== 30) n = 10;
    var cost = 2000 * n;   /* v16.13.2 : 1회 2,000 · 10회 20,000 · 30회 60,000💎 */
    if ((s.gems || 0) < cost) { toast('💎 다이아가 부족해요! (필요: ' + comma(cost) + ')'); return false; }
    s.gems -= cost;
    var r = runeState(), out = [];
    for (var i = 0; i < n; i++) out.push(rollOne());
    if (n >= 10 && !out.some(function (x) { return x.g >= 3; })) out[out.length - 1].g = 3;
    if (n >= 30 && !out.some(function (x) { return x.g >= 4; })) out[out.length - 1].g = 4;
    var added = [];
    /* v16.13.2 : 같은 (종류+등급) 룬은 새 카드 대신 Lv.UP */
    out.forEach(function (o) { added.push(runeGrant(o.t, o.g)); });
    X._lastPull = added;
    try { C().recalc(); C().save(); C().updateHUD(); } catch (e) {}
    refreshMainPanelIfNeeded();
    RU.screen = 'result'; RU.isOpen = true;
    var wrap = $('bsWrap'); if (wrap) { wrap.classList.remove('xmSheetEv'); wrap.classList.add('xmSheetRune'); }
    var ti = $('bsTitle'); if (ti) ti.innerHTML = '<span class="xmRTitle">🔮 룬 소환 결과</span>';
    renderRuneSheet();
    try { var bo = $('bsBody'); if (bo) bo.scrollTop = 0; } catch (e) {}
    return true;
  };
  X.equipRune = function (id) {
    var r = runeState(), byId = {};
    r.inv.forEach(function (x) { byId[x.id] = x; });
    var it = byId[id]; if (!it || r.eq.indexOf(id) >= 0) return false;
    var itV = runeVal(it.t, it.g, it.lv);
    var slot = -1;
    /* v16.13.2 : 빈 슬롯이 있으면 먼저 그곳에 장착 */
    for (var j = 0; j < 6; j++) { if (!r.eq[j]) { slot = j; break; } }
    if (slot < 0) {
      /* v16.13.4 : 6칸 만석 — 같은 종류 중 새 룬보다 약한 슬롯이 있으면 그 자리만 교체 (더 강한 같은 룬 자리는 보호) */
      var sw = -1, sv = Infinity;
      for (var i = 0; i < 6; i++) {
        var e = byId[r.eq[i]];
        if (e && e.t === it.t) { var ev = runeVal(e.t, e.g, e.lv); if (ev < sv) { sv = ev; sw = i; } }
      }
      if (sw >= 0 && itV > sv) {
        slot = sw;
      } else {
        /* 같은 종류가 없거나 이미 더 강한 룬이면 — 전체 슬롯 중 최저 실효 수치와 비교해 새 룬이 실제로 더 강할 때만 교체 */
        var wk = -1, wv = Infinity;
        for (var k = 0; k < 6; k++) { var o = byId[r.eq[k]]; if (o) { var ov = runeVal(o.t, o.g, o.lv); if (ov < wv) { wv = ov; wk = k; } } }
        if (wk >= 0 && itV > wv) slot = wk;
        else { toast('이미 더 강한 룬이 장착돼 있어요'); return false; }
      }
    }
    r.eq[slot] = id;
    try { C().recalc(); C().save(); C().updateHUD(); } catch (e) {}
    if (RU.isOpen && RU.screen === 'equip') renderRuneSheet();
    refreshMainPanelIfNeeded();
    return true;
  };
  X.unequipRune = function (id) {
    var r = runeState();
    var idx = r.eq.indexOf(id);
    if (idx < 0) return false;
    r.eq[idx] = null;
    try { C().recalc(); C().save(); C().updateHUD(); } catch (e) {}
    if (RU.isOpen && RU.screen === 'equip') renderRuneSheet();
    refreshMainPanelIfNeeded();
    return true;
  };
  X.equipAllBest = function () {
    var r = runeState();
    var best = invByValue().slice(0, 6);
    r.eq = [0, 1, 2, 3, 4, 5].map(function (i) { return best[i] ? best[i].id : null; });
    try { C().recalc(); C().save(); C().updateHUD(); } catch (e) {}
    /* v16.13.6 : 시트(룬 장착 화면)에서 눌러도 바깥 유물·룬 탭 패널을 항상 즉시 재렌더 — 6/6 장착 후 바깥이 빈 슬롯 6칸으로 남던 동기화 버그 수정 */
    if (RU.isOpen && RU.screen === 'equip') { renderRuneSheet(); refreshMainPanelIfNeeded(); }
    else if (!refreshMainPanelIfNeeded()) X.openRuneSheet('equip');
    return best.length;
  };
  X.unequipAll = function () {
    var r = runeState(), had = false;
    for (var i = 0; i < 6; i++) { if (r.eq[i]) had = true; r.eq[i] = null; }
    try { C().recalc(); C().save(); C().updateHUD(); } catch (e) {}
    if (RU.isOpen && RU.screen === 'equip') renderRuneSheet();
    refreshMainPanelIfNeeded();
    if (had) toast('🔓 장착 중인 룬을 모두 해제했어요');
    return had;
  };

  /* ══════════════════════════════════════════════════════════════════
     실제 recalc() 로 전달되는 보너스 (xmas 스킨/오라 + 장착 룬 합계)
     ══════════════════════════════════════════════════════════════════ */
  X.dbg = function () {
    var _sdi = sdStageInfo(), _sdc = SD_SKILL[_sdi.st] || SD_SKILL[1];
    return { sdFired: SDT.fired, rtuFired: RTU.fired, sdShots: SDT.shots.length, rtuShots: RTU.shots.length, sdActive: sdActive(), rtActive: rtActive(), sdSt: _sdi.st, sdLv: _sdi.lv, sdKind: _sdc.kind, sdBeams: SDT.beams.length, sdMeteors: SDT.meteors.length, sdPending: SDT.pending.length, sdBursts: SDT.bursts.length };
  };
  /* ══════════════════════════════════════════════════════════════════
     🏺🔮 장비 → 유물·룬 탭 : 룬 장착 슬롯(장착/탈착/해제) + 룬 뽑기 바로가기
     ══════════════════════════════════════════════════════════════════ */
  function refreshMainPanelIfNeeded() {
    try {
      var p = $('panel'); if (!p) return false;
      if (!p.querySelector('.xmGRune')) return false;
      var st = p.scrollTop || 0;
      /* v16.13.5 : 유물·룬 탭의 보유 룬 목록(.xmGRInv) 내부 스크롤도 그대로 유지 */
      var gi0 = p.querySelector('.xmGRInv'); var giSt = gi0 ? (gi0.scrollTop || 0) : 0;
      C().buildPanel();
      p.scrollTop = st;
      try { var gi1 = p.querySelector('.xmGRInv'); if (gi1) gi1.scrollTop = giSt; } catch (e) {}
      return true;
    } catch (e) { return false; }
  }
  X.gearRunePanelHTML = function () {
    var r = runeState(), byId = {};
    r.inv.forEach(function (it) { if (it && it.id) byId[it.id] = it; });
    var eqn = 0; for (var q = 0; q < 6; q++) if (r.eq[q]) eqn++;
    var sums = runeSums();
    var h = '<div class="xmGRune">';
    h += '<div class="xmGRuneHead"><span class="xmGRuneTtl">🔮 룬 장착</span>' +
         '<em>' + eqn + ' / 6칸 장착 · 보유 ' + r.inv.length + '종</em></div>';
    h += '<div class="xmGRSlots">';
    for (var i = 0; i < 6; i++) {
      var it = byId[r.eq[i]];
      if (!it) {
        h += '<div class="xmGRSlot empty"><span class="plus">＋</span><b>빈 슬롯</b></div>';
      } else {
        var gc = RG[clamp(it.g | 0, 0, 5)].c, tt = RT[it.t];
        h += '<button class="xmGRSlot on" style="--gc:' + gc + '" data-xmact="unequipId" data-id="' + it.id + '" aria-label="' + tt.n + ' 해제">' +
             '<span class="ic">' + runeSVG(it.t, it.g) + '</span>' +
             '<b>' + tt.n.replace('의 룬', '') + ' Lv.' + runeLvOf(it) + '</b>' +
             '<em>' + effectText(it.t, it.g, it.lv) + '</em>' +
             '<u>탭 해제</u></button>';
      }
    }
    h += '</div>';
    h += '<div class="xmGRSum">장착 효과: <b>공격력 +' + fmtPct(sums.atk || 0) + '%</b> · <b>치명피해 +' + fmtPct(sums.critDmg || 0) + '%</b> · <b>보스 +' + fmtPct(sums.bossDmg || 0) + '%</b> · <b>스킬 +' + fmtPct(sums.skillDmg || 0) + '%</b> · <b>골드 +' + fmtPct(sums.gold || 0) + '%</b> · <b>경험치 +' + fmtPct(sums.exp || 0) + '%</b></div>';
    h += '<div class="xmGRBtns">' +
         '<button class="xmGRBtn go" data-xmact="openRune">🔮 룬 뽑기</button>' +
         '<button class="xmGRBtn" data-xmact="openRuneEquip">🎒 룬 장착 화면</button>' +
         '<button class="xmGRBtn" data-xmact="equipAll">✨ 일괄 장착</button>' +
         '<button class="xmGRBtn gray" data-xmact="unequipAll">전체 해제</button>' +
         '</div>';
    if (r.inv.length) {
      var list = invSorted();
      h += '<div class="xmGRInvHead"><b>🎒 보유 룬</b><em>탭해서 바로 장착 / 해제</em></div><div class="xmGRInv">';
      list.forEach(function (it3) {
        var on = r.eq.indexOf(it3.id) >= 0;
        var gc3 = RG[clamp(it3.g | 0, 0, 5)].c, tt3 = RT[it3.t];
        h += '<button class="xmGRInvIt' + (on ? ' on' : '') + '" style="--gc:' + gc3 + '" data-xmact="' + (on ? 'unequipId' : 'equipId') + '" data-id="' + it3.id + '">' +
             '<span class="ic">' + runeSVG(it3.t, it3.g) + '</span>' +
             '<span class="tx"><b>' + tt3.n + ' Lv.' + runeLvOf(it3) + '</b><em>' + RG[it3.g].n + ' · ' + effectText(it3.t, it3.g, it3.lv) + '</em></span>' +
             '<u>' + (on ? '✓ 해제' : '장착') + '</u></button>';
      });
      h += '</div>';
    } else {
      h += '<div class="xmGRInvEmpty">아직 뽑은 룬이 없어요 · <b>🔮 룬 뽑기</b>로 첫 룬을 뽑아 보세요!</div>';
    }
    h += '<div class="xmGRDiv"><span>🏺 유물</span></div>';
    h += '</div>';
    return h;
  };

  /* v16.13.2 : 룬 레벨업 도우미 노출 (검증·밸런스 공통) */
  X.runeVal = runeVal; X.runeLvOf = runeLvOf; X.RUNE_LV_STEP = RUNE_LV_STEP;
  X._perf = function () { return { snow: SNOW_BACK.length + SNOW_FRONT.length, snowBack: SNOW_BACK.length, snowFront: SNOW_FRONT.length, bulbs: BULBS.length }; };
  X._bal = function () { return { RT: RT, RTYPES: RTYPES, RTW: RTW, RRATE: RRATE, RG: RG, RUNE_LV_STEP: RUNE_LV_STEP, RUNE_PULL_COST: [2000, 20000, 60000], runeVal: runeVal, runeLvOf: runeLvOf, XSHOP: XSHOP.map(function (it) { return { id: it.id, cost: it.cost, lim: it.lim, kind: it.kind, n: it.n }; }) }; };
  X.calcBonus = function () {
    var out = { atkPct: 0, critDmgPct: 0, bossPct: 0, cdrPct: 0, goldPct: 0, skillPct: 0, expPct: 0 };
    var s = S(); if (!s) return out;
    var x = s.xmas;
    if (x && x.eq) {
      if (x.eq.skin === 'santa') out.atkPct += 8;
      if (x.eq.aura) out.atkPct += 12;
    }
    var sums = runeSums();
    out.atkPct += sums.atk;
    out.critDmgPct += sums.critDmg;
    out.bossPct += sums.bossDmg;
    /* v16.13.3 : 신속의 룬 제거 — 쿨감(cdrPct)은 항상 0 */
    out.goldPct += sums.gold;
    out.skillPct += sums.skillDmg;
    out.expPct += sums.exp;
    return out;
  };

  /* ══════════════════════════════════════════════════════════════════
     클릭 위임 · rAF 루프 · 초기화
     ══════════════════════════════════════════════════════════════════ */
  function onDocClick(e) {
    var tg = e.target;
    if (tg && (tg.id === 'bsX' || tg.id === 'bsBack')) { XEV.open = false; RU.isOpen = false; refreshMainPanelIfNeeded(); return; }
    var el = tg && tg.closest ? tg.closest('[data-xmact]') : null;
    if (!el) return;
    var act = el.getAttribute('data-xmact');
    e.preventDefault(); e.stopPropagation();
    if (act === 'evBuy') { X.evBuy(el.getAttribute('data-id')); }
    else if (act === 'evToggle') { X.evToggle(el.getAttribute('data-id')); }
    else if (act === 'openRune') { X.openRuneSheet('gacha'); }
    else if (act === 'openRuneEquip') { X.openRuneSheet('equip'); }
    else if (act === 'runePull') { X.runePull(parseInt(el.getAttribute('data-n'), 10) || 10); }
    else if (act === 'runeEquip') { X.openRuneSheet('equip'); }
    else if (act === 'runeGacha') { X.openRuneSheet('gacha'); }
    else if (act === 'runeBack') { X.openRuneSheet('gacha'); }
    else if (act === 'equipId') { X.equipRune(el.getAttribute('data-id')); }
    else if (act === 'unequipId') { X.unequipRune(el.getAttribute('data-id')); }
    else if (act === 'equipAll') { X.equipAllBest(); }
    else if (act === 'unequipAll') { X.unequipAll(); }
  }
  var _started = false, _lastRTime = -1, _lastBulbT = -1;
  function tick() {
    var t = T();
    /* v16.13.2 최적화 : 전구 opacity 갱신을 100ms(10fps) 스로틀 — WebView 스타일/렌더 부하 절감, data-ph 조회도 1회만 */
    if (t - _lastBulbT >= 0.1) {
      _lastBulbT = t;
      for (var i = 0; i < BULBS.length; i++) {
        var ph = BULB_PH[i] || 0;
        var v = 0.60 + 0.40 * (0.5 + 0.5 * Math.sin(t * 2.7 + ph));
        BULBS[i].setAttribute('opacity', v.toFixed(2));
      }
    }
    /* 실시간 틱 — 전투 시간(R.time)이 흘러갈 때만 (정지·일시중지 중엔 멈춤) */
    try {
      var c0 = C();
      if (c0 && c0.R && !(c0.D && c0.D.on)) {
        var rt0 = c0.R.time || 0;
        if (_lastRTime < 0) _lastRTime = rt0;
        var rdt = rt0 - _lastRTime;
        _lastRTime = rt0;
        if (rdt > 0 && rdt < 0.6) {
          var gdt = Math.min(0.06, rdt);
          try { sdTick(gdt, t); } catch (e) {}
          try { rtTick(gdt, t); } catch (e) {}
          try { if (c0.fxTrimCaps) c0.fxTrimCaps(); } catch (e) {}
        }
      }
    } catch (e) {}
    /* 이벤트 팝업 갱신 */
    if (XEV.open) {
      var p = $('xmEvPop'), ps = XEV.popState;
      if (p && ps) {
        var k = (t - ps.t0) / ps.dur;
        if (k <= 0 || k >= 1) p.style.opacity = '0';
        else {
          var a = Math.min(1, k * 8) * Math.min(1, (1 - k) * 6);
          var sc = 0.86 + 0.14 * easeOutBack(Math.min(1, k * 5.5));
          p.style.opacity = a.toFixed(3);
          p.style.transform = 'translate(-50%,' + (-8 * easeOut(Math.min(1, k * 4))).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
        }
      }
    }
    window.requestAnimationFrame(tick);
  }
  function start() {
    if (_started) return; _started = true;
    buildSkin();
    document.addEventListener('click', onDocClick, false);
    try { sdImg('a'); sdImg('b'); } catch (e) {}
    window.requestAnimationFrame(tick);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 50); });
  else setTimeout(start, 50);
})();
