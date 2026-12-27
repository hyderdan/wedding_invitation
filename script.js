const cover = document.getElementById('cover');
const music = document.getElementById('music');
const musicBtn = document.getElementById('music-btn');

// Open the envelope
cover.addEventListener('click', () => {
  cover.classList.add('open');
  document.body.classList.remove('locked');
  burst();
  music.volume = 0.7;
  music.play().then(() => { musicBtn.hidden = false; }).catch(() => {});
}, { once: true });

musicBtn.addEventListener('click', () => {
  if (music.paused) music.play(); else music.pause();
  musicBtn.classList.toggle('paused', music.paused);
});

// Falling flower petals, drawn on a canvas
const canvas = document.getElementById('petals');
const ctx = canvas.getContext('2d');
const colors = ['#f7b6cf', '#ee7fa9', '#d94f86', '#fbd3e0', '#b8325f'];
let width, height, petals = [];

function resize() {
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function newPetal(y) {
  return {
    x: Math.random() * width,
    y,
    size: 7 + Math.random() * 10,
    speed: 35 + Math.random() * 50,          // pixels per second
    sway: 15 + Math.random() * 35,
    phase: Math.random() * 6.28,
    angle: Math.random() * 6.28,
    spin: (Math.random() - 0.5) * 2,
    color: colors[Math.floor(Math.random() * colors.length)],
    flower: Math.random() < 0.08             // a few whole blossoms
  };
}

function drawPetal(s) {
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.bezierCurveTo(-s, s * 0.3, -s * 0.8, -s, -s * 0.15, -s * 0.75);
  ctx.lineTo(0, -s * 0.55);                  // little notch at the tip
  ctx.lineTo(s * 0.15, -s * 0.75);
  ctx.bezierCurveTo(s * 0.8, -s, s, s * 0.3, 0, s);
  ctx.fill();
}

let last = 0;
function fall(time) {
  const dt = Math.min((time - last) / 1000, 0.05);
  last = time;
  ctx.clearRect(0, 0, width, height);

  petals.forEach((p, i) => {
    p.y += p.speed * dt;
    p.phase += dt * 1.4;
    p.angle += p.spin * dt;
    if (p.y > height + 20) petals[i] = newPetal(-20);

    ctx.save();
    ctx.translate(p.x + Math.sin(p.phase) * p.sway, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = p.color;
    if (p.flower) {
      for (let k = 0; k < 5; k++) {
        ctx.rotate(Math.PI * 2 / 5);
        ctx.save();
        ctx.translate(0, -p.size * 0.65);
        drawPetal(p.size * 0.65);
        ctx.restore();
      }
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.2, 0, 6.28);
      ctx.fill();
    } else {
      ctx.scale(Math.cos(p.phase * 1.3) * 0.6 + 0.4, 1);   // flutter
      drawPetal(p.size);
    }
    ctx.restore();
  });
  requestAnimationFrame(fall);
}

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  resize();
  window.addEventListener('resize', resize);
  petals = Array.from({ length: 40 }, () => newPetal(Math.random() * height));
  requestAnimationFrame(fall);
}

// A shower of extra petals when the envelope opens
function burst() {
  if (!petals.length) return;
  for (let i = 0; i < 45; i++) petals.push(newPetal(-Math.random() * height * 0.6));
  setTimeout(() => petals.splice(40), 14000);
}

// Pause the music when the guest leaves the page
let resumeMusic = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { resumeMusic = !music.paused; music.pause(); }
  else if (resumeMusic) music.play().catch(() => {});
});

// Countdown to the Nikkah (India time)
const nikkah = new Date('2027-01-02T11:30:00+05:30').getTime();
const receptionEnd = new Date('2027-01-02T21:30:00+05:30').getTime();

function tick() {
  const now = Date.now();
  const left = nikkah - now;

  if (left <= 0) {
    document.getElementById('countdown').hidden = true;
    const msg = document.getElementById('countdown-msg');
    msg.hidden = false;
    msg.textContent = now < receptionEnd
      ? 'Today is the day, Alhamdulillah!'
      : 'Alhamdulillah, thank you for your duas and blessings.';
    return;
  }

  const values = {
    d: Math.floor(left / 86400000),
    h: Math.floor(left / 3600000) % 24,
    m: Math.floor(left / 60000) % 60,
    s: Math.floor(left / 1000) % 60
  };
  for (const unit in values) {
    document.querySelector(`[data-unit="${unit}"]`).textContent = values[unit];
  }
}
tick();
setInterval(tick, 1000);

// Fade sections in while scrolling
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Share button
document.getElementById('share').addEventListener('click', async () => {
  const data = {
    title: 'Ijas & Sunaina Wedding',
    text: 'You are invited to the wedding of Ijas Ahammed & Sunaina, 2 January 2027.',
    url: location.href
  };
  if (navigator.share) {
    navigator.share(data).catch(() => {});
  } else {
    window.open('https://wa.me/?text=' + encodeURIComponent(data.text + ' ' + data.url), '_blank');
  }
});
