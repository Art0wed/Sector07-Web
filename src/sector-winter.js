// The same renderer runs in the desktop windows, the preview and the public site.
export const defaults = {
  focusX: 50,
  focusY: 34,
  saturation: 100,
  contrast: 100,
  logoScale: 100,
  caption: "#ffffff",
  label: "#101215",
  curve: 0,
  cardRadius: 2,
  lights: true,
  blink: true,
  drops: 4,
  depth: 17,
  bulbs: 36,
  bulbSize: 5,
  glow: 75,
  tempo: 35,
  pattern: "wave",
  gold: "#ffbd54",
  mint: "#55e7bc",
  red: "#ff6169",
  blue: "#75cfff",
  snow: true,
  count: 86,
  size: 22,
  fall: 32,
  wind: 8,
  drift: 12,
  opacity: 56,
  ice: "#e1f4ff",
  stars: true,
  fps: 30,
};
export const bounds = {
  focusX: [0, 100],
  focusY: [0, 100],
  saturation: [0, 180],
  contrast: [65, 150],
  logoScale: [60, 105],
  curve: [0, 30],
  cardRadius: [0, 24],
  drops: [1, 9],
  depth: [2, 44],
  bulbs: [8, 80],
  bulbSize: [3, 9],
  glow: [0, 100],
  tempo: [5, 100],
  count: [10, 260],
  size: [8, 48],
  fall: [6, 110],
  wind: [-65, 65],
  drift: [0, 45],
  opacity: [10, 100],
  fps: [12, 60],
};
export function normalize(raw) {
  const values = { ...defaults };
  for (const [k, v] of Object.entries(defaults)) {
    const n = raw?.[k];
    if (typeof n !== typeof v) continue;
    if (bounds[k]) {
      if (Number.isFinite(n))
        values[k] = Math.max(
          bounds[k][0],
          Math.min(bounds[k][1], Math.round(n)),
        );
    } else if (
      typeof v === "boolean" ||
      (k === "pattern"
        ? ["wave", "pairs", "twinkle"].includes(n)
        : /^#[a-f0-9]{6}$/i.test(n))
    )
      values[k] = n;
  }
  return values;
}
export function decorate(host, raw, mode = "studio") {
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d");
  c.className = "winter-layer";
  c.setAttribute("aria-hidden", "true");
  Object.assign(c.style, {
    position: mode === "preview" ? "absolute" : "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "90",
  });
  host.append(c);
  let cfg,
    w,
    h,
    scale,
    top,
    frame = 0,
    last = 0,
    clock = 0,
    particles = [],
    lights = [],
    sprites = [];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let style;
  function appearance() {
    if (mode === "studio") return;
    const mini = mode === "preview";
    const root = mini ? ".preview" : mode === "launcher" ? "#play" : "#home";
    const pick = (preview, launcher, site) =>
      root + " " + (mini ? preview : mode === "launcher" ? launcher : site);
    if (!style) {
      style = document.createElement("style");
      document.head.append(style);
    }
    const unit = mini ? "cqw" : "px",
      ratio = mini ? 1 / 12 : 1;
    style.textContent = `
      ${pick(".stage .bg", "#cover", ".hero-art")}{object-position:${cfg.focusX}% ${cfg.focusY}%}
      ${pick(".wordmark", "h1", "h1")}{scale:${cfg.logoScale / 100};transform-origin:left center}
      ${pick(".tag", "#tagline", ".tagline")}{color:${cfg.caption}}
      ${pick(".sample", "#primary", ".action.yellow")}{color:${cfg.label};border-radius:${cfg.curve * ratio}${unit};overflow:hidden}
      ${mini ? ".preview .strip img" : mode === "launcher" ? "#cards .card" : "#news .news-tile"}{border-radius:${cfg.cardRadius * ratio}${unit};overflow:hidden}
    `;
    const image = host.querySelector(pick(".stage .bg", "#cover", ".hero-art"));
    if (image) {
      const base =
        image.style.filter.split(" saturate(")[0] ||
        "brightness(var(--bright,1))";
      image.style.filter =
        base +
        " saturate(" +
        cfg.saturation +
        "%) contrast(" +
        cfg.contrast +
        "%)";
    }
  }
  function sprite(color) {
    const el = document.createElement("canvas");
    el.width = el.height = 128;
    const a = el.getContext("2d");
    const g = a.createRadialGradient(64, 64, 3, 64, 64, 63);
    for (const [p, alpha] of [
      [0, "ff"],
      [0.2, "96"],
      [0.46, "3b"],
      [1, "00"],
    ])
      g.addColorStop(p, color + alpha);
    a.fillStyle = g;
    a.fillRect(0, 0, 128, 128);
    return el;
  }
  function resize() {
    w = c.clientWidth;
    h = c.clientHeight;
    const dpr = Math.min(devicePixelRatio, 1.5, 2200 / Math.max(1, w));
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale =
      mode === "preview"
        ? Math.max(0.22, w / 1200)
        : Math.min(1, Math.max(0.68, w / 1000));
    top =
      mode === "studio"
        ? 1
        : mode === "preview"
          ? host.querySelector(".bar").offsetHeight
          : mode === "site"
            ? document.querySelector("header")?.offsetHeight || 60
            : document.querySelector("header").offsetHeight;
    const narrow = mode !== "preview" && w < 740;
    const arcs = narrow ? Math.min(3, cfg.drops) : cfg.drops;
    const count = Math.max(
      6,
      Math.min(cfg.bulbs, Math.floor(w / (scale * (cfg.bulbSize * 2 + 9)))),
    );
    const depth = cfg.depth * scale;
    const point = (x) => {
      const t = ((x / w) * arcs) % 1;
      return top + 4 * depth * t * (1 - t);
    };
    lights = Array.from({ length: count }, (_, i) => {
      const x = ((i + 0.5) * w) / count;
      return {
        x,
        y: point(x),
        tilt: Math.sin(i * 12.98) * 0.19,
        drop: scale * (3 + 2 * (i % 3)),
      };
    });
    c.arcs = arcs;
    c.depth = depth;
    draw(0);
  }
  function draw(dt) {
    if (!w || !h) return;
    clock += dt;
    ctx.clearRect(0, 0, w, h);
    if (cfg.snow) {
      ctx.fillStyle = cfg.ice;
      for (const p of particles) {
        const speed = 0.4 + p.z * 0.96;
        p.x +=
          (dt *
            scale *
            (cfg.wind + Math.cos(clock * 0.82 + p.phase) * cfg.drift) *
            speed) /
          w;
        p.y += (dt * scale * cfg.fall * speed) / h;
        p.x = (p.x + 1) % 1;
        p.y %= 1;
        const x = p.x * w,
          y = p.y * h,
          r = cfg.size * 0.1 * (0.3 + p.z * 0.8) * scale;
        ctx.globalAlpha = cfg.opacity * 0.01 * (0.3 + p.z * 0.68);
        if (cfg.stars && p.z > 0.86) {
          ctx.drawImage(sprites[4], x - 4 * r, y - 4 * r, 8 * r, 8 * r);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(p.phase + clock * 0.33);
          ctx.strokeStyle = cfg.ice;
          ctx.lineWidth = Math.max(0.5, r * 0.31);
          ctx.beginPath();
          for (let k = 0; k < 3; k++) {
            ctx.moveTo(-1.85 * r, 0);
            ctx.lineTo(1.85 * r, 0);
            ctx.rotate(Math.PI / 3);
          }
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    if (!cfg.lights) return;
    ctx.beginPath();
    ctx.moveTo(0, top);
    for (let i = 0; i < c.arcs; i++)
      ctx.quadraticCurveTo(
        (w * (i + 0.5)) / c.arcs,
        top + 2 * c.depth,
        (w * (i + 1)) / c.arcs,
        top,
      );
    ctx.strokeStyle = "#060b0f";
    ctx.lineWidth = 3.1 * scale;
    ctx.stroke();
    ctx.strokeStyle = "#53665f";
    ctx.lineWidth = 1.1 * scale;
    ctx.stroke();
    const colors = [cfg.gold, cfg.mint, cfg.red, cfg.blue],
      r = cfg.bulbSize * scale;
    lights.forEach(({ x, y, tilt, drop }, i) => {
      const t = clock * cfg.tempo * 0.066;
      const phase =
        cfg.pattern === "pairs"
          ? t + i * Math.PI
          : cfg.pattern === "twinkle"
            ? t * (1 + 0.36 * Math.sin(i * 2)) + i * 3.4
            : t - i * 0.73;
      const power =
        cfg.blink && !reduce.matches
          ? 0.18 + 0.82 * (0.5 + 0.5 * Math.cos(phase))
          : 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.fillStyle = "#45524d";
      ctx.fillRect(-scale, 0, scale * 2, drop);
      ctx.translate(0, drop + r * 1.7);
      const glow = r * (3 + cfg.glow * 0.048);
      ctx.globalAlpha = cfg.glow * 0.01 * power;
      ctx.drawImage(sprites[i % 4], -glow, -glow, glow * 2, glow * 2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#263331";
      ctx.fillRect(-r * 0.63, -r * 2, r * 1.26, r);
      ctx.fillStyle = "#879787";
      ctx.fillRect(-r * 0.63, -r * 1.33, r * 1.26, 0.34 * r);
      ctx.globalAlpha = 0.35 + power * 0.65;
      ctx.fillStyle = colors[i % 4];
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.86, r * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.88 * power;
      ctx.fillStyle = "#fffbea";
      ctx.beginPath();
      ctx.ellipse(-r * 0.14, -r * 0.15, r * 0.45, r * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }
  function tick(now) {
    if (now - last >= 1000 / cfg.fps - 1) {
      draw(last ? Math.min(0.1, (now - last) / 1000) : 0);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    c.hidden = !cfg.snow && !cfg.lights;
    if (c.hidden || document.hidden) return;
    resize();
    if (!reduce.matches && (cfg.snow || (cfg.lights && cfg.blink)))
      frame = requestAnimationFrame(tick);
  }
  function update(raw) {
    cfg = normalize(raw || { snow: false, lights: false });
    if (raw) appearance();
    sprites = [cfg.gold, cfg.mint, cfg.red, cfg.blue, cfg.ice].map(sprite);
    while (particles.length < cfg.count)
      particles.push({
        x: Math.random(),
        y: Math.random(),
        z: Math.random(),
        phase: Math.random() * 6.28,
      });
    particles.length = cfg.count;
    refresh();
  }
  update(raw);
  const ro = new ResizeObserver(resize);
  ro.observe(c);
  document.addEventListener("visibilitychange", refresh);
  reduce.addEventListener("change", refresh);
  return {
    update,
    remove() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      style?.remove();
      c.remove();
      document.removeEventListener("visibilitychange", refresh);
      reduce.removeEventListener("change", refresh);
    },
  };
}

if (!new URLSearchParams(location.search).has('studio')) {
  fetch(import.meta.env.BASE_URL+'feed/effects.json',{cache:'no-cache'})
    .then(r=>r.ok?r.json():null).then(data=>{
      if(data?.site) decorate(document.body,data.site,'site')
    }).catch(()=>{})
}
