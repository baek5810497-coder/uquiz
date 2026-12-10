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
  const unlocked = (cat, i) => i === 0 || prog(cat, LEVELS[i - 1].key).stars >= 1;
  const totalStars = () => DATA.reduce((s, c) => s + LEVELS.reduce((t, l) => t + prog(c.id, l.key).stars, 0), 0);
  const starsFor = (r) => (r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0);

  /* ---------- 도우미 ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const flagEmoji = (code) => String.fromCodePoint(...[...code].map((c) => 0x1F1E6 + c.charCodeAt(0) - 65));
  const svgIcon = (id, color, size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id]}</svg>`;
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
    const greet = store.streak > 1 ? `연속 ${store.streak}일째 출석 중이에요` : '오늘 처음 왔네요, 반가워요!';
    setScreen('pink', `
      <div class="row between">
        <h1 class="jua" style="font-size:26px;color:var(--pinkt);margin:0">퀴즈몽</h1>
        <div class="pill jua" aria-label="모은 별 ${totalStars()}개">${star(18, true)} ${totalStars()}</div>
      </div>
      <div class="card row" style="gap:14px;padding:14px 18px">
        ${mascot(64, 'happy')}
        <div style="display:flex;flex-direction:column;gap:4px">
          <div class="jua" style="font-size:21px;line-height:1.25">안녕! 오늘도<br>퀴즈 한 판 할까?</div>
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
      </button>`, ['width:220px;height:220px;top:-90px;right:-70px', 'width:120px;height:120px;top:150px;left:-60px']);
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
          <span style="display:flex;flex-direction:column;gap:4px"><h1 class="jua" style="font-size:26px;line-height:1.2;margin:0">난이도를 골라요</h1><span class="muted" style="font-size:13px">별 1개 이상 받으면 다음 단계가 열려요</span></span>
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

  /* ---------- 문제 풀기 ---------- */
  function startQuiz(run) {
    run.i = 0; run.right = 0; run.wrong = []; run.t0 = Date.now();
    run.questions = run.questions.map((q) => ({ ...q, opts: shuffle([q.a, ...q.w]) }));
    question(run);
  }
  function question(run) {
    const q = run.questions[run.i]; const n = run.questions.length;
    const lvName = run.level ? LEVELS.find((l) => l.key === run.level).name : '랜덤';
    const catName = DATA.find((c) => c.id === q.cat).name;
    const visual = q.f
      ? `<div class="flag" role="img" aria-label="국기 그림">${flagEmoji(q.f)}</div>`
      : run.cat ? '' : `<span class="ico" style="background:var(--tbg)">${svgIcon(q.cat, '#C2325F', 30)}</span>`;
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
        <span class="qtag jua">Q${run.i + 1}${run.cat ? '' : ' · ' + catName}</span>
        ${visual}
        <h1 class="jua qtext">${esc(q.q)}</h1>
      </div>
      <div class="opts">${q.opts.map((o, k) => `<button class="opt jua" data-k="${k}"><span class="sr">${k + 1}번 </span>${esc(o)}</button>`).join('')}</div>
      <div id="fb" aria-live="polite"></div>
      <div style="flex:1"></div>
      <button class="big jua" id="next" disabled>${run.i + 1 === n ? '결과 보기' : '다음 문제'} ${chevron('r', 'currentColor')}</button>`,
    ['width:200px;height:200px;top:-80px;left:-60px']);
    const opts = [...app.querySelectorAll('.opt')]; const next = app.querySelector('#next');
    const answer = (k) => {
      if (!next.disabled) return;
      const ok = q.opts[k] === q.a;
      opts.forEach((b, j) => { b.disabled = true; if (q.opts[j] === q.a) b.classList.add('ok', 'pop'); else if (j === k) b.classList.add('no', 'shake'); });
      const okBtn = opts.find((b) => b.classList.contains('ok')); okBtn.insertAdjacentHTML('afterbegin', '✓ ');
      if (ok) run.right++; else run.wrong.push(q);
      app.querySelector('#fb').innerHTML = `<div class="fb rise">${mascot(58, ok ? 'joy' : 'sad')}
        <div class="bubble"><div class="jua" style="font-size:18px;color:${ok ? 'var(--okt)' : 'var(--not)'}">${ok ? '딩동댕! 정답이에요' : '아쉬워요! 정답은 ' + esc(q.a)}</div>
        <div style="font-size:14px;line-height:1.5;color:var(--muted)">${esc(q.e)}</div></div></div>`;
      next.disabled = false; next.focus();
    };
    opts.forEach((b) => b.addEventListener('click', () => answer(+b.dataset.k)));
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
