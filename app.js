const canvas = document.querySelector('#poster');
const ctx = canvas.getContext('2d');
const defaults = {
  student: 'Alex',
  schoolZh: '示例大学',
  schoolEn: 'Example University',
  programZh: '数据科学硕士',
  programEn: 'Master of Data Science',
  gpa: '3.7/4.0',
  major: '应用数学',
  test: 'GRE 325',
  rankingTitle: '2027 Global Ranking',
  ranking: '15',
};

const state = { ...defaults };

const imageState = {
  active: 'campus',
  campus: { image: null, scale: 1, x: 0, y: 0 },
  letter: { image: null, scale: 1, x: 0, y: 0 },
};

const frames = {
  // The campus frame ends exactly where the letter frame begins. The two image
  // layers never overlap, regardless of image scale or drag position.
  campus: { x: 448, y: 0, w: 560, h: 688 },
  letter: { x: 454, y: 688, w: 522, h: 667, radius: 14 },
};

const gold = '#e6b659';
const white = '#f7f4ed';
const template = new Image();
template.src = 'assets/nova-poster-base.png';
const demoCampus = new Image();
demoCampus.src = 'assets/us-flag-demo.svg';
const campusBuffer = document.createElement('canvas');
campusBuffer.width = frames.campus.w;
campusBuffer.height = frames.campus.h;
const campusCtx = campusBuffer.getContext('2d');

function fitText(text, box, options = {}) {
  const { family = 'Georgia, serif', weight = '400', max = 48, min = 16, color = white, align = 'left' } = options;
  let size = max;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  while (size > min) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= box.w) break;
    size -= 1;
  }
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${family}`;
  const x = align === 'center' ? box.x + box.w / 2 : align === 'right' ? box.x + box.w : box.x;
  ctx.fillText(text, x, box.y + box.h / 2);
}

function drawBadgeText() {
  // Badge artwork is fixed in the clean template; only its text is dynamic.
  ctx.save();
  const parts = state.rankingTitle.trim().split(/\s+/);
  const line1 = parts.slice(0, 2).join(' ') || '2027 U.S.News';
  const line2 = parts.slice(2).join(' ') || '综合排名';
  fitText(line1, { x: 850, y: 620, w: 88, h: 20 }, { max: 13, min: 8, color: gold, align: 'center', family: 'Arial, sans-serif', weight: '700' });
  fitText(line2, { x: 846, y: 642, w: 96, h: 22 }, { max: 14, min: 8, color: gold, align: 'center', family: '"PingFang SC", sans-serif', weight: '700' });
  fitText(state.ranking, { x: 850, y: 667, w: 88, h: 55 }, { max: 46, min: 22, color: gold, align: 'center', family: 'Arial, sans-serif', weight: '800' });
  ctx.restore();
}

function roundedRectPath(box) {
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, box.radius || 0);
}

function drawCoverImage(image, box, transform) {
  const baseScale = Math.max(box.w / image.width, box.h / image.height);
  const scale = baseScale * transform.scale;
  const w = image.width * scale;
  const h = image.height * scale;
  const x = box.x + (box.w - w) / 2 + transform.x;
  const y = box.y + (box.h - h) / 2 + transform.y;
  ctx.drawImage(image, x, y, w, h);
}

function drawCampusImage() {
  const layer = imageState.campus;
  if (!layer.image) return;
  const box = frames.campus;
  const baseScale = Math.max(box.w / layer.image.width, box.h / layer.image.height);
  const scale = baseScale * layer.scale;
  const w = layer.image.width * scale;
  const h = layer.image.height * scale;
  const x = (box.w - w) / 2 + layer.x;
  const y = (box.h - h) / 2 + layer.y;

  campusCtx.clearRect(0, 0, box.w, box.h);
  campusCtx.globalCompositeOperation = 'source-over';
  campusCtx.save();
  campusCtx.filter = 'saturate(1.18) brightness(1.06) contrast(1.10)';
  campusCtx.drawImage(layer.image, x, y, w, h);
  campusCtx.restore();

  // Softly merge all four edges into the poster background.
  campusCtx.globalCompositeOperation = 'destination-in';
  const edgeFades = [
    { gradient: campusCtx.createLinearGradient(0, 0, 190, 0), stops: [[0, 0], [.28, .18], [.72, .9], [1, 1]] },
    { gradient: campusCtx.createLinearGradient(box.w, 0, box.w - 42, 0), stops: [[0, .18], [.5, .78], [1, 1]] },
    { gradient: campusCtx.createLinearGradient(0, 0, 0, 44), stops: [[0, .2], [.5, .8], [1, 1]] },
    { gradient: campusCtx.createLinearGradient(0, box.h, 0, box.h - 138), stops: [[0, 0], [.28, .22], [.72, .88], [1, 1]] },
  ];
  edgeFades.forEach(({ gradient, stops }) => {
    stops.forEach(([position, alpha]) => gradient.addColorStop(position, `rgba(0,0,0,${alpha})`));
    campusCtx.fillStyle = gradient;
    campusCtx.fillRect(0, 0, box.w, box.h);
  });
  campusCtx.globalCompositeOperation = 'source-over';

  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(campusBuffer, box.x, box.y);
}

function drawBadgeArtwork() {
  if (!template.complete || !template.naturalWidth) return;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.beginPath();
  ctx.arc(894, 665, 82, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(template, 812, 583, 164, 164, 812, 583, 164, 164);
  ctx.restore();
}

function drawLetterImage() {
  const layer = imageState.letter;
  if (!layer.image) return;
  const box = frames.letter;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  roundedRectPath(box);
  ctx.clip();
  ctx.fillStyle = '#fff';
  ctx.fillRect(box.x, box.y, box.w, box.h);
  drawCoverImage(layer.image, box, layer);
  ctx.restore();
  ctx.save();
  roundedRectPath(box);
  ctx.strokeStyle = '#e1b75f';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!template.complete || !template.naturalWidth) return;
  ctx.drawImage(template, 0, 0, canvas.width, canvas.height);
  // Fixed z-order: campus at the back, letter above it, badge above all images.
  drawCampusImage();
  drawLetterImage();
  drawBadgeArtwork();

  // Entire line is redrawn from a clean background, so no fixed word is masked.
  fitText('恭喜', { x: 47, y: 640, w: 98, h: 54 }, { max: 42, min: 32, color: white, family: '"Songti SC", "STSong", serif', weight: '600' });
  fitText(state.student, { x: 145, y: 640, w: 160, h: 54 }, { max: 43, min: 18, color: gold, align: 'center', family: 'Georgia, serif', weight: '600' });
  fitText('同学', { x: 310, y: 640, w: 105, h: 54 }, { max: 42, min: 32, color: white, family: '"Songti SC", "STSong", serif', weight: '600' });

  // School bilingual block.
  fitText(state.schoolZh, { x: 47, y: 800, w: 370, h: 52 }, { max: 43, min: 19, color: gold, align: 'center', family: '"Songti SC", "STSong", serif', weight: '600' });
  fitText(state.schoolEn, { x: 48, y: 853, w: 370, h: 40 }, { max: 27, min: 13, color: gold, align: 'center', family: 'Georgia, serif' });

  // Program block, leaving the statistics icon intact.
  fitText(state.programZh, { x: 123, y: 966, w: 306, h: 34 }, { max: 25, min: 14, color: white, family: '"PingFang SC", sans-serif' });
  fitText(state.programEn, { x: 123, y: 1001, w: 306, h: 31 }, { max: 18, min: 10, color: gold, family: 'Georgia, serif' });

  // Academic values only; static row labels and icons remain fixed.
  fitText(state.gpa, { x: 155, y: 1130, w: 182, h: 30 }, { max: 25, min: 14, color: white, family: 'Arial, sans-serif' });
  fitText(state.major, { x: 153, y: 1220, w: 210, h: 34 }, { max: 23, min: 13, color: white, family: '"PingFang SC", sans-serif' });
  fitText(state.test, { x: 154, y: 1310, w: 181, h: 30 }, { max: 24, min: 14, color: white, family: 'Arial, sans-serif' });

  drawBadgeText();
}
template.addEventListener('load', render);
demoCampus.addEventListener('load', () => {
  if (!imageState.campus.image) imageState.campus.image = demoCampus;
  render();
});
render();

document.querySelectorAll('[data-field]').forEach((input) => {
  input.addEventListener('input', () => {
    state[input.dataset.field] = input.value;
    render();
  });
});

document.querySelector('#resetBtn').addEventListener('click', () => {
  Object.assign(state, defaults);
  document.querySelectorAll('[data-field]').forEach((input) => {
    input.value = defaults[input.dataset.field];
  });
  render();
});

function loadUpload(input, key) {
  const file = input.files?.[0];
  if (!file) return;
  const image = new Image();
  image.onload = () => {
    URL.revokeObjectURL(image.src);
    imageState[key].image = image;
    imageState[key].scale = 1;
    imageState[key].x = 0;
    imageState[key].y = 0;
    syncImageControls(key);
    setActiveFrame(key);
    render();
  };
  image.src = URL.createObjectURL(file);
}

function syncImageControls(key) {
  const layer = imageState[key];
  document.querySelector(`#${key}Scale`).value = Math.round(layer.scale * 100);
  document.querySelector(`#${key}ScaleOut`).value = `${Math.round(layer.scale * 100)}%`;
  document.querySelector(`#${key}X`).value = Math.round(layer.x);
  document.querySelector(`#${key}Y`).value = Math.round(layer.y);
}

function setActiveFrame(key) {
  imageState.active = key;
  document.querySelectorAll('[data-select-frame]').forEach((button) => {
    button.classList.toggle('active', button.dataset.selectFrame === key);
  });
}

['campus', 'letter'].forEach((key) => {
  document.querySelector(`#${key}Upload`).addEventListener('change', (event) => loadUpload(event.target, key));
  document.querySelector(`#${key}Scale`).addEventListener('input', (event) => {
    imageState[key].scale = Number(event.target.value) / 100;
    document.querySelector(`#${key}ScaleOut`).value = `${event.target.value}%`;
    render();
  });
  ['X', 'Y'].forEach((axis) => {
    document.querySelector(`#${key}${axis}`).addEventListener('input', (event) => {
      imageState[key][axis.toLowerCase()] = Number(event.target.value);
      render();
    });
  });
});

document.querySelectorAll('[data-select-frame]').forEach((button) => {
  button.addEventListener('click', () => setActiveFrame(button.dataset.selectFrame));
});

document.querySelectorAll('[data-clear-image]').forEach((button) => {
  button.addEventListener('click', () => {
    const key = button.dataset.clearImage;
    Object.assign(imageState[key], { image: null, scale: 1, x: 0, y: 0 });
    document.querySelector(`#${key}Upload`).value = '';
    syncImageControls(key);
    render();
  });
});

let drag = null;
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('pointerdown', (event) => {
  const key = imageState.active;
  if (!imageState[key].image) return;
  const point = canvasPoint(event);
  const box = frames[key];
  if (point.x < box.x || point.x > box.x + box.w || point.y < box.y || point.y > box.y + box.h) return;
  drag = { key, point, startX: imageState[key].x, startY: imageState[key].y };
  canvas.setPointerCapture(event.pointerId);
  canvas.classList.add('dragging');
});

canvas.addEventListener('pointermove', (event) => {
  if (!drag) return;
  const point = canvasPoint(event);
  imageState[drag.key].x = drag.startX + point.x - drag.point.x;
  imageState[drag.key].y = drag.startY + point.y - drag.point.y;
  syncImageControls(drag.key);
  render();
});

function stopDrag(event) {
  if (!drag) return;
  if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  drag = null;
  canvas.classList.remove('dragging');
}
canvas.addEventListener('pointerup', stopDrag);
canvas.addEventListener('pointercancel', stopDrag);

function safeFilename(value) {
  return value.trim().replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, '-') || '未命名';
}

document.querySelector('#downloadBtn').addEventListener('click', () => {
  render();
  const status = document.querySelector('#exportStatus');
  status.textContent = '正在生成高清 PNG…';
  canvas.toBlob((blob) => {
    if (!blob) {
      status.textContent = '导出失败，请重试。';
      return;
    }
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = `2027-Offer捷报-${safeFilename(state.student)}-${safeFilename(state.schoolEn)}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = '已导出 1008 × 1560 px PNG。';
  }, 'image/png');
});
