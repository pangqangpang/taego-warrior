/* 🌰🌸🔨 v16.21.0 : 부럼 깨기 · 벚꽃 낚시 · 태고 대장간 화면
   · 날짜 · 저장 · 보상 · 확률은 모두 xmas_live.js 의 __FEST__ 에 있다. 여기는 보여 주는 일만 한다
   · 처음 열 때 한 번만 불러온다. 미니앱에서는 window.__FESTART__ 에 그림을 넣어 이 파일 맨 앞에 붙인다 */
(function () {
'use strict';
if (window.__FESTV__ || !window.__FEST__ || !window.__CAVE__) return;
const K = window.__FEST__, C = window.__CAVE__, calm = matchMedia('(prefers-reduced-motion: reduce)');
const cm = n => Number(n).toLocaleString('ko-KR'), TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const out = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), back = t => { t = clamp(t, 0, 1); return 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); }, rnd = (a, b) => a + Math.random() * (b - a);

const CSS = `
@font-face{font-family:"FV Title";src:url(data:font/woff2;base64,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) format("woff2");font-display:block}
body.fv-on{overflow:hidden}
#fv{position:fixed;inset:0;z-index:70;display:grid;justify-items:center;font-family:Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;color:#fff;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;word-break:keep-all}
#fv[hidden]{display:none}
#fv *{box-sizing:border-box}#fv button{font-family:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}#fv b,#fv i,#fv em{font-style:normal}
#fv.nut{background:#0F1730;--ink:#141B38}#fv.fish{background:#6FAFBE;--ink:#1F5664}#fv.forge{background:#1A0E0C;--ink:#3A130C}
#fvA{position:relative;width:100%;max-width:560px;height:100%;overflow:hidden;display:flex;flex-direction:column}
#fvBg,#fvC{position:absolute;inset:0;width:100%;height:100%}#fvBg{background-repeat:no-repeat}
.fvH{position:relative;z-index:3;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 0}
.fvH h2{margin:0 auto 0 0;font:400 24px/1 "FV Title",sans-serif;-webkit-text-stroke:6px var(--ink);paint-order:stroke fill}
.fvB{width:44px;height:44px;flex:0 0 auto;display:grid;place-items:center;padding:0;border:0;border-radius:12px;background:rgba(10,14,26,.56);color:#fff}
.fvChip{display:flex;align-items:center;gap:5px;height:36px;padding:0 12px 0 7px;border-radius:10px;background:rgba(10,14,26,.62);font-weight:800;font-size:15px;font-variant-numeric:tabular-nums}
.fvChip i{width:24px;height:24px;background:center/contain no-repeat}
.fvGo{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:60px;border:0;border-radius:15px;font:400 23px/1 "FV Title",sans-serif;color:#fff;touch-action:none}
#fv .fvGo{font-family:"FV Title",sans-serif}.fvGo:active{transform:translateY(2px)}.fvGo[disabled]{opacity:1;transform:none}
.fvGo:focus-visible,.fvB:focus-visible,#fv .lk:focus-visible{outline:3px solid #fff;outline-offset:2px}
.lk{min-height:46px;padding:0 16px;border:0;background:none;color:inherit;font-weight:700;font-size:15px}
.fvSay{position:absolute;z-index:4;left:50%;top:19%;transform:translateX(-50%);width:max-content;max-width:88%;text-align:center;font:400 32px/1.25 "FV Title",sans-serif;-webkit-text-stroke:8px var(--ink);paint-order:stroke fill;pointer-events:none;opacity:0}
.fvSay.on{animation:fvSay 1.7s ease-out both}
@keyframes fvSay{0%{opacity:0;transform:translate(-50%,14px) scale(.8)}14%{opacity:1;transform:translate(-50%,0) scale(1.06)}22%,78%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-8px)}}
.fvUp{animation:fvUp .34s cubic-bezier(.2,.9,.3,1) both}@keyframes fvUp{from{transform:translateY(40px);opacity:0}}

/* 부럼 깨기 */
.ntB{position:absolute;z-index:3;left:0;right:0;bottom:0;padding:0 18px calc(22px + env(safe-area-inset-bottom));text-align:center}
.ntB p{margin:0 0 12px;font-weight:700;font-size:17px;line-height:1.45;color:#FBEBC3}
.ntP{display:flex;justify-content:center;gap:9px}.ntP i{width:13px;height:13px;border-radius:50%;background:rgba(255,236,190,.20)}.ntP i.on{background:#FFD879}
.ntR{padding:20px 18px 16px;border-radius:20px;background:#FBF6E9;color:#2B2430}
.ntR h3{margin:0;font:400 27px/1.2 "FV Title",sans-serif;color:#A8491F}.ntR>span{display:block;margin-top:5px;font-weight:600;font-size:14px;color:#6E5F55}
.ntG{display:grid;grid-template-columns:1fr 1fr;margin:15px 0 16px}.ntG div+div{border-left:1px solid #DFD2B4}
.ntG em{display:block;font-weight:600;font-size:13px;color:#6E5F55}.ntG b{display:block;margin-top:1px;font-weight:800;font-size:25px;font-variant-numeric:tabular-nums}
.nut .fvGo{background:#C8642A;box-shadow:inset 0 -4px 0 #A8491F}

/* 낚시 */
.fsB{position:absolute;z-index:3;left:0;right:0;bottom:0;padding:16px 16px calc(18px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(26,74,88,0),rgba(26,74,88,.80) 34%,#1D4F5D)}
.fsT{min-height:26px;margin:0 0 10px;text-align:center;font-weight:700;font-size:16.5px;line-height:1.5;text-shadow:0 1px 3px rgba(10,40,50,.7)}
.fish .fvGo{background:#D65A80;box-shadow:inset 0 -4px 0 #B93F67}.fish .fvGo.hold{background:#F0A53A;box-shadow:inset 0 -4px 0 #CC7C1B;color:#3B2204}.fish .fvGo.hold.dn{background:#FFC25E;box-shadow:none;transform:translateY(2px)}.fish .fvGo.rest{background:#3D7683;box-shadow:none;color:#CFE6E8}
.fsN{display:flex;justify-content:center;gap:6px;margin-top:12px}.fsN i{width:16px;height:16px;background:center/contain no-repeat}.fsN i.off{filter:grayscale(1) brightness(1.4);opacity:.34}
.fsG{margin:0 0 12px}
.fsBar{position:relative;height:42px;border-radius:12px;background:#123A46;border:3px solid #fff;overflow:hidden}
.fsZ{position:absolute;top:0;bottom:0;left:0;background:#5CC26B;border-radius:4px}.fsZ::after{content:'';position:absolute;inset:0;background:rgba(255,255,255,.28);height:9px;border-radius:4px 4px 0 0}
.fsM{position:absolute;top:-1px;bottom:-1px;left:0;width:36px;margin-left:-18px;display:grid;place-items:center}
.fsM::before{content:'';position:absolute;inset:0 13px;background:#E3342F;border-left:2px solid #fff;border-right:2px solid #fff}
.fsGa{position:relative;height:13px;margin-top:7px;border-radius:7px;background:rgba(10,40,50,.62);overflow:hidden}.fsGa i{position:absolute;inset:0;transform-origin:left;background:#FFD24A;border-radius:7px}.fsGa.low i{background:#F2705A}
.fsR{position:absolute;inset:0;z-index:5;display:grid;align-content:center;justify-items:center;padding:20px;background:rgba(14,50,62,.62)}
.fsCard{position:relative;width:100%;max-width:340px;padding:0 18px 16px;border-radius:22px;background:#FFFBF8;color:#2E3438;text-align:center}
.fsPic{position:relative;height:210px;margin:0 -18px;border-radius:22px 22px 0 0;overflow:hidden;display:grid;place-items:center;background:var(--r2)}
.fsPic::before{content:'';position:absolute;inset:-70%;background:repeating-conic-gradient(from 0deg,var(--r1) 0 9deg,transparent 9deg 24deg);opacity:.55;animation:fvSpin 40s linear infinite}@keyframes fvSpin{to{transform:rotate(1turn)}}
.fsF{position:relative;width:236px;height:236px;background-size:400% 300%;animation:fsHop .7s cubic-bezier(.2,1.3,.4,1) both}@keyframes fsHop{from{transform:translateY(90px) rotate(-26deg) scale(.5)}}
.fsCard h3{margin:14px 0 0;font:400 28px/1.15 "FV Title",sans-serif}.fsSt{height:24px;font-size:20px;line-height:24px;letter-spacing:2px;color:var(--r3)}
.fsNew{position:absolute;z-index:2;left:14px;top:14px;padding:5px 10px;border-radius:8px;background:#B93F67;color:#fff;font-weight:800;font-size:13px}
.fsPay{display:flex;align-items:center;justify-content:center;gap:7px;margin:6px 0 14px;font-weight:800;font-size:22px}.fsPay i{width:30px;height:30px;background:center/contain no-repeat}
.fsCard .fvGo{min-height:54px;font-size:21px}
.dx{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;background:#FBF0EC;color:#2E3438}
.dxH{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 12px 12px;background:#2F6F78;color:#fff}.dxH h2{margin:0 auto 0 0;font:400 23px/1 "FV Title",sans-serif}.dxH span{font-weight:800;font-size:15px}
.dxG{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:max-content;gap:9px;align-content:start;padding:14px 12px calc(20px + env(safe-area-inset-bottom))}
.dxC{padding-bottom:9px;border-radius:14px;background:#fff;border:1px solid #EBCFCB;text-align:center;overflow:hidden}
.dxP{height:88px;display:grid;place-items:center;background:var(--r2)}.dxP i{width:104px;height:104px;background-size:400% 300%}
.dxC.no .dxP{background:#E3E6E4}.dxC.no .dxP i{filter:brightness(0);opacity:.22}
.dxC b{display:block;margin-top:7px;font-weight:800;font-size:13.5px}.dxC em{display:block;font-size:12.5px;line-height:1.35;letter-spacing:1px;color:var(--r3)}.dxC span{display:block;font-weight:600;font-size:12px;color:#66686A}

/* 대장간 */
.fgS{position:relative;flex:1 1 auto;min-height:250px}
.fgS .fvSay{top:6%}
.fgL{position:relative;z-index:3;flex:0 0 auto;padding:0 14px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(26,14,12,0),#1A0E0C 26px)}
.fgBar{position:relative;height:42px;border-radius:12px;background:linear-gradient(180deg,#120806,#321A12);border:3px solid #C98E52;box-shadow:0 0 0 2px #2A120A,inset 0 3px 7px rgba(0,0,0,.7);overflow:hidden}
.fgBar::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,206,150,.13) 0 2px,transparent 2px 10%)}
.fgZ{position:absolute;top:0;bottom:0;background:linear-gradient(180deg,#FFF0A8,#FFC533 45%,#EE8F1C);box-shadow:0 0 16px 3px rgba(255,170,40,.7)}
.fgN{position:absolute;z-index:2;top:-1px;bottom:-1px;left:0;width:8px;margin-left:-4px;border-radius:3px;background:#fff;box-shadow:0 0 0 2px #5E1B0C,0 0 12px 2px rgba(255,255,255,.6)}
.fgBar.on{border-color:#FFE28A}.fgBar.idle .fgZ{opacity:.38;box-shadow:none}.fgBar.idle .fgN{opacity:0}.fgBar.gold{border-color:#FFE28A}.fgBar.gold .fgZ{opacity:1;box-shadow:0 0 22px 6px rgba(255,196,70,.9)}
.fgK{display:flex;align-items:center;justify-content:space-between;margin:9px 2px 9px;font-weight:700;font-size:14px;color:#E6C3A6}
.fgK span{display:flex;align-items:center;gap:6px}.fgK i{width:12px;height:12px;border-radius:50%;background:#55362A}.fgK i.o{background:#C98A5E}.fgK i.g{background:#FFC940}
.fgK b{color:#fff;font-weight:800;font-size:16px}
.forge .fvGo{background:linear-gradient(180deg,#FF9345,#DB5519);box-shadow:inset 0 2px 0 rgba(255,232,200,.55),inset 0 -4px 0 #9F3A0E,0 3px 0 #47150A;text-shadow:0 2px 0 rgba(90,24,4,.6)}.forge .fvGo.hit{background:linear-gradient(180deg,#FFE58A,#FFB92E);box-shadow:inset 0 2px 0 #FFF7D2,inset 0 -4px 0 #D3851B,0 3px 0 #47150A;color:#3A1D06;text-shadow:none}.forge .fvGo.rest{background:#3B241C;box-shadow:none;color:#C9A78F}
.fgO{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:11px}
.fgR{display:flex;flex-direction:column;align-items:stretch;padding:9px 7px 7px;border-radius:14px;background:linear-gradient(180deg,#3B2218,#26150F);border:1px solid #6B3D26;text-align:center}
.fgR .t{display:flex;align-items:center;justify-content:center;gap:4px;font-weight:700;font-size:13px;line-height:1.2;color:#F3DDCB;white-space:nowrap}.fgR .t svg{flex:0 0 auto;width:19px;height:19px}
.fgR .v{margin-top:3px;font-weight:800;font-size:21px;line-height:1.2;color:#FFD08F;font-variant-numeric:tabular-nums}
.fgR .m{height:7px;margin:5px 3px 8px;border-radius:4px;background:#140A07;overflow:hidden}.fgR .m i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#E2561C,#FFC24A);transform-origin:left;transition:transform .4s}
.fgR button{min-height:46px;padding:4px 2px;border:0;border-radius:10px;background:linear-gradient(180deg,#D9692C,#AE4313);box-shadow:inset 0 1px 0 rgba(255,220,180,.4),0 2px 0 #571D08;color:#fff;font-weight:800;line-height:1.3}.fgR button em{display:flex;align-items:center;justify-content:center;gap:2px;font-size:13.5px}.fgR button small{display:block;font-weight:700;font-size:12px;color:#FFE2C8}.fgR button.no{background:#432A20;box-shadow:none;color:#D3AE96}.fgR button.no small{color:#B7927B}.fgR .max{min-height:46px;display:grid;place-items:center;font-weight:800;font-size:12.5px;line-height:1.3;color:#FFC940}
.fgR.up{animation:fgUp .8s ease-out}@keyframes fgUp{20%{background:#A85A20;border-color:#FFD98A;transform:scale(1.05)}}.fgR.bad{animation:fgBad .4s}@keyframes fgBad{25%{transform:translateX(-5px)}60%{transform:translateX(5px)}}
.gm{display:inline-block;width:15px;height:15px;background:center/contain no-repeat}
.fgM{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}.fgM div{padding:8px 4px;border-radius:11px;background:#2A1913;text-align:center;font-weight:600;font-size:12px;line-height:1.35;color:#D8B49C}.fgM b{display:block;font-weight:800;font-size:12.5px;color:#FFC58A}.fgM .ok{color:#8FA88B}.fgM .ok b{color:#9CCB94}
.fgP{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;justify-content:flex-end;padding:20px 14px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(20,8,6,.45),rgba(20,8,6,.97) 46%)}
.fgP h3{margin:0;text-align:center;font:400 30px/1.2 "FV Title",sans-serif}.fgP h3.pf{color:#FFD45C}.fgP>p{margin:4px 0 14px;text-align:center;font-weight:600;font-size:14.5px;color:#F1CDB2}
.cd{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 12px;width:100%;min-height:78px;margin-bottom:9px;padding:11px 15px 11px 20px;border:0;border-radius:15px;background:#FFF4E6;color:#2C1A12;text-align:left;overflow:hidden}
.cd::before{content:'';position:absolute;left:0;top:0;bottom:0;width:7px;background:var(--c)}.cd:active{filter:brightness(.94)}
.cd em{font-weight:800;font-size:18px}.cd span{grid-column:1;font-weight:600;font-size:13.5px;line-height:1.4;color:#6E5243}.cd strong{grid-column:2;grid-row:1/3;text-align:right;font-weight:800;font-size:21px;line-height:1.2;color:var(--c);white-space:nowrap}.cd strong small{display:block;font-weight:700;font-size:12.5px;color:#6E5243}
.cd.keep{min-height:54px;background:#4A2E23;color:#FFE9D6}.cd.keep strong{color:#FFD9B8;font-size:16px;display:flex;align-items:center;gap:4px}
.cd.sel{animation:cdS .5s both}.cd.gone{opacity:.0;transition:opacity .2s}@keyframes cdS{40%{transform:scale(1.04)}}
.fgE{text-align:center;padding-bottom:26px}.fgE h3{font-size:36px}.fgE b.v{display:block;margin:10px 0 18px;font-weight:800;font-size:22px}
@media (max-height:720px){.fgM{display:none}.fgS{min-height:190px}.fvGo{min-height:54px}}
@media (max-height:560px){.fgS{min-height:130px;flex:0 0 40%}.fgL{flex:1 1 auto;min-height:0;overflow-y:auto}.fsPic{height:130px}.fsCard h3{margin-top:8px}.fsPay{margin:2px 0 8px}.fgP{justify-content:flex-start;overflow-y:auto;padding-top:12px;background:rgba(20,8,6,.95)}.fgP h3{font-size:22px}.fgP>p{margin-bottom:8px}.cd{min-height:56px;padding-top:6px;padding-bottom:6px;margin-bottom:6px}.cd.keep{min-height:46px}.ntR{padding:12px 16px}.ntG{margin:8px 0}}
@media (prefers-reduced-motion:reduce){.fvSay.on,.fvUp,.fsF,.fsPic::before,.fgR.up,.fgR.bad,.cd.sel{animation-duration:.01s;animation-iteration-count:1}.fvSay.on{animation:none;opacity:1}}
`;
{ const s = document.createElement('style'); s.id = 'fvCss'; s.textContent = CSS; document.head.appendChild(s); }
const wrap = document.createElement('div'); wrap.id = 'fv'; wrap.hidden = true; wrap.innerHTML = '<div id="fvA"></div>'; document.body.appendChild(wrap);
const app = wrap.firstChild, q = s => app.querySelector(s), url = k => `url("${K.art(k)}")`;
const BACK = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const GEM = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 1.5l8 6.2-3 12.4H7L4 7.700z' fill='%23FF9A3D' stroke='%23411a0a' stroke-width='1.800' stroke-linejoin='round'/%3E%3Cpath d='M12 1.500l3 7-3 11.600-3-11.600z' fill='%23FFD08A'/%3E%3Cpath d='M4 7.700l5 .8L7 20z' fill='%23D9601F'/%3E%3C/svg%3E\")";
{ const s = document.createElement('style'); s.textContent = `.gm,.fvChip i.gem{background-image:${GEM}}`; document.head.appendChild(s); }

/* ───────── 그림 ───────── */
const IM = {};
const load = ks => Promise.all(ks.map(k => IM[k] && IM[k].naturalWidth ? 0 : new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = k[0] === '@' ? ((window.__ART_DATA__ || {})[k.slice(1)] || 'art/' + k.slice(1) + '.webp') : K.art(k); IM[k] = i; })));
const has = k => IM[k] && IM[k].naturalWidth;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };

/* ───────── 소리 : 파일 없이 만들고, 게임의 효과음 설정을 그대로 따른다 ───────── */
let AC = null, OUT = null, NB = null;
function ac() {
  const X = C.SFX; if (!X || !X.on || X.ps || !(X.vol > 0) || !X.init()) return null;
  if (AC !== X.ac) { AC = X.ac; OUT = AC.createGain(); const c = AC.createDynamicsCompressor(); OUT.connect(c); c.connect(AC.destination); NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  OUT.gain.value = .28 * X.vol; if (AC.state === 'suspended') AC.resume().catch(() => {}); return AC;
}
function tone(f, at, len, v, type = 'sine', to = 0) { const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(OUT); o.start(t); o.stop(t + len + .03); }
function hiss(at, len, v, f, to, Q = .8, type = 'bandpass') { const t = AC.currentTime + at, s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NB; b.type = type; b.Q.value = Q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b); b.connect(g); g.connect(OUT); s.start(t, Math.random() * .5, len + .05); }
const SND = {
  tap() { tone(520, 0, .06, .09, 'triangle', 700); },
  knock(n) { tone(300 + n * 26, 0, .07, .5, 'triangle', 170); hiss(0, .05, .5, 2300 + n * 120, 0, 1.6); if (n > 3) hiss(.03, .09, .18, 4200, 0, 3); },
  crack() { hiss(0, .16, 1, 2600, 500, .6); tone(170, 0, .2, .7, 'triangle', 60); [784, 988, 1175, 1568].forEach((f, i) => { tone(f, .16 + i * .075, .6, .15, 'triangle'); tone(f * 2, .16 + i * .075, .3, .04); }); },
  cast() { hiss(0, .4, .34, 700, 3400, 1.4); }, plop() { tone(420, 0, .16, .3, 'sine', 140); hiss(.01, .2, .25, 900, 300, .7); },
  bite() { tone(880, 0, .1, .26, 'square'); tone(1175, .1, .22, .26, 'square'); hiss(0, .3, .4, 700, 1600, .7); },
  reel() { hiss(0, .03, .16, 3400, 0, 5); }, splash() { hiss(0, .6, .7, 1400, 320, .5); hiss(.08, .4, .3, 3800, 900, .7); },
  get(r) { [523, 659, 784, 1047, 1319].slice(0, 2 + r).forEach((f, i) => { tone(f, .12 + i * .1, i === 1 + r ? .9 : .3, .19, 'triangle'); tone(f / 2, .12 + i * .1, .3, .07); }); },
  miss() { tone(330, 0, .16, .22, 'triangle', 262); tone(220, .17, .3, .22, 'triangle', 165); },
  clang(g) { const b = g ? 1320 : 940; [1, 2.76, 5.4].forEach((m, i) => tone(b * m, 0, g ? .9 - i * .2 : .4 - i * .1, [.34, .16, .08][i])); hiss(0, .07, 1, 3400, 0, .7); hiss(.02, .22, .22, 6500, 0, 1.2); tone(150, 0, .2, 1, 'sine', 42); tone(b * 1.505, .005, .5, .12, 'sine'); if (g) { tone(1976, .06, .5, .1, 'triangle'); tone(2637, .12, .6, .08, 'triangle'); } },
  swing() { hiss(0, .16, .34, 500, 2600, 1.2); }, done() { hiss(0, .7, .4, 5200, 900, .6, 'highpass'); [523, 784, 1047, 1568].forEach((f, i) => { tone(f, .05 + i * .09, .8 - i * .08, .17, 'triangle'); tone(f * 2, .05 + i * .09, .35, .05); }); },
  up() { [659, 880, 1175].forEach((f, i) => tone(f, i * .07, .34, .16, 'triangle')); }, fire() { hiss(0, .5, .3, 260, 900, .8); }
};
const play = (k, a) => { try { if (ac()) SND[k](a); } catch (e) {} };

/* ───────── 공통 : 캔버스 · 알갱이 · 되풀이 ───────── */
let V = null, raf = 0, last = 0, W = 0, H = 0, D = 1, cv = null, G = null, shake = 0;
const P = [];
const add = p => { p.t = -(p.w || 0); if (P.length < 260) P.push(p); return p; };
const later = (s, f) => { const me = V; add({ d: s, end() { if (V === me) f(); } }); };
function bits(x, y, n, o) {
  if (calm.matches) n = Math.ceil(n / 4);
  for (let i = 0; i < n; i++) {
    const a = o.a === undefined ? rnd(0, TAU) : o.a + rnd(-1, 1) * (o.s || .6), v = rnd(.35, 1) * o.v, z = rnd(.6, 1.2) * o.z, c = o.c[i % o.c.length], p = { d: rnd(.6, 1) * o.d, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(0, TAU), vr: rnd(-9, 9) };
    p.step = (p, dt) => { p.vy += (o.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; };
    p.draw = (g, p, k) => {
      g.globalAlpha = k > .6 ? (1 - k) / .4 : 1;
      if (o.t === 'line') { const l = Math.hypot(p.vx, p.vy) * .035 + 2; g.strokeStyle = c; g.lineWidth = z * (1 - k * .7); g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); const q = Math.atan2(p.vy, p.vx); g.lineTo(p.x - Math.cos(q) * l, p.y - Math.sin(q) * l); g.stroke(); return; }
      g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = c;
      if (o.t === 'shell') { g.beginPath(); g.moveTo(-z, -z * .5); g.lineTo(z * .3, -z * .8); g.lineTo(z, z * .2); g.lineTo(-z * .2, z * .8); g.closePath(); g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#3A1C0E'; g.stroke(); }
      else { g.beginPath(); g.arc(0, 0, z * (1 - k * .5), 0, TAU); g.fill(); }
    };
    add(p);
  }
}
const ring = (x, y, r, col, d = .6, w = 3, flat = 1) => add({ d, draw(g, p, k) { g.globalAlpha = 1 - k; g.strokeStyle = col; g.lineWidth = w * (1 - k) + .5; g.beginPath(); g.ellipse(x, y, r * out(k), r * out(k) * flat, 0, 0, TAU); g.stroke(); } });
function size() {
  if (!cv) return; const r = cv.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
  if (V && V.size) V.size();
}
function loop(now) {
  raf = 0; if (!VW.shown || !V) return; raf = requestAnimationFrame(loop);
  if (now - last >= 0 && now - last < 1000 / 30 - 3) return;   /* v16.24.3 : 발열 줄이기 */
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; const me = V;
  G.setTransform(1, 0, 0, 1, 0, 0); G.clearRect(0, 0, cv.width, cv.height); G.setTransform(D, 0, 0, D, 0, 0);
  if (shake > 0) { shake = Math.max(0, shake - dt * 34); if (!calm.matches) G.translate(rnd(-1, 1) * shake, rnd(-1, 1) * shake); }
  V.frame(dt, now / 1000); if (V !== me) return;
  for (let i = 0; i < P.length; i++) {
    const p = P[i]; p.t += dt; if (p.t < 0) continue; const k = Math.min(1, p.t / p.d);
    if (p.step) p.step(p, dt, k); if (p.draw) { G.save(); p.draw(G, p, k); G.restore(); }
    if (k >= 1) { P.splice(i, 1); i--; if (p.end) p.end(); if (V !== me || !VW.shown) return; }
  }
  if (V.top) V.top(dt, now / 1000);
}
let sayT = 0;
function say(t, col) { const e = q('.fvSay'); if (!e) return; e.innerHTML = t; e.style.color = col || '#fff'; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), 1700); }
const head = (t, chip) => `<div class="fvH"><button type="button" class="fvB" data-a="back" aria-label="돌아가기">${BACK}</button><h2>${t}</h2>${chip}</div>`;
const chipN = v => { const b = q('.fvChip b'); if (b) b.textContent = cm(v); };
function rollN(from, to) { if (calm.matches) { chipN(to); return; } add({ d: .8, step(p, dt, k) { chipN(Math.round(lerp(from, to, out(k)))); }, end() { chipN(to); } }); }

/* ═════════ 부럼 깨기 ═════════ */
const nut = {
  art: ['br_nut0', 'br_nut1', 'br_pouch', 'br_coin', 'br_banner'], sheet: 'boreum',
  open() {
    const s = K.state('boreum'); this.n = 0; this.hitT = 9; this.dir = 1; this.openT = -1; this.done = false; this.cr = []; this.gift = null; this.bg = null;
    app.innerHTML = '<canvas id="fvC"></canvas><div class="fvSay"></div>' + head('부럼 깨기', `<div class="fvChip"><i style="background-image:${url('br_coin').replace(/"/g, "'")}"></i><b>${cm(s.coins)}</b></div>`) +
      `<div class="ntB"><p>호두를 톡톡 두드려 깨 보세요</p><div class="ntP">${'<i></i>'.repeat(K.FT.boreum.gift.tap)}</div></div>`;
    /* 금이 가는 모양 : 호두 가운데 줄에서 양쪽으로 갈라져 나간다 */
    for (let i = 0; i < K.FT.boreum.gift.tap - 1; i++) { const a = (i % 2 ? 0 : Math.PI) + rnd(-.55, .55), y0 = -.32 + ((i * 3) % 7) * .1, L = [[rnd(-.02, .02), y0]]; let x = L[0][0], y = y0, b = a; for (let j = 0; j < 4; j++) { b += rnd(-.6, .6); x += Math.cos(b) * .085; y += Math.sin(b) * .085; L.push([x, y]); } this.cr.push(L); }
  },
  size() {   /* 달밤 배경은 한 번만 그려 둔다 : 축제 그림의 보름달과 달집을 크게 보여 주고 위아래를 이어 준다 */
    const c = this.bg = mk(W * D, H * D), g = c.getContext('2d'), im = IM.br_banner, h = Math.max(H * .56, W * 1.02), k = h / 420, y0 = H * .045; g.scale(D, D);
    let l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#0C1935'); l.addColorStop(.2, '#122142'); l.addColorStop(.62, '#2A2430'); l.addColorStop(1, '#17121C'); g.fillStyle = l; g.fillRect(0, 0, W, H);
    if (has('br_banner')) { const t = mk(W * D, h * D), q = t.getContext('2d'); q.scale(D, D); q.drawImage(im, W * .5 - Math.max(588, 452 + W / k / 2) * k, 0, 1080 * k, h); q.globalCompositeOperation = 'destination-in'; l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(.13, '#000'); l.addColorStop(.80, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = l; q.fillRect(0, 0, W, h); g.drawImage(t, 0, y0, W, h); }
    /* 넓적한 돌 */
    const sy = this.y = H * (H < 520 ? .66 : .755), sr = this.sr = Math.min(W * .43, 210, H * .36), P0 = (dy, f) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 1 + .035 * Math.sin(a * 3 + 1) + .022 * Math.sin(a * 7); g.lineTo(W / 2 + Math.cos(a) * sr * r, sy + dy + Math.sin(a) * sr * .24 * r); } g.closePath(); g.fillStyle = f; g.fill(); };
    l = g.createRadialGradient(W / 2, sy, sr * .3, W / 2, sy, sr * 1.7); l.addColorStop(0, 'rgba(255,150,70,.26)'); l.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = l; g.fillRect(0, sy - sr * 1.7, W, sr * 3.4);
    g.lineWidth = 8; g.strokeStyle = '#1A1218'; g.lineJoin = 'round'; for (const d of [.17, .085, 0]) { P0(sr * d, '#51485A'); g.stroke(); } for (let d = .17; d > 0; d -= .012) P0(sr * d, d > .09 ? '#443B4C' : '#5A5062'); P0(0, '#8D8290');
    g.save(); g.clip(); g.fillStyle = '#A89B9F'; g.beginPath(); g.ellipse(W / 2 - sr * .12, sy - sr * .05, sr * .80, sr * .15, 0, 0, TAU); g.fill(); g.strokeStyle = '#655A6A'; g.lineWidth = 2.5; for (const v of [[-.8, .02, -.62, .08, -.5, .06], [.52, -.1, .66, -.05, .8, -.07], [.3, .14, .42, .17, .5, .15]]) { g.beginPath(); g.moveTo(W / 2 + v[0] * sr, sy + v[1] * sr); g.lineTo(W / 2 + v[2] * sr, sy + v[3] * sr); g.lineTo(W / 2 + v[4] * sr, sy + v[5] * sr); g.stroke(); } g.restore();
    const z = this.z = Math.min(W * .62, H * .32, 330), q0 = has('br_nut0') ? 1 : 0; this.nc = mk(z * D, z * D); if (q0) this.nutPic();
  },
  nutPic() {   /* 호두 그림 위에만 금을 그린다 (바깥으로 나가지 않게) */
    const z = this.z, c = this.nc, g = c.getContext('2d'); g.setTransform(D, 0, 0, D, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, z, z); g.drawImage(IM.br_nut0, 0, 0, z, z); if (!this.n) return;
    g.globalCompositeOperation = 'source-atop'; g.translate(z / 2, z * .5); g.lineJoin = 'round'; g.lineCap = 'round';
    const taper = (L, w) => { for (const [o, col, e] of [[2.2, '#EBBB82', 0], [0, '#2A120A', 0]]) for (let j = 0; j < L.length - 1; j++) { g.strokeStyle = col; g.lineWidth = Math.max(1.2, w * (1 - j / L.length)); g.beginPath(); g.moveTo(L[j][0] * z + o, L[j][1] * z + o); g.lineTo(L[j + 1][0] * z + o, L[j + 1][1] * z + o); g.stroke(); } };
    for (let i = 0; i < Math.min(this.n, this.cr.length); i++) taper(this.cr[i], 5.5); const m = this.n / 8 * .44, S = []; for (let i = 0; i <= 8; i++) S.push([Math.sin(i * 2.4) * .014 - .02, -m + i / 8 * m * 2]); for (const [col, w, o] of [['#EBBB82', 2, 3], ['#2A120A', 2.5 + this.n * .9, 0]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); S.forEach(v => g.lineTo(v[0] * z + o, v[1] * z)); g.stroke(); }
  },
  tap(x, y) {
    if (this.done || VW.lock) return; const z = this.z, cy = this.y - z * .44; if (Math.hypot(x - W / 2, y - cy) > z * .62) return;
    const N = K.FT.boreum.gift.tap; if (K.nut.state() !== 'can') { say('오늘은 이미 깼어요'); return; }
    this.n++; this.hitT = 0; this.dir = x < W / 2 ? 1 : -1; this.nutPic(); q('.ntP').children[this.n - 1].className = 'on';
    if (this.n < N) { play('knock', this.n); shake = 2 + this.n * .5; bits(x, y, 5 + this.n, { v: 230, g: 900, z: 4.5, d: .6, t: 'shell', c: ['#B56F35', '#8A4B22', '#D59A5A'], a: -Math.PI / 2, s: 1.5 }); if (this.n === N - 1) q('.ntB p').textContent = '한 번만 더!'; return; }
    /* 마지막 : 선물을 먼저 저장하고 나서 보여 준다 */
    const was = K.state('boreum').coins, g = this.gift = K.nut.crack(); if (!g) { say('잠시 뒤에 다시 해 주세요'); this.n = 0; this.nutPic(); q('.ntP').innerHTML = '<i></i>'.repeat(N); return; }
    this.done = true; this.openT = 0; play('crack'); shake = 12; q('.ntB').style.visibility = 'hidden';
    bits(W / 2, cy, 34, { v: 560, g: 1100, z: 8, d: 1.1, t: 'shell', c: ['#B56F35', '#8A4B22', '#D59A5A', '#6B3718'] }); bits(W / 2, cy, 26, { v: 420, g: 120, z: 3, d: 1, c: ['#FFE9A8', '#FFFFFF', '#FFCE5C'] }); ring(W / 2, cy, z * 1.1, '#FFF2C4', .6, 9);
    say(['올해도 부스럼 없이!', '이도 튼튼, 몸도 튼튼!', '내 더위 사 가라!'][g.n % 3], '#FFE9A8');
    later(1.35, () => { rollN(was, was + g.coin); q('.ntB').innerHTML = `<div class="ntR fvUp"><h3>${g.big ? '큰 선물이 나왔어요!' : '호두가 깨졌어요!'}</h3><span>${g.n}번째 부럼</span><div class="ntG"><div><em>다이아</em><b>${cm(g.gem)}</b></div><div><em>호두</em><b>${cm(g.coin)}</b></div></div><button type="button" class="fvGo" data-a="leave">받았어요</button></div>`; q('.ntB').style.visibility = ''; });
  },
  frame(dt, t) {
    const g = G; if (this.bg) g.drawImage(this.bg, 0, 0, W, H); if (!has('br_nut0')) return; this.hitT += dt;
    const z = this.z, y = this.y, k = clamp(this.hitT / .28, 0, 1), sq = this.hitT < .28 ? Math.sin(k * Math.PI) * .10 : 0, rot = this.hitT < .5 ? Math.sin(this.hitT * 34) * .07 * (1 - this.hitT / .5) * this.dir : (this.done ? 0 : Math.sin(t * 1.4) * .012);
    if (this.openT < 0) {
      g.fillStyle = 'rgba(20,16,40,.42)'; g.beginPath(); g.ellipse(W / 2, y + 3, z * (.33 + sq * .5), z * .07, 0, 0, TAU); g.fill();
      g.save(); g.translate(W / 2, y + z * .03); g.rotate(rot); g.scale(1 + sq, 1 - sq); g.drawImage(this.nc, -z / 2, -z * .98, z, z);
      g.restore(); return;
    }
    /* 양쪽으로 쪼개지고 복주머니가 튀어나온다 */
    this.openT += dt; const o = out(this.openT / .5), cy = y - z * .46, l = g.createRadialGradient(W / 2, cy, 0, W / 2, cy, z * 1.1);
    g.save(); g.globalCompositeOperation = 'lighter'; l.addColorStop(0, 'rgba(255,232,160,.85)'); l.addColorStop(.35, 'rgba(255,206,110,.30)'); l.addColorStop(1, 'rgba(255,190,90,0)'); g.globalAlpha = o; g.fillStyle = l; g.fillRect(0, cy - z * 1.1, W, z * 2.2);
    g.translate(W / 2, cy); g.rotate(t * .16); const rl = g.createRadialGradient(0, 0, z * .1, 0, 0, z * 1.3); rl.addColorStop(0, 'rgba(255,226,150,.34)'); rl.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = rl; for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(-z * .13, -z * 1.3 * o); g.lineTo(z * .13, -z * 1.3 * o); g.fill(); } g.restore();
    for (const s of [-1, 1]) { g.save(); g.translate(W / 2 + s * z * .30 * o, y + z * .03); g.rotate(s * .46 * o); g.beginPath(); g.rect(s < 0 ? -z : 0, -z * 1.1, z, z * 1.3); g.clip(); g.drawImage(IM.br_nut1, -z / 2, -z * .98, z, z); g.restore(); }
    const pk = this.openT - .18; if (pk > 0 && has('br_pouch')) { const b = back(pk / .5), h = z * .46, w = h * 112 / 129; g.save(); g.translate(W / 2, y - z * .06 - z * .52 * b + Math.sin(t * 2.4) * 4); g.rotate(Math.sin(t * 1.9) * .06); g.scale(Math.max(.01, b), Math.max(.01, b)); g.drawImage(IM.br_pouch, -w / 2, -h / 2, w, h); g.restore(); }
  }
};

/* ═════════ 벚꽃 낚시 ═════════ */
/* 귀할수록 : 초록 칸이 좁고 · 많이 움직이고 · 빠르고 · 놓쳤을 때 더 빨리 줄어든다 */
const LV = { 1: { size: .38, move: .05, speed: .9, drain: .11, sh: .8 }, 2: { size: .29, move: .17, speed: 1.35, drain: .19, sh: 1.05 }, 3: { size: .235, move: .22, speed: 1.6, drain: .26, sh: 1.3 }, 4: { size: .21, move: .26, speed: 1.8, drain: .27, sh: 1.8 } };
const RC = { 1: ['#C4DDD6', '#DCEBE5', '#4F7F78'], 2: ['#A9CDEE', '#CBE1F5', '#2E6DAE'], 3: ['#FFD98A', '#FFE9BC', '#B8740E'], 4: ['#BBA0F0', '#D9C8F8', '#6B3CC0'] };
const zoneAt = (L, t) => clamp(.5 + L.move * (Math.sin(t * L.speed) * .75 + Math.sin(t * L.speed * 2.3) * .25), L.size / 2, 1 - L.size / 2);
function fightStep(f, hold, dt) {
  f.v += (hold ? 2.6 : -2.6) * dt; f.v *= Math.pow(.08, dt); f.p += f.v * dt; if (f.p < 0) { f.p = 0; f.v = Math.max(0, f.v); } if (f.p > 1) { f.p = 1; f.v = Math.min(0, f.v); }
  f.t += dt; f.z = zoneAt(f.L, f.t); f.in = Math.abs(f.p - f.z) <= f.L.size / 2 + .012; f.g += f.in ? (.27 + f.t * .015) * dt : (f.t > .9 ? -f.L.drain * dt : 0); f.g = Math.min(1, f.g); return f.g >= 1 ? 1 : f.g <= 0 ? -1 : 0;
}
const newFight = r => ({ L: LV[r], p: .5, v: 0, t: 0, z: .5, g: .3, in: true });
const cell = i => `background-image:${url('fs_fish').replace(/"/g, "'")};background-position:${(i % 4) * 33.3333}% ${(i >> 2) * 50}%`, stars = r => '★'.repeat(r), vars = r => `--r1:${RC[r][0]};--r2:${RC[r][1]};--r3:${RC[r][2]}`;
const fish = {
  art: ['fs_bg', 'fs_fish', 'fs_float', 'fs_coin'], sheet: 'fishing',
  open(dexOnly) {
    const s = K.state('fishing'); this.st = 'idle'; this.hold = false; this.f = null; this.c = null; this.bend = 0; this.fx = 0; this.fy = 0; this.rip = 0; this.petal = Array.from({ length: calm.matches ? 0 : 16 }, (_, i) => ({ x: Math.random(), y: Math.random(), v: rnd(.03, .07), s: rnd(8, 15), p: i }));
    const c = url('fs_coin').replace(/"/g, "'");
    app.innerHTML = `<div id="fvBg" style="background-image:${url('fs_bg').replace(/"/g, "'")};background-size:cover;background-position:22% 0"></div><canvas id="fvC"></canvas><div class="fvSay" style="top:24%"></div>` + head('벚꽃 낚시터', `<button type="button" class="fvB" data-a="dex" aria-label="물고기 도감" style="width:auto;padding:0 13px;font-weight:800;font-size:15px">도감</button><div class="fvChip"><i style="background-image:${c}"></i><b>${cm(s.coins)}</b></div>`) +
      `<div class="fsB"><div class="fsG" hidden><div class="fsBar"><div class="fsZ"></div><div class="fsM"></div></div><div class="fsGa"><i></i></div></div><p class="fsT"></p><button type="button" class="fvGo" data-a="go"></button><div class="fsN"></div></div>`;
    this.ui(); if (!K.isOn('fishing') || K.fish.left() === 0) this.dex();
  },
  size() { this.tx = W * .46; this.ty = H * .575; if (this.st === 'idle') { this.fx = W * .60; this.fy = H * .50; } },
  ui() {
    const n = K.fish.left(), b = q('.fvGo'), s = this.st, M = { idle: n > 0 ? '강에 낚싯줄을 던져 보세요' : n < 0 ? '인터넷에 연결되면 던질 수 있어요' : '오늘 낚시는 끝났어요. 내일 또 만나요!', cast: '휘익!', wait: '찌가 쑥 들어갈 때까지 기다려요', bite: '지금이야! 얼른 눌러요!', fight: '빨간 바늘을 초록 칸 안에 맞춰요', land: '', miss: '' };
    q('.fsT').textContent = M[s] || ''; q('.fsG').hidden = s !== 'fight'; b.className = 'fvGo' + (s === 'fight' ? ' hold' : (s === 'bite' ? '' : (s === 'idle' && n > 0 ? '' : ' rest')));
    b.textContent = s === 'fight' ? '꾹 누르면 오른쪽으로' : s === 'bite' ? '낚아채기!' : s === 'wait' ? '기다리는 중' : s === 'idle' ? (n > 0 ? '던지기' : '내일 다시') : s === 'cast' ? '던지는 중' : s === 'land' ? '잡았다!' : '아이고!';
    q('.fsN').innerHTML = n < 0 ? '' : Array.from({ length: K.FT.fishing.casts }, (_, i) => `<i class="${i < n ? '' : 'off'}" style="background-image:${url('fs_float').replace(/"/g, "'")}"></i>`).join('');
  },
  set(s) { this.st = s; this.at = 0; this.ui(); },
  down(e) {
    if (q('.fsR') || q('.dx')) return; const inB = e.target.closest && e.target.closest('.fvGo');
    if (this.st === 'fight') { this.hold = true; q('.fvGo').classList.add('dn'); return; }
    if (this.st === 'bite') { this.hook(); return; }
    if (this.st === 'wait') { if (inB || !e.target.closest('.fvH')) { this.early = (this.early || 0) + 1; if (this.early % 3 === 1) say('아직이에요!'); } return; }
    if (this.st === 'idle' && inB) this.cast();
  },
  up() { this.hold = false; const b = q('.fvGo'); if (b) b.classList.remove('dn'); },
  cast() {
    const c = K.fish.cast(); if (!c) { play('tap'); this.ui(); return; } this.c = c; this.early = 0; this.wait = rnd(1.6, 4.4); this.side = Math.random() < .5 ? -1 : 1; this.nib = rnd(.35, .6) * this.wait; play('cast'); this.set('cast');
  },
  hook() { play('splash'); this.f = newFight(this.c.fish.r); this.splash(18); this.set('fight'); this.hold = true; q('.fvGo').classList.add('dn'); if (!this.taught) { this.taught = true; say('누르면 오른쪽, 떼면 왼쪽!'); } },
  splash(n) { bits(this.fx, this.fy, n, { v: 330, g: 900, z: 5, d: .7, c: ['#FFFFFF', '#DDF3F6', '#A9DCE6'], a: -Math.PI / 2, s: .8 }); ring(this.fx, this.fy, 70, '#FFFFFF', .8, 4, .34); },
  lose(t) { play('miss'); this.set('miss'); say(t); later(1.25, () => { this.set('idle'); if (K.fish.left() === 0) this.end(); }); },
  land() {
    const was = K.state('fishing').coins, r = K.fish.get(); if (!r) { this.set('idle'); return; } play('splash'); this.splash(34); shake = 7; this.set('land'); const i = this.c.i, x0 = this.fx, y0 = this.fy;
    add({ d: .85, draw(g, p, k) { const z = 90 + 70 * k; g.translate(lerp(x0, W * .5, k), y0 - Math.sin(k * 2.4) * H * .26); g.rotate(-1.1 + k * 1.5); g.drawImage(IM.fs_fish, (i % 4) * 256, (i >> 2) * 256, 256, 256, -z, -z, z * 2, z * 2); }, end: () => { if (V !== this) return; play('get', r.fish.r); rollN(was, was + r.pay); this.card(r, i); } });
  },
  card(r, i) {
    const n = K.fish.left(), e = document.createElement('div'); e.className = 'fsR'; e.style.cssText = vars(r.fish.r);
    e.innerHTML = `<div class="fsCard fvUp" role="dialog" aria-label="${r.fish.n}를 잡았어요">${r.isNew ? '<div class="fsNew">처음 잡았어요!</div>' : ''}<div class="fsPic"><div class="fsF" style="${cell(i)}"></div></div><h3>${r.fish.n}</h3><div class="fsSt" aria-label="별 ${r.fish.r}개">${stars(r.fish.r)}</div><div class="fsPay"><i style="background-image:${url('fs_coin').replace(/"/g, "'")}"></i>+${cm(r.pay)}</div><button type="button" class="fvGo" data-a="again">${n > 0 ? '또 던지기' : '좋아요'}</button><button type="button" class="lk" data-a="shut">${n > 0 ? n + '번 남았어요 · 잠깐 쉬기' : '물고기 도감 보기'}</button></div>`;
    app.appendChild(e); if (r.fish.r > 2) for (let k = 0; k < 3; k++) later(k * .3, () => bits(rnd(.2, .8) * W, rnd(.1, .3) * H, 16, { v: 260, g: 260, z: 5, d: 1.4, c: ['#FFC6D5', '#FFE08A', '#FFFFFF'] }));
  },
  act(a) {
    if (a === 'dex') { if (this.st === 'idle') { play('tap'); this.dex(); } else say('낚시가 끝나면 볼 수 있어요'); return true; }
    if (a === 'again' || a === 'shut') { const e = q('.fsR'); if (e) e.remove(); this.set('idle'); play('tap'); const n = K.fish.left(); if (n > 0 && a === 'again') this.cast(); else if (n < 1 && a === 'shut') this.dex(); return true; }
    if (a === 'dexx') { q('.dx').remove(); return true; }
  },
  end() { say('오늘 낚시 끝!'); },
  dex() {
    const s = K.state('fishing'), d = s.dex || {}, got = K.FISH.filter(f => d[f.id]).length, e = document.createElement('div'); e.className = 'dx fvUp';
    e.innerHTML = `<div class="dxH"><button type="button" class="fvB" data-a="${K.isOn('fishing') ? 'dexx' : 'back'}" aria-label="돌아가기">${BACK}</button><h2>물고기 도감</h2><span>${got} / ${K.FISH.length}</span></div><div class="dxG">${K.FISH.map((f, i) => `<div class="dxC${d[f.id] ? '' : ' no'}" style="${vars(f.r)}"><div class="dxP"><i style="${cell(i)}"></i></div><b>${d[f.id] ? f.n : '???'}</b><em aria-label="별 ${f.r}개">${stars(f.r)}</em><span>${d[f.id] ? cm(d[f.id]) + '마리' : '아직 못 봤어요'}</span></div>`).join('')}</div>`; app.appendChild(e);
  },
  back() { const e = q('.dx'); if (e && K.isOn('fishing')) { e.remove(); return true; } if (q('.fsR')) { this.act('back'); q('.fsR').remove(); this.set('idle'); return true; } return false; },
  frame(dt, t) {
    this.at += dt; const s = this.st, g = G; let dip = 0, tens = 0;
    if (s === 'idle' || s === 'miss') { const k = out(this.at / .5); this.fx = lerp(this.fx, W * .60, k * .3); this.fy = lerp(this.fy, H * .50 + Math.sin(t * 1.7) * 5, k * .3); }
    else if (s === 'cast') { const k = clamp(this.at / .7, 0, 1); this.fx = lerp(W * .60, this.tx, k); this.fy = lerp(H * .50, this.ty, k) - Math.sin(k * Math.PI) * H * .17; if (k >= 1) { play('plop'); this.splash(8); this.set('wait'); } }
    else if (s === 'wait') {
      this.fx = this.tx + Math.sin(t * .8) * 4; this.fy = this.ty + Math.sin(t * 2.1) * 2.5; const nb = this.at - this.nib; if (nb > 0 && nb < .3) dip = Math.sin(nb / .3 * Math.PI) * 9; if (nb > 0 && nb - dt <= 0) ring(this.fx, this.fy, 34, '#fff', .8, 2.4, .34);
      if ((this.rip -= dt) < 0) { this.rip = 1.5; ring(this.fx, this.fy + 4, 26, 'rgba(255,255,255,.8)', 1.6, 2, .34); }
      if (this.at >= this.wait) { play('bite'); shake = 5; this.splash(12); this.set('bite'); }
    } else if (s === 'bite') { dip = 24 + Math.sin(t * 40) * 3; tens = .5; if (this.at > 1.15) { this.lose('앗, 늦었어요!'); dip = 0; } }
    else if (s === 'fight') {
      const f = this.f, r = fightStep(f, this.hold, dt), w = this.c.fish.r; tens = .55 + f.g * .45; dip = 15; this.fx = this.tx + Math.sin(f.t * (1.1 + w * .25)) * W * .16 + Math.sin(f.t * 5) * 4; this.fy = this.ty + Math.cos(f.t * (1.4 + w * .2)) * H * .026 + f.g * H * .03;
      if ((this.rip -= dt) < 0) { this.rip = .16; bits(this.fx, this.fy, 3, { v: 190, g: 800, z: 3.6, d: .45, c: ['#fff', '#D2EEF3'], a: -Math.PI / 2, s: .9 }); ring(this.fx, this.fy, 40, 'rgba(255,255,255,.85)', .6, 2.5, .34); if (this.hold) play('reel'); }
      const B = q('.fsBar').clientWidth, z = q('.fsZ'), m = q('.fsM'), a = q('.fsGa'); z.style.width = f.L.size * 100 + '%'; z.style.transform = `translateX(${(f.z - f.L.size / 2) * B}px)`; z.style.background = f.in ? '#5CC26B' : '#4B8F6A'; m.style.transform = `translateX(${lerp(8, B - 8, f.p)}px)`; a.firstChild.style.transform = `scaleX(${Math.max(0, f.g)})`; a.classList.toggle('low', !f.in && f.g < .28);
      if (r > 0) { this.up(); this.land(); } else if (r < 0) { this.up(); this.splash(10); this.lose('놓쳤어요!'); }
    }
    this.bend = lerp(this.bend, tens, Math.min(1, dt * 9));
    /* 물속 그림자 */
    if (s === 'wait' || s === 'bite' || s === 'fight') {
      const L = LV[this.c.fish.r], k = s === 'wait' ? clamp(this.at / this.wait, 0, 1) : 1, z = 34 * L.sh, ang = s === 'fight' ? Math.sin(this.f.t * (1.1 + this.c.fish.r * .25) + 1.57) * -.5 : 0, dir = s === 'fight' ? (Math.cos(this.f.t * 1.3) > 0 ? 1 : -1) : -this.side;
      const x = s === 'wait' ? this.tx + this.side * (1 - out(k)) * W * .55 + this.side * z * 1.1 + Math.sin(t * 1.5) * 9 : this.fx - dir * z * .6, y = (s === 'wait' ? this.ty + 24 : this.fy + 20);
      g.save(); g.globalAlpha = s === 'wait' ? .10 + k * .26 : .42; g.fillStyle = '#12404F'; g.translate(x, y); g.scale(dir, .62); g.rotate(ang); const wv = Math.sin(t * (s === 'wait' ? 6 : 17)) * z * .16; g.beginPath(); g.moveTo(z, 0); g.bezierCurveTo(z * .7, -z * .42, -z * .1, -z * .44, -z * .78, wv * .4 - z * .07); g.quadraticCurveTo(-z * 1.05, wv - z * .10, -z * 1.35, wv - z * .40); g.quadraticCurveTo(-z * 1.16, wv, -z * 1.35, wv + z * .40); g.quadraticCurveTo(-z * 1.05, wv + z * .10, -z * .78, wv * .4 + z * .07); g.bezierCurveTo(-z * .1, z * .44, z * .7, z * .42, z, 0); g.fill(); g.restore();
    }
    /* 낚싯대 : 오른쪽 아래에서 뻗어 나와 힘을 받으면 휜다 */
    const sw = s === 'cast' ? Math.sin(clamp(this.at / .4, 0, 1) * Math.PI) * -.3 : 0, bx = W * 1.03, by = H * .80, b = this.bend, tx = W * (.68 + sw * -.5) - b * W * .07 + (s === 'fight' ? Math.sin(t * 31) * 2.4 : 0), ty = H * (.335 + sw * .18) + b * H * .085, mx = W * .90 + b * W * .03, my = H * .50 - b * H * .05;
    const at = u => [(1 - u) * (1 - u) * bx + 2 * u * (1 - u) * mx + u * u * tx, (1 - u) * (1 - u) * by + 2 * u * (1 - u) * my + u * u * ty];
    g.lineCap = 'round'; for (const [c, e] of [['#3B2417', 3.4], ['#C08A4C', 0]]) for (let i = 0; i < 22; i++) { const p = at(i / 22), n = at((i + 1) / 22); g.strokeStyle = e ? c : (i % 6 === 5 ? '#7C5230' : c); g.lineWidth = lerp(11, 2.6, i / 21) + e; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(n[0], n[1]); g.stroke(); }
    const fy = this.fy + dip, sag = s === 'fight' || s === 'bite' ? 4 : 46; g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo((tx + this.fx) / 2, (ty + fy) / 2 + sag, this.fx, fy - 17); g.stroke();
    if (s !== 'land' && has('fs_float')) { const inW = s === 'wait' || s === 'bite' || s === 'fight', z = 44; g.save(); if (inW) { g.beginPath(); g.rect(0, 0, W, this.fy + 8); g.clip(); } g.translate(this.fx, fy); g.rotate(s === 'fight' ? Math.sin(t * 13) * .35 : Math.sin(t * 1.9) * .1); g.drawImage(IM.fs_float, -z / 2, -z / 2, z, z); g.restore(); if (inW) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); g.ellipse(this.fx, this.fy + 8, 19, 5.5, 0, 0, Math.PI); g.stroke(); } }
    if (s === 'bite') { const k = back(this.at / .22), y = this.fy - 78; g.save(); g.translate(this.fx, y + Math.sin(t * 26) * 2); g.scale(k, k); g.fillStyle = '#fff'; g.strokeStyle = '#7A1F2B'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 27, 1.9, 1.24 + TAU); g.lineTo(0, 41); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#E3342F'; g.font = '400 38px "FV Title",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 0, 2); g.restore(); }
  },
  top(dt) {
    for (const p of this.petal) { p.y += p.v * dt; p.x -= p.v * .8 * dt; if (p.y > .8) { p.y = -.03; p.x = Math.random() * 1.3; } const a = this.at0 = (this.at0 || 0) + dt * .06; G.save(); G.translate(p.x * W + Math.sin(a * 3 + p.p) * 16, p.y * H); G.rotate(a * 2 + p.p); G.scale(1, .5 + .5 * Math.abs(Math.sin(a * 3 + p.p * 2))); G.fillStyle = p.p % 3 ? '#FFC4D3' : '#FFE1E9'; const z = p.s; G.beginPath(); G.moveTo(0, z * .6); G.bezierCurveTo(-z * .6, z * .2, -z * .5, -z * .5, 0, -z * .35); G.bezierCurveTo(z * .5, -z * .5, z * .6, z * .2, 0, z * .6); G.fill(); G.restore(); }
  }
};

/* ═════════ 태고 대장간 ═════════ */
const gem = '<i class="gm" aria-hidden="true"></i>', pc = v => `+${v}%`, OPN = k => K.FG.OP[k].n;
const SPEED = [.95, 1.12, 1.3], ZONE = .2;
const forge = {
  art: [], sheet: '',
  open() {
    this.art0 = '@w' + String(clamp(C.tierOf ? C.tierOf(C.S.weapon.eq) || 1 : 1, 1, 52)).padStart(2, '0'); load([this.art0, '@bg_volcano', 'forge_set']); this.hot = null; this.fin = -1; this.stop = 0; this.fl = 0; this.zm = 0;
    this.run = false; this.picked = false; this.dr = 1; this.p = 0; this.hitT = 9; this.heat = 0; this.heroOk = false; this.zc = .5; this.lockT = 0; this.emb = 0; this.goldHit = false;
    app.innerHTML = `<canvas id="fvC"></canvas>` + head('태고 대장간', '<div class="fvChip"><i class="gem"></i><b></b></div>') + `<div class="fgS"><div class="fvSay"></div></div><div class="fgL"><div class="fgBar idle"><div class="fgZ"></div><div class="fgN"></div></div><div class="fgK"></div><button type="button" class="fvGo" data-a="go"></button><div class="fgO"></div><div class="fgM"></div></div>`;
    this.zone(); this.ui(); const s = K.forge.state(); if (!s.seen) { s.seen = true; C.save(); } if (s.cards) this.cards();
  },
  zone() { this.zc = rnd(.24, .82); const z = q('.fgZ'); z.style.left = (this.zc - ZONE / 2) * 100 + '%'; z.style.width = ZONE * 100 + '%'; },
  ui(fx) {
    const s = K.forge.state(), b = q('.fvGo'); chipN(s.gem); this.heat0 = s.cards ? 1 : (s.hit + (this.run ? .5 : 0)) / 3;
    q('.fgK').innerHTML = `<span>망치 <b>${s.ham}개</b></span><span>${[0, 1, 2].map(i => `<i class="${i < s.hit ? (i < s.pf ? 'g' : 'o') : ''}"></i>`).join('')} ${s.hit} / 3번</span>`;
    b.className = 'fvGo' + (s.ham < 1 ? ' rest' : this.run ? ' hit' : ''); b.textContent = s.ham < 1 ? (K.today() ? '내일 망치 3개를 줘요' : '인터넷에 연결되면 망치를 줘요') : this.run ? '금색일 때 누르기!' : '두드리기';
    q('.fgO').innerHTML = s.ops.map((o, i) => { const c = K.forge.cost(o), cap = K.FG.OP[o.k].cap; return `<div class="fgR${fx && fx.i === i ? (fx.ok ? ' up' : ' bad') : ''}"><div class="t">${oic(o.k)}<span>${OPN(o.k)}</span></div><b class="v">${pc(o.v)}</b><div class="m"><i style="transform:scaleX(${o.v / cap})"></i></div>${c ? `<button type="button" data-a="up" data-i="${i}" class="${s.gem < c.gem ? 'no' : ''}" aria-label="${OPN(o.k)} 올리기, 보석 ${c.gem}개, 성공 ${c.p}퍼센트"><em>올리기 ${gem}${c.gem}</em><small>성공 ${c.p}%</small></button>` : '<div class="max">끝까지<br>올렸어요</div>'}</div>`; }).join('');
    q('.fgM').innerHTML = K.FG.MIS.map((m, i) => { const ok = s.mis & (1 << i); return `<div class="${ok ? 'ok' : ''}">${m[1]}<b>${ok ? '받았어요' : '망치 +1'}</b></div>`; }).join('');
  },
  size() {
    const b = this.bg = mk(W * D, H * D), g = b.getContext('2d'), im = IM['@bg_volcano']; g.scale(D, D); g.fillStyle = '#2A0F0A'; g.fillRect(0, 0, W, H); const sH = this.sH = q('.fgL').offsetTop + 20;
    if (has('@bg_volcano')) { const k = Math.max(W / 1024, sH / 420), w = 1024 * k; g.drawImage(im, (W - w) * .32, sH - 420 * k, w, 484 * k); this.bgOk = true; }
    let l = g.createLinearGradient(0, 0, 0, sH); l.addColorStop(0, 'rgba(22,6,10,.62)'); l.addColorStop(.35, 'rgba(22,6,10,.30)'); l.addColorStop(.75, 'rgba(22,6,8,.16)'); l.addColorStop(1, '#1A0E0C'); g.fillStyle = l; g.fillRect(0, 0, W, sH); g.fillStyle = '#1A0E0C'; g.fillRect(0, sH, W, H);
    l = g.createRadialGradient(W * .55, sH * .6, sH * .25, W * .55, sH * .6, Math.max(W, sH) * .8); l.addColorStop(0, 'rgba(20,4,8,0)'); l.addColorStop(1, 'rgba(20,4,8,.62)'); g.fillStyle = l; g.fillRect(0, 0, W, sH);
    /* 자리 : 모루 윗면 한가운데(tx, ty)를 먼저 잡고, 전사는 망치가 거기에 닿는 곳에 선다 */
    const aw = this.aw = Math.min(W * .47, 235, (sH - 76) * .74); this.k = aw / 122; const h2 = this.hero(2); this.tx = W / 2 + aw * (h2 && h2.far ? .43 : .32); this.gy = sH - 44; this.ty = this.gy + 24 - aw * .747 * .846; this.u = aw / 190;
  },
  down(e) { if (q('.fgP')) return; if (e.target.closest('.fvGo') || (this.run && !e.target.closest('.fvH,.fgO'))) this.go(); },
  go() {
    const s = K.forge.state(); if (s.cards) { this.cards(); return; } if (this.lockT > 0) return; if (s.ham < 1) { play('tap'); return; }
    if (!this.run) { this.run = true; this.p = 0; this.zone(); q('.fgBar').className = 'fgBar'; play('fire'); this.ui(); return; }
    const gold = Math.abs(this.p - this.zc) <= ZONE / 2 + .008, r = K.forge.hit(gold); this.run = false; if (!r) { this.ui(); return; }
    this.lockT = 1; this.hitT = 0; this.goldHit = gold; this.r = r; play('swing');
  },
  land() {   /* 망치가 닿는 순간 */
    const r = this.r, x = this.tx, y = this.ty - 6, gold = this.goldHit; play('clang', gold); shake = gold ? 15 : 8; this.stop = calm.matches ? 0 : gold ? .12 : .06; this.fl = gold ? 1 : .55; this.zm = gold ? 1 : .45;
    const up = -Math.PI / 2, hotC = gold ? ['#FFFBE2', '#FFE27A', '#FFB03A'] : ['#FFE9B8', '#FFB14E', '#F0651F'];
    bits(x, y, gold ? 54 : 26, { v: gold ? 760 : 520, g: 1150, z: 3.6, d: gold ? .9 : .6, t: 'line', c: hotC, a: up, s: 1.45 });
    bits(x, y, gold ? 18 : 8, { v: gold ? 420 : 300, g: 900, z: 3.2, d: 1.1, c: hotC, a: up, s: 1.2 });
    for (let i = 0; i < (gold ? 7 : 4) && !calm.matches; i++) { const sx = x + rnd(-34, 34), v = rnd(20, 60), z = rnd(12, 24); add({ d: rnd(.7, 1.2), draw(g, p, k) { g.globalAlpha = (1 - k) * .26; g.fillStyle = '#E9C7AE'; g.beginPath(); g.arc(sx + (sx - x) * k, y - p.t * v, z * (.6 + k), 0, TAU); g.fill(); } }); }
    if (gold) star(x, y); ring(x, y, gold ? 170 : 96, gold ? '#FFE9A0' : '#FFB067', .4, gold ? 10 : 5, .42);
    say(gold ? '완벽!' : '깡!', gold ? '#FFE06A' : '#FFE3CC'); q('.fgBar').className = 'fgBar idle' + (gold ? ' gold' : ''); this.ui();
    if (r.mis.length) later(.75, () => say('망치 +' + r.mis.length, '#FFC58A'));
    if (r.done) { later(.45, () => { this.fin = 0; play('done'); }); later(1.75, () => { this.lockT = 0; this.fin = -1; this.cards(r); }); } else later(.72, () => { this.lockT = 0; if (K.forge.state().ham > 0 && !q('.fgP')) this.go(); });
  },
  cards(r) {
    const R = K.forge.read(K.forge.state()); if (!R || q('.fgP')) return; const e = document.createElement('div'); e.className = 'fgP';
    const T = { sure: ['확실하게', '#2F7D46'], big: ['크게 노리기', '#C9451A'], swap: ['바꾸기', '#2E64A8'] };
    e.innerHTML = `<h3 class="${R.pf ? 'pf' : ''}">${R.pf ? '완벽한 제련!' : '제련 끝!'}</h3><p>${r ? `보석 ${r.gem}개를 얻었어요. ` : ''}하나를 골라요</p><div class="fvUp">` + R.list.map(c => c.t === 'keep' ? `<button type="button" class="cd keep" data-a="pick" data-i="keep"><em>그대로 두기</em><strong>${gem}+${c.gem}</strong></button>` :
      `<button type="button" class="cd" data-a="pick" data-i="${c.id}" style="--c:${T[c.t][1]}"><em>${T[c.t][0]}</em><span>${c.t === 'swap' ? `${OPN(c.k)} ${pc(c.from)} 대신` : c.t === 'big' ? `${OPN(c.k)} · 안 돼도 그대로예요` : `${OPN(c.k)} · 꼭 올라가요`}</span><strong>${c.t === 'swap' ? `${OPN(c.nk)}<small>${pc(c.to)}로 시작</small>` : `${pc(+(c.to - c.from).toFixed(1))}<small>성공 ${c.p}%</small>`}</strong></button>`).join('') + '</div>'; app.appendChild(e);
  },
  act(a, el) {
    if (a === 'pick') {
      if (this.picked) return true; const r = K.forge.pick(el.dataset.i); if (!r) return true; this.picked = true; app.querySelectorAll('.cd').forEach(c => c.classList.add(c === el ? 'sel' : 'gone')); play('tap');
      later(r.c.t === 'big' ? .85 : .35, () => {
        this.picked = false; const p = q('.fgP'), c = r.c; if (!p) return; if (c.t === 'keep') { p.remove(); this.ui(); return; }
        play(r.ok ? 'up' : 'miss'); if (r.ok) { bits(W / 2, H * .6, 40, { v: 480, g: 500, z: 4, d: 1.1, c: ['#FFE48A', '#FFB04A', '#FFFFFF'] }); }
        p.innerHTML = `<div class="fgE fvUp"><h3 class="${r.ok ? 'pf' : ''}">${c.t === 'swap' ? '바꿨어요!' : r.ok ? '올라갔어요!' : '아쉬워요'}</h3><b class="v">${c.t === 'swap' ? `${OPN(c.nk)} ${pc(c.to)}` : r.ok ? `${OPN(c.k)} ${pc(c.from)} → ${pc(c.to)}` : `${OPN(c.k)} ${pc(c.from)} 그대로예요`}</b>${r.mis.length ? '<p style="margin:0 0 14px;font-weight:700;color:#FFC58A">옵션을 올려서 망치 +1</p>' : ''}<button type="button" class="fvGo" data-a="ok">확인</button></div>`; this.ui(r.ok && c.t !== 'swap' ? { i: c.i, ok: true } : null);
      }); return true;
    }
    if (a === 'ok') { q('.fgP').remove(); play('tap'); return true; }
    if (a === 'up') {
      if (this.run || this.lockT > 0) return true; const i = +el.dataset.i, s = K.forge.state(), c = K.forge.cost(s.ops[i]); if (c && s.gem < c.gem) { play('tap'); say(`보석이 ${c.gem - s.gem}개 모자라요`); return true; }
      const r = K.forge.up(i); if (!r) return true; play(r.ok ? 'up' : 'miss'); say(r.ok ? `${OPN(s.ops[i].k)} ${pc(r.to)}` : '아쉬워요! 그대로예요', r.ok ? '#FFE06A' : ''); if (r.mis.length) later(1, () => say('망치 +1', '#FFC58A')); this.ui(r); return true;
    }
  },
  back() { const p = q('.fgP'); if (p && !K.forge.state().cards) { p.remove(); return true; } return false; },
  /* 전사 한 컷 : 입은 스킨이 있으면 그 그림, 없으면 문명별 기본 전사. 0 쉬기 · 1 치켜들기 · 2 내리치기 */
  hero(n) {
    const c = window.__XMAS && window.__XMAS.heroCut && window.__XMAS.heroCut(n); if (c) return c.im && c.im.naturalWidth ? { x: c.x, y: c.y + c.dy, far: 1, r: 6, draw: g => g.drawImage(c.im, -c.w / 2, c.dy - c.h, c.w, c.h) } : null;
    const h = C.heroCuts && C.heroCuts(); if (!h) return null; const m = [3, 1, 2][n], tw = (h.im.naturalWidth || h.im.width) / 4, th = h.im.naturalHeight || h.im.height;
    return { x: h.p[m].x, y: h.p[m].y, far: 0, r: 8, draw: g => g.drawImage(h.im, m * tw, 0, tw, th, (h.off - h.fw / 2) * h.s, -h.foot * h.s, h.fw * h.s, h.fh * h.s) };
  },
  hammer(g, x, y, a, L) { const im = IM.forge_set; if (!has('forge_set')) return; const z = L / 249.6; g.save(); g.translate(x, y); g.rotate(a - .464); g.scale(-z, z); g.drawImage(im, 573, 0, 311, 224, -288, -29, 311, 224); g.restore(); },
  weapon(g, z, glow) {
    const im = IM[this.art0]; if (!has(this.art0)) return; const w = im.naturalWidth, h = im.naturalHeight, k = z / Math.max(w, h);
    if (!this.hot) { const c = this.hot = mk(w, h), q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; const l = q.createLinearGradient(0, h, w, 0); l.addColorStop(0, '#D8420E'); l.addColorStop(.45, '#FF8A1F'); l.addColorStop(1, '#FFE27A'); q.fillStyle = l; q.fillRect(0, 0, w, h); }
    if (this.heat > .03) { g.shadowColor = `rgba(255,128,24,${Math.min(1, this.heat * 1.1)})`; g.shadowBlur = (16 + 20 * this.heat) * D; } g.drawImage(im, -w * k / 2, -h * k / 2, w * k, h * k); g.shadowBlur = 0;
    g.globalAlpha *= clamp(this.heat * .95 * glow, 0, 1); g.drawImage(this.hot, -w * k / 2, -h * k / 2, w * k, h * k); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .45; g.drawImage(im, -w * k / 2, -h * k / 2, w * k, h * k);
  },
  frame(dt, t) {
    const g = G, k = this.k, tx = this.tx, ty = this.ty, aw = this.aw; if ((!this.bgOk && has('@bg_volcano')) || (!this.heroOk && this.hero(2))) { this.heroOk = !!this.hero(2); this.size(); }
    if (this.run) { this.p += dt * SPEED[K.forge.state().hit] * (this.dr || 1); if (this.p > 1) { this.p = 2 - this.p; this.dr = -1; } if (this.p < 0) { this.p = -this.p; this.dr = 1; } q('.fgN').style.transform = `translateX(${this.p * q('.fgBar').clientWidth}px)`; q('.fgBar').classList.toggle('on', Math.abs(this.p - this.zc) <= ZONE / 2); } else if (!this.lockT) this.dr = 1;
    this.heat = lerp(this.heat, clamp(this.heat0, 0, 1), Math.min(1, dt * 5)); this.fl = Math.max(0, this.fl - dt * 4.2); this.zm = Math.max(0, this.zm - dt * 4);
    let hd = dt; if (this.stop > 0) { this.stop -= dt; hd = 0; } const HIT = .15, was = this.hitT; this.hitT += hd; if (was < HIT && this.hitT >= HIT) { this.hitT = HIT; this.land(); }
    if ((this.emb -= dt) < 0 && !calm.matches) { this.emb = .13; const ex = rnd(0, W), v = rnd(28, 78), z = rnd(1.1, 2.8), ph = rnd(0, 6), y0 = this.gy + 16; add({ d: rnd(2, 3.6), draw(c, p, q) { c.globalAlpha = Math.sin(q * Math.PI) * .9; c.fillStyle = q < .5 ? '#FFC46A' : '#FF7A34'; c.beginPath(); c.arc(ex + Math.sin(p.t * 1.7 + ph) * 14, y0 - p.t * v, z, 0, TAU); c.fill(); } }); }
    g.save(); if (!calm.matches && this.zm > 0) { const z = 1 + .055 * this.zm; g.translate(tx, ty); g.scale(z, z); g.translate(-tx, -ty); }
    if (this.bg) g.drawImage(this.bg, 0, 0, W, H);
    const fl = .82 + .1 * Math.sin(t * 7) + .06 * Math.sin(t * 12.7), glow = (r, a, c) => { const l = g.createRadialGradient(tx, ty, 0, tx, ty, r); l.addColorStop(0, `rgba(${c},${a})`); l.addColorStop(1, `rgba(${c},0)`); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = l; g.fillRect(0, 0, W, this.sH); g.restore(); };
    glow(aw * 1.25, (.14 + this.heat * .34) * fl, '255,122,36');
    /* 전사 */
    const h = this.hitT, st = h < .1 ? 1 : h < .46 ? 2 : this.run ? 1 : 0, H2 = this.hero(2), Hn = this.hero(st), L = H2 && !H2.far ? 98 : 68, sin = H2 ? clamp(((ty - this.gy) / k - 2 - L * .30 - H2.y) / L, -.7, .7) : 0, a2 = Math.asin(sin), hx = H2 ? tx - (L * Math.cos(a2) + H2.x) * k : 0;
    const A1 = -1.8, a = h < .06 ? lerp(A1, A1 - .3, h / .06) : h < .1 ? lerp(A1 - .3, -1.1, (h - .06) / .04) : h < HIT ? lerp(-.75, a2, (h - .1) / (HIT - .1)) : h < .46 ? a2 - .10 * Math.sin(clamp((h - HIT) / .31, 0, 1) * Math.PI) : this.run ? A1 + Math.sin(t * 9) * .035 : -2.2 + Math.sin(t * 2.2) * .02;
    if (Hn) {
      const br = calm.matches || st ? 0 : (Math.sin(t * 2.6) * .5 - .5) * 1.4, lean = h < .1 ? -.05 : h < .46 ? .06 : this.run ? -.03 : 0;
      g.save(); g.translate(hx, this.gy); g.fillStyle = 'rgba(8,2,4,.5)'; g.beginPath(); g.ellipse(0, 1, 34 * k, 6 * k, 0, 0, TAU); g.fill(); g.scale(k, k); g.translate(0, br); g.rotate(st === 2 ? 0 : lean);
      if (st !== 2) this.hammer(g, Hn.x, Hn.y, a, L * (st ? (H2.far ? .92 : .68) : (H2.far ? .92 : .72))); Hn.draw(g); if (st !== 2) { g.save(); g.beginPath(); g.arc(Hn.x, Hn.y, Hn.r, 0, TAU); g.clip(); Hn.draw(g); g.restore(); } g.restore();
    }
    /* 모루 */
    g.save(); g.fillStyle = 'rgba(8,2,4,.55)'; g.beginPath(); g.ellipse(tx - aw * .12, this.gy + 16, aw * .46, aw * .075, 0, 0, TAU); g.fill(); const sq = h >= HIT && h < .3 ? 1 - .035 * (1 - (h - HIT) / .15) : 1, ah = aw * .747; g.translate(tx - aw * .609, this.gy + 24); g.scale(1, sq);
    if (has('forge_set')) g.drawImage(IM.forge_set, 0, 0, 565, 423, 0, -ah, aw, ah); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; { const l = g.createRadialGradient(0, 0, 0, 0, 0, aw * .34); l.addColorStop(0, `rgba(255,140,40,${(.1 + this.heat * .55) * fl})`); l.addColorStop(1, 'rgba(255,90,20,0)'); g.translate(tx, ty + 3); g.rotate(-.2); g.scale(1, .36); g.fillStyle = l; g.beginPath(); g.arc(0, 0, aw * .34, 0, TAU); g.fill(); } g.restore();
    /* 모루 위의 내 무기 : 두드릴수록 벌겋게 달아오르고, 다 되면 떠오른다 */
    if (this.fin >= 0) {
      this.fin += dt; const f = out(this.fin / .5), y = ty - f * aw * .5; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(tx, y); g.rotate(t * .5); const R = aw * .85 * f, l = g.createRadialGradient(0, 0, 0, 0, 0, R + 1); l.addColorStop(0, 'rgba(255,206,110,.72)'); l.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = l; for (let i = 0; i < 10; i++) { g.rotate(TAU / 10); g.beginPath(); g.moveTo(0, 0); g.lineTo(R, -R * .12); g.lineTo(R, R * .12); g.fill(); } g.restore();
      g.save(); g.translate(tx, y); g.rotate(lerp(.52, 0, f)); this.weapon(g, aw * lerp(.62, .78, back(this.fin / .5)), fl); g.restore();
    } else { g.save(); g.fillStyle = 'rgba(12,4,6,.42)'; g.translate(tx, ty + 5); g.rotate(-.22); g.beginPath(); g.ellipse(0, 0, aw * .27, aw * .03, 0, 0, TAU); g.fill(); g.restore(); g.save(); g.translate(tx, ty - 3 + (h >= HIT && h < .24 ? -7 * Math.sin((h - HIT) / .09 * Math.PI) : 0)); g.rotate(.54); this.weapon(g, aw * .62, fl); g.restore(); }
    /* 내리치는 순간에는 망치가 가장 앞에 온다 */
    if (Hn && st === 2) {
      g.save(); g.translate(hx, this.gy); g.scale(k, k); const e = clamp((h - .1) / .06, 0, 1) * (1 - clamp((h - .17) / .16, 0, 1));
      if (e > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const q = i / 14; g.globalAlpha = e * .30 * q; g.strokeStyle = '#FFE2A8'; g.lineWidth = 26 * q + 3; g.beginPath(); g.arc(Hn.x, Hn.y, L * .98, a2 - 1.75 * (1 - q), a2 - 1.75 * (1 - q) + .14); g.stroke(); } g.restore(); }
      this.hammer(g, Hn.x, Hn.y, a, L); g.beginPath(); g.arc(Hn.x, Hn.y, Hn.r, 0, TAU); g.clip(); Hn.draw(g); g.restore();
    }
    if (this.fl > 0) glow(aw * 1.7, this.fl * .85, this.goldHit ? '255,226,150' : '255,160,80');
    g.restore();
  }
};
/* 완벽하게 맞았을 때 : 네 갈래로 번쩍 */
const star = (x, y) => add({ d: .26, draw(g, p, k) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k; g.fillStyle = '#FFF6CF'; g.translate(x, y); for (let i = 0; i < 4; i++) { const r = (i % 2 ? 78 : 150) * (.5 + out(k) * .6); g.rotate(TAU / 4); g.beginPath(); g.moveTo(0, -9 * (1 - k)); g.lineTo(r, 0); g.lineTo(0, 9 * (1 - k)); g.fill(); } } });
const OIC = { atk: '<path d="M19.500 2.500l-1.200 5.600-8.300 8.300-2.900-2.900 8.300-8.300z" fill="#DDE3EE"/><path d="M4.800 12.200l7 7M7.600 16.400l-4.300 4.300" stroke-width="3.200"/>', skill: '<path d="M12.500 2c1 4 5.500 6 5.500 11.500a6.200 6.200 0 0 1-12.400 0c0-2.600 1.300-4 2.200-5.400.6 1.300 1.200 2 2 2.400C9.500 7.500 10.500 4.500 12.500 2z" fill="#FF9A3D"/><path d="M12 12.500c1.500 1.600 2.600 2.700 2.600 4.300a2.600 2.600 0 0 1-5.200 0c0-1.600 1.300-2.700 2.600-4.300z" fill="#FFE08A" stroke="none"/>', crit: '<path d="M12 1.800l2.500 6 6.400-1.600-3.300 5.700 4 5-6.400.3L12 23l-3.200-5.800-6.400-.3 4-5L3.100 6.200l6.400 1.600z" fill="#FFD04A"/>', boss: '<path d="M3 3c.4 3 1.600 4.600 3.600 5.400C8 7 10 6.300 12 6.300s4 .7 5.400 2.100C19.400 7.600 20.600 6 21 3c2 4 1.300 7.600-1.500 9.500.3 3.200-1.500 5.500-3.700 6.300V22H8.200v-3.200c-2.200-.8-4-3.100-3.700-6.300C1.700 10.600 1 7 3 3z" fill="#E9DCC4"/><path d="M8.600 12.500l2 1.600M15.400 12.500l-2 1.600" stroke-width="2.600"/>', gold: '<circle cx="12" cy="12" r="9.500" fill="#FFC940"/><circle cx="12" cy="12" r="5.600" fill="#E89F20" stroke-width="1.400"/>' };
const oic = k => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1C0D08" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${OIC[k] || ''}</svg>`;

/* ───────── 열고 닫기 ───────── */
const VIEWS = { nut, fish, forge };
const VW = window.__FESTV__ = {
  shown: false, cover: false, lock: false,
  async open(kind) {
    if (VW.shown) VW.close(); const v = VIEWS[kind]; if (!v) return; VW.shown = true; VW.lock = true; wrap.className = kind; wrap.hidden = false; app.innerHTML = ''; document.body.classList.add('fv-on');
    const tok = VW.tok = {}; await Promise.race([Promise.all([load(v.art), document.fonts && document.fonts.load ? document.fonts.load('400 24px "FV Title"', '가') : 0]).catch(() => {}), new Promise(r => setTimeout(r, 6000))]);
    if (!VW.shown || VW.tok !== tok) return; P.length = 0; shake = 0; V = v; v.at = 0; v.open(); cv = q('#fvC'); G = cv.getContext('2d'); size(); VW.cover = true; VW.lock = false; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  },
  close() { if (!VW.shown) return; VW.shown = VW.cover = false; if (V && V.up) V.up(); V = null; cv = null; P.length = 0; cancelAnimationFrame(raf); raf = 0; wrap.hidden = true; app.innerHTML = ''; document.body.classList.remove('fv-on'); try { C.save(); C.updateHUD(); C.buildPanel(); } catch (e) {} },
  leave() { const s = V && V.sheet; VW.close(); if (s) K.sheet(s); },
  back() { if (V && V.back && V.back()) return; VW.leave(); },
  on() { if (V && V.ui && !(V.st && V.st !== 'idle')) V.ui(); },
  sim: { LV, zoneAt, fightStep, newFight }, view: () => V
};
app.addEventListener('pointerdown', e => { if (!V || VW.lock) return; if (V === nut) { if (!e.target.closest('button')) { const r = cv.getBoundingClientRect(); nut.tap(e.clientX - r.left, e.clientY - r.top); } } else V.down(e); });
['pointerup', 'pointercancel', 'blur'].forEach(n => window.addEventListener(n, () => { if (V && V.up) V.up(); }));
app.addEventListener('contextmenu', e => e.preventDefault());
app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || !V) return; const a = b.dataset.a; e.stopPropagation();
  if (a === 'back') { play('tap'); VW.back(); } else if (a === 'leave') { play('tap'); VW.leave(); } else if (a === 'go') { if (e.detail === 0) { V.down(e); if (V && V.st !== 'fight' && V.up) V.up(); } } else if (V.act) V.act(a, b);
});
window.addEventListener('keydown', e => { if (V === nut && !VW.lock && (e.key === ' ' || e.key === 'Enter') && !e.repeat && !(e.target.closest && e.target.closest('#fv button'))) { e.preventDefault(); nut.tap(W / 2, nut.y - nut.z * .44); } });
new ResizeObserver(() => { if (VW.shown && V) size(); }).observe(app);
document.addEventListener('visibilitychange', () => { if (document.hidden && V && V.up) V.up(); });
})();
