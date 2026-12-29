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
.dxG{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:9px;align-content:start;padding:14px 12px calc(20px + env(safe-area-inset-bottom))}
.dxC{padding-bottom:9px;border-radius:14px;background:#fff;border:1px solid #EBCFCB;text-align:center;overflow:hidden}
.dxP{height:88px;display:grid;place-items:center;background:var(--r2)}.dxP i{width:104px;height:104px;background-size:400% 300%}
.dxC.no .dxP{background:#E3E6E4}.dxC.no .dxP i{filter:brightness(0);opacity:.22}
.dxC b{display:block;margin-top:7px;font-weight:800;font-size:13.5px}.dxC em{display:block;font-size:12.5px;line-height:1.35;letter-spacing:1px;color:var(--r3)}.dxC span{display:block;font-weight:600;font-size:12px;color:#66686A}

/* 대장간 */
.fgS{position:relative;flex:1 1 auto;min-height:250px}
.fgS .fvSay{top:6%}
.fgL{position:relative;z-index:3;flex:0 0 auto;padding:0 14px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(26,14,12,0),#1A0E0C 26px)}
.fgBar{position:relative;height:38px;border-radius:10px;background:#2C1711;border:3px solid #F0C9A0;overflow:hidden}
.fgZ{position:absolute;top:0;bottom:0;background:#FFC940}.fgZ::after{content:'';position:absolute;left:0;right:0;top:0;height:9px;background:rgba(255,255,255,.42)}
.fgN{position:absolute;top:0;bottom:0;left:0;width:6px;margin-left:-3px;background:#fff;box-shadow:0 0 0 2px #7A2412}
.fgBar.idle .fgZ{opacity:.4}.fgBar.idle .fgN{opacity:0}
.fgK{display:flex;align-items:center;justify-content:space-between;margin:9px 2px 9px;font-weight:700;font-size:14px;color:#E6C3A6}
.fgK span{display:flex;align-items:center;gap:6px}.fgK i{width:12px;height:12px;border-radius:50%;background:#55362A}.fgK i.o{background:#C98A5E}.fgK i.g{background:#FFC940}
.fgK b{color:#fff;font-weight:800;font-size:16px}
.forge .fvGo{background:#E2672A;box-shadow:inset 0 -4px 0 #AE4313}.forge .fvGo.hit{background:#FFC940;box-shadow:inset 0 -4px 0 #D3901B;color:#3A1D06}.forge .fvGo.rest{background:#3B241C;box-shadow:none;color:#C9A78F}
.fgO{margin-top:12px;border-radius:15px;background:#2A1913}
.fgR{display:grid;grid-template-columns:minmax(0,1fr) 118px;align-items:center;gap:12px;min-height:58px;padding:7px 8px 7px 13px}.fgR+.fgR{border-top:1px solid #432A20}
.fgR .t{display:flex;align-items:baseline;justify-content:space-between;font-weight:700;font-size:14.5px;color:#F3DDCB}.fgR .t b{font-weight:800;font-size:17px;color:#FFC58A;font-variant-numeric:tabular-nums}
.fgR .m{height:7px;margin-top:6px;border-radius:4px;background:#4A2E23;overflow:hidden}.fgR .m i{display:block;height:100%;border-radius:4px;background:#F08E3C;transform-origin:left;transition:transform .4s}
.fgR button{min-height:44px;border:0;border-radius:11px;background:#7E3B1E;color:#fff;font-weight:800;font-size:13.5px;line-height:1.3}.fgR button small{display:flex;align-items:center;justify-content:center;gap:3px;font-weight:700;font-size:12.5px;color:#FFD9B8}.fgR button.no{background:#38221A;color:#B7927B}.fgR button.no small{color:#B7927B}.fgR .max{text-align:center;font-weight:800;font-size:14px;color:#FFC940}
.fgR.up{animation:fgUp .8s ease-out}@keyframes fgUp{20%{background:#8A4A1E}}.fgR.bad{animation:fgBad .4s}@keyframes fgBad{25%{transform:translateX(-5px)}60%{transform:translateX(5px)}}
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
@media (max-height:720px){.fgM{display:none}.fgS{min-height:190px}.fvGo{min-height:54px}.fgR{min-height:52px;padding-top:4px;padding-bottom:4px}}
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
  clang(g) { const b = g ? 1320 : 940; [1, 2.76, 5.4].forEach((m, i) => tone(b * m, 0, g ? .9 - i * .2 : .4 - i * .1, [.34, .16, .08][i])); hiss(0, .06, .8, 3000, 0, .8); tone(120, 0, .14, .7, 'sine', 50); if (g) { tone(1976, .06, .5, .1, 'triangle'); tone(2637, .12, .6, .08, 'triangle'); } },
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
    this.art0 = '@w' + String(clamp(C.tierOf ? C.tierOf(C.S.weapon.eq) || 1 : 1, 1, 52)).padStart(2, '0'); load([this.art0, '@bg_volcano']);
    this.run = false; this.p = 0; this.hitT = 9; this.heat = 0; this.zc = .5; this.lockT = 0; this.emb = 0; this.goldHit = false;
    app.innerHTML = `<canvas id="fvC"></canvas>` + head('태고 대장간', '<div class="fvChip"><i class="gem"></i><b></b></div>') + `<div class="fgS"><div class="fvSay"></div></div><div class="fgL"><div class="fgBar idle"><div class="fgZ"></div><div class="fgN"></div></div><div class="fgK"></div><button type="button" class="fvGo" data-a="go"></button><div class="fgO"></div><div class="fgM"></div></div>`;
    this.zone(); this.ui(); const s = K.forge.state(); if (!s.seen) { s.seen = true; C.save(); } if (s.cards) this.cards();
  },
  zone() { this.zc = rnd(.24, .82); const z = q('.fgZ'); z.style.left = (this.zc - ZONE / 2) * 100 + '%'; z.style.width = ZONE * 100 + '%'; },
  ui(fx) {
    const s = K.forge.state(), b = q('.fvGo'); chipN(s.gem); this.heat0 = s.cards ? 1 : (s.hit + (this.run ? .5 : 0)) / 3;
    q('.fgK').innerHTML = `<span>망치 <b>${s.ham}개</b></span><span>${[0, 1, 2].map(i => `<i class="${i < s.hit ? (i < s.pf ? 'g' : 'o') : ''}"></i>`).join('')} ${s.hit} / 3번</span>`;
    b.className = 'fvGo' + (s.ham < 1 ? ' rest' : this.run ? ' hit' : ''); b.textContent = s.ham < 1 ? '내일 망치 3개를 줘요' : this.run ? '금색일 때 누르기!' : '두드리기';
    q('.fgO').innerHTML = s.ops.map((o, i) => { const c = K.forge.cost(o), cap = K.FG.OP[o.k].cap; return `<div class="fgR${fx && fx.i === i ? (fx.ok ? ' up' : ' bad') : ''}"><div><div class="t"><span>${OPN(o.k)}</span><b>${pc(o.v)}</b></div><div class="m"><i style="transform:scaleX(${o.v / cap})"></i></div></div>${c ? `<button type="button" data-a="up" data-i="${i}" class="${s.gem < c.gem ? 'no' : ''}" aria-label="${OPN(o.k)} 올리기, 보석 ${c.gem}개, 성공 ${c.p}퍼센트">올리기 ${c.p}%<small>${gem}${c.gem}개</small></button>` : '<div class="max">끝까지 올렸어요</div>'}</div>`; }).join('');
    q('.fgM').innerHTML = K.FG.MIS.map((m, i) => { const ok = s.mis & (1 << i); return `<div class="${ok ? 'ok' : ''}">${m[1]}<b>${ok ? '받았어요' : '망치 +1'}</b></div>`; }).join('');
  },
  size() {
    const b = this.bg = mk(W * D, H * D), g = b.getContext('2d'), im = IM['@bg_volcano']; g.scale(D, D); g.fillStyle = '#2A0F0A'; g.fillRect(0, 0, W, H); const sH = this.sH = q('.fgL').offsetTop + 20;
    if (has('@bg_volcano')) { const k = Math.max(W / 1024, sH / 420), w = 1024 * k; g.drawImage(im, (W - w) * .32, sH - 420 * k, w, 484 * k); this.bgOk = true; }
    let l = g.createLinearGradient(0, 0, 0, sH); l.addColorStop(0, 'rgba(26,8,8,.52)'); l.addColorStop(.3, 'rgba(26,8,8,.12)'); l.addColorStop(.72, 'rgba(26,8,8,.10)'); l.addColorStop(1, '#1A0E0C'); g.fillStyle = l; g.fillRect(0, 0, W, sH); g.fillStyle = '#1A0E0C'; g.fillRect(0, sH, W, H);
    this.u = Math.min(W / 390, (sH - 60) / 330) * (W > 480 ? 1.15 : 1); this.ax = W / 2; this.ay = sH - 34;
  },
  down(e) { if (q('.fgP')) return; if (e.target.closest('.fvGo') || (this.run && !e.target.closest('.fvH,.fgO'))) this.go(); },
  go() {
    const s = K.forge.state(); if (s.cards) { this.cards(); return; } if (this.lockT > 0) return; if (s.ham < 1) { play('tap'); return; }
    if (!this.run) { this.run = true; this.p = 0; this.zone(); q('.fgBar').className = 'fgBar'; play('fire'); this.ui(); return; }
    const gold = Math.abs(this.p - this.zc) <= ZONE / 2 + .008, r = K.forge.hit(gold); this.run = false; if (!r) { this.ui(); return; }
    this.lockT = 1; this.hitT = 0; this.goldHit = gold; this.r = r;
  },
  land() {   /* 망치가 닿는 순간 */
    const r = this.r, x = this.ax, y = this.ay - 142 * this.u, gold = this.goldHit; play('clang', gold); shake = gold ? 11 : 6;
    bits(x, y, gold ? 46 : 20, { v: gold ? 620 : 430, g: 1000, z: 3.4, d: gold ? .95 : .65, t: 'line', c: gold ? ['#FFF6C8', '#FFD24A', '#FF9A2E'] : ['#FFD8A0', '#FF9A3C', '#E85A1C'], a: -Math.PI / 2, s: 1.35 }); ring(x, y, gold ? 150 : 90, gold ? '#FFE48A' : '#FFB067', .45, gold ? 8 : 4, .5);
    say(gold ? '완벽!' : '깡!', gold ? '#FFE06A' : '#FFE3CC'); q('.fgBar').className = 'fgBar idle'; this.ui();
    if (r.mis.length) later(.5, () => say('망치 +' + r.mis.length, '#FFC58A'));
    if (r.done) later(1.05, () => { this.lockT = 0; this.cards(r); }); else later(.62, () => { this.lockT = 0; if (K.forge.state().ham > 0 && !q('.fgP')) this.go(); });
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
  frame(dt, t) {
    const g = G, u = this.u; if (!this.bgOk && has('@bg_volcano')) this.size(); if (this.bg) { g.drawImage(this.bg, 0, 0, W, H); } const x = this.ax, y = this.ay;
    if (this.run) { this.p += dt * SPEED[K.forge.state().hit] * (this.dr || 1); if (this.p > 1) { this.p = 2 - this.p; this.dr = -1; } if (this.p < 0) { this.p = -this.p; this.dr = 1; } q('.fgN').style.transform = `translateX(${this.p * q('.fgBar').clientWidth}px)`; } else if (!this.lockT) this.dr = 1;
    this.heat = lerp(this.heat, clamp(this.heat0, 0, 1), Math.min(1, dt * 3)); const was = this.hitT; this.hitT += dt; if (was < .13 && this.hitT >= .13) this.land();
    if ((this.emb -= dt) < 0 && !calm.matches) { this.emb = .22; const ex = rnd(0, W), v = rnd(24, 60), z = rnd(1.2, 2.6), ph = rnd(0, 6); add({ d: rnd(2, 3.6), draw(c, p, k) { c.globalAlpha = Math.sin(k * Math.PI) * .9; c.fillStyle = k < .5 ? '#FFC46A' : '#FF7A34'; c.beginPath(); c.arc(ex + Math.sin(p.t * 1.7 + ph) * 12, y + 10 - p.t * v, z, 0, TAU); c.fill(); } }); }
    /* 화로 빛 */
    const fl = .8 + .1 * Math.sin(t * 7) + .06 * Math.sin(t * 12.7), l = g.createRadialGradient(x, y - 110 * u, 0, x, y - 110 * u, 230 * u); g.save(); g.globalCompositeOperation = 'lighter'; l.addColorStop(0, `rgba(255,140,50,${(.26 + this.heat * .3) * fl})`); l.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = l; g.fillRect(0, 0, W, this.sH); g.restore();
    g.save(); g.translate(x, y); g.scale(u, u); if (this.hitT > .13 && this.hitT < .3) g.translate(0, 3 * (1 - (this.hitT - .13) / .17)); anvil(g, this.heat);
    /* 모루 위의 내 무기 : 두드릴수록 벌겋게 달아오른다 */
    const im = IM[this.art0]; if (has(this.art0)) { const z = 104, asp = im.naturalHeight / im.naturalWidth; g.save(); g.fillStyle = 'rgba(10,6,14,.42)'; g.beginPath(); g.ellipse(0, -131, 52, 5, 0, 0, TAU); g.fill(); g.translate(0, -143); g.rotate(.74); g.scale(1, .95); if (this.heat > .02) { g.shadowColor = `rgba(255,130,30,${this.heat})`; g.shadowBlur = 26 * D * u; } g.drawImage(im, -z / 2, -z * asp / 2, z, z * asp); g.shadowBlur = 0; g.globalCompositeOperation = 'lighter'; g.globalAlpha = this.heat * .8 * fl; g.drawImage(im, -z / 2, -z * asp / 2, z, z * asp); g.restore(); }
    /* 망치 */
    const h = this.hitT, a = h < .13 ? lerp(-1.12, .06, Math.pow(h / .13, 2)) : h < .22 ? .06 : h < .75 ? lerp(.06, this.run ? -1.0 : -.62, out((h - .22) / .5)) : (this.run ? -1.0 + Math.sin(t * 5) * .05 : -.62 + Math.sin(t * 1.6) * .03);
    g.save(); g.translate(142, -152); g.rotate(-a); hammer(g); g.restore(); g.restore();
  }
};
/* 모루와 망치 : 다른 그림과 같은 굵은 외곽선 · 세 단계 명암 */
const INK = '#1A1013';
function poly(g, pts, fill, ink = 5) { g.beginPath(); pts.forEach((p, i) => p.length > 2 ? g.quadraticCurveTo(p[0], p[1], p[2], p[3]) : i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (ink) { g.lineWidth = ink; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); } }
function anvil(g, heat) {
  g.fillStyle = 'rgba(12,4,4,.5)'; g.beginPath(); g.ellipse(0, 4, 128, 15, 0, 0, TAU); g.fill();
  /* 통나무 받침 */
  poly(g, [[-84, -40], [84, -40], [90, 4], [0, 20, -90, 4]], '#6B4024'); poly(g, [[40, -40], [84, -40], [90, 4], [70, 11, 46, 13]], '#4E2C19', 0); g.strokeStyle = '#3A2013'; g.lineWidth = 3; g.lineCap = 'round'; for (const q of [[-62, -22, -64, 2], [-34, -24, -35, 0], [-6, -20, -6, 8], [22, -24, 23, 2]]) { g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.stroke(); }
  poly(g, [[-84, -40], [84, -40], [90, 4], [0, 20, -90, 4]], null); g.fillStyle = '#A9703F'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -41, 84, 13, 0, 0, TAU); g.fill(); g.stroke();
  /* 쇠 모루 */
  const B = [[-62, -36], [62, -36], [58, -54], [36, -62, 32, -78], [34, -92, 66, -100], [112, -100], [112, -132], [-88, -132], [-128, -128, -146, -112], [-120, -98, -66, -98], [-38, -92, -34, -78], [-38, -62, -58, -54]];
  poly(g, B, '#4B4E5E'); g.save(); poly(g, B, null, 0); g.clip(); g.fillStyle = '#353744'; g.fillRect(-150, -106, 300, 24); g.fillRect(20, -100, 100, 70); g.fillStyle = '#6D7184'; g.fillRect(-150, -134, 300, 12); g.fillStyle = `rgba(255,120,40,${.16 + heat * .4})`; g.fillRect(-76, -134, 170, 9); g.fillStyle = '#5C6072'; g.fillRect(-58, -52, 90, 7); g.restore(); poly(g, B, null);
  g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-84, -130); g.lineTo(-80, -99); g.stroke(); g.fillStyle = INK; g.fillRect(86, -127, 12, 7);
}
function hammer(g) {   /* 돌아가는 축 = 손잡이 끝 */
  g.save(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 24; g.beginPath(); g.moveTo(8, 4); g.lineTo(-128, -46); g.stroke(); g.strokeStyle = '#A8683A'; g.lineWidth = 15; g.stroke(); g.strokeStyle = '#D0935C'; g.lineWidth = 4; g.beginPath(); g.moveTo(2, -3); g.lineTo(-122, -49); g.stroke();
  g.strokeStyle = '#5B3018'; g.lineWidth = 15; g.lineCap = 'butt'; g.beginPath(); g.moveTo(0, 1); g.lineTo(-30, -10); g.stroke();
  g.translate(-140, -50); g.rotate(.10); const h = [[-26, -46], [26, -46], [29, -38], [29, 26], [24, 34], [-24, 34], [-29, 26], [-29, -38]]; poly(g, h, '#6A6E82', 6); g.save(); poly(g, h, null, 0); g.clip(); g.fillStyle = '#4A4D5E'; g.fillRect(6, -50, 40, 90); g.fillStyle = '#9196AB'; g.fillRect(-29, -50, 9, 90); g.fillStyle = '#383A48'; g.fillRect(-34, 18, 70, 20); g.restore(); poly(g, h, null, 6); g.restore();
}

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
