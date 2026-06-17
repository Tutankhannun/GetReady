// "plug & play" 스타일 손그림 퍼즐 게임
// 작은 퍼즐을 하나씩 풀면 다음 장면으로 자연스럽게 넘어간다.
//
//  퍼즐 1 - 플러그 꽂기: 뽑힌 플러그를 드래그해서 소켓에 가까워지면 "톡" 꽂힌다.
//  퍼즐 2 - 얼굴 토글: 세 얼굴을 올바른 순서로 눌러 전부 켜면(모자가 생기면) 클리어.
//
// 모든 그림은 매끈한 벡터가 아니라 손으로 그린 펜처럼 떨리게 그린다(boil).

const INK = 22; // 펜 색
const FACE_GREEN = [139, 219, 157];
const HAT_YELLOW = [246, 246, 0];
const HAT_BLUE = [35, 174, 215];
const SHIRT_YELLOW = [245, 235, 0];

// 장면(퍼즐) 진행 상태
let phase = "intro"; // "intro" → "plug" → "transition" → "faces" → ... → "crowd"
let transT = 0; // 장면 전환 진행도 0~1
let introT = 0; // 인트로 타이틀 타이머 (페이드인용)
let introOut = -1; // -1: 대기, >=0: '등교하기' 누른 뒤 페이드아웃 진행
const INTRO_BTN = { x: 300, y: 452, w: 158, h: 56 }; // 등교하기 버튼 영역

// ───────── 퍼즐 0: 알람시계 멈추기 (맨 앞 스테이지) ─────────
let clock = { x: 300, y: 240, vx: 0, vy: 0, r: 44 };
let clockStopped = false;
let clockStopT = 0; // 멈춘 뒤 다음 단계까지의 텀
let alarmHint = 1;

// 손그림 떨림 시드
let boilSeed = 0;

// ───────── 퍼즐 1: 플러그 ─────────
const SOCK_X = 410;
const SOCK_Y = 270;
const PLATE_W = 96;
const PLATE_H = 120;
let plateFront;
const PW = 78,
  PH = 70,
  PRONG_LEN = 22,
  PRONG_GAP = 7;
const PLUG_INSERT = 12;
let seatX, seatY; // 꽂혔을 때 자리
let plugX, plugY; // 현재 위치
let pvx = 0,
  pvy = 0; // 스냅용 속도
let dragging = false,
  snapping = false,
  plugIn = false;
let grabX = 0,
  grabY = 0;
let clearTimer = 0;
const SNAP_R = 60; // 이 안에 들어오면 빨려 들어간다
const CABLE_REST = 360;
let plugHint = 1;

// 3단계 모자 씌우기 캐릭터를 한 명 가져와, 머리를 이마에서 가르고 플러그로 잇는다
const CHAR_X = 300;
const PLUG_CHAR_Y = 346;
const PLUG_CHAR_S = 1.38;
const FACE_SPLIT_Y = -42; // 얼굴 로컬 좌표 기준 이마선
const HEAD_GAP = 108; // 윗머리와 아랫머리 사이 거리
const LOWER_TOP_Y = PLUG_CHAR_Y + FACE_SPLIT_Y * PLUG_CHAR_S;
const CAP_BOTTOM_Y = LOWER_TOP_Y - HEAD_GAP;
const PLUG_W = 34,
  PLUG_H = 26;
const SEAT_Y = CAP_BOTTOM_Y + PRONG_LEN + PLUG_H / 2; // 핀이 윗머리까지 닿는 자리
const PLUG_START_Y = LOWER_TOP_Y - PLUG_H / 2; // 시작할 때 플러그 아래가 이마선에 붙는다
let eyeOpen = 0,
  eyeV = 0; // 눈 뜸 애니메이션

// ───────── 퍼즐 2: 눈곱 떼고 양치하기 ─────────
const WASH_CHAR_X = 300;
const WASH_CHAR_Y = 300;
const WASH_CHAR_S = 2.85;
let eyeGunk = [3, 3];
let toothBits = [];
let brushX = 545,
  brushY = 450;
let brushDrag = false;
let washSolved = false;
let washT = 0;
let washHint = 1;

// ───────── 퍼즐 2: 얼굴 토글 (흑백, 얼굴 4개) ─────────
const FACE_XS = [75, 225, 375, 525];
const FACE_Y = 330;
const HEAD_W = 96,
  HEAD_H = 124;
let faceOn = [false, false, false, false]; // 켜짐 여부
let hatA = [0, 0, 0, 0]; // 모자 등장 애니메이션
let hatV = [0, 0, 0, 0];
let pressA = [0, 0, 0, 0]; // 눌림 반응
let solved = false;
let solveT = 0;
let faceHint = 1;

// ───────── 퍼즐 3: 군중 헤치기 ─────────
let crowd = [];
let player = { x: 300, y: 280 };
let playerDrag = false;
const CROWD_SX = 24;
const CROWD_SY = 31;
const CROWD_SCALE = 0.55;
const PLAYER_SCALE = 0.48;
const POCKET_R = 58; // 플레이어 주변에 생기는 빈 공간 반경
let busStop = { x: 130, y: 485, r: 42 }; // 좌하단 버스 정류장 목표
let stopReveal = 0; // 표지판이 드러난 정도 0~1
let busX = 780;
const BUS_Y = 430;
const BUS_W = 220;
const BUS_H = 88;
let crowdDone = false;
let clearProg = 0; // 버스가 들어오는 연출
let busArriveT = 0;
let crowdHint = 1;
const RETRY_X = 300;
const RETRY_Y = 300;
const RETRY_W = 190;
const RETRY_H = 70;

// ───────── 퍼즐 6: 버스 줄 서기 ─────────
const LINEUP_Y = 440;
const LINEUP_SLOTS = [150, 240, 330, 420, 510];
let linePeople = [];
let lineOrder = [];
let lineDrag = -1;
let lineDragOffX = 0;
let lineDragOffY = 0;
let lineupSolved = false;
let lineupT = 0;

// 장면 전환용
let transFrom = "plug",
  transTo = "wash";

function setup() {
  createCanvas(600, 600);

  seatX = CHAR_X;
  seatY = SEAT_Y;

  resetGame();
}

function resetGame() {
  // 새로고침(setup) 이나 RETRY 버튼 → 항상 인트로 타이틀부터 다시 시작
  phase = "intro";
  introT = 0;
  introOut = -1;
  transT = 0;
  transFrom = "plug";
  transTo = "wash";

  // 플러그는 이마 바로 위에서 시작 — 위로 끌어올려 머리를 잇는다
  plugX = CHAR_X;
  plugY = PLUG_START_Y;
  eyeOpen = 0;
  eyeV = 0;
  pvx = 0;
  pvy = 0;
  dragging = false;
  snapping = false;
  plugIn = false;
  clearTimer = 0;
  plugHint = 1;

  resetWash();
  resetFaces();
  crowd = [];
  player.x = width * 0.5;
  player.y = height * 0.44;
  playerDrag = false;
  stopReveal = 0;
  busX = width + BUS_W;
  crowdDone = false;
  clearProg = 0;
  busArriveT = 0;
  crowdHint = 1;
  resetLineup();
}

function draw() {
  background(255);
  if (frameCount % 5 === 0) boilSeed = frameCount; // 손그림 boil

  if (phase === "intro") {
    updateIntro();
    drawIntro();
    return; // 인트로 중에는 진행표시 숨김
  }

  if (phase === "transition") {
    updateTransition();
    const outA = 1 - smooth01(0, 0.55, transT); // 이전 장면이 먼저 사라지고
    const inA = smooth01(0.45, 1, transT); // 다음 장면이 떠오른다
    if (outA > 0.001) drawScene(transFrom, outA, -60 * (1 - outA));
    if (inA > 0.001) {
      updateScene(transTo);
      drawScene(transTo, inA, 50 * (1 - inA));
    }
    if (transT >= 1) phase = transTo;
  } else {
    updateScene(phase);
    drawScene(phase, 1, 0);
  }

  drawProgress();
}

// 장면 디스패처
function drawScene(name, a, dy) {
  if (name === "alarm") drawAlarmScene(a, dy);
  else if (name === "plug") drawPlugScene(a, dy);
  else if (name === "wash") drawWashScene(a, dy);
  else if (name === "faces") drawFacesScene(a, dy);
  else if (name === "crowd") drawCrowdScene(a, dy);
  else if (name === "lineup") drawLineupScene(a, dy);
}
function updateScene(name) {
  if (name === "alarm") updateAlarm();
  else if (name === "plug") updatePlug();
  else if (name === "wash") updateWash();
  else if (name === "faces") updateFaces();
  else if (name === "crowd") updateCrowd();
  else if (name === "lineup") updateLineup();
}
function startTransition(from, to) {
  transFrom = from;
  transTo = to;
  transT = 0;
  phase = "transition";
  if (to === "wash") resetWash();
  if (to === "faces") resetFaces();
  if (to === "crowd") initCrowd();
  if (to === "lineup") resetLineup();
}

// ───────────────────────────── 인트로 타이틀 ─────────────────────────────

function updateIntro() {
  introT++;
  // '등교하기'를 누르기 전까지는 대기, 누르면(introOut>=0) 페이드아웃 후 시작
  if (introOut >= 0) {
    introOut++;
    if (introOut > 30) {
      initAlarm();
      phase = "alarm"; // 첫 스테이지: 알람시계
    }
  }
}

function drawIntro() {
  // 페이드인 후 대기 → 버튼 누르면 페이드아웃
  let a = constrain(introT / 30, 0, 1);
  if (introOut >= 0) a = max(0, 1 - introOut / 30);

  push();
  drawingContext.globalAlpha = a;

  // 손으로 그은 펜 글자 (시스템 폰트 대신 획을 직접 그려 떨림이 들어간다)
  const cx = width / 2,
    cy = height / 2;
  drawWord("GET READY", cx, cy - 34, 6000);
  drawWord("WITH ME", cx, cy + 34, 7000);

  // 거친 손그림 밑줄
  penStroke(
    [
      { x: cx - 150, y: cy + 82 },
      { x: cx - 40, y: cy + 84 },
      { x: cx + 60, y: cy + 83 },
      { x: cx + 150, y: cy + 82 },
    ],
    2.2,
    5555,
    3
  );

  // 등교하기 버튼 (손그림 박스 + 한글 라벨)
  const b = INTRO_BTN;
  penShape(roundRectPts(b.x, b.y, b.w, b.h, 14), 2, 5800, 3.2, 255, 2);
  noStroke();
  fill(INK);
  textAlign(CENTER, CENTER);
  textStyle(NORMAL);
  textSize(22);
  text("등교하기", b.x, b.y + 1);

  pop();
  drawingContext.globalAlpha = 1;
}

// 단순 손그림 획 폰트 (필요한 대문자만) — [u,v] 0~1, v는 아래로
const PEN_FONT = {
  G: [[[1, 0.16], [0.55, 0], [0.15, 0.18], [0.02, 0.5], [0.15, 0.82], [0.55, 1], [1, 0.86], [1, 0.56], [0.55, 0.56]]],
  E: [[[0.85, 0], [0, 0], [0, 1], [0.85, 1]], [[0, 0.5], [0.62, 0.5]]],
  T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]],
  R: [[[0, 1], [0, 0], [0.78, 0.1], [0.78, 0.42], [0, 0.5]], [[0.18, 0.5], [0.85, 1]]],
  S: [[[0.9, 0.08], [0.28, 0], [0.08, 0.2], [0.18, 0.45], [0.78, 0.55], [0.92, 0.8], [0.68, 1], [0.08, 0.92]]],
  A: [[[0, 1], [0.5, 0], [1, 1]], [[0.2, 0.62], [0.8, 0.62]]],
  D: [[[0, 0], [0, 1], [0.6, 0.92], [0.85, 0.5], [0.6, 0.08], [0, 0]]],
  Y: [[[0, 0], [0.5, 0.52], [1, 0]], [[0.5, 0.52], [0.5, 1]]],
  W: [[[0, 0], [0.25, 1], [0.5, 0.38], [0.75, 1], [1, 0]]],
  I: [[[0.5, 0], [0.5, 1]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]],
  M: [[[0, 1], [0, 0], [0.5, 0.58], [1, 0], [1, 1]]],
  K: [[[0, 0], [0, 1]], [[0.82, 0], [0.05, 0.52], [0.82, 1]]],
  L: [[[0, 0], [0, 1], [0.85, 1]]],
  N: [[[0, 1], [0, 0], [1, 1], [1, 0]]],
  O: [[[0.5, 0], [0.88, 0.12], [1, 0.5], [0.88, 0.88], [0.5, 1], [0.12, 0.88], [0, 0.5], [0.12, 0.12], [0.5, 0]]],
  U: [[[0, 0], [0, 0.68], [0.22, 0.93], [0.5, 1], [0.78, 0.93], [1, 0.68], [1, 0]]],
  P: [[[0, 1], [0, 0], [0.74, 0.08], [0.74, 0.42], [0, 0.5]]],
  "!": [[[0.5, 0], [0.5, 0.62]], [[0.5, 0.84], [0.5, 0.99]]],
};

const LETTER_W = 30,
  LETTER_H = 50,
  LETTER_GAP = 13;

// 한 글자: 정규화 좌표를 픽셀로 옮겨 떨리는 펜선으로 그린다
function drawLetter(ch, x, y, id, sc) {
  sc = sc || 1;
  const strokes = PEN_FONT[ch];
  if (!strokes) return;
  for (let s = 0; s < strokes.length; s++) {
    const pts = strokes[s].map(([u, v]) => ({
      x: x + (u - 0.5) * LETTER_W * sc,
      y: y + (v - 0.5) * LETTER_H * sc,
    }));
    penStroke(pts, 2.1 * sc, id + s * 40, max(1.4, 3.2 * sc));
  }
}

// 한 단어를 가운데 정렬해서 그린다 (공백은 칸만 띄움)
function drawWord(str, cx, cy, id, sc) {
  sc = sc || 1;
  const adv = (LETTER_W + LETTER_GAP) * sc;
  const total = str.length * adv - LETTER_GAP * sc;
  const startX = cx - total / 2 + (LETTER_W * sc) / 2;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch !== " ") drawLetter(ch, startX + i * adv, cy, id + i * 17, sc);
  }
}

// ───────────────────────────── 퍼즐 0: 알람시계 ─────────────────────────────

function initAlarm() {
  clock.x = width * 0.5;
  clock.y = height * 0.36;
  const ang = random(TWO_PI);
  clock.vx = cos(ang) * 5.5;
  clock.vy = sin(ang) * 5.5;
  clockStopped = false;
  clockStopT = 0;
  alarmHint = 1;
}

function updateAlarm() {
  if (!clockStopped) {
    // 방랑: 가끔 방향을 틀며 화면을 돌아다닌다
    clock.vx += random(-1.1, 1.1);
    clock.vy += random(-1.1, 1.1);
    const sp = Math.hypot(clock.vx, clock.vy);
    const maxsp = 6.6,
      minsp = 4.4;
    if (sp > maxsp) {
      clock.vx *= maxsp / sp;
      clock.vy *= maxsp / sp;
    } else if (sp < minsp) {
      clock.vx *= minsp / sp;
      clock.vy *= minsp / sp;
    }
    clock.x += clock.vx;
    clock.y += clock.vy;
    // 벽 반사
    const m = clock.r + 8;
    if (clock.x < m) {
      clock.x = m;
      clock.vx = abs(clock.vx);
    }
    if (clock.x > width - m) {
      clock.x = width - m;
      clock.vx = -abs(clock.vx);
    }
    if (clock.y < m) {
      clock.y = m;
      clock.vy = abs(clock.vy);
    }
    if (clock.y > height - m - 30) {
      clock.y = height - m - 30;
      clock.vy = -abs(clock.vy);
    }
    alarmHint = lerp(alarmHint, 0, 0.02);
  } else {
    // 멈춘 뒤 잠깐 있다가 다음 단계로
    clockStopT++;
    if (clockStopT === 45) startTransition("alarm", "plug");
  }
}

function drawAlarmScene(alpha, dy) {
  push();
  drawingContext.globalAlpha = alpha;
  translate(0, dy);

  drawClock(clock.x, clock.y, clock.r, !clockStopped);

  if (alarmHint > 0.02) {
    // 손그림 안내: WAKE UP!
    push();
    drawingContext.globalAlpha *= alarmHint;
    drawWord("WAKE UP!", width / 2, height - 74, 3500, 0.62);
    pop();
  }
  pop();
  drawingContext.globalAlpha = 1;
}

// 손그림 알람시계 (울릴 때 진동)
function drawClock(x, y, r, ringing) {
  push();
  translate(x, y);
  // 울리는 동안 몸 전체가 부르르 떨린다
  if (ringing) {
    translate(random(-3, 3), random(-2, 2));
    rotate(random(-0.06, 0.06));
  }

  // 다리 두 개
  penStroke([{ x: -r * 0.5, y: r * 0.86 }, { x: -r * 0.72, y: r * 1.16 }], 1.6, 3100, 3);
  penStroke([{ x: r * 0.5, y: r * 0.86 }, { x: r * 0.72, y: r * 1.16 }], 1.6, 3120, 3);

  // 종 두 개 + 가운데 손잡이
  penCircle(-r * 0.7, -r * 0.82, r * 0.6, 3140, 2.6, 255);
  penCircle(r * 0.7, -r * 0.82, r * 0.6, 3160, 2.6, 255);
  penStroke([{ x: -r * 0.22, y: -r * 1.0 }, { x: 0, y: -r * 1.22 }, { x: r * 0.22, y: -r * 1.0 }], 1.4, 3180, 2.6);

  // 본체
  penCircle(0, 0, r * 2, 3200, 3.4, 255);
  penCircle(0, 0, r * 1.5, 3220, 1.6, 255);

  // 바늘: 울릴 땐 마구 돌고, 멈추면 고정
  if (ringing) {
    const h = frameCount * 0.6;
    penStroke([{ x: 0, y: 0 }, { x: cos(h) * r * 0.62, y: sin(h) * r * 0.62 }], 1.0, 3240, 2.8);
    penStroke([{ x: 0, y: 0 }, { x: cos(h * 1.9) * r * 0.92, y: sin(h * 1.9) * r * 0.92 }], 1.0, 3260, 2.4);
  } else {
    penStroke([{ x: 0, y: 0 }, { x: -r * 0.45, y: -r * 0.45 }], 1.0, 3240, 2.8);
    penStroke([{ x: 0, y: 0 }, { x: r * 0.1, y: -r * 0.86 }], 1.0, 3260, 2.4);
  }
  penCircle(0, 0, r * 0.18, 3280, 2, INK);
  pop();
}

// ───────────────────────────── 손그림 펜 도구 ─────────────────────────────

function hash(i) {
  const x = Math.sin(i * 127.1 + boilSeed * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function jit(i) {
  return hash(i) * 2 - 1;
}
function smooth01(a, b, t) {
  const x = constrain((t - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
}

function penFill(fillCol) {
  if (Array.isArray(fillCol)) fill(...fillCol);
  else fill(fillCol);
}

// 열린 펜선
function penStroke(pts, amp, id, weight) {
  noFill();
  stroke(INK);
  strokeWeight(weight);
  strokeJoin(ROUND);
  strokeCap(ROUND);
  const j = pts.map((p, k) => {
    const e = k === 0 || k === pts.length - 1 ? 0.25 : 1;
    return {
      x: p.x + jit(id + k) * amp * e,
      y: p.y + jit(id + k + 313) * amp * e,
    };
  });
  beginShape();
  curveVertex(j[0].x, j[0].y);
  for (const p of j) curveVertex(p.x, p.y);
  curveVertex(j[j.length - 1].x, j[j.length - 1].y);
  endShape();
}

// 닫힌 외곽선(두 번 그어 펜 겹침). fillCol 주면 채운다.
function penShape(pts, amp, id, weight, fillCol, passes) {
  const j = pts.map((p, k) => ({
    x: p.x + jit(id + k) * amp,
    y: p.y + jit(id + k + 511) * amp,
  }));
  if (fillCol !== null && fillCol !== undefined) {
    noStroke();
    penFill(fillCol);
    beginShape();
    curveVertex(j[j.length - 1].x, j[j.length - 1].y);
    for (const p of j) curveVertex(p.x, p.y);
    curveVertex(j[0].x, j[0].y);
    curveVertex(j[1].x, j[1].y);
    endShape(CLOSE);
  }
  for (let pass = 0; pass < (passes || 2); pass++) {
    noFill();
    stroke(INK);
    strokeWeight(weight - pass * 0.6);
    strokeJoin(ROUND);
    beginShape();
    curveVertex(j[j.length - 1].x, j[j.length - 1].y);
    for (let i = 0; i < j.length; i++) {
      const dx = jit(id + i + pass * 97) * amp * 0.5;
      const dy = jit(id + i + pass * 53) * amp * 0.5;
      curveVertex(j[i].x + dx, j[i].y + dy);
    }
    curveVertex(j[0].x, j[0].y);
    curveVertex(j[1].x, j[1].y);
    endShape(); // CLOSE를 빼서 몸통을 가로지르는 사선(chord)이 안 생기게
  }
}

// 닫힌 도형을 꼭짓점끼리 바로 이어 그린다. 내부 대각선 보정선이 생기면 안 되는 형태에 사용.
function penStraightShape(pts, amp, id, weight, fillCol, passes) {
  const j = pts.map((p, k) => ({
    x: p.x + jit(id + k) * amp,
    y: p.y + jit(id + k + 511) * amp,
  }));
  if (fillCol !== null && fillCol !== undefined) {
    noStroke();
    penFill(fillCol);
    beginShape();
    for (const p of j) vertex(p.x, p.y);
    endShape(CLOSE);
  }
  for (let pass = 0; pass < (passes || 2); pass++) {
    noFill();
    stroke(INK);
    strokeWeight(weight - pass * 0.6);
    strokeJoin(ROUND);
    strokeCap(ROUND);
    beginShape();
    for (let i = 0; i < j.length; i++) {
      const dx = jit(id + i + pass * 97) * amp * 0.45;
      const dy = jit(id + i + pass * 53) * amp * 0.45;
      vertex(j[i].x + dx, j[i].y + dy);
    }
    endShape(CLOSE);
  }
}

function penCircle(cx, cy, d, id, weight, fillCol) {
  const r = d / 2,
    n = 13,
    pts = [];
  for (let i = 0; i < n; i++) {
    const a = (TWO_PI * i) / n;
    const rr = r + jit(id + i) * r * 0.09; // 살짝만 흔들어 둥글게
    pts.push({ x: cx + cos(a) * rr, y: cy + sin(a) * rr });
  }
  penShape(pts, r * 0.05, id, weight, fillCol, 1);
}

// 살짝 찌그러진 타원(머리, 모자챙 등)
function penBlob(cx, cy, w, h, id, weight, fillCol) {
  const n = 13,
    pts = [];
  for (let i = 0; i < n; i++) {
    const a = (TWO_PI * i) / n;
    const rx = (w / 2) * (1 + jit(id + i) * 0.06);
    const ry = (h / 2) * (1 + jit(id + i + 60) * 0.06);
    pts.push({ x: cx + cos(a) * rx, y: cy + sin(a) * ry });
  }
  penShape(pts, 1.6, id, weight, fillCol, 2);
}

function roundRectPts(cx, cy, w, h, r) {
  const l = cx - w / 2,
    rt = cx + w / 2,
    t = cy - h / 2,
    b = cy + h / 2;
  const pts = [];
  const steps = 4;
  const corners = [
    { cx: rt - r, cy: t + r, a0: -HALF_PI, a1: 0 },
    { cx: rt - r, cy: b - r, a0: 0, a1: HALF_PI },
    { cx: l + r, cy: b - r, a0: HALF_PI, a1: PI },
    { cx: l + r, cy: t + r, a0: PI, a1: PI + HALF_PI },
  ];
  for (const c of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = lerp(c.a0, c.a1, i / steps);
      pts.push({ x: c.cx + cos(a) * r, y: c.cy + sin(a) * r });
    }
  }
  return pts;
}

// ───────────────────────────── 퍼즐 1: 플러그 ─────────────────────────────

function updatePlug() {
  if (plugIn) {
    // 꽂힌 뒤 자리에 안착 → 잠시 뒤 장면 전환
    plugX = lerp(plugX, seatX, 0.3);
    plugY = lerp(plugY, seatY, 0.3);
    clearTimer++;
    if (clearTimer > 45 && phase === "plug") {
      startTransition("plug", "wash");
    }
  } else if (snapping) {
    // 스프링: 살짝 오버슈트하며 톡 꽂힌다(물리적인 클릭감)
    pvx += (seatX - plugX) * 0.22;
    pvy += (seatY - plugY) * 0.22;
    pvx *= 0.72;
    pvy *= 0.72;
    plugX += pvx;
    plugY += pvy;
    if (abs(pvx) + abs(pvy) < 0.7 && dist(plugX, plugY, seatX, seatY) < 2) {
      plugX = seatX;
      plugY = seatY;
      plugIn = true;
      snapping = false;
    }
  } else if (dragging) {
    plugX = lerp(plugX, mouseX - grabX, 0.35);
    plugY = lerp(plugY, mouseY - grabY, 0.35);
    // 소켓 근처에 들어오면 자석처럼 빨려 들어간다
    if (dist(plugX, plugY, seatX, seatY) < SNAP_R) {
      snapping = true;
      dragging = false;
      pvx = (seatX - plugX) * 0.28;
      pvy = (seatY - plugY) * 0.28;
    }
  }
  if (dragging || snapping || plugIn) plugHint = lerp(plugHint, 0, 0.1);

  // 플러그가 꽂히면 감겨 있던 눈이 떠진다
  const et = plugIn ? 1 : 0;
  eyeV += (et - eyeOpen) * 0.25;
  eyeV *= 0.6;
  eyeOpen = constrain(eyeOpen + eyeV, 0, 1.12);
}

function drawPlugScene(alpha, dy) {
  push();
  drawingContext.globalAlpha = alpha;
  translate(0, dy);

  drawCable();
  drawPlugCharBody();
  drawSplitFaceLower(eyeOpen);
  drawProngs();
  drawSplitFaceTop();
  drawPlugBody();

  if (plugHint > 0.02) {
    // 손그림 안내: PLUG IN!
    push();
    drawingContext.globalAlpha *= plugHint;
    drawWord("PLUG IN!", width / 2, height - 74, 3600, 0.62);
    pop();
  }

  pop();
  drawingContext.globalAlpha = 1;
}

function drawCable() {
  const endX = plugX,
    endY = plugY + PLUG_H / 2;
  const anchorX = CHAR_X;
  const anchorY = LOWER_TOP_Y;
  const d = dist(endX, endY, anchorX, anchorY);
  const sag = constrain(CABLE_REST - d, 0, 230);
  const c1x = lerp(endX, anchorX, 0.33),
    c1y = lerp(endY, anchorY, 0.33) + sag * 0.35;
  const c2x = lerp(endX, anchorX, 0.66),
    c2y = lerp(endY, anchorY, 0.66) + sag * 0.35;
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    pts.push({
      x: bezierPoint(endX, c1x, c2x, anchorX, t),
      y: bezierPoint(endY, c1y, c2y, anchorY, t),
    });
  }
  penStroke(pts, 2.6, 700, 6);
}

// 몸통과 어깨는 3단계 얼굴 캐릭터의 비율을 크게 가져온다
function drawPlugCharBody() {
  push();
  translate(CHAR_X, PLUG_CHAR_Y);
  scale(PLUG_CHAR_S);
  penShape(
    [
      { x: -66, y: 98 },
      { x: 66, y: 98 },
      { x: 58, y: 72 },
      { x: 26, y: 64 },
      { x: -26, y: 64 },
      { x: -58, y: 72 },
    ],
    2,
    4480,
    3.0,
    SHIRT_YELLOW,
    1
  );
  pop();
}

// 아랫머리(얼굴) — 3단계 캐릭터 얼굴을 이마선에서 잘랐다
function drawSplitFaceLower(eo) {
  push();
  translate(CHAR_X, PLUG_CHAR_Y);
  scale(PLUG_CHAR_S);

  penStraightShape(
    [
      { x: -30, y: FACE_SPLIT_Y },
      { x: 30, y: FACE_SPLIT_Y },
      { x: 38, y: 18 },
      { x: 42, y: 70 },
      { x: -42, y: 70 },
      { x: -38, y: 18 },
    ],
    1.8,
    4500,
    3.2,
    FACE_GREEN,
    2
  );

  // 눈: 감겨 있다가(가는 선) 플러그가 꽂히면 떠진다(동그란 눈)
  const eh = 3 + eo * 16;
  penBlob(-20, -18, 19, eh, 4520, 2.4, 248);
  penBlob(20, -18, 19, eh, 4540, 2.4, 248);

  penStroke([{ x: -5, y: 3 }, { x: -9, y: 22 }, { x: -7, y: 32 }, { x: -1, y: 35 }], 1.2, 4565, 3);
  penStroke([{ x: 7, y: 2 }, { x: 12, y: 23 }, { x: 10, y: 34 }, { x: 3, y: 36 }], 1.2, 4580, 3);
  penStroke([{ x: -2, y: 33 }, { x: 1, y: 38 }, { x: 6, y: 34 }], 0.9, 4595, 2.6);
  penStroke([{ x: -24, y: 45 }, { x: -16, y: 58 }, { x: 0, y: 62 }, { x: 17, y: 58 }, { x: 24, y: 46 }], 1.2, 4610, 2.8);
  penStroke([{ x: -24, y: 58 }, { x: -26, y: 66 }], 0.8, 4625, 2.2);
  penStroke([{ x: 24, y: 58 }, { x: 27, y: 66 }], 0.8, 4640, 2.2);
  penStroke([{ x: -10, y: 78 }, { x: 0, y: 73 }, { x: 11, y: 78 }], 1, 4655, 2.4);

  pop();

  penCircle(CHAR_X, LOWER_TOP_Y, 14, 4670, 2.4, 255);
}

// 윗머리 — 같은 초록 얼굴의 두정부를 위로 띄운 조각
function drawSplitFaceTop() {
  push();
  translate(CHAR_X, PLUG_CHAR_Y - HEAD_GAP);
  scale(PLUG_CHAR_S);
  penStraightShape(
    [
      { x: -30, y: FACE_SPLIT_Y },
      { x: -15, y: -86 },
      { x: 0, y: -102 },
      { x: 15, y: -86 },
      { x: 30, y: FACE_SPLIT_Y },
    ],
    1.8,
    4560,
    3.2,
    FACE_GREEN,
    2
  );
  pop();
}

// 세로 플러그의 핀(위를 향함) — 캡에 가까워지면 캡 속으로 들어가 보인다
function drawProngs() {
  const plugTop = plugY - PLUG_H / 2;
  const tipY = max(plugTop - PRONG_LEN, CAP_BOTTOM_Y);
  if (plugTop - tipY > 0.5) {
    penStroke([{ x: plugX - PRONG_GAP, y: plugTop }, { x: plugX - PRONG_GAP, y: tipY }], 1.6, 210, 7);
    penStroke([{ x: plugX + PRONG_GAP, y: plugTop }, { x: plugX + PRONG_GAP, y: tipY }], 1.6, 230, 7);
  }
}

function drawPlugBody() {
  penStraightShape(roundRectPts(plugX, plugY, PLUG_W, PLUG_H, 9), 2.2, 300, 3.4, 255, 2);
}

// ───────────────────────────── 퍼즐 2: 세수와 양치 ─────────────────────────────

function washPoint(lx, ly) {
  return {
    x: WASH_CHAR_X + lx * WASH_CHAR_S,
    y: WASH_CHAR_Y + ly * WASH_CHAR_S,
  };
}

function resetWash() {
  eyeGunk = [3, 3];
  toothBits = [
    { ...washPoint(-14, 47), hp: 3, lastHit: -99, id: 500 },
    { ...washPoint(0, 54), hp: 3, lastHit: -99, id: 520 },
    { ...washPoint(14, 48), hp: 3, lastHit: -99, id: 540 },
    { ...washPoint(6, 42), hp: 3, lastHit: -99, id: 560 },
  ];
  brushX = 545;
  brushY = 450;
  brushDrag = false;
  washSolved = false;
  washT = 0;
  washHint = 1;
}

function updateWash() {
  if (brushDrag) {
    brushX = lerp(brushX, mouseX - grabX, 0.35);
    brushY = lerp(brushY, mouseY - grabY, 0.35);
    washHint = lerp(washHint, 0, 0.08);

    const tip = brushTip();
    for (const bit of toothBits) {
      if (bit.hp > 0 && frameCount - bit.lastHit > 8 && dist(tip.x, tip.y, bit.x, bit.y) < 42) {
        bit.hp--;
        bit.lastHit = frameCount;
      }
    }
  }

  const cleanEyes = eyeGunk[0] <= 0 && eyeGunk[1] <= 0;
  const cleanTeeth = toothBits.every((bit) => bit.hp <= 0);
  if (!washSolved && cleanEyes && cleanTeeth) {
    washSolved = true;
    washT = 0;
  }
  if (washSolved) {
    washT++;
    if (washT === 55 && phase === "wash") startTransition("wash", "faces");
  }
}

function drawWashScene(alpha, dy) {
  push();
  drawingContext.globalAlpha = alpha;
  translate(0, dy);

  drawWashCharacter();
  drawToothbrush(brushX, brushY);

  if (washHint > 0.02) {
    push();
    drawingContext.globalAlpha *= washHint;
    drawWord("WASH AWAY!", width / 2, height - 52, 3900, 0.5);
    pop();
  }

  pop();
  drawingContext.globalAlpha = 1;
}

function drawWashCharacter() {
  push();
  translate(WASH_CHAR_X, WASH_CHAR_Y);
  scale(WASH_CHAR_S);

  penStraightShape(
    [
      { x: -42, y: 70 },
      { x: 42, y: 70 },
      { x: 38, y: 18 },
      { x: 30, y: -42 },
      { x: 15, y: -86 },
      { x: 0, y: -102 },
      { x: -15, y: -86 },
      { x: -30, y: -42 },
      { x: -38, y: 18 },
    ],
    1.8,
    4700,
    3.2,
    FACE_GREEN,
    2
  );

  penCircle(-20, -18, 19, 4720, 2.4, 248);
  penCircle(20, -18, 19, 4740, 2.4, 248);
  drawEyeGunkLocal(-27, -9, 0);
  drawEyeGunkLocal(27, -9, 1);

  penStroke([{ x: -5, y: 3 }, { x: -9, y: 22 }, { x: -7, y: 32 }, { x: -1, y: 35 }], 1.2, 4765, 3);
  penStroke([{ x: 7, y: 2 }, { x: 12, y: 23 }, { x: 10, y: 34 }, { x: 3, y: 36 }], 1.2, 4780, 3);
  penStroke([{ x: -2, y: 33 }, { x: 1, y: 38 }, { x: 6, y: 34 }], 0.9, 4795, 2.6);

  // 치아가 보이는 작은 입
  penBlob(0, 52, 50, 28, 4810, 2.6, 255);
  penStroke([{ x: -18, y: 52 }, { x: 18, y: 52 }], 0.8, 4825, 1.8);
  penStroke([{ x: 0, y: 40 }, { x: 0, y: 64 }], 0.8, 4840, 1.8);
  penStroke([{ x: -10, y: 42 }, { x: -10, y: 62 }], 0.7, 4855, 1.5);
  penStroke([{ x: 10, y: 42 }, { x: 10, y: 62 }], 0.7, 4870, 1.5);

  pop();

  for (const bit of toothBits) {
    if (bit.hp > 0) {
      const a = bit.hp / 3;
      penBlob(bit.x, bit.y, 8 + 8 * a, 5 + 6 * a, bit.id, 2.2, INK);
    }
  }
}

function drawEyeGunkLocal(x, y, i) {
  if (eyeGunk[i] <= 0) return;
  const a = eyeGunk[i] / 3;
  penBlob(x, y, 9 + 12 * a, 6 + 9 * a, 4900 + i * 30, 2.2, HAT_YELLOW);
  penStroke(
    [
      { x: x - 7 * a, y: y + 1 },
      { x: x + 2 * a, y: y - 4 * a },
      { x: x + 8 * a, y: y + 2 },
    ],
    0.8,
    4920 + i * 30,
    1.8
  );
}

function brushTip() {
  return { x: brushX - 52, y: brushY };
}

function drawToothbrush(x, y) {
  push();
  translate(x, y);
  rotate(-0.15);
  penShape(roundRectPts(0, 0, 92, 12, 6), 1.4, 4950, 2.6, HAT_BLUE, 2);
  penShape(roundRectPts(-54, 0, 30, 20, 5), 1.4, 4970, 2.4, 255, 2);
  for (let i = 0; i < 5; i++) {
    penStroke([{ x: -65 + i * 5, y: -8 }, { x: -67 + i * 5, y: -22 }], 0.7, 4990 + i * 6, 2.1);
  }
  pop();
}

// ───────────────────────────── 장면 전환 ─────────────────────────────

function updateTransition() {
  transT += 0.022;
}

// ───────────────────────────── 퍼즐 2: 얼굴 토글 ─────────────────────────────

function resetFaces() {
  faceOn = [false, false, false, false];
  hatA = [0, 0, 0, 0];
  hatV = [0, 0, 0, 0];
  pressA = [0, 0, 0, 0];
  solved = false;
  solveT = 0;
  faceHint = 1;
}

function updateFaces() {
  for (let i = 0; i < 4; i++) {
    const target = faceOn[i] ? 1 : 0;
    // 스프링으로 모자가 톡 솟아오른다(켜질 때) / 쏙 들어간다(꺼질 때)
    hatV[i] += (target - hatA[i]) * 0.3;
    hatV[i] *= 0.62;
    hatA[i] += hatV[i];
    pressA[i] *= 0.85; // 눌림 반응 감쇠
  }
  // 넷 다 켜지면 클리어
  if (!solved && faceOn[0] && faceOn[1] && faceOn[2] && faceOn[3]) {
    solved = true;
    solveT = 0;
    for (let i = 0; i < 4; i++) hatV[i] += 0.25; // 축하 점프
  }
  if (solved) {
    solveT += 1;
    // 잠시 축하한 뒤 군중 스테이지로 전환
    if (solveT === 80 && phase === "faces") startTransition("faces", "crowd");
  }
  if (phase === "faces") faceHint = lerp(faceHint, 0, 0.06);
}

function drawFacesScene(alpha, dy) {
  push();
  drawingContext.globalAlpha = alpha;
  translate(0, dy);

  for (let i = 0; i < 4; i++) {
    let wob = 0;
    if (solved) wob = sin(frameCount * 0.15 + i) * 4; // 클리어 후 흔들흔들
    drawFace(FACE_XS[i], FACE_Y + wob, i);
  }

  if (faceHint > 0.02) {
    push();
    drawingContext.globalAlpha *= faceHint;
    drawWord("OOTD", width / 2, height - 74, 4100, 0.62);
    pop();
  }

  pop();
  drawingContext.globalAlpha = 1;
}

function drawFace(x, y, i) {
  push();
  translate(x, y);

  // 눌림 반응: 살짝 찌그러짐
  const sx = 1 + pressA[i] * 0.1;
  const sy = 1 - pressA[i] * 0.08;
  push();
  scale(sx, sy);

  // 어깨와 옷
  penShape(
    [
      { x: -66, y: 98 },
      { x: 66, y: 98 },
      { x: 58, y: 72 },
      { x: 26, y: 64 },
      { x: -26, y: 64 },
      { x: -58, y: 72 },
    ],
    2,
    900 + i * 40,
    3,
    SHIRT_YELLOW,
    2,
  );

  // 초록색 콘헤드 얼굴
  penStraightShape(
    [
      { x: -42, y: 70 },
      { x: 42, y: 70 },
      { x: 38, y: 18 },
      { x: 30, y: -42 },
      { x: 15, y: -86 },
      { x: 0, y: -102 },
      { x: -15, y: -86 },
      { x: -30, y: -42 },
      { x: -38, y: 18 },
    ],
    1.8,
    400 + i * 50,
    3.2,
    FACE_GREEN,
    2,
  );

  // 작고 흰 눈
  penCircle(-20, -18, 19, 430 + i * 50, 2.4, 248);
  penCircle(20, -18, 19, 460 + i * 50, 2.4, 248);

  // 길쭉한 코와 콧구멍
  penStroke(
    [
      { x: -5, y: 3 },
      { x: -9, y: 22 },
      { x: -7, y: 32 },
      { x: -1, y: 35 },
    ],
    1.2,
    480 + i * 50,
    3,
  );
  penStroke(
    [
      { x: 7, y: 2 },
      { x: 12, y: 23 },
      { x: 10, y: 34 },
      { x: 3, y: 36 },
    ],
    1.2,
    492 + i * 50,
    3,
  );
  penStroke(
    [
      { x: -2, y: 33 },
      { x: 1, y: 38 },
      { x: 6, y: 34 },
    ],
    0.9,
    504 + i * 50,
    2.6,
  );

  // 레퍼런스처럼 살짝 웃는 입과 아래 작은 주름
  penStroke(
    [
      { x: -24, y: 45 },
      { x: -16, y: 58 },
      { x: 0, y: 62 },
      { x: 17, y: 58 },
      { x: 24, y: 46 },
    ],
    1.2,
    516 + i * 50,
    2.8,
  );
  penStroke(
    [
      { x: -24, y: 58 },
      { x: -26, y: 66 },
    ],
    0.8,
    528 + i * 50,
    2.2,
  );
  penStroke(
    [
      { x: 24, y: 58 },
      { x: 27, y: 66 },
    ],
    0.8,
    540 + i * 50,
    2.2,
  );
  penStroke(
    [
      { x: -10, y: 78 },
      { x: 0, y: 73 },
      { x: 11, y: 78 },
    ],
    1,
    552 + i * 50,
    2.4,
  );

  pop();

  // 모자 (켜졌을 때 톡 솟아오른다)
  const a = max(0, hatA[i]);
  if (a > 0.01) drawHat(0, -HEAD_H * 0.48, a, i);

  pop();
}

// 키 큰 마법사 모자
function drawHat(hx, hy, a, i) {
  push();
  translate(hx, hy);
  scale(a); // 챙 중심을 기준으로 솟아오른다

  const baseHalf = 34,
    coneH = 116;
  // 노란 고깔
  penShape(
    [
      { x: -baseHalf, y: 2 },
      { x: baseHalf, y: 2 },
      { x: baseHalf * 0.5, y: -coneH * 0.55 },
      { x: 16, y: -coneH },
      { x: -baseHalf * 0.5, y: -coneH * 0.5 },
    ],
    2.4,
    600 + i * 40,
    3.2,
    HAT_YELLOW,
    2,
  );

  // 파란 띠와 오른쪽 리본
  penShape(
    [
      { x: -34, y: -30 },
      { x: 8, y: -24 },
      { x: 35, y: -31 },
      { x: 35, y: -8 },
      { x: 5, y: -3 },
      { x: -36, y: -9 },
    ],
    2,
    650 + i * 40,
    2.8,
    HAT_BLUE,
    2,
  );
  penShape(
    [
      { x: 32, y: -31 },
      { x: 61, y: -34 },
      { x: 82, y: -13 },
      { x: 106, y: 0 },
      { x: 100, y: 12 },
      { x: 73, y: 3 },
      { x: 55, y: -16 },
      { x: 34, y: -10 },
    ],
    2.2,
    670 + i * 40,
    2.8,
    HAT_BLUE,
    2,
  );

  // 모자챙
  penBlob(0, 4, 128, 26, 640 + i * 40, 3.2, HAT_YELLOW);

  pop();
}

// 토글 규칙 (더 얽힌 패턴 — 비인접 연결, 흑백 / 얼굴 4개):
//  얼굴1 → {1,2}
//  얼굴2 → {2,3,4}
//  얼굴3 → {1,3}
//  얼굴4 → {1,4}
// 4×4 가역 행렬이라 해법은 유일: 얼굴1·3·4를 누른다 (얼굴2는 누르면 함정).
function applyToggle(i) {
  const flip = (k) => {
    faceOn[k] = !faceOn[k];
    pressA[k] = max(pressA[k], 0.8); // 바뀐 얼굴마다 반응
  };
  if (i === 0) {
    flip(0);
    flip(1);
  } else if (i === 1) {
    flip(1);
    flip(2);
    flip(3);
  } else if (i === 2) {
    flip(0);
    flip(2);
  } else {
    flip(0);
    flip(3);
  }
}

// ───────────────────────────── 퍼즐 3: 군중 헤치기 ─────────────────────────────

// 빽빽한 군중을 격자(약간 흐트러진 hex)로 채운다
function initCrowd() {
  crowd = [];
  let id = 5000;
  for (let gy = -2; gy * CROWD_SY < height + CROWD_SY * 2; gy++) {
    const off = gy & 1 ? CROWD_SX / 2 : 0;
    for (let gx = -2; gx * CROWD_SX < width + CROWD_SX * 2; gx++) {
      const rx = gx * CROWD_SX + off + random(-4, 4);
      const ry = gy * CROWD_SY + 16 + random(-4, 4);
      crowd.push({
        rx,
        ry,
        x: rx,
        y: ry,
        id: id++,
        phase: random(TWO_PI),
        speed: random(0.75, 1.25),
      });
    }
  }
  player.x = width * 0.5;
  player.y = height * 0.44;
  playerDrag = false;
  stopReveal = 0;
  busX = width + BUS_W;
  crowdDone = false;
  clearProg = 0;
  crowdHint = 1;
  // 시작하자마자 플레이어 주변에 빈 공간(포켓)이 생기도록 미리 몇 틱 굴린다
  for (let k = 0; k < 28; k++) stepCrowd();
}

// 군중 한 틱: 각자 제자리로 돌아가려 하되, 플레이어/정류장은 부드럽게 피한다
function stepCrowd() {
  for (const p of crowd) {
    const wiggle = frameCount * 0.04 * p.speed + p.phase;
    let tx = p.rx + sin(wiggle) * 2.2,
      ty = p.ry + cos(wiggle * 1.23) * 1.5;

    // 플레이어 회피 → 반경 POCKET_R 의 빈 고리 형성
    let dx = tx - player.x,
      dy = ty - player.y;
    let d = Math.hypot(dx, dy);
    const pocketR = POCKET_R + sin(wiggle * 0.9) * 4;
    if (d < pocketR) {
      if (d < 0.001) {
        d = 0.001;
        dx = random(-1, 1);
        dy = random(-1, 1);
      }
      const ux = dx / d;
      const uy = dy / d;
      const slide = sin(wiggle * 1.7) * 7;
      tx = player.x + ux * pocketR - uy * slide;
      ty = player.y + uy * pocketR + ux * slide;
    }

    // 정류장 회피 → 군중이 비켜서며 표지판 주변을 드러낸다
    if (stopReveal > 0.01) {
      let hx = tx - busStop.x,
        hy = ty - busStop.y;
      let hd = Math.hypot(hx, hy);
      const openR = busStop.r * 1.75;
      if (hd < openR) {
        if (hd < 0.001) {
          hd = 0.001;
          hx = random(-1, 1);
          hy = random(-1, 1);
        }
        const rx = busStop.x + (hx / hd) * openR;
        const ry = busStop.y + (hy / hd) * openR;
        tx = lerp(tx, rx, stopReveal);
        ty = lerp(ty, ry, stopReveal);
      }
    }

    // 버스가 들어올 때는 버스 차선 밖으로 군중을 직접 밀어낸다
    if (crowdDone || clearProg > 0.01) {
      const busLeft = busX - BUS_W / 2 - 46;
      const busRight = busX + BUS_W / 2 + 46;
      const laneTop = BUS_Y - BUS_H / 2 - 66;
      const laneBottom = BUS_Y + BUS_H / 2 + 74;
      const inBusLane = p.x > busLeft && p.x < busRight && p.y > laneTop && p.y < laneBottom;
      const willEnterLane = tx > busLeft && tx < busRight && ty > laneTop && ty < laneBottom;
      if (inBusLane || willEnterLane) {
        const centerBias = p.y < BUS_Y ? -1 : 1;
        const side = centerBias < 0 ? laneTop : laneBottom;
        tx += sin(wiggle * 1.4) * 18;
        ty = side;
        p.y = lerp(p.y, side, 0.62);
      }
    }

    // 부드럽고 살짝 지연된 이동
    p.x += (tx - p.x) * 0.2;
    p.y += (ty - p.y) * 0.2;
  }
}

function updateCrowd() {
  if (playerDrag && !crowdDone) {
    player.x = lerp(player.x, mouseX - grabX, 0.3);
    player.y = lerp(player.y, mouseY - grabY, 0.3);
    player.x = constrain(player.x, 16, width - 16);
    player.y = constrain(player.y, 16, height - 16);
  }

  // 버스 정류장은 가까이 가야 드러난다 (군중이 숨기고 있다가 비켜줌)
  const pd = dist(player.x, player.y, busStop.x, busStop.y);
  const target = constrain(map(pd, 168, 70, 0, 1), 0, 1);
  stopReveal = lerp(stopReveal, target, 0.12);

  stepCrowd();

  if (!crowdDone) {
    if (pd < busStop.r * 0.72) {
      crowdDone = true; // 정류장 도착 → 버스 진입
      playerDrag = false;
    }
    crowdHint = lerp(crowdHint, 0, 0.04);
  } else {
    clearProg = min(1, clearProg + 0.003);
    player.x = lerp(player.x, busStop.x, 0.15);
    player.y = lerp(player.y, busStop.y, 0.15);
    const targetBusX = busStop.x + BUS_W / 2 + 24;
    busX = max(targetBusX, busX - 1.6);
    if (phase === "crowd" && clearProg >= 1 && busX <= targetBusX + 0.5) {
      busArriveT++;
      if (busArriveT > 45) startTransition("crowd", "lineup");
    }
  }
}

function drawCrowdScene(alpha, dy) {
  push();
  drawingContext.globalAlpha = alpha;
  translate(0, dy);

  // 버스 정류장 표지판
  if (stopReveal > 0.02) {
    push();
    drawingContext.globalAlpha = alpha * constrain(stopReveal, 0, 1);
    drawBusStopSign(busStop.x, busStop.y);
    pop();
  }

  // 군중: 깊이감(아래에 있을수록 앞)으로 정렬해 겹쳐 그린다
  const order = crowd.slice().sort((a, b) => a.y - b.y);
  for (const p of order) drawPerson(p.x, p.y, p.id, CROWD_SCALE, p.phase, 0.72);

  // 버스: 오른쪽에서 왼쪽으로 들어와 표지판 앞에 정차
  if (crowdDone || clearProg > 0.01) drawBus(busX, BUS_Y, clearProg);

  // 플레이어 (포켓 안, 맨 위)
  const ps = PLAYER_SCALE;
  if (ps > 0.03) drawPlayerCharacter(player.x, player.y, 9999, ps, 0, 1.15);

  pop();
  drawingContext.globalAlpha = 1;
}

function drawBusStopSign(x, y) {
  push();
  translate(x, y);

  penStroke([{ x: 0, y: 38 }, { x: 0, y: -42 }], 0.8, 4260, 3);
  penCircle(0, -48, 48, 4270, 3, 255);
  penCircle(0, -48, 34, 4280, 2.2, HAT_BLUE);

  noStroke();
  fill(INK);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(10);
  text("BUS", 0, -55);
  text("STOP", 0, -42);

  penStroke([{ x: -18, y: 40 }, { x: 18, y: 40 }], 0.8, 4290, 3);
  pop();
}

function drawBus(x, y, a) {
  push();
  translate(x, y);

  const bob = sin(frameCount * 0.18) * (1 - a) * 2;
  translate(0, bob);

  penShape(roundRectPts(0, 0, BUS_W, BUS_H, 14), 2.2, 4300, 3.2, HAT_YELLOW, 2);
  penShape(roundRectPts(-36, -18, 112, 32, 7), 1.5, 4320, 2.4, 255, 2);
  penShape(roundRectPts(56, -18, 48, 32, 7), 1.5, 4340, 2.4, 255, 2);
  penShape(roundRectPts(-82, 19, 34, 34, 4), 1.4, 4360, 2.2, 255, 2);
  penStroke([{ x: -88, y: -1 }, { x: 86, y: -1 }], 1.0, 4380, 2.3);
  penStroke([{ x: -5, y: -34 }, { x: -5, y: 34 }], 0.9, 4390, 2.1);
  penCircle(-64, 45, 28, 4400, 3, INK);
  penCircle(64, 45, 28, 4420, 3, INK);
  penCircle(-64, 45, 12, 4440, 2, 255);
  penCircle(64, 45, 12, 4460, 2, 255);

  pop();
}

// ───────────────────────────── 퍼즐 6: 버스 줄 세우기 ─────────────────────────────

function resetLineup() {
  linePeople = [
    { id: 0, h: 0.72, isPlayer: false, x: LINEUP_SLOTS[3], y: LINEUP_Y, tx: LINEUP_SLOTS[3], ty: LINEUP_Y },
    { id: 1, h: 0.88, isPlayer: false, x: LINEUP_SLOTS[1], y: LINEUP_Y, tx: LINEUP_SLOTS[1], ty: LINEUP_Y },
    { id: 2, h: 1.02, isPlayer: true, x: LINEUP_SLOTS[4], y: LINEUP_Y, tx: LINEUP_SLOTS[4], ty: LINEUP_Y },
    { id: 3, h: 1.16, isPlayer: false, x: LINEUP_SLOTS[0], y: LINEUP_Y, tx: LINEUP_SLOTS[0], ty: LINEUP_Y },
    { id: 4, h: 1.32, isPlayer: false, x: LINEUP_SLOTS[2], y: LINEUP_Y, tx: LINEUP_SLOTS[2], ty: LINEUP_Y },
  ];
  lineOrder = [3, 1, 4, 0, 2];
  lineDrag = -1;
  lineupSolved = false;
  lineupT = 0;
  applyLineTargets();
}

function applyLineTargets() {
  for (let i = 0; i < lineOrder.length; i++) {
    const p = linePeople[lineOrder[i]];
    p.tx = LINEUP_SLOTS[i];
    p.ty = LINEUP_Y;
  }
}

function updateLineup() {
  for (const p of linePeople) {
    if (p.id === lineDrag) {
      p.x = lerp(p.x, mouseX - lineDragOffX, 0.45);
      p.y = lerp(p.y, mouseY - lineDragOffY, 0.45);
    } else {
      p.x = lerp(p.x, p.tx, 0.22);
      p.y = lerp(p.y, p.ty, 0.22);
    }
  }

  if (!lineupSolved) {
    let ok = true;
    for (let i = 1; i < lineOrder.length; i++) {
      if (linePeople[lineOrder[i - 1]].h > linePeople[lineOrder[i]].h) ok = false;
    }
    if (ok && lineDrag < 0) {
      lineupSolved = true;
      lineupT = 0;
    }
  } else {
    lineupT++;
  }
}

function drawLineupScene(alpha, dy) {
  push();
  drawingContext.globalAlpha = alpha;
  translate(0, dy);

  drawLineupBusDoor();
  drawBusStopSign(92, 165);

  penStroke([{ x: 92, y: LINEUP_Y }, { x: width - 36, y: LINEUP_Y }], 0.8, 7600, 2.2);

  const order = linePeople.slice().sort((a, b) => a.y - b.y);
  for (const p of order) drawLinePerson(p);

  if (lineupSolved && lineupT > 25) {
    const a = smooth01(25, 60, lineupT);
    drawRetry(RETRY_X, RETRY_Y, a);
  }

  pop();
  drawingContext.globalAlpha = 1;
}

function drawLineupBusDoor() {
  push();
  translate(-34, 294);
  penShape(roundRectPts(0, 0, 150, 250, 16), 2.2, 7200, 3.2, HAT_YELLOW, 2);
  penShape(roundRectPts(37, 20, 66, 158, 8), 1.8, 7220, 2.6, 255, 2);
  penStroke([{ x: 37, y: -58 }, { x: 37, y: 97 }], 0.9, 7240, 2.2);
  penCircle(36, 123, 30, 7260, 3, INK);
  penCircle(36, 123, 12, 7280, 2, 255);
  pop();
}

function drawLinePerson(p) {
  const s = 0.9 * p.h;
  if (p.isPlayer) {
    drawPlayerCharacter(p.x, p.y - 116 * 0.7 * p.h, 8200 + p.id * 100, 0.7 * p.h, 0, 0.2);
    return;
  }

  push();
  translate(p.x, p.y - 64 * s);
  scale(s);

  penShape(
    [
      { x: -10, y: -72 },
      { x: 9, y: -74 },
      { x: 19, y: -61 },
      { x: 22, y: -33 },
      { x: 18, y: 5 },
      { x: 11, y: 7 },
      { x: 7, y: -28 },
      { x: 5, y: 8 },
      { x: 6, y: 62 },
      { x: -2, y: 64 },
      { x: -5, y: 11 },
      { x: -9, y: 64 },
      { x: -17, y: 63 },
      { x: -15, y: 8 },
      { x: -13, y: -28 },
      { x: -18, y: 8 },
      { x: -25, y: 6 },
      { x: -23, y: -33 },
      { x: -19, y: -60 },
    ],
    1.4,
    7800 + p.id * 60,
    2.6,
    255,
    1
  );
  penBlob(0, -84, 28, 31, 7820 + p.id * 60, 2.4, 255);
  pop();
}

function drawRetry(x, y, a) {
  push();
  drawingContext.globalAlpha *= a;
  translate(x, y);

  noStroke();
  fill(255, 225 * a);
  rectMode(CENTER);
  rect(0, 0, RETRY_W, RETRY_H);

  const letters = [
    [
      [-70, 18, -70, -18],
      [-70, -18, -47, -18],
      [-47, -18, -42, -10],
      [-42, -10, -47, -2],
      [-47, -2, -70, -2],
      [-56, -2, -41, 18],
    ],
    [
      [-28, 18, -28, -18],
      [-28, -18, -3, -18],
      [-28, 0, -7, 0],
      [-28, 18, -3, 18],
    ],
    [
      [12, -18, 42, -18],
      [27, -18, 27, 18],
    ],
    [
      [53, -18, 68, 1],
      [83, -18, 68, 1],
      [68, 1, 68, 18],
    ],
  ];

  for (let li = 0; li < letters.length; li++) {
    for (let si = 0; si < letters[li].length; si++) {
      const s = letters[li][si];
      penStroke(
        [
          { x: s[0], y: s[1] },
          { x: s[2], y: s[3] },
        ],
        1.1,
        9300 + li * 40 + si * 5,
        4.2
      );
    }
  }

  pop();
}

// 군중·플레이어 공통 — 뛰는 손그림 사람 형태
function drawPerson(x, y, id, s, phaseOffset, runAmp) {
  const run = frameCount * 0.24 + phaseOffset;
  const step = sin(run);
  const lift = abs(step) * -3.4 * runAmp;
  const armSwing = step * 9 * runAmp;
  const legSwing = step * 8 * runAmp;
  push();
  translate(x, y + lift);
  scale(s);

  // 뒤쪽 팔다리
  penStroke(
    [
      { x: -8, y: -21 },
      { x: -16 - armSwing * 0.35, y: -11 },
      { x: -13 - armSwing, y: 1 },
    ],
    0.6,
    id + 23,
    2.1
  );
  penStroke(
    [
      { x: -4, y: -1 },
      { x: -8 - legSwing * 0.3, y: 10 },
      { x: -13 - legSwing, y: 20 },
    ],
    0.6,
    id + 31,
    2.3
  );

  // 몸 (흰 채움 + 검정 외곽선)
  penShape(
    [
      { x: -9, y: 0 },
      { x: 9, y: 0 },
      { x: 8, y: -22 },
      { x: 12, y: -30 },
      { x: 6, y: -36 },
      { x: -6, y: -36 },
      { x: -12, y: -30 },
      { x: -8, y: -22 },
    ],
    1.1,
    id,
    1.8,
    255,
    1
  );
  // 머리
  penCircle(0, -45, 17, id + 7, 1.8, 255);

  // 앞쪽 팔다리
  penStroke(
    [
      { x: 8, y: -21 },
      { x: 16 + armSwing * 0.35, y: -11 },
      { x: 13 + armSwing, y: 1 },
    ],
    0.6,
    id + 41,
    2.1
  );
  penStroke(
    [
      { x: 4, y: -1 },
      { x: 8 + legSwing * 0.3, y: 10 },
      { x: 13 + legSwing, y: 20 },
    ],
    0.6,
    id + 53,
    2.3
  );
  pop();
}

// 플레이어 — 이전 단계에서 계속 쓰던 초록 얼굴/노란 옷 캐릭터
function drawPlayerCharacter(x, y, id, s, phaseOffset, runAmp) {
  const run = frameCount * 0.24 + phaseOffset;
  const step = sin(run);
  const lift = abs(step) * -3.4 * runAmp;
  const legSwing = step * 8 * runAmp;
  const armSwing = step * 5 * runAmp;

  push();
  translate(x, y + lift);
  scale(s);

  // 뒤쪽 분홍 가방
  penShape(
    [
      { x: -31, y: -14 },
      { x: -47, y: -8 },
      { x: -48, y: 28 },
      { x: -31, y: 39 },
      { x: -19, y: 24 },
      { x: -20, y: -5 },
    ],
    1.1,
    id + 1,
    2.2,
    [247, 190, 202],
    1
  );
  penShape(
    [
      { x: 31, y: -14 },
      { x: 47, y: -8 },
      { x: 48, y: 28 },
      { x: 31, y: 39 },
      { x: 19, y: 24 },
      { x: 20, y: -5 },
    ],
    1.1,
    id + 2,
    2.2,
    [247, 190, 202],
    1
  );

  // 긴 초록 팔
  penShape([{ x: -32, y: 12 }, { x: -42 - armSwing, y: 44 }, { x: -38 - armSwing * 0.7, y: 86 }, { x: -47 - armSwing * 0.7, y: 88 }, { x: -55 - armSwing, y: 45 }, { x: -42, y: 9 }], 1.1, id + 23, 2.4, FACE_GREEN, 1);
  penShape([{ x: 32, y: 12 }, { x: 42 + armSwing, y: 44 }, { x: 38 + armSwing * 0.7, y: 86 }, { x: 47 + armSwing * 0.7, y: 88 }, { x: 55 + armSwing, y: 45 }, { x: 42, y: 9 }], 1.1, id + 41, 2.4, FACE_GREEN, 1);

  // 노란 너덜 상의
  penShape(
    [
      { x: -32, y: 4 },
      { x: -22, y: -9 },
      { x: 22, y: -9 },
      { x: 34, y: 5 },
      { x: 42, y: 20 },
      { x: 31, y: 17 },
      { x: 37, y: 43 },
      { x: 24, y: 39 },
      { x: 29, y: 60 },
      { x: 13, y: 57 },
      { x: 5, y: 68 },
      { x: -2, y: 54 },
      { x: -12, y: 65 },
      { x: -18, y: 47 },
      { x: -31, y: 55 },
      { x: -25, y: 32 },
      { x: -42, y: 23 },
    ],
    1.2,
    id + 3,
    2.4,
    SHIRT_YELLOW,
    1
  );

  // 노란 다리
  penShape([{ x: -15, y: 56 }, { x: -6, y: 57 }, { x: -15 - legSwing * 0.2, y: 95 }, { x: -24 - legSwing * 0.35, y: 99 }, { x: -24 - legSwing * 0.2, y: 75 }], 1.0, id + 31, 2.2, SHIRT_YELLOW, 1);
  penShape([{ x: 8, y: 57 }, { x: 17, y: 56 }, { x: 27 + legSwing * 0.2, y: 75 }, { x: 26 + legSwing * 0.35, y: 99 }, { x: 17 + legSwing * 0.2, y: 95 }], 1.0, id + 53, 2.2, SHIRT_YELLOW, 1);

  // 보라/분홍 부츠
  const lb = -legSwing * 0.35;
  const rb = legSwing * 0.35;
  penShape([{ x: -25 + lb, y: 94 }, { x: -14 + lb, y: 94 }, { x: -15 + lb, y: 112 }, { x: -31 + lb, y: 116 }, { x: -35 + lb, y: 112 }, { x: -23 + lb, y: 106 }], 1.1, id + 55, 2.1, [218, 0, 104], 1);
  penShape([{ x: 16 + rb, y: 94 }, { x: 27 + rb, y: 94 }, { x: 28 + rb, y: 112 }, { x: 14 + rb, y: 116 }, { x: 10 + rb, y: 112 }, { x: 21 + rb, y: 106 }], 1.1, id + 57, 2.1, [170, 0, 216], 1);

  // 4단계에서 쓰던 초록 얼굴
  penStraightShape(
    [
      { x: -25, y: -5 },
      { x: 25, y: -5 },
      { x: 23, y: -24 },
      { x: 18, y: -48 },
      { x: 8, y: -66 },
      { x: 0, y: -73 },
      { x: -8, y: -66 },
      { x: -18, y: -48 },
      { x: -23, y: -24 },
    ],
    1.2,
    id + 7,
    2.4,
    FACE_GREEN,
    2
  );

  penCircle(-10, -33, 8, id + 60, 1.7, 248);
  penCircle(10, -33, 8, id + 70, 1.7, 248);
  penStroke([{ x: -2, y: -25 }, { x: -5, y: -13 }, { x: -1, y: -9 }], 0.7, id + 80, 2.1);
  penStroke([{ x: 4, y: -25 }, { x: 7, y: -13 }, { x: 2, y: -9 }], 0.7, id + 90, 2.1);
  penStroke([{ x: -9, y: -9 }, { x: -4, y: -4 }, { x: 0, y: -3 }, { x: 5, y: -4 }, { x: 9, y: -9 }], 0.8, id + 100, 2.1);

  drawPlayerHat(id + 120);

  pop();
}

function drawPlayerHat(id) {
  // 모자챙
  penBlob(0, -70, 62, 12, id, 2.3, HAT_YELLOW);
  // 고깔
  penShape(
    [
      { x: -18, y: -70 },
      { x: 18, y: -70 },
      { x: 11, y: -100 },
      { x: 2, y: -126 },
      { x: -12, y: -99 },
    ],
    1.8,
    id + 20,
    2.6,
    HAT_YELLOW,
    2
  );
  // 파란 띠와 리본
  penShape([{ x: -18, y: -85 }, { x: 0, y: -81 }, { x: 19, y: -86 }, { x: 19, y: -78 }, { x: 0, y: -74 }, { x: -19, y: -78 }], 1.0, id + 40, 2.0, HAT_BLUE, 1);
  penShape(
    [
      { x: 15, y: -83 },
      { x: 33, y: -88 },
      { x: 45, y: -77 },
      { x: 29, y: -73 },
    ],
    1.2,
    id + 60,
    2.2,
    HAT_BLUE,
    2
  );
}

// ───────────────────────────── 진행 표시 ─────────────────────────────

function drawProgress() {
  const cx = width / 2,
    y = 576,
    gap = 24;
  const name = phase === "transition" ? transTo : phase;
  const si =
    name === "alarm" ? 0 : name === "plug" ? 1 : name === "wash" ? 2 : name === "faces" ? 3 : name === "crowd" ? 4 : 5;
  for (let i = 0; i < 6; i++) {
    const x = cx + (i - 2.5) * gap;
    const done = i < si || (i === 5 && lineupSolved);
    const active = i === si && !(i === 5 && lineupSolved);
    // 군중 위에서도 보이도록 흰 바탕
    noStroke();
    fill(255);
    circle(x, y, active ? 22 : 18);
    penCircle(x, y, active ? 13 : 10, 800 + i * 7, 2.2, done ? INK : 255);
  }
}

// ───────────────────────────── 입력 ─────────────────────────────

function mousePressed() {
  if (phase === "intro") {
    // '등교하기' 버튼을 눌러야 시작 (페이드인 어느 정도 된 뒤부터)
    const b = INTRO_BTN;
    if (
      introOut < 0 &&
      introT > 10 &&
      abs(mouseX - b.x) < b.w / 2 &&
      abs(mouseY - b.y) < b.h / 2
    ) {
      introOut = 0; // 페이드아웃 시작 → 게임 시작
    }
    return;
  }
  if (phase === "alarm") {
    // 흔들리는 알람시계를 누르면 멈춘다
    if (!clockStopped && dist(mouseX, mouseY, clock.x, clock.y) < clock.r + 14) {
      clockStopped = true;
      clockStopT = 0;
      clock.vx = 0;
      clock.vy = 0;
    }
    return;
  }
  if (phase === "plug" && !plugIn) {
    if (dist(mouseX, mouseY, plugX, plugY) < PLUG_W / 2 + 22) {
      dragging = true;
      grabX = mouseX - plugX;
      grabY = mouseY - plugY;
    }
  } else if (phase === "wash" && !washSolved) {
    const g0 = washPoint(-27, -9);
    const g1 = washPoint(27, -9);
    if (eyeGunk[0] > 0 && dist(mouseX, mouseY, g0.x, g0.y) < 42) {
      eyeGunk[0]--;
      washHint = lerp(washHint, 0, 0.25);
      return;
    }
    if (eyeGunk[1] > 0 && dist(mouseX, mouseY, g1.x, g1.y) < 42) {
      eyeGunk[1]--;
      washHint = lerp(washHint, 0, 0.25);
      return;
    }
    if (dist(mouseX, mouseY, brushX, brushY) < 70) {
      brushDrag = true;
      grabX = mouseX - brushX;
      grabY = mouseY - brushY;
    }
  } else if (phase === "faces" && !solved) {
    for (let i = 0; i < 4; i++) {
      if (dist(mouseX, mouseY, FACE_XS[i], FACE_Y) < 58) {
        pressA[i] = 1;
        applyToggle(i);
        break;
      }
    }
  } else if (phase === "crowd" && !crowdDone) {
    // 캐릭터를 잡으면 끌기 시작 (튀지 않게 잡은 지점 오프셋 유지)
    if (dist(mouseX, mouseY, player.x, player.y) < 55) {
      playerDrag = true;
      grabX = mouseX - player.x;
      grabY = mouseY - player.y;
    }
  } else if (phase === "lineup") {
    if (lineupSolved && lineupT > 25) {
      if (abs(mouseX - RETRY_X) < RETRY_W / 2 && abs(mouseY - RETRY_Y) < RETRY_H / 2) {
        resetGame();
      }
      return;
    }
    for (let i = linePeople.length - 1; i >= 0; i--) {
      const p = linePeople[i];
      const hitW = p.isPlayer ? 42 : 32 * p.h;
      const hitH = p.isPlayer ? 92 * p.h : 130 * p.h;
      if (abs(mouseX - p.x) < hitW && mouseY > p.y - hitH && mouseY < p.y + 12) {
        lineDrag = p.id;
        lineDragOffX = mouseX - p.x;
        lineDragOffY = mouseY - p.y;
        break;
      }
    }
  }
}

function mouseReleased() {
  if (phase === "lineup" && lineDrag >= 0) {
    const from = lineOrder.indexOf(lineDrag);
    let to = 0;
    let best = Infinity;
    for (let i = 0; i < LINEUP_SLOTS.length; i++) {
      const d = abs(linePeople[lineDrag].x - LINEUP_SLOTS[i]);
      if (d < best) {
        best = d;
        to = i;
      }
    }
    const other = lineOrder[to];
    lineOrder[to] = lineDrag;
    if (from >= 0) lineOrder[from] = other;
    lineDrag = -1;
    applyLineTargets();
  }
  dragging = false;
  brushDrag = false;
  playerDrag = false;
}
