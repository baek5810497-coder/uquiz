{
  const DATA = window.QUIZ_DATA;
  const LEVELS = [
    { key: 'easy', name: '초급', short: '초', color: '#D3F5E6', ink: '#1F7A57' },
    { key: 'medium', name: '중급', short: '중', color: '#FFF0C2', ink: '#8A6200' },
    { key: 'hard', name: '고급', short: '고', color: '#FFE3EE', ink: '#C2325F' }
  ];
  const LEVEL_DESC = {
    capital: ['누구나 아는 유명한 나라', '조금 헷갈리는 나라들', '수도 박사에게 도전!'],
    uquiz: ['가볍게 풀어 보는 상식', '알쏭달쏭 생활 지식', '척척박사 상식왕 도전!'],
    nonsense: ['웃으면서 몸풀기', '머리를 한 번 비틀어 봐', '말장난 고수만 풀 수 있어'],
    flag: ['자주 보는 나라 국기', '비슷비슷 헷갈리는 국기', '국기 박사에게 도전!']
  };
  const ICONS = {
    capital: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>',
    uquiz: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    nonsense: '<circle cx="12" cy="12" r="9"/><path d="M8 10h.01M14.5 10.5l2-1M8.5 14.5c1.8 2 5.2 2 7 0"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'
  };
  const STROKE = { blue: '#3B8FD9', yellow: '#D99A00', mint: '#2BA97A', purple: '#7B5CE0' };
  const BLOBS = { blue: '#D6ECFF', yellow: '#FFE9A8', mint: '#BFEFD9', purple: '#E4DAFF', pink: '#FFE3EE' };
  const app = document.getElementById('app');

  /* ---------- 저장 ---------- */
  const KEY = 'quizmong-v1';
  let store = { progress: {}, streak: 0, lastDay: '', played: 0 };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  const dayStr = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  (function checkIn() {
    const today = new Date(); const y = new Date(today); y.setDate(today.getDate() - 1);
    if (store.lastDay === dayStr(today)) return;
    store.streak = store.lastDay === dayStr(y) ? (store.streak || 0) + 1 : 1;
    store.lastDay = dayStr(today); save();
  })();
  const prog = (cat, lv) => (store.progress[cat] && store.progress[cat][lv]) || { best: 0, stars: 0 };
  const unlocked = () => true; // 초급·중급·고급 모두 처음부터 자유롭게 고를 수 있어요
  const totalStars = () => DATA.reduce((s, c) => s + LEVELS.reduce((t, l) => t + prog(c.id, l.key).stars, 0), 0);
  const starsFor = (r) => (r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0);

  /* ---------- 도우미 ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const flagEmoji = (code) => String.fromCodePoint(...[...code].map((c) => 0x1F1E6 + c.charCodeAt(0) - 65));
  const svgIcon = (id, color, size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id]}</svg>`;
  const spk = (on) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>${on ? '<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;
  const micIcon = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/></svg>';
  const star = (s, on) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="${on ? '#FFC93C' : 'none'}" stroke="${on ? '#E8A800' : '#C9BCD9'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  const chevron = (dir, color) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${dir === 'l' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}"/></svg>`;
  function mascot(size, mood) {
    const eyes = mood === 'joy'
      ? '<path d="M33 56 Q38 50 43 56M57 56 Q62 50 67 56" fill="none" stroke="#3A2E4F" stroke-width="3" stroke-linecap="round"/>'
      : mood === 'sad'
        ? '<circle cx="38" cy="57" r="4.5" fill="#3A2E4F"/><circle cx="62" cy="57" r="4.5" fill="#3A2E4F"/><path d="M31 50l9-4M69 50l-9-4" stroke="#3A2E4F" stroke-width="2.5" stroke-linecap="round"/>'
        : '<circle cx="38" cy="55" r="4.5" fill="#3A2E4F"/><circle cx="62" cy="55" r="4.5" fill="#3A2E4F"/><circle cx="39.5" cy="53.5" r="1.5" fill="#FFF"/><circle cx="63.5" cy="53.5" r="1.5" fill="#FFF"/>';
    const mouth = mood === 'joy'
      ? '<path d="M43 66 Q50 74 57 66" fill="#FF8FB1" stroke="#3A2E4F" stroke-width="2.5" stroke-linecap="round"/>'
      : mood === 'sad'
        ? '<path d="M44 70 Q50 65 56 70" fill="none" stroke="#3A2E4F" stroke-width="2.5" stroke-linecap="round"/>'
        : '<path d="M44 66 Q47 70 50 66 Q53 70 56 66" fill="none" stroke="#3A2E4F" stroke-width="2.5" stroke-linecap="round"/>';
    const crown = mood === 'crown' ? '<path d="M38 16 L41 4 L50 12 L59 4 L62 16 Z" fill="#FFC93C" stroke="#3A2E4F" stroke-width="2.5" stroke-linejoin="round"/>' : '';
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true" style="flex:none">
      <path d="M22 38 L28 12 L44 30 Z" fill="#FFB4CB" stroke="#3A2E4F" stroke-width="3" stroke-linejoin="round"/>
      <path d="M78 38 L72 12 L56 30 Z" fill="#FFB4CB" stroke="#3A2E4F" stroke-width="3" stroke-linejoin="round"/>
      ${crown}<ellipse cx="50" cy="58" rx="36" ry="32" fill="#FFD6E3" stroke="#3A2E4F" stroke-width="3"/>
      ${mood === 'crown' ? '<path d="M33 56 Q38 50 43 56M57 56 Q62 50 67 56" fill="none" stroke="#3A2E4F" stroke-width="3" stroke-linecap="round"/>' : eyes}
      <ellipse cx="29" cy="66" rx="6" ry="3.5" fill="#FF8FB1"/><ellipse cx="71" cy="66" rx="6" ry="3.5" fill="#FF8FB1"/>
      ${mood === 'crown' ? '<path d="M43 66 Q50 74 57 66" fill="#FF8FB1" stroke="#3A2E4F" stroke-width="2.5" stroke-linecap="round"/>' : mouth}</svg>`;
  }
  function setScreen(theme, html, blobs) {
    if (typeof stopConfetti === 'function') stopConfetti();
    if (typeof stopVoice === 'function') stopVoice();
    app.className = 't-' + theme;
    app.style.background = 'var(--page)';
    const b = blobs || [];
    app.innerHTML = `<section class="screen t-${theme}">${b.map((x) => `<div class="blob" aria-hidden="true" style="${x};background:${BLOBS[theme]}"></div>`).join('')}${html}</section>`;
    window.scrollTo(0, 0);
    const h = app.querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
  }

  /* ---------- 효과음 (Web Audio로 직접 만든 소리, 파일 없음) ---------- */
  if (store.sound === undefined) store.sound = true;
  let actx = null;
  const audio = () => {
    if (!store.sound) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!actx) { try { actx = new AC(); } catch (e) { return null; } }
    if (actx.state === 'suspended') actx.resume().catch(() => {});
    return actx;
  };
  // 휴대폰은 사용자가 화면을 눌러야 소리가 켜져요 → 처음 누를 때 미리 깨워 둠
  ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, () => audio(), { passive: true }));
  const tone = (c, freq, at, dur, type, vol) => {
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(c.destination); o.start(at); o.stop(at + dur + 0.05);
  };
  const sfx = {
    // 딩동댕! (도·미·솔 + 반짝이는 높은 소리)
    correct() {
      const c = audio(); if (!c) return;
      const t = c.currentTime + 0.02;
      [[1046.5, 0], [1318.5, 0.12], [1568, 0.24]].forEach(([f, d]) => {
        tone(c, f, t + d, 0.45, 'triangle', 0.22);
        tone(c, f * 2, t + d, 0.25, 'sine', 0.05);
      });
      tone(c, 2093, t + 0.38, 0.6, 'sine', 0.08);
    },
    // 불꽃이 터지는 '팡'
    pop() {
      const c = audio(); if (!c) return;
      const t = c.currentTime; const len = Math.floor(c.sampleRate * 0.35);
      const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = c.createBufferSource(); src.buffer = buf;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 700; f.Q.value = 0.8;
      const g = c.createGain(); g.gain.value = 0.35;
      src.connect(f).connect(g).connect(c.destination); src.start(t);
    }
  };

  /* ---------- 음성으로 답하기 (Web Speech 음성 인식) ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let voice = null;
  function stopVoice() { if (voice) { const v = voice; voice = null; try { v.abort(); } catch (e) {} } }

  /* ---------- 휴대폰에 설치 (PWA) ---------- */
  let installEvt = null;
  const ua = navigator.userAgent || '';
  const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const inApp = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//i.test(ua);
  try {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  } catch (e) {}
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; const b = document.getElementById('install'); if (b) b.hidden = false; });
  window.addEventListener('appinstalled', () => { installEvt = null; const b = document.getElementById('install'); if (b) b.hidden = true; toast('설치 완료! 홈 화면에서 몽이를 찾아 봐'); });
  function installSheet() {
    const steps = inApp
      ? ['오른쪽 위나 아래의 <b>⋮ 또는 ···</b> 버튼을 눌러요.', '<b>다른 브라우저로 열기</b>(사파리·크롬)를 골라요.', '새로 열린 화면에서 다시 <b>내 폰에 설치하기</b>를 눌러요.']
      : isIOS
        ? ['<b>사파리</b>로 이 페이지를 열어요.', '아래쪽(또는 위쪽)의 <b>공유 버튼</b> <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="공유"><path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg> 을 눌러요.', '<b>홈 화면에 추가</b>를 누르고, 오른쪽 위 <b>추가</b>를 눌러요.']
        : ['<b>크롬</b>이나 <b>삼성 인터넷</b>으로 이 페이지를 열어요.', '오른쪽 위(또는 아래) <b>⋮ / ≡ 메뉴</b>를 눌러요.', '<b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 눌러요.'];
    const el = document.createElement('div'); el.className = 'sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '설치 방법');
    el.innerHTML = `<div><div class="row" style="gap:12px">${mascot(52, 'joy')}<h2 class="jua" style="margin:0;font-size:22px">몽이를 내 폰에 데려가기</h2></div>
      <ol>${steps.map((t) => `<li>${t}</li>`).join('')}</ol>
      <span class="muted" style="font-size:13px">설치하면 앱처럼 홈 화면에서 바로 열리고, 인터넷이 없어도 풀 수 있어요.</span>
      <button class="big jua t-pink" id="sheetok">알겠어!</button></div>`;
    document.body.appendChild(el);
    const close = () => el.remove();
    el.addEventListener('click', (e) => { if (e.target === el) close(); });
    el.querySelector('#sheetok').addEventListener('click', close);
    el.querySelector('#sheetok').focus();
  }
  async function install() {
    if (installEvt) {
      installEvt.prompt();
      try { await installEvt.userChoice; } catch (e) {}
      installEvt = null;
      return;
    }
    installSheet();
  }

  /* ---------- 홈 ---------- */
  function home() {
    const cards = DATA.map((c) => {
      const done = LEVELS.reduce((s, l) => s + prog(c.id, l.key).best, 0);
      const total = LEVELS.reduce((s, l) => s + c.levels[l.key].length, 0);
      const nowIdx = LEVELS.findIndex((l, i) => unlocked(c.id, i) && prog(c.id, l.key).stars === 0);
      const dots = LEVELS.map((l, i) => `<span class="${prog(c.id, l.key).stars ? 'done' : i === nowIdx ? 'now' : ''}">${l.name}</span>`).join('');
      return `<button class="cat t-${c.theme} rise" data-cat="${c.id}" aria-label="${c.name} 퀴즈, ${total}문제 중 ${done}문제 맞힘">
        <span class="ico">${svgIcon(c.id, STROKE[c.theme], 30)}</span>
        <span class="jua" style="font-size:19px">${c.name}</span>
        <span style="font-size:12px;color:var(--ttx)">${c.sub}</span>
        <span class="bar"><i style="width:${Math.round((done / total) * 100)}%"></i></span>
        <span class="lvdots">${dots}</span></button>`;
    }).join('');
    const greet = store.streak > 1 ? `벌써 ${store.streak}일 연속 왔네! 멋지다` : '안녕, 나는 몽이야! 반가워';
    setScreen('pink', `
      <div class="row between">
        <h1 class="jua" style="font-size:26px;color:var(--pinkt);margin:0">퀴즈몽</h1>
        <div class="row" style="gap:8px">
          <button class="pill jua sndbtn" id="snd" aria-pressed="${store.sound}" aria-label="효과음 ${store.sound ? '켜짐' : '꺼짐'}">${spk(store.sound)}</button>
          <div class="pill jua" aria-label="모은 별 ${totalStars()}개">${star(18, true)} ${totalStars()}</div>
        </div>
      </div>
      <div class="card row" style="gap:14px;padding:14px 18px">
        ${mascot(64, 'happy')}
        <div style="display:flex;flex-direction:column;gap:4px">
          <div class="jua" style="font-size:21px;line-height:1.25">두근두근!<br>퀴즈 시간이야!</div>
          <div class="muted" style="font-size:13px">${greet}</div>
        </div>
      </div>
      <div class="row between" style="align-items:baseline">
        <h2 class="jua" style="font-size:20px;margin:0">퀴즈 고르기</h2>
        <span class="muted" style="font-size:13px">총 200문제</span>
      </div>
      <div class="grid2">${cards}</div>
      <button class="banner" id="random">
        <span style="display:flex;flex-direction:column;gap:2px"><span class="jua" style="font-size:19px">랜덤 10문제 도전!</span><span style="font-size:12px">4가지 퀴즈 초급·중급에서 골고루 섞어요</span></span>
        ${chevron('r', '#FFFFFF')}
      </button>
      <button class="install" id="install" ${isStandalone() ? 'hidden' : ''}>
        <span class="ico" style="background:#FFE3EE;width:44px;height:44px;border-radius:14px;flex:none"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#E0457A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 7v7M9 11l3 3 3-3M10.5 18.5h3"/></svg></span>
        <span style="display:flex;flex-direction:column;gap:1px;flex:1"><span class="jua" style="font-size:17px">몽이를 내 폰에 설치하기</span><span class="muted" style="font-size:12px">홈 화면에서 앱처럼 바로 열어요</span></span>
        ${chevron('r', 'currentColor')}
      </button>`, ['width:220px;height:220px;top:-90px;right:-70px', 'width:120px;height:120px;top:150px;left:-60px']);
    const ib = app.querySelector('#install'); if (ib) ib.addEventListener('click', install);
    const sb = app.querySelector('#snd');
    sb.addEventListener('click', () => {
      store.sound = !store.sound; save();
      sb.innerHTML = spk(store.sound); sb.setAttribute('aria-pressed', store.sound); sb.setAttribute('aria-label', '효과음 ' + (store.sound ? '켜짐' : '꺼짐'));
      if (store.sound) sfx.correct();
      toast(store.sound ? '효과음을 켰어!' : '효과음을 껐어');
    });
    app.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => levelScreen(b.dataset.cat)));
    app.querySelector('#random').addEventListener('click', () => {
      const pool = [];
      DATA.forEach((c) => ['easy', 'medium'].forEach((lv) => c.levels[lv].forEach((q) => pool.push({ ...q, cat: c.id }))));
      startQuiz({ cat: null, level: null, title: '랜덤 도전', theme: 'pink', questions: shuffle(pool).slice(0, 10) });
    });
  }

  /* ---------- 난이도 ---------- */
  function levelScreen(catId, preselect) {
    const c = DATA.find((x) => x.id === catId);
    let sel = preselect != null ? preselect : Math.max(0, LEVELS.findIndex((l, i) => unlocked(catId, i) && prog(catId, l.key).stars < 3));
    if (!unlocked(catId, sel)) sel = 0;
    const render = () => {
      const items = LEVELS.map((l, i) => {
        const p = prog(catId, l.key); const n = c.levels[l.key].length; const open = unlocked(catId, i);
        const meta = !open ? `${n}문제 · ${LEVELS[i - 1].name} 별 1개면 열려요` : p.best ? `${n}문제 · 최고 ${p.best}/${n}` : `${n}문제 · 도전 가능`;
        const stars = open ? `<span style="display:flex;gap:1px" aria-label="별 ${p.stars}개">${[0, 1, 2].map((k) => star(18, k < p.stars)).join('')}</span>`
          : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8A7C9C" stroke-width="2" stroke-linecap="round" aria-label="잠김"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
        return `<button class="lv ${i === sel ? 'sel' : ''}" data-i="${i}" aria-pressed="${i === sel}" aria-disabled="${!open}">
          <span class="badge jua" style="background:${l.color};color:${l.ink}">${l.short}</span>
          <span style="flex:1;display:flex;flex-direction:column;gap:3px">
            <span class="jua" style="font-size:21px">${l.name}</span>
            <span style="font-size:13px;color:var(--muted)">${LEVEL_DESC[catId][i]}</span>
            <span style="font-size:12px;color:var(--tacc)">${meta}</span>
          </span>${stars}</button>`;
      }).join('');
      setScreen(c.theme, `
        <div class="row"><button class="iconbtn" id="back" aria-label="홈으로">${chevron('l', 'currentColor')}</button><span class="jua" style="font-size:20px">${c.name} 퀴즈</span></div>
        <div class="row" style="gap:14px">
          <span class="card" style="width:72px;height:72px;border-radius:24px;display:grid;place-items:center;flex:none">${svgIcon(c.id, STROKE[c.theme], 42)}</span>
          <span style="display:flex;flex-direction:column;gap:4px"><h1 class="jua" style="font-size:26px;line-height:1.2;margin:0">난이도를 골라요</h1><span class="muted" style="font-size:13px">어느 단계든 마음대로 골라 도전해 봐!</span></span>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px">${items}</div>
        <div style="flex:1"></div>
        <button class="big jua" id="start">${LEVELS[sel].name} 시작하기 ${chevron('r', 'currentColor')}</button>`,
      ['width:240px;height:240px;top:-100px;right:-80px']);
      app.querySelector('#back').addEventListener('click', home);
      app.querySelectorAll('.lv').forEach((b) => b.addEventListener('click', () => {
        const i = +b.dataset.i;
        if (!unlocked(catId, i)) { toast(`${LEVELS[i - 1].name}에서 별 1개를 먼저 받아 주세요`); return; }
        sel = i; render(); app.querySelector(`.lv[data-i="${i}"]`).focus();
      }));
      app.querySelector('#start').addEventListener('click', () => {
        const l = LEVELS[sel];
        startQuiz({ cat: catId, level: l.key, title: c.name, theme: c.theme, questions: shuffle(c.levels[l.key].map((q) => ({ ...q, cat: catId }))) });
      });
    };
    render();
  }

  /* ---------- 폭죽 ---------- */
  // 화면 맨 위에 겹친 캔버스에만 그려요. 클릭을 막지 않고, 다음 화면으로 넘어가면 바로 지워요.
  const fx = { canvas: null, raf: 0, parts: [], rockets: [], timers: [] };
  function stopConfetti() {
    cancelAnimationFrame(fx.raf); fx.raf = 0; fx.parts = []; fx.rockets = [];
    fx.timers.forEach(clearTimeout); fx.timers = [];
    if (fx.canvas) { fx.canvas.remove(); fx.canvas = null; }
  }
  function confetti(x, y) {
    stopConfetti();
    const W = document.documentElement.clientWidth || innerWidth; const H = document.documentElement.clientHeight || innerHeight;
    const c = document.createElement('canvas'); c.className = 'fx'; c.setAttribute('aria-hidden', 'true');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px';
    document.body.appendChild(c); fx.canvas = c;
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const colors = ['#FF6F9C', '#FFC93C', '#3B8FD9', '#2BA97A', '#7B5CE0', '#FF9F45', '#FF4F86'];
    const pick = () => colors[Math.floor(Math.random() * colors.length)];
    // 색종이: 맞힌 자리에서 터져요
    const paper = (bx, by, count, power) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2; const v = power * (0.4 + Math.random() * 0.8);
        fx.parts.push({ kind: 'paper', x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.6, r: 3 + Math.random() * 4,
          rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: pick(), shape: i % 3, life: 0, max: 100 });
      }
    };
    // 불꽃: 아래에서 솟아올라 하늘에서 동그랗게 터져요
    const spark = (bx, by) => {
      sfx.pop();
      const col = pick(); const n = 60;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2; const v = 3.6 + Math.random() * 3;
        fx.parts.push({ kind: 'spark', x: bx, y: by, px: bx, py: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: i % 4 ? col : '#FFFFFF', life: 0, max: 55 + Math.random() * 20 });
      }
    };
    const rocket = (sx, ty) => fx.rockets.push({ x: sx, y: H + 10, vy: -(Math.sqrt(2 * 0.6 * (H + 10 - ty))), ty });
    paper(x, y, 80, 9);
    [[0.25, 0.22, 0], [0.75, 0.18, 220], [0.5, 0.3, 420]].forEach(([fxp, fyp, t]) =>
      fx.timers.push(setTimeout(() => { if (fx.canvas === c) rocket(W * fxp, H * fyp); }, t)));
    const tick = () => {
      g.clearRect(0, 0, W, H);
      fx.rockets = fx.rockets.filter((r) => {
        r.vy += 0.6; r.y += r.vy;
        g.fillStyle = '#FFE08A'; g.beginPath(); g.arc(r.x, r.y, 3, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,201,60,.5)'; g.fillRect(r.x - 1, r.y + 4, 2, 14);
        if (r.vy >= -1 || r.y <= r.ty) { spark(r.x, r.y); return false; }
        return true;
      });
      fx.parts = fx.parts.filter((p) => p.life < p.max && p.y < H + 30);
      for (const p of fx.parts) {
        p.life++; const fade = Math.max(0, 1 - p.life / p.max);
        if (p.kind === 'spark') {
          p.px = p.x; p.py = p.y; p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.08; p.x += p.vx; p.y += p.vy;
          g.globalAlpha = fade; g.strokeStyle = p.c; g.lineWidth = 3.5; g.lineCap = 'round';
          g.beginPath(); g.moveTo(p.px, p.py); g.lineTo(p.x, p.y); g.stroke();
        } else {
          p.vy += 0.28; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
          g.save(); g.globalAlpha = fade; g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c;
          if (p.shape === 0) g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
          else if (p.shape === 1) { g.beginPath(); g.arc(0, 0, p.r * 0.7, 0, Math.PI * 2); g.fill(); }
          else { g.beginPath(); g.moveTo(0, -p.r); g.lineTo(p.r, p.r); g.lineTo(-p.r, p.r); g.closePath(); g.fill(); }
          g.restore();
        }
      }
      g.globalAlpha = 1;
      if (fx.parts.length || fx.rockets.length || fx.timers.some(Boolean) && performance.now() - t0 < 700) fx.raf = requestAnimationFrame(tick); else stopConfetti();
    };
    const t0 = performance.now();
    fx.raf = requestAnimationFrame(tick);
  }

  /* ---------- 문제 풀기 ---------- */
  const norm = (t) => String(t).toLowerCase().replace(/[\s.,!?~'"’‘“”·\-()]/g, '');
  function startQuiz(run) {
    run.i = 0; run.right = 0; run.wrong = []; run.t0 = Date.now();
    run.questions = run.questions.map((q) => ({ ...q, opts: q.type === 'short' ? null : shuffle([q.a, ...q.w]) }));
    question(run);
  }
  function question(run) {
    const q = run.questions[run.i]; const n = run.questions.length;
    const lvName = run.level ? LEVELS.find((l) => l.key === run.level).name : '랜덤';
    const catName = DATA.find((c) => c.id === q.cat).name;
    const visual = q.f
      ? `<div class="flag" role="img" aria-label="국기 그림">${flagEmoji(q.f)}</div>`
      : run.cat ? '' : `<span class="ico" style="background:var(--tbg)">${svgIcon(q.cat, '#C2325F', 30)}</span>`;
    const tags = `<span class="row" style="gap:6px;flex-wrap:wrap;justify-content:center">
        <span class="qtag jua">Q${run.i + 1}${run.cat ? '' : ' · ' + catName}</span>
        ${q.ep ? `<span class="qtag jua" style="background:#FF6F9C;color:#FFFFFF">방송 기출 · ${esc(q.ep)}</span>` : ''}</span>`;
    const short = q.type === 'short';
    const body = short
      ? `<form class="short" id="sform" autocomplete="off">
          <label for="ans" class="sr">정답 입력</label>
          <div class="ansrow">
            <input id="ans" class="ans jua" type="text" inputmode="text" maxlength="30" placeholder="${SR ? '정답을 쓰거나 말해 보세요' : '정답을 써 보세요'}" enterkeyhint="done">
            ${SR ? `<button type="button" class="mic" id="mic" aria-label="말로 답하기">${micIcon}</button>` : ''}
          </div>
          <button class="big jua" type="submit" id="submit" style="min-height:52px;font-size:18px">확인</button>
          <div class="row" style="gap:10px">
            <button type="button" class="big jua ghost" id="hint" style="min-height:46px;font-size:16px">힌트 보기</button>
            <button type="button" class="big jua ghost" id="giveup" style="min-height:46px;font-size:16px">모르겠어요</button>
          </div>
          <div id="hinttext" class="muted" style="text-align:center;min-height:1.5em" aria-live="polite"></div>
        </form>`
      : `<div class="opts">${q.opts.map((o, k) => `<button class="opt jua" data-k="${k}"><span class="sr">${k + 1}번 </span>${esc(o)}</button>`).join('')}</div>`;
    setScreen(run.theme, `
      <div class="row between">
        <button class="iconbtn" id="quit" aria-label="그만하고 나가기">${chevron('l', 'currentColor')}</button>
        <span class="jua" style="font-size:20px">${esc(run.title)}</span>
        <span class="pill jua" style="padding:6px 12px;font-size:15px;color:var(--okt)" aria-label="맞힌 문제 ${run.right}개"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>${run.right}</span>
      </div>
      <div class="row">
        <span class="pill jua" style="font-size:14px;padding:4px 12px;color:var(--tacc)">${lvName}</span>
        <span class="track" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${run.i + 1}" aria-label="진행"><i style="width:${((run.i + 1) / n) * 100}%"></i></span>
        <span class="jua" style="font-size:15px;color:var(--tacc)">${run.i + 1} / ${n}</span>
      </div>
      <div class="card qcard rise" style="box-shadow:0 6px 0 var(--tsh)">
        ${tags}
        ${visual}
        <h1 class="jua qtext${q.q.length > 44 ? ' long' : ''}">${esc(q.q)}</h1>
      </div>
      ${body}
      <div id="fb" aria-live="polite"></div>
      <div style="flex:1"></div>
      <button class="big jua" id="next" disabled>${run.i + 1 === n ? '결과 보기' : '다음 문제'} ${chevron('r', 'currentColor')}</button>`,
    ['width:200px;height:200px;top:-80px;left:-60px']);
    const next = app.querySelector('#next');
    let done = false;
    const feedback = (ok, from) => {
      done = true;
      if (ok) {
        run.right++;
        const r = (from || app.querySelector('.qcard')).getBoundingClientRect();
        confetti(r.left + r.width / 2, r.top + r.height / 2);
        sfx.correct();
      } else run.wrong.push(q);
      app.querySelector('#fb').innerHTML = `<div class="fb rise">${mascot(58, ok ? 'joy' : 'sad')}
        <div class="bubble"><div class="jua" style="font-size:18px;color:${ok ? 'var(--okt)' : 'var(--not)'}">${ok ? '딩동댕! 정답이에요' : '아쉬워요! 정답은 ' + esc(q.a)}</div>
        <div style="font-size:14px;line-height:1.5;color:var(--muted)">${esc(q.e)}</div></div></div>`;
      next.disabled = false; next.focus();
    };
    if (short) {
      const input = app.querySelector('#ans'); const form = app.querySelector('#sform');
      const accepted = [q.a, ...(q.alt || [])].map(norm);
      let hints = 0;
      const finish = (ok) => {
        stopVoice(); app.querySelector('#hinttext').textContent = ''; input.readOnly = true; form.querySelectorAll('button').forEach((b) => { b.disabled = true; b.hidden = true; }); form.querySelector('.row').hidden = true;
        input.classList.add(ok ? 'ok' : 'no', ok ? 'pop' : 'shake');
        if (!ok) { const show = document.createElement('div'); show.className = 'ans ok jua'; show.textContent = '✓ ' + q.a; show.style.textAlign = 'center'; input.parentNode.after(show); }
        feedback(ok, input);
      };
      form.addEventListener('submit', (e) => {
        e.preventDefault(); if (done) return;
        const v = input.value.trim();
        if (!v) { input.focus(); app.querySelector('#hinttext').textContent = '정답을 먼저 써 주세요'; return; }
        finish(accepted.includes(norm(v)));
      });
      app.querySelector('#hint').addEventListener('click', () => {
        const chars = [...q.a.replace(/\s/g, '')];
        hints = Math.min(hints + 1, Math.max(1, chars.length - 1));
        app.querySelector('#hinttext').textContent = `${chars.length}글자 · ${chars.slice(0, hints).join('')}${'○'.repeat(chars.length - hints)}`;
        input.focus();
      });
      app.querySelector('#giveup').addEventListener('click', () => { if (!done) finish(false); });
      const mic = app.querySelector('#mic');
      if (mic) {
        const say = (t) => { app.querySelector('#hinttext').textContent = t; };
        const reset = () => { mic.classList.remove('on'); mic.setAttribute('aria-label', '말로 답하기'); };
        mic.addEventListener('click', () => {
          if (done) return;
          if (voice) { stopVoice(); reset(); say(''); return; }
          let r;
          try { r = new SR(); } catch (e) { say('이 브라우저에서는 말로 답하기가 안 돼요'); return; }
          r.lang = 'ko-KR'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
          let heard = '';
          r.onresult = (e) => {
            if (voice !== r) return;
            const res = e.results[e.results.length - 1];
            heard = res[0].transcript.trim(); input.value = heard;
            if (!res.isFinal) return;
            const alts = [...res].map((x) => x.transcript);
            const hit = alts.find((t) => accepted.includes(norm(t)));
            if (hit) { input.value = hit.trim(); finish(true); }
          };
          r.onerror = (e) => {
            if (voice !== r) return;
            if (e.error === 'not-allowed' || e.error === 'service-not-allowed') say('마이크를 쓸 수 있게 허락해 주세요 (주소창 옆 설정)');
            else if (e.error === 'no-speech') say('잘 안 들렸어. 마이크를 다시 누르고 말해 줘');
            else if (e.error === 'network') say('인터넷이 연결돼야 말로 답할 수 있어요');
            else if (e.error !== 'aborted') say('다시 한 번 눌러서 말해 줘');
          };
          r.onend = () => {
            if (voice !== r) return;
            voice = null; reset();
            if (!done && heard) say('“' + heard + '”(이)라고 들었어요. 맞으면 확인을 누르고, 아니면 고쳐 써요');
          };
          voice = r;
          try { r.start(); } catch (e) { voice = null; say('다시 한 번 눌러서 말해 줘'); return; }
          mic.classList.add('on'); mic.setAttribute('aria-label', '듣는 중, 누르면 멈춰요'); say('듣는 중이야… 정답을 말해 봐!');
        });
      }
      input.focus({ preventScroll: true });
    } else {
      const opts = [...app.querySelectorAll('.opt')];
      opts.forEach((b) => b.addEventListener('click', () => {
        if (done) return;
        const k = +b.dataset.k; const ok = q.opts[k] === q.a;
        opts.forEach((o, j) => { o.disabled = true; if (q.opts[j] === q.a) o.classList.add('ok', 'pop'); else if (j === k) o.classList.add('no', 'shake'); });
        opts.find((o) => o.classList.contains('ok')).insertAdjacentHTML('afterbegin', '✓ ');
        feedback(ok, b);
      }));
    }
    next.addEventListener('click', () => { run.i++; if (run.i < n) question(run); else result(run); });
    app.querySelector('#quit').addEventListener('click', () => (run.cat ? levelScreen(run.cat, LEVELS.findIndex((l) => l.key === run.level)) : home()));
  }

  /* ---------- 결과 ---------- */
  function result(run) {
    const n = run.questions.length; const r = run.right / n; const s = starsFor(r);
    const sec = Math.round((Date.now() - run.t0) / 1000);
    let note = '';
    if (run.cat && !run.retry) {
      const p = prog(run.cat, run.level); const li = LEVELS.findIndex((l) => l.key === run.level);
      const wasNextLocked = li < 2 && !unlocked(run.cat, li + 1);
      store.progress[run.cat] = store.progress[run.cat] || {};
      store.progress[run.cat][run.level] = { best: Math.max(p.best, run.right), stars: Math.max(p.stars, s) };
      store.played = (store.played || 0) + 1; save();
      if (wasNextLocked && unlocked(run.cat, li + 1)) note = `${LEVELS[li + 1].name}이 열렸어요! 바로 도전해 볼까요?`;
      else if (p.best && run.right > p.best) note = `최고 기록보다 ${run.right - p.best}문제 더 맞혔어요`;
    }
    const title = s === 3 ? '우와, 척척박사님!' : s === 2 ? '정말 잘했어요!' : s === 1 ? '좋아요, 조금만 더!' : '괜찮아요, 다시 해 봐요!';
    if (!note) note = s === 0 ? '별 1개를 받으려면 절반 넘게 맞혀야 해요' : '모은 별은 홈 화면에서 볼 수 있어요';
    const lvName = run.level ? LEVELS.find((l) => l.key === run.level).name : '';
    const li = run.level ? LEVELS.findIndex((l) => l.key === run.level) : -1;
    const canNext = run.cat && li < 2 && unlocked(run.cat, li + 1);
    const review = run.wrong.length ? `<details class="card" style="width:100%;padding:4px 14px 12px">
        <summary class="jua" style="font-size:17px">틀린 문제 ${run.wrong.length}개 살펴보기</summary>
        <ul class="review" style="padding:0;margin:6px 0 0">${run.wrong.map((q) => `<li>${q.f ? `<span class="flag" style="font-size:22px">${flagEmoji(q.f)}</span> ` : ''}${esc(q.q)}<br><b style="color:var(--okt)">정답: ${esc(q.a)}</b></li>`).join('')}</ul></details>` : '';
    setScreen(run.theme === 'pink' ? 'pink' : run.theme, `
      <div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
        <span class="pill jua" style="color:var(--pinkt)">${esc(run.title)}${lvName ? ' · ' + lvName : ''}${run.retry ? ' · 다시 풀기' : ''} 완료!</span>
        <span class="pop">${mascot(120, s === 3 ? 'crown' : s ? 'joy' : 'sad')}</span>
        <h1 class="jua" style="font-size:30px;margin:0;line-height:1.2">${title}</h1>
        <span class="muted">${note}</span>
        <span style="display:flex;gap:6px;align-items:flex-end" role="img" aria-label="별 3개 중 ${s}개">${star(44, s >= 1)}${star(58, s >= 2)}${star(44, s >= 3)}</span>
      </div>
      <div class="card" style="padding:18px;display:flex;flex-direction:column;gap:14px;text-align:center">
        <div class="jua" style="font-size:44px;color:var(--pinkt);line-height:1">${run.right}<span style="font-size:22px;color:var(--muted)"> / ${n}</span></div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
          <div class="stat" style="background:var(--okbg)"><span class="jua" style="font-size:20px;color:var(--okt)">${run.right}</span><span style="font-size:12px">정답</span></div>
          <div class="stat" style="background:var(--nobg)"><span class="jua" style="font-size:20px;color:var(--not)">${n - run.right}</span><span style="font-size:12px">오답</span></div>
          <div class="stat" style="background:var(--tbg);color:#3A2E4F"><span class="jua" style="font-size:20px;color:var(--tink);white-space:nowrap">${Math.floor(sec / 60)}분 ${sec % 60}초</span><span style="font-size:12px">걸린 시간</span></div>
        </div>
      </div>
      ${review}
      <div style="flex:1"></div>
      <div style="display:flex;flex-direction:column;gap:12px">
        ${canNext ? `<button class="big jua" id="nextlv">${LEVELS[li + 1].name} 도전하기</button>` : ''}
        ${run.wrong.length ? `<button class="big jua ${canNext ? 'ghost' : ''}" id="retry">틀린 문제 다시 풀기</button>` : ''}
        <button class="big jua ghost" id="again">${run.cat ? '처음부터 다시 하기' : '새 랜덤 10문제'}</button>
        <button class="big jua ghost" id="home">다른 퀴즈 고르기</button>
      </div>`, ['width:200px;height:200px;top:-90px;right:-70px']);
    const on = (id, fn) => { const b = app.querySelector('#' + id); if (b) b.addEventListener('click', fn); };
    on('home', home);
    on('nextlv', () => levelScreen(run.cat, li + 1));
    on('retry', () => startQuiz({ ...run, retry: true, questions: shuffle(run.wrong) }));
    on('again', () => {
      if (!run.cat) { app.querySelector('#random') || home(); app.querySelector('#random').click(); return; }
      const c = DATA.find((x) => x.id === run.cat);
      startQuiz({ cat: run.cat, level: run.level, title: run.title, theme: run.theme, questions: shuffle(c.levels[run.level].map((q) => ({ ...q, cat: run.cat }))) });
    });
  }

  /* ---------- 키보드: 1~4로 답, Enter로 다음 ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    const opts = app.querySelectorAll('.opt:not([disabled])');
    if (opts.length && /^[1-4]$/.test(e.key)) { opts[+e.key - 1].click(); e.preventDefault(); }
  });

  home();
}
