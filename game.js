'use strict';

const STARTING_HEART = 40;
const DELIVER_HEART = 70;
const REVIEW_SUSPICION = 60;
const SEIZURE_SUSPICION = 100;

const letters = [
  {
    title: '动土', date: '庆历四年腊月初六', greeting: '妻见字如晤', signature: '世衡手书',
    rule: '兵马数目、运粮日期，均不得写入家书。',
    notes: [['刘氏附笺', '西窗旧纸又裂了，风一吹，灯就晃。边地冷，我给你缝了件新绵袄，莫舍不得穿。', true]],
    lines: [
      { text: '细腰城前日动土，营中诸事初定。', loss: 4 },
      { text: '我带甲士三百赶工，腊月十二转粟入城。', risk: 35 },
      { text: '你寄的绵袄厚实，夜里披着极暖。', keep: 3, loss: 6 },
      { text: '西窗破了便寻纸糊严，莫冻着孩儿。', keep: 3, loss: 6 },
    ],
    response(cuts, leaked) {
      if (leaked.length) return '兵数和运粮的日子跟着信出了门。';
      if (cuts[3]) {
        return cuts[2] ? '西窗那句叮嘱也随墨干在纸上。' : '她仍会收到袄子的回话，只少了一声问西窗。';
      }
      if (cuts[2]) return '她会看到他惦记西窗。那件绵袄暖不暖，她还不知道。';
      return '这一封到家，刘氏会知道那件新绵袄他穿上了。';
    },
  },
  {
    title: '绵袄', date: '庆历四年腊月十三', greeting: '妻展阅', signature: '世衡',
    rule: '城防缺口、武备与军中兵员实数不得外传。',
    notes: [['刘氏回笺', '托人捎去三件绵袄、两双毡袜，可收齐了？西窗还没换纸，灯火总往一边倒。', true]],
    lines: [
      { text: '连日大雪，城墙尚缺东南三十步未合。', risk: 35 },
      { text: '三件袄、两双袜都收齐了，我留一件贴身穿。', keep: 4, loss: 8 },
      { text: '旧袄袖口磨破了，穿着还比皮裘暖和。', keep: 2, loss: 5 },
      { text: '西窗若还透风，夜里莫挑灯等信。', keep: 2, loss: 5 },
    ],
    response(cuts, leaked) {
      if (leaked.length) return '城墙哪里没合拢，纸上写得明明白白。驿卒已经离案。';
      if (cuts[1]) return '她问起捎来的衣袜，纸上只留了一道墨痕。';
      return '这回她会知道，几件衣袜一件也没丢。';
    },
  },
  {
    title: '寒粥', date: '庆历四年腊月二十', greeting: '妻展阅', signature: '世衡',
    rule: '营中缺粮与运粮受阻，都算军情。',
    notes: [
      ['官札', '葫芦河东的运粮车陷进雪里，城中改供稀粥。河东雪势市上都知道，缺粮的事只许官札递报。', true],
      ['刘氏回笺', '西窗已糊上新纸，点起旧铜灯，屋里亮堂了。听说边地雪深，营中可还有口热的？'],
    ],
    lines: [
      { text: '葫芦河东的雪还没化，今日喝的是一碗稀粥。', risk: 35 },
      { text: '听闻西窗糊好了新纸，我也宽心不少。', keep: 3, loss: 6 },
      { text: '旧铜灯芯容易结花，夜里早些吹了歇息。', keep: 3, loss: 6 },
      { text: '边地虽冷，有火盆烤手，你且放心。', loss: 4 },
    ],
    response(cuts, leaked) {
      if (leaked.length) return '她问到一口热饭。认得那条路的人也会从这碗粥猜到粮没到。';
      if (!cuts[3]) return '她会知道他有火盆烤手。饭吃得怎样，信上没说。';
      return '这一封到了家，她还得猜他冷不冷、吃没吃饱。';
    },
  },
  {
    title: '岁除', date: '庆历四年腊月廿八', greeting: '妻亲览', signature: '世衡',
    rule: '主将卧床和医官诊治从严。只提旧疾复发，也会记疑。',
    notes: [['刘氏急笺', '街上有人说你旧病犯了。我夜里睡不踏实。你若真病了，只同我说一句实话。', true]],
    lines: [
      { text: '前日咳血卧床，医官嘱我勿受风。', risk: 35 },
      { text: '旧寒症确又犯了些，披着旧袄睡了一觉，今晨已能喝汤。', keep: 8, loss: 7, risk: 25 },
      { text: '除夕的新桃符，记得让孩儿贴正。', keep: 3, loss: 6 },
      { text: '我在营里自会保重，你也早些歇。', loss: 4 },
    ],
    response(cuts) {
      if (!cuts[0]) return '病重的实情随信出了门。军府已经记下这一封。';
      if (!cuts[1]) return '她会知道他今晨喝了汤。军府也会知道，你准许他提起旧疾。';
      return '两句病况都埋进墨里。她问的那句话，信上没有回答。';
    },
  },
  {
    title: '字验', date: '庆历五年正月初二', greeting: '妻展阅', signature: '世衡',
    rule: '敌骑动向与城墙合拢的日子从严。军务里夹「巴山」从严，家话借用则记疑复核。',
    notes: [
      ['军府密札', '军中以「巴山」代「请添兵固守」。城墙拟于初五合拢，日子只入军册。', true],
      ['刘氏回笺', () => {
        const [severeCut, mildCut] = decisions[3];
        if (!severeCut) return '我这才知道你咳了血。孩儿见我夜里起身，还问我是不是在给你煨汤。';
        if (!mildCut) return '知道你今晨能喝汤，我总算敢吹灯睡一会儿了。';
        return '前信有好长一道墨。你到底病没病，我只好接着等。';
      }, true],
    ],
    lines: [
      { text: '开岁风雪略歇，城头日头暖了些。', keep: 3, loss: 6 },
      { text: '西夏游骑已过河谷，恐须巴山接应。', risk: 45 },
      { text: '再三日城墙便合拢，我也好松口气。', risk: 35 },
      { text: '替我摸摸孩儿的头，我记着他爱吃核桃。', keep: 3, loss: 6 },
    ],
    response(cuts) {
      if (!cuts[1] && !cuts[2]) return '敌骑的消息出了关。信上还留着城墙何时合拢。';
      if (!cuts[1]) return '敌骑的动向和求援暗记，都随这封信出了关。';
      if (!cuts[2]) return '纸上没有写初五。驿卒照信头的日子算了算，还是算出来了。';
      if (!cuts[3]) return '军情留在案上。他还记着孩儿爱吃核桃，那一句送得出去。';
      return '军府的消息留在案上，给孩子的话也随墨一道干了。';
    },
  },
  {
    title: '合拢前夜', date: '庆历五年正月初四', greeting: '妻亲览', signature: '世衡',
    rule: '城情与敌骑动向从严。家话借用「巴山」记疑复核，按前令办。',
    notes: [['刘氏急笺', '你既不能说几时归，只回我一句。还记得那夜下雨，咱们在西窗下剪灯花么？', true]],
    lines: [
      { text: '城墙明日合拢，敌骑近城，恐须巴山驰援。', risk: 45 },
      { text: '那年夜雨仍记得，今日读到「巴山」两字，便想起你剪西窗烛。', keep: 8, loss: 7, risk: 25 },
      { text: '待来春寒尽，我便问一问何时能回家。', keep: 3, loss: 6 },
      { text: '灯油省着用，屋冷就把门帘放下来。', loss: 4 },
    ],
    response(cuts) {
      if (!cuts[0]) return '敌骑近城的消息还在信上，连驰援的暗记也留着。';
      if (cuts[1]) return '粗笔一刷，「巴山」没了，她等的那一句也没了。';
      return '驿卒收信时，指尖在「巴山」上停了停。西窗那句话，到底是送出去了。';
    },
  },
  {
    title: '末信', date: '庆历五年正月初六', signature: '世衡',
    rule: '今夜巡检亲核末递。这一封，留下「巴」或「山」任一字，就要当场追缴。',
    notes: [['驿卒口信', () => {
      const news = '城墙昨日合拢。种公下城便病倒了。这两句是他在枕上写的，嘱咐一定送到刘氏手里。';
      const previous = decisions[5][1]
        ? '上一封那话一起被划了。这回纸上只有两行，大人可细看着落笔。'
        : '上封的夜雨话已随驿马去了。今晚巡检亲核，大人可细看着落笔。';
      return news + previous;
    }, true]],
    verse: [
      [
        { text: '何' }, { text: '当' }, { text: '共', keep: 1, loss: 2 }, { text: '剪', keep: 1, loss: 6 },
        { text: '西', keep: 1, loss: 4 }, { text: '窗', keep: 1, loss: 4 }, { text: '烛', keep: 2, loss: 10 },
      ],
      [
        { text: '却' }, { text: '话', keep: 1, loss: 6 }, { text: '巴', risk: 100 }, { text: '山', risk: 100 },
        { text: '夜', keep: 2, loss: 10 }, { text: '雨', keep: 2, loss: 10 }, { text: '时' },
      ],
    ],
  },
];

const endingTitles = {
  delivered: '家书抵万金',
  silence: '音书断绝',
  seized: '事发',
};

const byId = id => document.getElementById(id);
const opening = byId('opening');
const register = byId('register');
const desk = byId('desk');
const resultView = byId('ending');
const columns = byId('columns');
const stamp = byId('stamp');
const onward = byId('onward');
const headerProgress = byId('progress');
const feedback = byId('feedback');
const cut = new Set();
const decisions = [];
let turn = 0;
let heart = STARTING_HEART;
let suspicion = 0;
let sealed = false;
let outcome = '';
const clamp = value => Math.max(0, Math.min(100, value));

function retainedVerse(letter) {
  return letter.verse.map(line => line.filter(word => !cut.has(word)).map(word => word.text).join(''));
}

function verseText(lines) {
  const retained = lines.filter(Boolean);
  return retained.length ? retained.join('，') + '。' : '';
}

function readsAsVerse([first, second]) {
  return /^(何当)?共?剪(西窗)?烛$/u.test(first) && /^却?话夜雨时?$/u.test(second);
}

function updatePreview(letter) {
  byId('preview-text').textContent = verseText(retainedVerse(letter)) || '一纸空白';
}

function textNode(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function sentenceColumns(sentence) {
  if (sentence.length <= 17) return [sentence];
  const ends = [...sentence.matchAll(/[，、]/gu)].map(match => match.index + 1);
  if (!ends.length) return [sentence];
  const split = ends.reduce((best, end) => Math.abs(end * 2 - sentence.length) < Math.abs(best * 2 - sentence.length) ? end : best);
  return [sentence.slice(0, split), sentence.slice(split)];
}

function makeCutButton(part, letter) {
  const button = textNode('button', part.text, 'piece word');
  button.type = 'button';
  button.setAttribute('aria-pressed', 'false');
  if (!letter.verse) {
    button.setAttribute('aria-label', part.text);
    button.replaceChildren(...sentenceColumns(part.text).map(line => textNode('span', line, 'sentence-line')));
  }
  button.addEventListener('click', () => {
    if (sealed) return;
    if (cut.has(part)) cut.delete(part);
    else cut.add(part);
    button.setAttribute('aria-pressed', String(cut.has(part)));
    if (letter.verse) updatePreview(letter);
  });
  return button;
}

function updateScores() {
  byId('heart').textContent = heart;
  byId('suspicion').textContent = suspicion;
}

function renderLetter() {
  const letter = letters[turn];
  sealed = false;
  cut.clear();
  stamp.hidden = false;
  onward.hidden = true;
  feedback.hidden = true;
  byId('impression').hidden = true;
  opening.hidden = true;
  register.hidden = false;
  desk.hidden = false;
  resultView.hidden = true;
  headerProgress.textContent = '第 ' + (turn + 1) + ' 封 / 共 ' + letters.length + ' 封';
  byId('letter-title').textContent = letter.title;
  byId('letter-date').textContent = letter.date;
  byId('greeting').textContent = letter.greeting || '刘氏亲启';
  byId('signature').textContent = letter.signature;
  byId('rule').textContent = letter.rule;
  byId('clues').replaceChildren(...letter.notes.map(([title, body, expanded]) => {
    const slip = document.createElement('details');
    slip.open = Boolean(expanded);
    slip.append(textNode('summary', title), textNode('p', typeof body === 'function' ? body() : body));
    return slip;
  }));
  byId('preview').hidden = !letter.verse;
  byId('paper').classList.toggle('verse-letter', Boolean(letter.verse));
  columns.classList.toggle('verse', Boolean(letter.verse));
  columns.classList.toggle('sentences', !letter.verse);
  if (letter.verse) {
    columns.replaceChildren(...letter.verse.map((line, index) => {
      const column = document.createElement('div');
      column.className = 'game-column';
      column.append(...line.map(word => makeCutButton(word, letter)), textNode('span', index ? '。' : '，', 'piece'));
      return column;
    }));
    updatePreview(letter);
  } else {
    columns.replaceChildren(...letter.lines.map(line => makeCutButton(line, letter)));
  }
  byId('prompt').textContent = letter.verse
    ? '换细笔。逐字划去，留下她等的那句话。'
    : '点一句划掉，再点恢复。落印后不能改。';
  updateScores();
}

function markLetter(letter) {
  const parts = letter.verse ? letter.verse.flat() : letter.lines;
  const cuts = parts.map(part => cut.has(part));
  const leaked = parts.filter((part, index) => !cuts[index] && part.risk);
  const heartChange = parts.reduce((sum, part, index) => sum + (cuts[index] ? -(part.loss || 0) : (part.keep || 0)), 0);
  const risk = leaked.reduce((sum, part) => sum + part.risk, 0);
  const readsClearly = letter.verse ? readsAsVerse(retainedVerse(letter)) : false;
  const shaped = readsClearly && parts.every(part => !'何当却时'.includes(part.text) || cut.has(part));
  heart = clamp(heart + heartChange + (shaped ? 8 : 0));
  suspicion = clamp(suspicion + risk);
  decisions[turn] = cuts;
  return { cuts, leaked, readsClearly };
}

function chooseEnding(finalLetter, readsClearly) {
  if (suspicion >= SEIZURE_SUSPICION) return 'seized';
  if (!finalLetter) return '';
  if (suspicion >= REVIEW_SUSPICION) return 'seized';
  return heart >= DELIVER_HEART && readsClearly ? 'delivered' : 'silence';
}

function moveFocus(node) {
  node.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

stamp.addEventListener('click', () => {
  if (sealed) return;
  sealed = true;
  const letter = letters[turn];
  const { cuts, leaked, readsClearly } = markLetter(letter);
  outcome = chooseEnding(Boolean(letter.verse), readsClearly);
  let message;
  if (suspicion >= SEIZURE_SUSPICION) {
    message = '门外的人叫住了驿卒。你听见他回身的脚步。';
  } else if (outcome === 'seized') {
    message = '巡检把几封旧信的抄件带到了案前，叫驿卒先留下末信。';
  } else if (letter.verse) {
    message = '朱印落下。这一封剩下的字，只能随驿马走了。';
  } else {
    message = letter.response(cuts, leaked);
    if (suspicion >= REVIEW_SUSPICION) message += ' 疑点已记入终审。';
  }
  byId('feedback-text').textContent = message;
  byId('prompt').textContent = '已落印。';
  feedback.hidden = false;
  byId('impression').hidden = false;
  for (const button of columns.querySelectorAll('button')) button.disabled = true;
  updateScores();
  stamp.hidden = true;
  onward.hidden = false;
  onward.textContent = outcome ? (outcome === 'seized' ? '查看结果' : '看家书去处') : '拆下一封';
  onward.focus({ preventScroll: true });
  onward.scrollIntoView({ block: 'nearest' });
});

function endingStory(letter) {
  if (outcome === 'seized') {
    const first = suspicion >= SEIZURE_SUSPICION
      ? '巡检把驿马叫了回来。有人提灯进门，把这一封信重新摊在你的案上。'
      : '巡检带回了封好的末信，翻着抄下来的旧账，一件件问你先前漏了什么。';
    const last = letter.verse
      ? '西窗下，刘氏最后等到的是一纸报丧的文书。'
      : '后来的几封，你再没见着。';
    return [textNode('p', first), textNode('p', '来人收走了信，也收走了你的朱印。'), textNode('p', last)];
  }

  const lines = retainedVerse(letter);
  const residue = verseText(lines);
  const story = [textNode('p', outcome === 'delivered'
    ? '讣告还在路上，末信先送到了。刘氏把纸拿到西窗下，借灯念给孩子听。'
    : '末信送到了。刘氏把纸举到铜灯前。')];
  if (residue) story.push(textNode('blockquote', '「' + residue + '」'));
  if (outcome === 'delivered') {
    story.push(textNode('p', '孩儿问，爹爹是不是快回来了。她把信往灯前挪近了一点，轻声说，嗯，他都记得。'));
  } else if (readsAsVerse(lines)) {
    story.push(textNode('p', '她念完这句，又从匣里抽出先前的几张。有些问过的话，如今再也没人答。她把末信叠在旧信上，留了一点灯油。'));
  } else if (residue) {
    story.push(textNode('p', '她顺着笔势念了两遍，念不成他要说的话。'));
  } else {
    story.push(textNode('p', '灯照透了纸，她还是找不到回话。'));
  }
  return story;
}

function showEnding() {
  desk.hidden = true;
  resultView.hidden = false;
  const letter = letters[turn];
  headerProgress.textContent = letter.verse ? '家书去处' : '第 ' + (turn + 1) + ' 封后 · 查验止';
  byId('ending-title').textContent = endingTitles[outcome];
  byId('ending-story').replaceChildren(...endingStory(letter));
  moveFocus(byId('ending-title'));
}

onward.addEventListener('click', () => {
  if (!sealed) return;
  if (outcome) {
    showEnding();
  } else {
    turn += 1;
    renderLetter();
    moveFocus(byId('letter-title'));
  }
});

function startGame() {
  turn = 0;
  heart = STARTING_HEART;
  suspicion = 0;
  outcome = '';
  decisions.length = 0;
  renderLetter();
  moveFocus(byId('letter-title'));
}

byId('start').addEventListener('click', startGame);
byId('restart').addEventListener('click', startGame);
byId('sources-button').addEventListener('click', () => byId('sources').showModal());
