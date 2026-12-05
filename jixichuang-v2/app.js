'use strict';

(() => {
  const story = window.STORY_DATA;
  if (!story) return;

  const REVIEW = 60;
  const SEIZURE = 100;
  const DELIVER = 75;
  const FINAL = story.letters.length - 1;
  const FIRST_INK = 3;
  const PUNCT_RE = /[，。、；：！？「」『』（）—…\s]/;
  const CN_NUM = ['壹', '贰', '叁', '肆', '伍', '陆', '柒'];
  const TAB_LABELS = { rules: '禁例', replies: '旧笺', orders: '官札', cipher: '字验', calendar: '历日' };

  const ENDING_IMAGES = {
    delivered: './assets/ending-delivered.webp',
    complicit: './assets/ending-complicit.webp',
    silence: './assets/ending-silence.webp',
    seized: './assets/ending-seized.webp',
  };

  const GALLERY_ITEMS = [
    {
      id: 'delivered',
      label: '结局一·家书抵万金',
      tag: '真结局 · 2.5D 动态原画',
      title: '家书抵万金',
      condition: '触发条件：疑心 < 60，心意 ≥ 75，且末信成功留出藏字情话',
      desc: '西窗下旧铜灯亮着，刘氏把涂满黑墨却留有残字的末信移近灯前，眼眶发红却带着笑，一字一句念给依偎身旁的孩儿听。暖金烛尘在灯火旁缓缓浮升。',
      quote: '「莫等，勿念，莫问，且保重。」',
      img: './assets/ending-delivered.webp',
      fx: 'delivered',
    },
    {
      id: 'complicit',
      label: '结局二·墨痕犹温',
      tag: '隐藏共犯结局 · 2.5D 动态原画',
      title: '墨痕犹温',
      condition: '触发条件：疑心 60–99（记入终审），心意 ≥ 75 且末信送出',
      desc: '边关驿站的巡检带走了送信的共犯；百里外雪刚停的西窗下，刘氏正借着一盏暖灯，指尖轻轻抚过纸上那几个从黑墨里透出来的字。',
      quote: '「官府抓走了送信的共犯，可那句话，到底还是到了她手里。」',
      img: './assets/ending-complicit.webp',
      fx: 'complicit',
    },
    {
      id: 'silence',
      label: '结局三·音书断绝',
      tag: '遗憾结局 · 2.5D 动态原画',
      title: '音书断绝',
      condition: '触发条件：疑心 < 60，但心意 < 75 或末信未能成句',
      desc: '同一扇木格西窗与旧铜灯，光色却冷寂孤单。刘氏独坐举信对着微弱灯火辨认满纸冰冷黑杠，案头叠着先前的旧信与敞开的木匣。',
      quote: '「她把末信轻轻叠在旧信上，吹灭了西窗的铜灯。」',
      img: './assets/ending-silence.webp',
      fx: 'silence',
    },
    {
      id: 'seized',
      label: '结局四·朱印收缴',
      tag: '失败结局 · 2.5D 动态原画',
      title: '朱印收缴',
      condition: '触发条件：途中疑心满 100，或末信漏涂任意一处军情',
      desc: '视角回到驿站小吏的木案前。巡检的手重重按住未干的信纸，另一只手抄走朱印与毛笔；案角铜油灯刚灭，一缕淡灰余烟缓缓升入寒夜。',
      quote: '「油灯灭了。后来几封家书去了哪里，你再也没见着。」',
      img: './assets/ending-seized.webp',
      fx: 'seized',
    },
    {
      id: 'props',
      label: '书案与宋画器物',
      tag: '宋画工笔 × 绢本水墨 · 器物化交互',
      title: '寒夜驿站书案',
      condition: '设计思路：去网页表单感，全部工具还原为真实案头器物',
      desc: '以俯视宋代老榆木案与左上角单焰铜油灯统一全屏光影，端砚狼毫、青瓷墨滴碟、雕刻石朱印与冰裂纹青瓷印泥盒均为宋画工笔独立绘制去背。',
      quote: '',
      img: './assets/desk-bg.webp',
      fx: 'delivered',
      isProps: true,
    },
    {
      id: 'cover',
      label: '封面·边关与西窗',
      tag: '封面主视觉 · 2.5D 动态原画',
      title: '一纸黑墨，两地春风',
      condition: '构图呼应：左远山边关细腰城孤旗，右近景雪枝亮灯西窗',
      desc: '深暖墨黑夜色为玄宗体片名留出呼吸感，远处边关孤城与近处西窗微光遥相呼应，叠以轻雪粒子与微弱灯火呼吸。',
      quote: '',
      img: './assets/title-bg.webp',
      fx: 'complicit',
    },
  ];

  const GUIDE_STEPS = [
    {
      title: '你的身份与差事',
      html: '你是北宋边关驿站的<strong>查信小吏</strong>。将领种世衡写给妻子刘氏的家书都要先过你的案。<br><br>你要做的事很简单：<strong>把信里的军情全涂黑，同时尽量保住写给妻子的家话。</strong>',
      target: null,
      prefer: 'center',
    },
    {
      title: '先看左案：禁例与来笺',
      html: '上面<strong>《军府禁例》</strong>写着必须涂黑的军情；下面<strong>《西窗来笺》</strong>是妻子等回信的牵挂。<br>一边查破绽，一边别把她等的那几句家话误涂了。',
      target: '.notes-column',
      mobileTarget: '#mobile-dossier-bar',
      prefer: 'right',
    },
    {
      title: '在信纸上直接涂黑',
      html: '用鼠标（或手指）在正文文字上<strong>点按或按住拖曳</strong>即可涂黑，再点一下或右键可擦去。<br>信纸下方的<strong>「她会读到」</strong>会实时映出她拆信后看到的话。',
      target: '#paper',
      prefer: 'left',
    },
    {
      title: '盯紧「心意」与「疑心」',
      html: '护住家话会涨<strong>心意</strong>（终局满 <strong>75</strong> 方算传情达意）；漏涂军情会涨<strong>疑心</strong>（达 <strong>60</strong> 记入终审，满 <strong>100</strong> 当场拿问收印）。',
      target: '.hud-meters',
      prefer: 'bottom',
    },
    {
      title: '查妥后落印放行',
      html: '检查无误后，点这里<strong>落印放行</strong>。落印前随时可点「重写本封」清稿；一旦落印便不可更改。',
      target: '#btn-stamp',
      mobileTarget: '#m-btn-stamp',
      prefer: 'top',
    },
  ];

  const INTERLUDES = {
    prologue: {
      speaker: '',
      lines: story.prologue,
      delays: [650, 2100, 4400, 6500],
      buttonDelay: 7900,
      buttonLabel: '点灯',
      isLamp: true,
    },
    ch4: {
      speaker: '岁除 · 腊月廿八 · 驿卒低语',
      lines: [
        '大人，快过年了。',
        '方才见医官从种公帐里出来，脸色不大好。',
        '巡检今夜查得严，您当心些。',
      ],
      delays: [650, 1900, 3600],
      buttonDelay: 4900,
      buttonLabel: '回到书案',
      isLamp: false,
    },
    ch7: {
      speaker: '正月初六 · 末信前夜',
      lines: [
        '大人……城墙昨日合拢，敌军退了。可种公走下城头就倒下了，怕是熬不过今夜。',
        '上面彻底禁了私信，只准发军报。',
        '种公临走前说，这几封信能过关，全靠驿站里那位大人手下留情。这最后一封，他还赌大人看得懂。',
      ],
      delays: [650, 2500, 4500],
      buttonDelay: 6200,
      buttonLabel: '拆最后一封',
      isLamp: true,
    },
  };

  const byId = id => document.getElementById(id);
  const clamp = v => Math.max(0, Math.min(100, v));

  function textNode(tag, text, className) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  /* ==================== 状态 ==================== */
  const charMarks = new Map();
  const inkDrops = [];
  const charNodes = [];
  const decisions = [];
  let currentChars = [];
  let nextDropId = 1;
  let brushDrag = null;
  let lastBrushSoundAt = 0;
  let currentPapers = {};

  let turn = 0;
  let heart = 40;
  let suspicion = 0;
  let inkRemaining = 2;
  let tool = 'black';
  let sealed = false;
  let outcome = '';
  let lastMessage = '';
  let showGuide = true;
  let guideStep = 0;
  let currentScreen = 'title';
  let interludeTimers = [];
  let interludeOnContinue = null;

  /* ==================== Web Audio 合成环境音与交互音 ==================== */
  const audio = (() => {
    let enabled = true;
    let ctx, master, noise, wind, weather, interval;
    let scene = -2;

    function prepare() {
      if (!enabled || !window.AudioContext) return false;
      if (!ctx) {
        ctx = new AudioContext();
        master = ctx.createGain();
        master.gain.value = 0.56;
        master.connect(ctx.destination);
        noise = ctx.createBuffer(1, 3 * ctx.sampleRate, ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        wind = ctx.createGain();
        wind.gain.value = 0;
        weather = ctx.createBiquadFilter();
        weather.type = 'lowpass';
        weather.frequency.value = 260;
        const breeze = ctx.createBufferSource();
        breeze.loop = true;
        breeze.buffer = noise;
        breeze.connect(weather).connect(wind).connect(master);
        breeze.start();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }

    function burst(vol, sec, freq, offset = 0) {
      const start = ctx.currentTime + offset;
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, start);
      env.gain.exponentialRampToValueAtTime(vol, start + sec * 0.14);
      env.gain.exponentialRampToValueAtTime(0.001, start + sec);
      src.connect(filter).connect(env).connect(master);
      src.start(start, Math.random() * 1.4, sec);
    }

    function thud(vol, pitch, sec, offset = 0) {
      const start = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.frequency.setValueAtTime(pitch, start);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.46, start + sec);
      env.gain.setValueAtTime(vol, start);
      env.gain.exponentialRampToValueAtTime(0.001, start + sec);
      osc.connect(env).connect(master);
      osc.start(start);
      osc.stop(start + sec);
    }

    function effect(name) {
      if (!prepare()) return;
      const map = {
        paper: () => burst(0.085, 0.18, 1950),
        brush: () => burst(0.12, 0.21, 820),
        ink: () => thud(0.09, 235, 0.14),
        lamp: () => { burst(0.11, 0.36, 1200); thud(0.07, 150, 0.24, 0.05); },
        stamp: () => { thud(0.28, 102, 0.27); burst(0.13, 0.16, 320); },
        horse: () => {
          for (let i = 0; i < 6; i++) thud(0.11 / (1 + i * 0.35), 96, 0.11, i * 0.14);
        },
      };
      map[name]?.();
    }

    function ambience(nextScene) {
      scene = nextScene;
      clearInterval(interval);
      if (!prepare()) return;
      const vol = { '-2': 0.06, '-1': 0.18, 0: 0.15, 1: 0.2, 2: 0.38, 3: 0.32, 4: 0.32, 5: 0.35, 6: 0.02 };
      wind.gain.setTargetAtTime(vol[scene] ?? 0.08, ctx.currentTime, 0.35);
      weather.frequency.setTargetAtTime(scene >= 2 ? 420 : 250, ctx.currentTime, 0.35);
      if (scene >= 0) {
        interval = setInterval(() => {
          if (scene === FINAL) burst(0.075, 0.08, 2400); // 油灯灯芯轻啪
          else if (scene >= 4) {
            thud(0.04, 82, 0.54);
            thud(0.026, 76, 0.45, 0.62);
          } else if (scene < 2) burst(0.045, 0.38, 680);
        }, 5200);
      }
    }

    function toggle() {
      enabled = !enabled;
      const btn = byId('btn-sound');
      btn.setAttribute('aria-pressed', String(enabled));
      byId('sound-label').textContent = enabled ? '声' : '静';
      if (ctx) master.gain.setTargetAtTime(enabled ? 0.56 : 0, ctx.currentTime, 0.04);
      if (enabled) ambience(scene);
      else clearInterval(interval);
    }

    return { ambience, effect, toggle };
  })();

  /* ==================== 全局粒子与鼠标轻视差（2.5D 活画面） ==================== */
  const fxCanvas = byId('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  const particles = [];
  let fxMode = 'snow-light'; // snow-light | snow-storm | dust-warm | none

  function resizeFxCanvas() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    fxCanvas.width = Math.round(innerWidth * dpr);
    fxCanvas.height = Math.round(innerHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeFxCanvas();
  window.addEventListener('resize', resizeFxCanvas);

  function setFxMode(mode) {
    fxMode = mode;
    particles.length = 0;
    const count = mode === 'snow-storm' ? 46 : mode === 'snow-light' ? 28 : mode === 'dust-warm' ? 22 : 0;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        r: mode === 'dust-warm' ? 1 + Math.random() * 1.8 : 1.1 + Math.random() * 2.1,
        vx: mode === 'snow-storm' ? -1.1 - Math.random() * 1.4 : (Math.random() - 0.5) * 0.45,
        vy: mode === 'dust-warm' ? -0.15 - Math.random() * 0.25 : mode === 'snow-storm' ? 0.9 + Math.random() * 1.2 : 0.28 + Math.random() * 0.45,
        a: 0.14 + Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }
  setFxMode('snow-light');

  function animateGlobalFx(now) {
    fxCtx.clearRect(0, 0, innerWidth, innerHeight);
    if (fxMode !== 'none' && particles.length) {
      for (const p of particles) {
        p.x += p.vx + Math.sin(now * 0.0008 + p.phase) * 0.22;
        p.y += p.vy;
        if (p.y > innerHeight + 10) { p.y = -10; p.x = Math.random() * innerWidth; }
        if (p.y < -10) { p.y = innerHeight + 10; p.x = Math.random() * innerWidth; }
        if (p.x < -10) p.x = innerWidth + 10;
        if (p.x > innerWidth + 10) p.x = -10;

        const alpha = p.a * (0.7 + 0.3 * Math.sin(now * 0.002 + p.phase));
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fxCtx.fillStyle = fxMode === 'dust-warm'
          ? `rgba(248, 206, 128, ${alpha})`
          : `rgba(235, 228, 214, ${alpha})`;
        fxCtx.fill();
      }
    }
    requestAnimationFrame(animateGlobalFx);
  }
  requestAnimationFrame(animateGlobalFx);

  // 鼠标轻量 2.5D 视差（标题页 / 结局原画 / 原画鉴赏）
  let targetPx = 0, targetPy = 0, curPx = 0, curPy = 0;
  window.addEventListener('pointermove', e => {
    if (currentScreen !== 'title' && currentScreen !== 'ending' && currentScreen !== 'gallery') return;
    targetPx = ((e.clientX / innerWidth) - 0.5) * -14;
    targetPy = ((e.clientY / innerHeight) - 0.5) * -10;
  }, { passive: true });

  function animateParallax() {
    curPx += (targetPx - curPx) * 0.05;
    curPy += (targetPy - curPy) * 0.05;
    document.documentElement.style.setProperty('--px', curPx.toFixed(2) + 'px');
    document.documentElement.style.setProperty('--py', curPy.toFixed(2) + 'px');
    requestAnimationFrame(animateParallax);
  }
  requestAnimationFrame(animateParallax);

  /* ==================== 黑雾过场 Canvas 引擎 ==================== */
  const fogCanvas = byId('fog-canvas');
  const fogCtx = fogCanvas.getContext('2d');
  let fogActive = false;
  let fogRaf = 0;
  let fogTargetDensity = 0.85;
  let fogDensity = 0.85;
  const fogPuffs = Array.from({ length: 12 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.28 + Math.random() * 0.24,
    vx: (Math.random() - 0.5) * 0.00025,
    vy: (Math.random() - 0.5) * 0.00016,
    edge: i % 2 === 0,
    phase: Math.random() * Math.PI * 2,
  }));

  function renderFog(now) {
    fogRaf = 0;
    if (!fogActive) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = fogCanvas.clientWidth || innerWidth;
    const h = fogCanvas.clientHeight || innerHeight;
    if (fogCanvas.width !== Math.round(w * dpr) || fogCanvas.height !== Math.round(h * dpr)) {
      fogCanvas.width = Math.round(w * dpr);
      fogCanvas.height = Math.round(h * dpr);
    }
    fogCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fogCtx.clearRect(0, 0, w, h);

    fogDensity += (fogTargetDensity - fogDensity) * 0.025;
    for (const p of fogPuffs) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -0.25) p.x = 1.25;
      else if (p.x > 1.25) p.x = -0.25;
      if (p.y < -0.25) p.y = 1.25;
      else if (p.y > 1.25) p.y = -0.25;
      const cx = p.x * w;
      const cy = p.y * h;
      const rad = p.r * Math.max(w, h);
      const grad = fogCtx.createRadialGradient(cx, cy, rad * 0.05, cx, cy, rad);
      const a = (p.edge ? 0.18 : 0.11) * fogDensity * (0.88 + 0.12 * Math.sin(now * 0.0007 + p.phase));
      grad.addColorStop(0, `rgba(68, 56, 44, ${a})`);
      grad.addColorStop(0.55, `rgba(32, 26, 20, ${a * 0.65})`);
      grad.addColorStop(1, 'rgba(14, 11, 9, 0)');
      fogCtx.fillStyle = grad;
      fogCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    fogRaf = requestAnimationFrame(renderFog);
  }

  /* ==================== 结局 / 鉴赏专属 2.5D 活画面粒子与余烟引擎 ==================== */
  let activeFxCanvas = byId('ending-fx-canvas');
  let activeFxCtx = activeFxCanvas.getContext('2d');
  let endFxActive = false;
  let endFxType = 'delivered';
  let endParticles = [];

  function startEndingFx(type, canvasEl = byId('ending-fx-canvas')) {
    activeFxCanvas = canvasEl;
    activeFxCtx = canvasEl.getContext('2d');
    endFxType = type;
    endFxActive = true;
    endParticles = [];
    const count = type === 'seized' ? 28 : type === 'delivered' ? 34 : 38;
    for (let i = 0; i < count; i++) {
      if (type === 'seized') {
        endParticles.push({
          x: innerWidth * (0.24 + (Math.random() - 0.5) * 0.03),
          y: innerHeight * (0.52 - Math.random() * 0.45),
          r: 12 + Math.random() * 24,
          vy: -0.35 - Math.random() * 0.45,
          life: Math.random(),
          phase: Math.random() * Math.PI * 2,
        });
      } else {
        endParticles.push({
          x: Math.random() * innerWidth * 0.72,
          y: Math.random() * innerHeight,
          r: type === 'delivered' ? 1.1 + Math.random() * 2.1 : 1.2 + Math.random() * 2.0,
          vx: type === 'delivered' ? (Math.random() - 0.5) * 0.25 : -0.35 - Math.random() * 0.45,
          vy: type === 'delivered' ? -0.18 - Math.random() * 0.32 : 0.35 + Math.random() * 0.55,
          a: 0.22 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
    requestAnimationFrame(renderEndingFx);
  }

  function renderEndingFx(now) {
    if (!endFxActive) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = activeFxCanvas.clientWidth || innerWidth;
    const h = activeFxCanvas.clientHeight || innerHeight;
    if (activeFxCanvas.width !== Math.round(w * dpr) || activeFxCanvas.height !== Math.round(h * dpr)) {
      activeFxCanvas.width = Math.round(w * dpr);
      activeFxCanvas.height = Math.round(h * dpr);
    }
    activeFxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    activeFxCtx.clearRect(0, 0, w, h);

    if (endFxType === 'seized') {
      for (const p of endParticles) {
        p.y += p.vy;
        p.x += Math.sin(now * 0.0012 + p.phase) * 0.45;
        p.life += 0.0038;
        if (p.life > 1 || p.y < -40) {
          p.life = 0;
          p.x = w * (0.24 + (Math.random() - 0.5) * 0.025);
          p.y = h * 0.52;
        }
        const alpha = Math.sin(p.life * Math.PI) * 0.14;
        const rad = p.r * (0.6 + p.life * 1.4);
        const g = activeFxCtx.createRadialGradient(p.x, p.y, 1, p.x, p.y, rad);
        g.addColorStop(0, `rgba(188, 196, 202, ${alpha})`);
        g.addColorStop(1, 'rgba(140, 148, 156, 0)');
        activeFxCtx.fillStyle = g;
        activeFxCtx.beginPath();
        activeFxCtx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        activeFxCtx.fill();
      }
    } else {
      for (const p of endParticles) {
        p.x += p.vx + Math.sin(now * 0.001 + p.phase) * 0.25;
        p.y += p.vy;
        if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w * 0.72; }
        if (p.y > h + 12) { p.y = -12; p.x = Math.random() * w * 0.72; }
        if (p.x < -12) p.x = w * 0.75;
        const alpha = p.a * (0.65 + 0.35 * Math.sin(now * 0.0024 + p.phase));
        activeFxCtx.beginPath();
        activeFxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        activeFxCtx.fillStyle = endFxType === 'delivered'
          ? `rgba(252, 214, 134, ${alpha})`
          : endFxType === 'complicit'
            ? (p.phase > Math.PI ? `rgba(246, 204, 128, ${alpha * 0.8})` : `rgba(218, 228, 238, ${alpha * 0.7})`)
            : `rgba(202, 216, 230, ${alpha * 0.72})`;
        activeFxCtx.fill();
      }
    }
    requestAnimationFrame(renderEndingFx);
  }

  /* ==================== 幕切换与柔和暗室点灯转场 ==================== */
  function showScreen(name) {
    currentScreen = name;
    byId('screen-title').hidden = name !== 'title';
    byId('screen-gallery').hidden = name !== 'gallery';
    byId('screen-interlude').hidden = name !== 'interlude';
    byId('screen-desk').hidden = name !== 'desk';
    byId('screen-ending').hidden = name !== 'ending';
    fogActive = name === 'interlude';
    endFxActive = name === 'ending' || name === 'gallery';
    document.body.className = 'scene-' + name;
    window.scrollTo(0, 0);
  }

  function lampBloomTransition(callback) {
    const veil = byId('lamp-veil');
    audio.effect('lamp');
    veil.classList.remove('is-lighting');
    veil.classList.add('is-dim');
    setTimeout(() => {
      callback();
      requestAnimationFrame(() => {
        veil.classList.remove('is-dim');
        veil.classList.add('is-lighting');
        setTimeout(() => veil.classList.remove('is-lighting'), 1200);
      });
    }, 420);
  }

  /* ==================== 原画鉴赏馆（供评委与玩家速览） ==================== */
  function selectGalleryItem(id) {
    const item = GALLERY_ITEMS.find(g => g.id === id) || GALLERY_ITEMS[0];
    const screen = byId('screen-gallery');
    screen.dataset.outcome = item.fx;
    byId('gallery-art').style.backgroundImage = `url('${item.img}')`;
    byId('gallery-props-showcase').hidden = !item.isProps;
    byId('gallery-tag').textContent = item.tag;
    byId('gallery-title').textContent = item.title;
    byId('gallery-condition').textContent = item.condition;
    byId('gallery-desc').textContent = item.desc;
    const q = byId('gallery-quote');
    q.hidden = !item.quote;
    q.textContent = item.quote;

    for (const btn of byId('gallery-thumbs').children) {
      btn.classList.toggle('is-active', btn.dataset.id === item.id);
    }
    startEndingFx(item.fx, byId('gallery-fx-canvas'));
  }

  function openGallery(initialId = 'delivered') {
    showScreen('gallery');
    setFxMode('none');
    const thumbs = byId('gallery-thumbs');
    if (!thumbs.children.length) {
      for (const item of GALLERY_ITEMS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gallery-thumb';
        btn.dataset.id = item.id;
        btn.style.backgroundImage = `url('${item.img}')`;
        btn.append(textNode('span', item.label));
        btn.addEventListener('click', () => {
          audio.effect('paper');
          selectGalleryItem(item.id);
        });
        thumbs.append(btn);
      }
    }
    selectGalleryItem(initialId);
  }

  function clearInterludeTimers() {
    for (const t of interludeTimers) clearTimeout(t);
    interludeTimers = [];
  }

  function playInterlude(key, onContinue) {
    const cfg = INTERLUDES[key];
    clearInterludeTimers();
    interludeOnContinue = onContinue;
    showScreen('interlude');
    setFxMode('none');
    fogDensity = 0.95;
    fogTargetDensity = 0.95;
    if (!fogRaf) fogRaf = requestAnimationFrame(renderFog);
    audio.ambience(-1);

    const speaker = byId('interlude-speaker');
    const linesWrap = byId('interlude-lines');
    const actionWrap = byId('interlude-action-wrap');
    const btn = byId('btn-interlude-next');

    speaker.hidden = !cfg.speaker;
    speaker.textContent = cfg.speaker;
    speaker.classList.remove('is-shown');
    actionWrap.classList.remove('is-ready');
    byId('interlude-btn-label').textContent = cfg.buttonLabel;
    btn.classList.toggle('plaque-btn--lamp', cfg.isLamp);
    byId('btn-reveal-all').hidden = false;

    linesWrap.replaceChildren(...cfg.lines.map(line => textNode('p', line, 'interlude-line')));
    const lineEls = [...linesWrap.children];

    if (cfg.speaker) {
      interludeTimers.push(setTimeout(() => speaker.classList.add('is-shown'), 260));
    }
    lineEls.forEach((el, idx) => {
      interludeTimers.push(setTimeout(() => {
        el.classList.add('is-shown');
        if (idx === lineEls.length - 1) fogTargetDensity = 0.42;
      }, cfg.delays[idx] ?? (700 + idx * 1600)));
    });
    interludeTimers.push(setTimeout(() => {
      actionWrap.classList.add('is-ready');
      byId('btn-reveal-all').hidden = true;
    }, cfg.buttonDelay));
  }

  function revealInterludeAll() {
    clearInterludeTimers();
    byId('interlude-speaker').classList.add('is-shown');
    for (const el of byId('interlude-lines').children) el.classList.add('is-shown');
    fogTargetDensity = 0.42;
    byId('interlude-action-wrap').classList.add('is-ready');
    byId('btn-reveal-all').hidden = true;
  }

  const paper = byId('paper');

  /* ==================== 核心玩法逻辑（完整保留 7 封信与判定） ==================== */
  function inkDraftCount() { return inkDrops.length; }

  function updateScores() {
    byId('val-heart').textContent = heart;
    byId('val-suspicion').textContent = suspicion;
    byId('bar-heart').style.width = heart + '%';
    byId('bar-suspicion').style.width = suspicion + '%';
    byId('badge-review').hidden = suspicion < REVIEW || suspicion >= SEIZURE;
  }

  function replyFor(index) {
    const letter = story.letters[index];
    if (index === 1 && decisions[0]?.[2] === 'black') return letter.replies[1];
    if (index === 2 && decisions[1]?.[1] === 'black') return letter.replies[1];
    if (index === 4 && decisions[3]?.[2] === 'black' && decisions[3]?.[3] === 'black') return letter.replies[1];
    return letter.replies[0];
  }

  function makeDossierEntry(entry) {
    const div = document.createElement('div');
    div.className = 'dossier-entry';
    div.append(textNode('h3', entry.title), textNode('p', entry.text));
    return div;
  }

  function openDossierModal(title, entries) {
    byId('dossier-modal-title').textContent = title;
    const list = entries.slice().reverse();
    byId('dossier-modal-body').replaceChildren(...list.map(makeDossierEntry));
    byId('dossier-modal').hidden = false;
    audio.effect('paper');
  }

  function renderDossier() {
    currentPapers = { rules: [], replies: [], orders: [], cipher: [], calendar: [] };
    const entriesThroughToday = story.letters.slice(0, turn + 1);
    for (const [index, entry] of entriesThroughToday.entries()) {
      for (const [title, text] of entry.notes) {
        const prefix = { 禁例: 'rules', 官札: 'orders', 字验: 'cipher', 历日: 'calendar' };
        const key = prefix[title.slice(0, 2)];
        if (key) currentPapers[key].push({ title, text, fresh: index === turn });
      }
      const reply = replyFor(index);
      if (reply) currentPapers.replies.push({ title: entry.date + ' · 西窗来笺', text: reply, fresh: index === turn });
    }

    // 1. 始终直接摊开《军府禁例》
    const latestRule = currentPapers.rules[currentPapers.rules.length - 1];
    byId('rule-title').textContent = latestRule ? latestRule.title : '军府禁例';
    byId('rule-text').textContent = latestRule ? latestRule.text : '';
    byId('btn-rule-history').hidden = currentPapers.rules.length <= 1;

    // 2. 始终直接摊开《西窗来笺》（末信无来笺时隐藏）
    const latestReply = currentPapers.replies[currentPapers.replies.length - 1];
    const replyCard = byId('reply-card');
    if (latestReply) {
      replyCard.hidden = false;
      byId('reply-title').textContent = latestReply.title;
      byId('reply-text').textContent = latestReply.text;
      byId('btn-reply-history').hidden = currentPapers.replies.length <= 1;
    } else {
      replyCard.hidden = true;
    }

    // 3. 随关卡解锁的官札 / 字验 / 历日直接摊开成纸笺与木牌（零点击，一眼对照）
    const extraWrap = byId('extra-notes');
    extraWrap.replaceChildren();
    let hasExtras = false;
    for (const key of ['orders', 'cipher', 'calendar']) {
      const list = currentPapers[key];
      if (!list.length) continue;
      hasExtras = true;
      const latest = list[list.length - 1];

      if (key === 'calendar') {
        const card = document.createElement('section');
        card.className = 'note-card note-card--calendar';
        card.append(textNode('strong', '历日牌'), textNode('span', latest.text));
        extraWrap.append(card);
        continue;
      }

      const card = document.createElement('section');
      card.className = 'note-card ' + (key === 'cipher' ? 'note-card--cipher' : 'note-card--order');
      const head = document.createElement('header');
      head.className = 'note-card-head';
      head.append(
        textNode('span', TAB_LABELS[key], 'note-stamp ' + (key === 'cipher' ? 'note-stamp--ink' : '')),
        textNode('strong', latest.title)
      );
      if (list.length > 1) {
        const more = textNode('button', '前件', 'note-more-btn');
        more.type = 'button';
        more.addEventListener('click', () => openDossierModal('历次' + TAB_LABELS[key], list));
        head.append(more);
      }
      card.append(head, textNode('p', latest.text, 'note-card-body'));
      extraWrap.append(card);
    }
    extraWrap.hidden = !hasExtras;

    // 4. 手机端顶部纸签快捷条同步
    const mobileBar = byId('mobile-dossier-bar');
    mobileBar.replaceChildren();
    for (const [key, list] of Object.entries(currentPapers)) {
      if (!list.length) continue;
      const isFresh = list[list.length - 1].fresh;
      const mBtn = textNode('button', TAB_LABELS[key], 'm-tab-pill');
      mBtn.type = 'button';
      if (isFresh) mBtn.classList.add('is-new');
      mBtn.addEventListener('click', () => {
        mBtn.classList.remove('is-new');
        openDossierModal('案头文书 · ' + TAB_LABELS[key], list);
      });
      mobileBar.append(mBtn);
    }
  }

  function retainedVerse() {
    const words = story.letters[FINAL].words;
    const kept = [];
    for (let wIdx = 0; wIdx < words.length; wIdx += 2) {
      const wChars = currentChars.filter(c => c.wordIndex === wIdx && !c.isPunct);
      if (wChars.length && wChars.every(c => !charMarks.has(c.charIndex))) kept.push(words[wIdx]);
    }
    return kept;
  }

  function verseText(lines) {
    const words = lines.filter(Boolean);
    return words.length ? words.join('，') + '。' : '';
  }

  function hasMilitaryLeaks() {
    return story.letters[FINAL].words.some((_, index) => index % 2 === 1
      && currentChars.some(c => c.wordIndex === index && !c.isPunct && charMarks.get(c.charIndex) !== 'black'));
  }

  function updatePreview() {
    const preview = byId('preview-text');
    const revealed = turn === FINAL && !hasMilitaryLeaks();
    preview.classList.toggle('revealed', revealed);
    if (revealed) {
      preview.textContent = verseText(retainedVerse()) || '只剩墨痕。';
      return;
    }
    const nodes = [];
    let plainRun = '', blackLen = 0, inkRun = '';
    const flushPlain = () => { if (plainRun) { nodes.push(document.createTextNode(plainRun)); plainRun = ''; } };
    const flushBlack = () => {
      if (blackLen > 0) {
        const ink = textNode('span', '', 'preview-ink');
        ink.style.width = Math.min(blackLen, 10) * 0.85 + 'em';
        nodes.push(ink);
        blackLen = 0;
      }
    };
    const flushInk = () => { if (inkRun) { nodes.push(textNode('span', inkRun, 'preview-smudge')); inkRun = ''; } };

    for (const item of currentChars) {
      const mark = item.isPunct ? 'keep' : (charMarks.get(item.charIndex) || 'keep');
      if (mark === 'black') { flushPlain(); flushInk(); blackLen++; }
      else if (mark === 'ink') { flushPlain(); flushBlack(); inkRun += item.char; }
      else { flushBlack(); flushInk(); plainRun += item.char; }
    }
    flushPlain(); flushBlack(); flushInk();
    preview.replaceChildren(...nodes);
  }

  function updateResetButtons() {
    const disabled = sealed || !charMarks.size;
    byId('btn-reset').hidden = sealed;
    byId('btn-reset').disabled = disabled;
    byId('m-btn-reset').hidden = sealed;
    byId('m-btn-reset').disabled = disabled;
  }

  function updateToolControls() {
    const dropAvailable = turn >= FIRST_INK && turn < FINAL;
    const rem = inkRemaining - (sealed ? 0 : inkDraftCount());

    byId('tool-drop').hidden = !dropAvailable;
    byId('m-tool-drop').hidden = !dropAvailable;

    byId('tool-brush').disabled = sealed;
    byId('m-tool-brush').disabled = sealed;
    byId('tool-drop').disabled = sealed || inkRemaining === 0;
    byId('m-tool-drop').disabled = sealed || inkRemaining === 0;

    byId('tool-brush').classList.toggle('is-selected', tool === 'black');
    byId('m-tool-brush').classList.toggle('is-selected', tool === 'black');
    byId('tool-drop').classList.toggle('is-selected', tool === 'ink');
    byId('m-tool-drop').classList.toggle('is-selected', tool === 'ink');

    byId('tool-brush').setAttribute('aria-pressed', String(tool === 'black'));
    byId('tool-drop').setAttribute('aria-pressed', String(tool === 'ink'));
    byId('drop-remaining').textContent = '余 ' + rem + ' 滴';
    byId('m-drop-label').textContent = '滴墨 ' + rem;

    paper.classList.toggle('is-brush-ready', !sealed && tool === 'black');
    updateResetButtons();

    if (sealed) {
      byId('action-hint').textContent = '朱印已落，本封不可再改。';
    } else if (tool === 'ink') {
      byId('action-hint').textContent = rem ? '点选信纸落墨（自动晕开词块），再点墨渍可收回。' : '墨滴已用完，可点回墨渍收回。';
    } else if (turn === FINAL) {
      byId('action-hint').textContent = '把满纸军情刷黑，看看纸上还留着什么话给西窗。';
    } else {
      byId('action-hint').textContent = '点按或顺着文字拖笔涂黑，再点或右键擦去。';
    }
  }

  function detachFromInkDrops(charIndex) {
    for (let i = inkDrops.length - 1; i >= 0; i--) {
      const pos = inkDrops[i].chars.indexOf(charIndex);
      if (pos !== -1) {
        inkDrops[i].chars.splice(pos, 1);
        if (!inkDrops[i].chars.length) inkDrops.splice(i, 1);
      }
    }
  }

  function setCharMark(charIndex, nextMark, wetness = 0.9) {
    const item = currentChars[charIndex];
    const btn = charNodes[charIndex];
    if (!item || item.isPunct || !btn) return;
    const prev = charMarks.get(charIndex) || 'keep';
    if (prev === nextMark) return;
    if (prev === 'ink' && nextMark !== 'ink') detachFromInkDrops(charIndex);
    if (nextMark === 'keep') charMarks.delete(charIndex);
    else charMarks.set(charIndex, nextMark);
    if (nextMark === 'black') btn.style.setProperty('--brush-wetness', wetness);
    btn.dataset.mark = nextMark;
    btn.setAttribute('aria-pressed', String(nextMark !== 'keep'));
  }

  function removeInkDropAt(charIndex) {
    const idx = inkDrops.findIndex(d => d.chars.includes(charIndex));
    if (idx === -1) return false;
    const [drop] = inkDrops.splice(idx, 1);
    for (const c of drop.chars) {
      if (charMarks.get(c) === 'ink') {
        charMarks.delete(c);
        if (charNodes[c]) {
          charNodes[c].dataset.mark = 'keep';
          charNodes[c].setAttribute('aria-pressed', 'false');
        }
      }
    }
    return true;
  }

  function applyInkDrop(charIndex) {
    const item = currentChars[charIndex];
    if (!item || item.isPunct) return;
    if (charMarks.get(charIndex) === 'ink') {
      if (removeInkDropAt(charIndex)) {
        audio.effect('paper');
        updateToolControls();
        updatePreview();
      }
      return;
    }
    if (inkDrops.length >= inkRemaining) return;

    let targets = [];
    if (item.wordIndex >= 0) {
      targets = currentChars.filter(c => c.wordIndex === item.wordIndex && !c.isPunct).map(c => c.charIndex);
    } else {
      targets = [charIndex - 1, charIndex, charIndex + 1].filter(i => {
        const cand = currentChars[i];
        return cand && !cand.isPunct && cand.colIndex === item.colIndex;
      });
    }
    if (!targets.length) return;

    for (const idx of targets) {
      if (charMarks.get(idx) === 'ink') detachFromInkDrops(idx);
      charMarks.set(idx, 'ink');
      if (charNodes[idx]) {
        charNodes[idx].dataset.mark = 'ink';
        charNodes[idx].setAttribute('aria-pressed', 'true');
      }
    }
    inkDrops.push({ id: nextDropId++, chars: targets, wordIndex: item.wordIndex, label: targets.map(i => currentChars[i].char).join('') });
    audio.effect('ink');
    updateToolControls();
    updatePreview();
  }

  function resetLetterDraft() {
    if (sealed || !charMarks.size) return;
    brushDrag = null;
    inkDrops.length = 0;
    for (const idx of [...charMarks.keys()]) setCharMark(idx, 'keep');
    updateToolControls();
    updatePreview();
    audio.effect('paper');
  }

  function playDragSound(mode) {
    const now = performance.now();
    if (now - lastBrushSoundAt < 130) return;
    lastBrushSoundAt = now;
    audio.effect(mode === 'black' ? 'brush' : 'paper');
  }

  function brushPoint(drag, target, wetness) {
    if (!paper.contains(target)) return false;
    const cell = target.closest('.char-cell');
    if (!cell) return false;
    const idx = Number(cell.dataset.charIndex);
    if (drag.visited.has(idx)) return false;
    drag.visited.add(idx);
    setCharMark(idx, drag.mode, wetness);
    return true;
  }

  function makeCharCell(item) {
    if (item.isPunct) return textNode('span', item.char, 'char-punct');
    const btn = document.createElement('button');
    btn.className = 'char-cell';
    btn.type = 'button';
    btn.dataset.charIndex = String(item.charIndex);
    btn.dataset.mark = 'keep';
    btn.setAttribute('aria-label', item.char);
    btn.setAttribute('aria-pressed', 'false');
    btn.append(textNode('span', item.char, 'char-content'));
    charNodes[item.charIndex] = btn;

    btn.addEventListener('click', e => {
      if (sealed || e.detail !== 0) return; // 键盘触发
      if (tool === 'ink') { applyInkDrop(item.charIndex); return; }
      const next = charMarks.get(item.charIndex) === 'black' ? 'keep' : 'black';
      setCharMark(item.charIndex, next);
      audio.effect(next === 'black' ? 'brush' : 'paper');
      updateToolControls();
      updatePreview();
    });
    return btn;
  }

  function renderLetter() {
    const letter = story.letters[turn];
    sealed = false;
    tool = 'black';
    brushDrag = null;
    charMarks.clear();
    inkDrops.length = 0;
    currentChars = [];
    charNodes.length = 0;

    showScreen('desk');
    document.body.classList.toggle('night-storm', turn >= 2 && turn < FINAL);
    document.body.classList.toggle('night-final', turn === FINAL);
    setFxMode(turn === FINAL ? 'dust-warm' : turn >= 2 ? 'snow-storm' : 'snow-light');

    const dateFull = (turn < 4 ? '庆历四年 ' : '庆历五年 ') + letter.date;
    byId('hud-step').textContent = '第' + CN_NUM[turn] + '封';
    byId('hud-chapter-title').textContent = letter.title;
    byId('hud-date').textContent = dateFull;

    byId('letter-title').textContent = letter.title;
    byId('letter-date').textContent = dateFull;
    byId('letter-greeting').textContent = turn === FINAL ? '细腰城军报' : '刘氏亲启';
    byId('letter-signature').textContent = turn === FINAL ? '细腰城递' : '世衡手书';
    paper.classList.toggle('final-letter', turn === FINAL);

    byId('courier-text').textContent = '「' + letter.courier + '」';

    byId('stamp-impression').hidden = true;
    byId('btn-stamp').hidden = false;
    byId('m-btn-stamp').hidden = false;
    byId('btn-onward').hidden = true;
    byId('m-btn-onward').hidden = true;

    const fb = byId('feedback-box');
    if (turn === FIRST_INK) {
      fb.replaceChildren(textNode('p', story.unlock));
      fb.hidden = false;
    } else {
      fb.hidden = true;
    }

    if (turn === 2 && decisions[1]?.[1] === 'black') suspicion = clamp(suspicion + 10);
    renderDossier();

    const charToLine = [];
    letter.lines.forEach((parts, lIdx) => {
      for (const part of parts) for (const _ of part) charToLine.push(lIdx);
    });

    let charOffset = 0, wordCursor = 0;
    const colsWrap = byId('columns');
    colsWrap.replaceChildren(...letter.columns.map((parts, colIndex) => {
      const col = document.createElement('div');
      col.className = 'game-column';
      for (const [pos, part] of parts.entries()) {
        const wIndex = pos % 2 === 1 ? wordCursor++ : -1;
        if (!part) continue;
        for (const ch of part) {
          const charIndex = charOffset++;
          const item = { charIndex, char: ch, isPunct: PUNCT_RE.test(ch), lineIndex: charToLine[charIndex] ?? 0, wordIndex: wIndex, colIndex };
          currentChars.push(item);
          col.append(makeCharCell(item));
        }
      }
      return col;
    }));

    updateScores();
    updateToolControls();
    updatePreview();
    audio.ambience(turn);
  }

  function ordinaryFeedback(letter, choices) {
    const [primary, alternate, third] = letter.feedback;
    const leaked = letter.scores.some(([kept], i) => choices[i] === 'keep' && kept[1] > 0);
    switch (turn) {
      case 0:
        if (choices[2] === 'black' && leaked) return [alternate, third];
        if (choices[2] === 'black') return [alternate];
        if (leaked) return [third];
        return [choices[3] === 'keep' ? primary : '军情已去。惦记孩儿的那几个字，也一并没入墨里。'];
      case 1:
        if (choices[1] === 'black') return [alternate];
        if (choices[0] !== 'black') return ['驿卒收走了信。城墙尚未修完的位置，也留在了纸上。'];
        return [primary];
      case 2:
        if (choices[1] === 'keep') return [alternate];
        if (choices[0] === 'black' && choices[3] === 'keep') return [primary];
        return ['雪声掩住了驿马的蹄子。纸上余下的几句，终能带出城去。'];
      case 3:
        if (choices[2] === 'ink') return [primary];
        if (choices.every(c => c === 'black')) return [alternate];
        return ['朱印已经落下。营中的病况和家人的等候，都只能托给这张纸。'];
      case 4:
        if (choices[2] === 'keep') return [alternate];
        if (choices.slice(0, 3).every(c => c === 'black')) return [primary];
        return ['驿卒将信拢进袖里，往门外又看了一眼。'];
      case 5:
        return [choices[3] === 'black' ? alternate : primary];
    }
    return [];
  }

  function wordChoice(letter, wordIndex) {
    const wChars = currentChars.filter(c => c.wordIndex === wordIndex && !c.isPunct);
    const list = wChars.map(c => charMarks.get(c.charIndex) || 'keep');
    if (list.every(m => m === 'black')) return 'black';
    if (list.every(m => m === 'ink' || m === 'black') && list.includes('ink')) return 'ink';
    if (letter.scores[wordIndex]?.[0]?.[1] > 0) return 'keep';
    if (list.includes('black')) return 'black';
    if (list.includes('ink')) return 'ink';
    return 'keep';
  }

  function markLetter() {
    const letter = story.letters[turn];
    const choices = letter.words.map((_, i) => wordChoice(letter, i));
    decisions[turn] = choices;
    const usedDrops = inkDrops.slice();
    inkRemaining -= inkDraftCount();

    if (turn === FINAL) {
      const kept = retainedVerse();
      const clear = kept.length >= 2;
      const complete = kept.length === 4;
      heart = clamp(heart + kept.length * 6 + (complete ? 10 : 0));
      if (hasMilitaryLeaks()) suspicion = SEIZURE;
      if (suspicion >= SEIZURE) outcome = 'seized';
      else if (heart >= DELIVER && clear) outcome = suspicion >= REVIEW ? 'complicit' : 'delivered';
      else outcome = 'silence';
      return ['朱印落下。这一封只剩的字，要随驿马去西窗了。'];
    }

    const lineStats = letter.lines.map(() => ({ total: 0, black: 0 }));
    let ordinaryBlackCount = 0, totalNonPunct = 0, totalBlackNonPunct = 0;
    for (const c of currentChars) {
      if (c.isPunct) continue;
      lineStats[c.lineIndex].total++;
      totalNonPunct++;
      if (charMarks.get(c.charIndex) === 'black') {
        lineStats[c.lineIndex].black++;
        totalBlackNonPunct++;
        if (c.wordIndex === -1) ordinaryBlackCount++;
      }
    }
    const lineBroken = lineStats.map(s => s.total > 0 && s.black / s.total > 0.5);
    const overBlackened = totalNonPunct > 0 && (totalBlackNonPunct / totalNonPunct) > 0.55;

    let gainedHeart = 0, gainedSuspicion = 0;
    const mode = { keep: 0, black: 1, ink: 2 };
    for (const [i, choice] of choices.entries()) {
      let [chH, chS] = letter.scores[i][mode[choice]];
      const wChar = currentChars.find(c => c.wordIndex === i);
      if (wChar && lineBroken[wChar.lineIndex] && chH > 0) chH = 0;
      gainedHeart += chH;
      gainedSuspicion += chS;
    }

    gainedHeart -= ordinaryBlackCount;
    if (overBlackened) gainedSuspicion += 15;
    for (const drop of usedDrops) {
      if (!drop.chars.some(idx => currentChars[idx]?.wordIndex >= 0)) gainedSuspicion += 2;
    }

    heart = clamp(heart + gainedHeart);
    suspicion = clamp(suspicion + gainedSuspicion);
    const messages = ordinaryFeedback(letter, choices);
    if (overBlackened) {
      messages.push('巡检按住信纸皱眉追问：「整封家书涂得黑压压一片，莫非通篇都在夹带私货？」（疑心 +15）');
    } else if (ordinaryBlackCount >= 5 || lineBroken.some(Boolean)) {
      messages.push('你手重多抹去了几处闲话，纸上东一块西一块的黑杠，看着总归寒碜。');
    }
    for (const drop of usedDrops) {
      if (turn === FIRST_INK && drop.wordIndex === 2) continue;
      messages.push('巡检指着「' + drop.label + '」上的墨渍问：「这处是怎么污的？」你说笔尖滴了墨。他盯了片刻，才把信递还。');
    }
    if (suspicion >= SEIZURE) {
      outcome = 'seized';
      lastMessage = (usedDrops.length || overBlackened) ? messages.join(' ') : '';
    }
    return messages;
  }

  function sealLetter() {
    if (sealed) return;
    sealed = true;
    const desk = byId('screen-desk');
    desk.classList.remove('is-stamping');
    void desk.offsetWidth;
    desk.classList.add('is-stamping');

    const messages = markLetter();
    updateScores();
    audio.effect('stamp');

    if (outcome === 'seized') {
      setTimeout(() => showEnding('seized'), 420);
      return;
    }

    for (const b of byId('columns').querySelectorAll('button')) b.disabled = true;
    byId('stamp-impression').hidden = false;
    byId('feedback-box').replaceChildren(...messages.map(m => textNode('p', m)));
    byId('feedback-box').hidden = false;

    const nextText = outcome ? '看家书去处' : '拆下一封';
    byId('btn-stamp').hidden = true;
    byId('m-btn-stamp').hidden = true;
    byId('btn-onward').hidden = false;
    byId('m-btn-onward').hidden = false;
    byId('onward-label').textContent = nextText;
    byId('m-btn-onward').textContent = nextText;
    updateToolControls();
  }

  function showEnding(forcedOutcome, sampleExcerpt) {
    const code = forcedOutcome || outcome || 'delivered';
    const ending = story.endings[code];
    const excerpt = sampleExcerpt || (turn === FINAL ? verseText(retainedVerse()) : '莫等，勿念，莫问，且保重。');

    showScreen('ending');
    setFxMode('none');
    const screen = byId('screen-ending');
    screen.dataset.outcome = code;
    byId('ending-art').style.backgroundImage = `url('${ENDING_IMAGES[code]}')`;
    byId('ending-kicker').textContent = code === 'seized' ? '查验止 · 结局' : '家书去处 · 结局';
    byId('ending-title').textContent = ending.title;

    const paragraphs = ending.lines.filter(Boolean).map((line, i) => {
      const node = line.includes('{玩家实际留下的藏字')
        ? textNode('blockquote', '「' + excerpt + '」')
        : textNode('p', line);
      node.style.animationDelay = (0.16 + i * 0.16) + 's';
      return node;
    });
    if (lastMessage && !forcedOutcome) {
      const note = textNode('p', lastMessage, 'ending-note');
      note.style.animationDelay = '0.2s';
      paragraphs.unshift(note);
    }
    byId('ending-story').replaceChildren(...paragraphs);
    byId('ending-epilogue').replaceChildren(...story.epilogue.map(line => textNode('p', line)));

    audio.ambience(-2);
    startEndingFx(code);
  }

  function advanceNext() {
    if (!sealed) return;
    audio.effect('horse');
    if (outcome) {
      showEnding();
      return;
    }
    turn++;
    if (turn === 3) {
      playInterlude('ch4', () => renderLetter());
    } else if (turn === FINAL) {
      playInterlude('ch7', () => lampBloomTransition(() => renderLetter()));
    } else {
      renderLetter();
    }
  }

  /* ==================== 首封聚光高亮 + 箭头指向新手引导 ==================== */
  function positionGuideStep() {
    const overlay = byId('guide-overlay');
    if (overlay.hidden || guideStep >= GUIDE_STEPS.length) return;
    const step = GUIDE_STEPS[guideStep];
    const spot = byId('guide-spotlight');
    const card = byId('guide-card');

    const isMobile = innerWidth <= 860;
    const selector = (isMobile && step.mobileTarget) ? step.mobileTarget : step.target;
    const targetEl = selector ? document.querySelector(selector) : null;
    const rect = targetEl ? targetEl.getBoundingClientRect() : null;
    const validRect = rect && rect.width > 4 && rect.height > 4;

    if (!validRect || step.prefer === 'center') {
      overlay.classList.remove('has-spotlight');
      spot.hidden = true;
      card.classList.add('is-center');
      card.dataset.arrow = 'none';
      return;
    }

    overlay.classList.add('has-spotlight');
    card.classList.remove('is-center');
    const pad = 6;
    const sx = Math.max(4, rect.left - pad);
    const sy = Math.max(4, rect.top - pad);
    const sw = Math.min(innerWidth - sx - 4, rect.width + pad * 2);
    const sh = Math.min(innerHeight - sy - 4, rect.height + pad * 2);
    spot.hidden = false;
    spot.style.left = sx + 'px';
    spot.style.top = sy + 'px';
    spot.style.width = sw + 'px';
    spot.style.height = sh + 'px';

    const cw = card.offsetWidth || 360;
    const ch = card.offsetHeight || 190;
    const gap = 16;
    let left = 0, top = 0, arrow = 'none';

    if (!isMobile && step.prefer === 'right' && sx + sw + gap + cw <= innerWidth - 12) {
      left = sx + sw + gap;
      top = Math.max(14, Math.min(innerHeight - ch - 14, sy + 10));
      arrow = 'left';
    } else if (!isMobile && step.prefer === 'left' && sx - gap - cw >= 12) {
      left = sx - gap - cw;
      top = Math.max(14, Math.min(innerHeight - ch - 14, sy + 24));
      arrow = 'right';
    } else if (step.prefer === 'bottom' || sy + sh + gap + ch <= innerHeight - 12) {
      left = Math.max(12, Math.min(innerWidth - cw - 12, sx + sw / 2 - cw / 2));
      top = Math.min(innerHeight - ch - 12, sy + sh + gap);
      arrow = 'top';
    } else {
      left = Math.max(12, Math.min(innerWidth - cw - 12, sx + sw / 2 - cw / 2));
      top = Math.max(12, sy - gap - ch);
      arrow = 'bottom';
    }

    card.style.left = left + 'px';
    card.style.top = top + 'px';
    card.dataset.arrow = arrow;
    if (arrow === 'top' || arrow === 'bottom') {
      const targetCx = sx + sw / 2;
      const arrowX = Math.max(24, Math.min(cw - 24, targetCx - left));
      card.style.setProperty('--arrow-x', arrowX + 'px');
    }
  }

  function renderGuideToast() {
    const overlay = byId('guide-overlay');
    if (!showGuide || guideStep >= GUIDE_STEPS.length) {
      overlay.hidden = true;
      return;
    }
    const step = GUIDE_STEPS[guideStep];
    byId('guide-step-num').textContent = (guideStep + 1) + ' / ' + GUIDE_STEPS.length;
    byId('guide-title').textContent = step.title;
    byId('guide-text').innerHTML = step.html;
    byId('btn-guide-next').textContent = guideStep === GUIDE_STEPS.length - 1 ? '开始查信' : '下一步';
    overlay.hidden = false;
    requestAnimationFrame(positionGuideStep);
  }

  window.addEventListener('resize', positionGuideStep);

  function startNewGame() {
    turn = 0;
    heart = 40;
    suspicion = 0;
    inkRemaining = 2;
    outcome = '';
    lastMessage = '';
    decisions.length = 0;
    renderLetter();
    if (showGuide) {
      guideStep = 0;
      renderGuideToast();
    }
  }

  /* ==================== 事件绑定 ==================== */
  byId('btn-start').addEventListener('click', () => {
    audio.effect('paper');
    playInterlude('prologue', () => lampBloomTransition(() => startNewGame()));
  });

  byId('btn-open-gallery').addEventListener('click', () => {
    audio.effect('paper');
    openGallery('delivered');
  });
  byId('btn-ending-gallery').addEventListener('click', () => {
    audio.effect('paper');
    openGallery(outcome || 'delivered');
  });
  byId('btn-gallery-back').addEventListener('click', () => {
    audio.effect('paper');
    showScreen('title');
    setFxMode('snow-light');
  });
  for (const btn of document.querySelectorAll('[data-jump-turn]')) {
    btn.addEventListener('click', () => {
      audio.effect('paper');
      showGuide = false;
      turn = Number(btn.dataset.jumpTurn);
      heart = turn === 6 ? 78 : turn === 3 ? 58 : 40;
      suspicion = turn === 6 ? 25 : turn === 3 ? 10 : 0;
      inkRemaining = 2;
      outcome = '';
      lampBloomTransition(() => renderLetter());
    });
  }

  byId('btn-rule-history').addEventListener('click', () => {
    openDossierModal('历次军府禁例', currentPapers.rules || []);
  });
  byId('btn-reply-history').addEventListener('click', () => {
    openDossierModal('西窗历次来笺', currentPapers.replies || []);
  });
  byId('dossier-modal-close').addEventListener('click', () => { byId('dossier-modal').hidden = true; });
  byId('dossier-modal-bg').addEventListener('click', () => { byId('dossier-modal').hidden = true; });

  byId('btn-interlude-next').addEventListener('click', () => {
    if (interludeOnContinue) {
      const fn = interludeOnContinue;
      interludeOnContinue = null;
      fn();
    }
  });

  byId('btn-reveal-all').addEventListener('click', revealInterludeAll);
  byId('btn-sound').addEventListener('click', audio.toggle);
  byId('btn-about').addEventListener('click', () => byId('dialog-about').showModal());
  byId('btn-ending-about').addEventListener('click', () => byId('dialog-about').showModal());

  // 网页全屏按钮与全局快捷键（F 全屏 / M 静音 / 1-2 切工具 / R 重写 / Esc 关闭浮窗）
  function updateFullscreenButton() {
    const isFs = Boolean(document.fullscreenElement);
    const btn = byId('btn-fullscreen');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(isFs));
    byId('fs-label').textContent = isFs ? '退出全屏' : '全屏';
  }
  function toggleFullscreen() {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  }
  byId('btn-fullscreen')?.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', updateFullscreenButton);

  window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const key = e.key.toLowerCase();
    if (key === 'f') {
      e.preventDefault();
      toggleFullscreen();
    } else if (key === 'm') {
      audio.toggle();
    } else if (key === 'escape') {
      const guide = byId('guide-overlay');
      if (guide && !guide.hidden) { showGuide = false; guide.hidden = true; return; }
      const modal = byId('dossier-modal');
      if (modal && !modal.hidden) modal.hidden = true;
    } else if (currentScreen === 'desk' && !byId('dialog-about').open) {
      if (key === '1') selectTool('black');
      else if (key === '2') selectTool('ink');
      else if (key === 'r') resetLetterDraft();
    }
  });

  byId('btn-restart').addEventListener('click', () => {
    showGuide = false;
    lampBloomTransition(() => startNewGame());
  });

  function selectTool(next) {
    if (sealed || turn < FIRST_INK || turn >= FINAL || (next === 'ink' && !inkRemaining)) return;
    tool = next;
    audio.effect(next === 'ink' ? 'ink' : 'paper');
    updateToolControls();
  }

  byId('tool-brush').addEventListener('click', () => selectTool('black'));
  byId('m-tool-brush').addEventListener('click', () => selectTool('black'));
  byId('tool-drop').addEventListener('click', () => selectTool('ink'));
  byId('m-tool-drop').addEventListener('click', () => selectTool('ink'));

  byId('btn-reset').addEventListener('click', resetLetterDraft);
  byId('m-btn-reset').addEventListener('click', resetLetterDraft);
  byId('btn-stamp').addEventListener('click', sealLetter);
  byId('m-btn-stamp').addEventListener('click', sealLetter);
  byId('btn-onward').addEventListener('click', advanceNext);
  byId('m-btn-onward').addEventListener('click', advanceNext);

  byId('btn-guide-skip').addEventListener('click', () => {
    showGuide = false;
    byId('guide-overlay').hidden = true;
  });
  byId('btn-guide-next').addEventListener('click', () => {
    audio.effect('paper');
    guideStep++;
    if (guideStep >= GUIDE_STEPS.length) {
      showGuide = false;
      byId('guide-overlay').hidden = true;
    } else {
      renderGuideToast();
    }
  });

  // 仅允许对信纸正文文字点涂、拖涂与右键擦除（不可涂信纸空白处）
  paper.addEventListener('pointerdown', e => {
    if (sealed || !e.isPrimary || e.button !== 0) return;
    const cell = e.target.closest('.char-cell');
    if (!cell) return;
    if (tool === 'ink') {
      applyInkDrop(Number(cell.dataset.charIndex));
      return;
    }
    e.preventDefault();
    const x = e.clientX, y = e.clientY;
    const wasMarked = cell.dataset.mark === 'black';
    brushDrag = {
      id: e.pointerId, x, y, time: e.timeStamp,
      mode: wasMarked ? 'keep' : 'black',
      visited: new Set(),
    };
    if (brushPoint(brushDrag, cell, 0.95)) {
      playDragSound(brushDrag.mode);
      updateToolControls();
      updatePreview();
    }
  });

  paper.addEventListener('contextmenu', e => {
    if (sealed) return;
    const cell = e.target.closest('.char-cell');
    if (!cell) return;
    e.preventDefault();
    const idx = Number(cell.dataset.charIndex);
    if (charMarks.get(idx) === 'ink') removeInkDropAt(idx);
    else setCharMark(idx, 'keep');
    audio.effect('paper');
    updateToolControls();
    updatePreview();
  });

  window.addEventListener('pointermove', e => {
    if (brushDrag?.id !== e.pointerId || sealed || tool !== 'black') return;
    const dx = e.clientX - brushDrag.x;
    const dy = e.clientY - brushDrag.y;
    const dist = Math.hypot(dx, dy);
    const speed = dist / Math.max(8, e.timeStamp - brushDrag.time);
    const wetness = Math.max(0.4, 0.96 - speed * 0.35);
    const steps = Math.min(200, Math.max(1, Math.ceil(dist / 4)));
    let charChanged = false;

    for (let s = 1; s <= steps; s++) {
      const x = brushDrag.x + dx * s / steps;
      const y = brushDrag.y + dy * s / steps;
      const target = document.elementFromPoint(x, y);
      if (target && brushPoint(brushDrag, target, wetness)) charChanged = true;
    }
    brushDrag.x = e.clientX;
    brushDrag.y = e.clientY;
    brushDrag.time = e.timeStamp;
    if (charChanged) {
      playDragSound(brushDrag.mode);
      updateToolControls();
      updatePreview();
    }
  });

  const endDrag = e => { if (brushDrag?.id === e.pointerId) brushDrag = null; };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('blur', () => { brushDrag = null; });

  // 支持 URL 参数直达预览（便于验收各幕与四结局）
  const params = new URLSearchParams(location.search);
  const preview = params.get('preview');
  if (preview === 'gallery') {
    openGallery('delivered');
  } else if (preview === 'prologue') {
    playInterlude('prologue', () => lampBloomTransition(() => startNewGame()));
  } else if (preview === 'desk') {
    showGuide = false;
    turn = Number(params.get('turn') || 0);
    renderLetter();
  } else if (['delivered', 'complicit', 'silence', 'seized'].includes(preview)) {
    showEnding(preview, '莫等，勿念，莫问，且保重。');
  }
})();
