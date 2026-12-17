/* =========================================================
 * math-anim.js — 「数学课堂」动画框架
 *
 * 页面中的挂载点写法：
 *   <div class="anim" data-anim="tangent" data-fn="quad"
 *        data-caption="切线的斜率 = 导数"></div>
 *
 * 框架负责：挂载画布、生成控件（播放/暂停、滑杆、读数）、
 * 明暗主题跟随、窗口缩放重绘、prefers-reduced-motion 降级。
 * ========================================================= */
(function () {
  "use strict";

  var REDUCED = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var REGISTERED = [];

  /* ---------------- 主题 ---------------- */
  function theme() {
    var dark = document.documentElement.getAttribute("data-md-color-scheme") === "slate";
    return dark ? {
      fg: "#adbac7", grid: "rgba(173,186,199,.14)", axis: "rgba(173,186,199,.45)",
      curve: "#52bbb1", accent: "#e5c07b", alt: "#e06c75",
      fill: "rgba(82,187,177,.20)", ghost: "rgba(173,186,199,.35)"
    } : {
      fg: "#1d1d20", grid: "rgba(0,0,0,.10)", axis: "rgba(0,0,0,.45)",
      curve: "#349890", accent: "#d97706", alt: "#d9534f",
      fill: "rgba(52,152,144,.16)", ghost: "rgba(0,0,0,.32)"
    };
  }

  /* ---------------- 基础工具 ---------------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function font(size) {
    return size + 'px -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif';
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, w) {
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 2) return;
    var h = Math.min(10, len * 0.35);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w || 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - h * Math.cos(ang - 0.42), y2 - h * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - h * Math.cos(ang + 0.42), y2 - h * Math.sin(ang + 0.42));
    ctx.closePath(); ctx.fill();
  }

  function dot(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  /* ---------------- 挂载 ---------------- */
  function mountDemo(host, height, build) {
    host.innerHTML = "";
    var box = el("div", "anim-box");
    var wrap = el("div", "anim-canvas");
    var canvas = document.createElement("canvas");
    wrap.appendChild(canvas);
    var bar = el("div", "anim-bar");
    box.appendChild(wrap);
    box.appendChild(bar);
    host.appendChild(box);
    if (host.dataset.caption) host.appendChild(el("div", "anim-caption", host.dataset.caption));

    var ctx = canvas.getContext("2d");
    var m = { canvas: canvas, ctx: ctx, bar: bar, W: 0, H: height, draw: null };

    function resize() {
      var dpr = window.devicePixelRatio || 1;
      var w = Math.max(300, wrap.clientWidth || 300);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      m.W = w; m.H = height;
      if (m.draw) m.draw();
    }
    m.resize = resize;
    resize();
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(resize).observe(wrap);
    } else {
      window.addEventListener("resize", resize);
    }
    REGISTERED.push(m);
    build(m);
    return m;
  }

  /* ---------------- 控件 ---------------- */
  function btn(bar, label, fn) {
    var b = el("button", "anim-btn", label);
    b.type = "button";
    b.addEventListener("click", fn);
    bar.appendChild(b);
    return b;
  }

  function slider(bar, min, max, step, val, fn) {
    var inp = document.createElement("input");
    inp.type = "range"; inp.min = min; inp.max = max; inp.step = step; inp.value = val;
    bar.appendChild(inp);
    inp.addEventListener("input", function () { fn(parseFloat(inp.value)); });
    return inp;
  }

  function sliderLabel(bar, text) {
    var lab = el("label", null, text);
    bar.appendChild(lab);
    return lab;
  }

  function readout(bar) {
    var s = el("span", "anim-readout");
    bar.appendChild(s);
    return function (t) { s.textContent = t; };
  }

  /* rAF 循环 + 播放/暂停按钮 */
  function animate(m, stepFn) {
    var running = !REDUCED;
    var last = null, raf = 0;
    function frame(ts) {
      raf = 0;
      if (!running) return;
      var dt = last == null ? 16 : Math.min(60, ts - last);
      last = ts;
      if (stepFn(dt) !== false) raf = requestAnimationFrame(frame);
    }
    function apply() { if (running && !raf) { last = null; raf = requestAnimationFrame(frame); } }
    var b = btn(m.bar, running ? "⏸ 暂停" : "▶ 播放", function () {
      running = !running;
      b.textContent = running ? "⏸ 暂停" : "▶ 播放";
      if (running) apply();
    });
    apply();
    return {
      stop: function () { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; b.textContent = "▶ 播放"; },
      running: function () { return running; }
    };
  }

  /* toggle 型按钮（再点一次停止），返回 {stop} */
  function toggleTimer(bar, label, tickMs, onTick, onEnd) {
    var timer = null;
    var b = btn(bar, label + " ▶", function () {
      if (timer) { stop(); return; }
      b.textContent = "⏸ 停止";
      timer = setInterval(function () {
        if (onTick() === false) stop();
      }, tickMs);
    });
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      b.textContent = label + " ▶";
      if (onEnd) onEnd();
    }
    return { stop: stop };
  }

  /* 函数图像坐标系 */
  function plotter(m, pad, xr, yr) {
    var sx = (m.W - pad.l - pad.r) / (xr[1] - xr[0]);
    var sy = (m.H - pad.t - pad.b) / (yr[1] - yr[0]);
    var p = {
      X: function (v) { return pad.l + (v - xr[0]) * sx; },
      Y: function (v) { return m.H - pad.b - (v - yr[0]) * sy; },
      grid: function (stepX, stepY) {
        var t = theme(), ctx = m.ctx;
        ctx.lineWidth = 1;
        var x0 = Math.ceil(xr[0] / stepX) * stepX, x1 = Math.floor(xr[1] / stepX) * stepX;
        var y0 = Math.ceil(yr[0] / stepY) * stepY, y1 = Math.floor(yr[1] / stepY) * stepY;
        var k, v;
        ctx.strokeStyle = t.grid;
        ctx.beginPath();
        for (k = x0; k <= x1 + 1e-9; k += stepX) { ctx.moveTo(p.X(k), p.Y(yr[0])); ctx.lineTo(p.X(k), p.Y(yr[1])); }
        for (v = y0; v <= y1 + 1e-9; v += stepY) { ctx.moveTo(p.X(xr[0]), p.Y(v)); ctx.lineTo(p.X(xr[1]), p.Y(v)); }
        ctx.stroke();
        ctx.strokeStyle = t.axis;
        ctx.beginPath();
        if (yr[0] < 0 && yr[1] > 0) { ctx.moveTo(p.X(xr[0]), p.Y(0)); ctx.lineTo(p.X(xr[1]), p.Y(0)); }
        if (xr[0] < 0 && xr[1] > 0) { ctx.moveTo(p.X(0), p.Y(yr[0])); ctx.lineTo(p.X(0), p.Y(yr[1])); }
        ctx.stroke();
        ctx.fillStyle = t.axis;
        ctx.font = font(10);
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        for (k = Math.ceil(xr[0]); k <= xr[1]; k++) {
          if (k !== 0 && (k % 1 === 0)) ctx.fillText(String(k), p.X(k), p.Y(0) + 4);
        }
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        for (v = Math.ceil(yr[0]); v <= yr[1]; v++) {
          if (v !== 0 && v % 1 === 0) ctx.fillText(String(v), p.X(xr[0]) - 4, p.Y(v));
        }
      },
      curve: function (f, color, w) {
        var ctx = m.ctx, t = theme();
        ctx.strokeStyle = color || t.curve;
        ctx.lineWidth = w || 2;
        ctx.beginPath();
        var n = 160, i, x, y, first = true;
        for (i = 0; i <= n; i++) {
          x = xr[0] + (xr[1] - xr[0]) * i / n;
          y = f(x);
          if (!isFinite(y)) { first = true; continue; }
          var px = p.X(x), py = p.Y(y);
          if (py < -50 || py > m.H + 50) { first = true; continue; }
          if (first) { ctx.moveTo(px, py); first = false; } else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    };
    return p;
  }

  /* =========================================================
   * 动画 1：割圆术（极限）
   * ========================================================= */
  function demoLimitCircle(host) {
    mountDemo(host, 300, function (m) {
      var sides = 6, mode = "grow", timer = 0, hold = 0;
      var show = readout(m.bar);
      btn(m.bar, "🔄 从头再来", function () { sides = 6; mode = "grow"; timer = 0; });

      function draw() {
        var t = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        var cx = m.W / 2, cy = m.H / 2;
        var R = Math.min(m.W, m.H) / 2 - 24;
        ctx.strokeStyle = t.ghost; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath();
        var i, a, px, py;
        for (i = 0; i <= sides; i++) {
          a = -Math.PI / 2 + i / sides * Math.PI * 2;
          px = cx + R * Math.cos(a); py = cy + R * Math.sin(a);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.fillStyle = t.fill; ctx.fill();
        ctx.strokeStyle = t.curve; ctx.lineWidth = 2; ctx.stroke();
        dot(ctx, cx, cy, 2.5, t.axis);
        var half = sides * Math.sin(Math.PI / sides);
        show("边数 n = " + sides + "　周长/2 = " + half.toFixed(7));
      }
      m.draw = draw;

      animate(m, function (dt) {
        timer += dt;
        if (mode === "grow" && timer >= 1000) {
          timer = 0; sides *= 2;
          if (sides > 24576) { mode = "hold"; }
        } else if (mode === "hold" && timer >= 1600) {
          sides = 6; mode = "grow"; timer = 0;
        }
        draw();
      });
    });
  }

  /* =========================================================
   * 动画 2：切线与导数
   * ========================================================= */
  function demoTangent(host) {
    var kind = host.dataset.fn || "quad";
    var cfg = kind === "cubic"
      ? { f: function (x) { return x * x * x - 3 * x; }, df: function (x) { return 3 * x * x - 3; },
          xr: [-2.5, 2.5], yr: [-3.6, 3.6], name: "f(x) = x³ − 3x" }
      : { f: function (x) { return x * x; }, df: function (x) { return 2 * x; },
          xr: [-2.3, 2.3], yr: [-0.6, 4.8], name: "f(x) = x²" };

    mountDemo(host, 300, function (m) {
      var pad = { l: 34, r: 14, t: 12, b: 26 };
      var p = plotter(m, pad, cfg.xr, cfg.yr);
      var x0 = 0.8, phase = 0, holdUntil = 0;
      var lab = sliderLabel(m.bar, "x₀");
      var inp = slider(m.bar, cfg.xr[0] + 0.05, cfg.xr[1] - 0.05, 0.01, x0, function (v) {
        x0 = v; holdUntil = performance.now() + 1600; m.draw();
      });
      var show = readout(m.bar);

      m.draw = function () {
        var t = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        p.grid(1, 1);
        p.curve(cfg.f, t.curve, 2.2);
        var y0 = cfg.f(x0), k = cfg.df(x0);
        var xx = p.X(x0), yy = p.Y(y0);
        ctx.save();
        ctx.beginPath();
        ctx.rect(pad.l, pad.t, m.W - pad.l - pad.r, m.H - pad.t - pad.b);
        ctx.clip();
        ctx.strokeStyle = t.accent; ctx.lineWidth = 1.6;
        ctx.beginPath();
        var xA = x0 - 1.2, xB = x0 + 1.2;
        ctx.moveTo(p.X(xA), p.Y(y0 + k * (xA - x0)));
        ctx.lineTo(p.X(xB), p.Y(y0 + k * (xB - x0)));
        ctx.stroke();
        ctx.restore();
        dot(ctx, xx, yy, 5, t.accent);
        ctx.fillStyle = t.fg; ctx.font = font(12);
        ctx.textAlign = "left"; ctx.textBaseline = "bottom";
        ctx.fillText(cfg.name, pad.l + 8, pad.t + 16);
        ctx.fillStyle = t.accent;
        ctx.fillText("切线斜率 k = " + k.toFixed(2), pad.l + 8, pad.t + 34);
        show("x₀ = " + x0.toFixed(2) + "　f'(x₀) = " + k.toFixed(2));
      };

      animate(m, function (dt) {
        if (performance.now() < holdUntil) { m.draw(); return; }
        phase += dt * 0.00085;
        var c = (cfg.xr[0] + cfg.xr[1]) / 2, amp = (cfg.xr[1] - cfg.xr[0]) / 2 - 0.15;
        x0 = c + amp * Math.sin(phase);
        inp.value = x0;
        m.draw();
      });
    });
  }

  /* =========================================================
   * 动画 3：黎曼和（定积分）
   * ========================================================= */
  function demoRiemann(host) {
    mountDemo(host, 300, function (m) {
      var pad = { l: 16, r: 16, t: 12, b: 26 };
      var xr = [0, Math.PI], yr = [-0.15, 1.25];
      var p = plotter(m, pad, xr, yr);
      var n = 6;
      var lab = sliderLabel(m.bar, "小矩形数 n");
      var inp = slider(m.bar, 2, 120, 1, n, function (v) { n = Math.round(v); m.draw(); });
      var show = readout(m.bar);

      m.draw = function () {
        var t = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        var sum = 0, i, x1, x0, w;
        for (i = 0; i < n; i++) {
          x0 = xr[0] + (xr[1] - xr[0]) * i / n;
          x1 = xr[0] + (xr[1] - xr[0]) * (i + 1) / n;
          var h = Math.sin(x1);
          sum += h * (x1 - x0);
          ctx.fillStyle = t.fill;
          ctx.strokeStyle = t.curve; ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.rect(p.X(x0), p.Y(h), p.X(x1) - p.X(x0), p.Y(0) - p.Y(h));
          ctx.fill(); ctx.stroke();
        }
        p.grid(Math.PI / 4, 0.5);
        p.curve(Math.sin, t.curve, 2.2);
        ctx.fillStyle = t.axis; ctx.font = font(10);
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.fillText("0", p.X(0), p.Y(0) + 4);
        ctx.fillText("π", p.X(Math.PI), p.Y(0) + 4);
        show("S" + n + " = " + sum.toFixed(4) + "　误差 = " + Math.abs(sum - 2).toFixed(4));
        lab.textContent = "小矩形数 n = " + n;
      };
      m.draw();

      toggleTimer(m.bar, "n 递增", 55, function () {
        if (n >= 120) return false;
        n++; inp.value = n; m.draw();
      });
    });
  }

  /* =========================================================
   * 动画 4：泰勒展开逼近 sin x
   * ========================================================= */
  function demoTaylor(host) {
    mountDemo(host, 300, function (m) {
      var pad = { l: 16, r: 16, t: 14, b: 24 };
      var xr = [-6.8, 6.8], yr = [-2.4, 2.4];
      var p = plotter(m, pad, xr, yr);
      var D = [1, 3, 5, 7, 9, 11, 13];
      var idx = 1;
      var lab = sliderLabel(m.bar, "泰勒阶数");
      var inp = slider(m.bar, 0, D.length - 1, 1, idx, function (v) { idx = Math.round(v); m.draw(); });
      var show = readout(m.bar);

      function poly(k, x) {
        var s = 0, j, term = x, sign = 1;
        for (j = 1; j <= k; j += 2) {
          s += sign * term;
          sign = -sign;
          term *= x * x / ((j + 1) * (j + 2));
        }
        return s;
      }

      m.draw = function () {
        var t = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        p.grid(2, 1);
        p.curve(Math.sin, t.curve, 2.2);
        var k = D[idx];
        p.curve(function (x) { return poly(k, x); }, t.accent, 2);
        ctx.fillStyle = t.curve; ctx.font = font(12);
        ctx.textAlign = "left"; ctx.textBaseline = "bottom";
        ctx.fillText("sin x", pad.l + 8, pad.t + 16);
        ctx.fillStyle = t.accent;
        ctx.fillText("泰勒多项式 T" + k + "(x)", pad.l + 52, pad.t + 16);
        show("阶数 n = " + k);
        lab.textContent = "泰勒阶数 n = " + k;
      };
      m.draw();

      toggleTimer(m.bar, "自动换阶", 1000, function () {
        idx = (idx + 1) % D.length;
        inp.value = idx; m.draw();
      });
    });
  }

  /* =========================================================
   * 动画 5：矩阵变换（旋转 / 剪切 / 缩放 + 行列式）
   * ========================================================= */
  function demoMatrix(host) {
    mountDemo(host, 320, function (m) {
      var cur = [1, 0, 0, 1], target = [1, 0, 0, 1];
      var preset = "rotate";
      var show = readout(m.bar);

      var blab = sliderLabel(m.bar, "角度");
      var inp = slider(m.bar, -180, 180, 1, 45, function (v) {
        setPresetAmount(preset, v);
        if (REDUCED) { snap(); m.draw(); }
      });
      function amount() { return parseFloat(inp.value); }
      function setPresetAmount(p, v) {
        if (p === "rotate") {
          var a = v * Math.PI / 180;
          target = [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)];
          blab.textContent = "角度（度）";
        } else if (p === "shear") {
          target = [1, v, 0, 1];
          blab.textContent = "剪切强度";
        } else {
          target = [v, 0, 0, v];
          blab.textContent = "缩放倍数";
        }
      }
      function snap() { cur = target.slice(); }
      btn(m.bar, "旋转", function () { preset = "rotate"; inp.min = -180; inp.max = 180; inp.step = 1; inp.value = 45; setPresetAmount(preset, 45); if (REDUCED) { snap(); m.draw(); } });
      btn(m.bar, "剪切", function () { preset = "shear"; inp.min = -2; inp.max = 2; inp.step = 0.05; inp.value = 0.8; setPresetAmount(preset, 0.8); if (REDUCED) { snap(); m.draw(); } });
      btn(m.bar, "缩放", function () { preset = "scale"; inp.min = 0.2; inp.max = 2.5; inp.step = 0.05; inp.value = 1.6; setPresetAmount(preset, 1.6); if (REDUCED) { snap(); m.draw(); } });

      m.draw = function () {
        var t = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        var cx = m.W / 2, cy = m.H / 2;
        var s = (Math.min(m.W, m.H) / 2 - 20) / 3;
        function T(x, y) { return [cx + s * (cur[0] * x + cur[1] * y), cy - s * (cur[2] * x + cur[3] * y)]; }
        var k, i, a1, a2;
        ctx.lineWidth = 1; ctx.strokeStyle = t.grid;
        ctx.beginPath();
        for (k = -3; k <= 3.01; k += 0.5) {
          a1 = T(k, -3); a2 = T(k, 3);
          ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]);
          a1 = T(-3, k); a2 = T(3, k);
          ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]);
        }
        ctx.stroke();
        var sq = [[0, 0], [1, 0], [1, 1], [0, 1]];
        ctx.beginPath();
        for (i = 0; i <= 4; i++) {
          var q = T(sq[i % 4][0], sq[i % 4][1]);
          if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
        }
        ctx.fillStyle = t.fill; ctx.fill();
        ctx.strokeStyle = t.curve; ctx.lineWidth = 1.6; ctx.stroke();
        var o = T(0, 0), ihat = T(1, 0), jhat = T(0, 1);
        drawArrow(ctx, o[0], o[1], ihat[0], ihat[1], t.accent, 2.4);
        drawArrow(ctx, o[0], o[1], jhat[0], jhat[1], t.alt, 2.4);
        ctx.font = font(12); ctx.fillStyle = t.accent;
        ctx.fillText("î", ihat[0] + 6, ihat[1]);
        ctx.fillStyle = t.alt;
        ctx.fillText("ĵ", jhat[0] + 6, jhat[1]);
        var det = cur[0] * cur[3] - cur[1] * cur[2];
        show("det = " + det.toFixed(2) + "　单位正方形面积 ×|det|");
      };

      if (!REDUCED) {
        animate(m, function (dt) {
          var f = Math.min(1, dt * 0.009), moved = 0, i;
          for (i = 0; i < 4; i++) {
            cur[i] += (target[i] - cur[i]) * f;
            moved += Math.abs(target[i] - cur[i]);
          }
          if (moved < 1e-4) { cur = target.slice(); }
          m.draw();
        });
      } else { m.draw(); }
    });
  }

  /* =========================================================
   * 动画 6：特征值（I → A 的连续变形）
   * ========================================================= */
  function demoEigen(host) {
    mountDemo(host, 320, function (m) {
      var t = 1;
      var show = readout(m.bar);
      var lab = sliderLabel(m.bar, "变形进度 t");
      var inp = slider(m.bar, 0, 1, 0.01, t, function (v) { t = v; m.draw(); });
      btn(m.bar, "🔄 从 I 开始", function () { t = 0; inp.value = 0; m.draw(); });

      m.draw = function () {
        var th = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        var a = 1 + t, b = t, c = t, d = 1 + t;      /* M = I + t(A − I), A=[[2,1],[1,2]] */
        var cx = m.W / 2, cy = m.H / 2;
        var s = (Math.min(m.W, m.H) / 2 - 20) / 3.2;
        function T(x, y) { return [cx + s * (a * x + b * y), cy - s * (c * x + d * y)]; }
        var k, i, p1, p2;
        ctx.lineWidth = 1; ctx.strokeStyle = th.grid;
        ctx.beginPath();
        for (k = -3.2; k <= 3.21; k += 0.4) {
          p1 = T(k, -3.2); p2 = T(k, 3.2);
          ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
          p1 = T(-3.2, k); p2 = T(3.2, k);
          ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
        }
        ctx.stroke();
        /* 单位圆 → 椭圆 */
        ctx.beginPath();
        for (i = 0; i <= 72; i++) {
          var ang = i / 72 * Math.PI * 2;
          var q = T(Math.cos(ang), Math.sin(ang));
          if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
        }
        ctx.strokeStyle = th.curve; ctx.lineWidth = 2; ctx.stroke();
        /* 两条特征方向（虚线，不随变换转动） */
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = th.accent; ctx.lineWidth = 1.4;
        ctx.beginPath();
        p1 = T(-3.2, -3.2); p2 = T(3.2, 3.2);
        ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
        ctx.strokeStyle = th.alt;
        p1 = T(-3.2, 3.2); p2 = T(3.2, -3.2);
        ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = font(12);
        ctx.fillStyle = th.accent;
        ctx.fillText("特征方向 (1,1)　×" + (1 + 2 * t).toFixed(1), 10, 18);
        ctx.fillStyle = th.alt;
        ctx.fillText("特征方向 (1,−1)　×1.0（永不变）", 10, 36);
        var o = [cx, cy];
        var e1 = T(1.0, 1.0), e2 = T(1.0, -1.0);
        drawArrow(ctx, o[0], o[1], e1[0], e1[1], th.accent, 2.4);
        drawArrow(ctx, o[0], o[1], e2[0], e2[1], th.alt, 2.4);
        show("t = " + t.toFixed(2));
      };

      if (!REDUCED) {
        animate(m, function (dt) {
          if (t < 1) {
            t = Math.min(1, t + dt * 0.0004);
            inp.value = t;
            m.draw();
          } else { m.draw(); }
        });
      } else { m.draw(); }
    });
  }

  /* =========================================================
   * 动画 7：掷两枚骰子（大数定律）
   * ========================================================= */
  function demoDice(host) {
    mountDemo(host, 260, function (m) {
      var counts = {}; var total = 0, acc = 0, k;
      for (k = 2; k <= 12; k++) counts[k] = 0;
      var show = readout(m.bar);
      btn(m.bar, "🔄 清零重掷", function () {
        for (k = 2; k <= 12; k++) counts[k] = 0;
        total = 0; m.draw();
      });

      function roll() {
        var a = 1 + Math.floor(Math.random() * 6);
        var b = 1 + Math.floor(Math.random() * 6);
        counts[a + b]++; total++;
      }

      m.draw = function () {
        var t = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        var padB = 24, top = 14;
        var bw = (m.W - 20) / 11;
        var maxFrac = 0;
        for (k = 2; k <= 12; k++) maxFrac = Math.max(maxFrac, counts[k] / Math.max(1, total));
        var hScale = (m.H - top - padB - 16) / Math.max(0.12, maxFrac * 1.15);
        for (k = 2; k <= 12; k++) {
          var frac = total ? counts[k] / total : 0;
          var h = frac * hScale;
          var x = 10 + (k - 2) * bw;
          ctx.fillStyle = t.fill;
          ctx.strokeStyle = t.curve; ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.rect(x + 2, m.H - padB - h, bw - 4, h);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = t.axis; ctx.font = font(10);
          ctx.textAlign = "center"; ctx.textBaseline = "top";
          ctx.fillText(String(k), x + bw / 2, m.H - padB + 5);
        }
        /* 理论频率虚线 */
        ctx.strokeStyle = t.accent; ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        for (k = 2; k <= 12; k++) {
          var y = m.H - padB - (6 - Math.abs(k - 7)) / 36 * hScale;
          if (k === 2) ctx.moveTo(10 + 1.5 * bw, y); else ctx.lineTo(10 + (k - 1.5) * bw, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        var f7 = total ? (counts[7] / total * 100).toFixed(1) : "–";
        show("试验 " + total.toLocaleString() + " 次　和=7 频率 " + f7 + "% · 理论 16.7%");
      };

      animate(m, function (dt) {
        acc += dt;
        while (acc > 40) { acc -= 40; roll(); roll(); }
        m.draw();
      });
    });
  }

  /* =========================================================
   * 动画 8：二项分布 → 正态曲线
   * ========================================================= */
  function demoBinormal(host) {
    mountDemo(host, 280, function (m) {
      var n = 6;
      var lab = sliderLabel(m.bar, "投币次数 n");
      var inp = slider(m.bar, 1, 60, 1, n, function (v) { n = Math.round(v); m.draw(); });
      var show = readout(m.bar);

      function pmf(nn) {
        var arr = [Math.pow(2, -nn)], k;
        for (k = 0; k < nn; k++) arr.push(arr[k] * (nn - k) / (k + 1));
        return arr;
      }
      function gauss(x, mu, sig) {
        return Math.exp(-((x - mu) * (x - mu)) / (2 * sig * sig)) / (sig * Math.sqrt(2 * Math.PI));
      }

      m.draw = function () {
        var t = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        var padL = 12, padB = 24, top = 12;
        var pr = pmf(n);
        var maxP = Math.max.apply(null, pr);
        var hScale = (m.H - top - padB) / (maxP * 1.15);
        var bw = (m.W - padL * 2) / (n + 1);
        var k;
        for (k = 0; k <= n; k++) {
          var h = pr[k] * hScale;
          var x = padL + (k + 0.5) * bw;
          ctx.fillStyle = t.fill;
          ctx.strokeStyle = t.curve; ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.rect(x - bw * 0.4, m.H - padB - h, bw * 0.8, h);
          ctx.fill(); ctx.stroke();
        }
        if (n >= 12) {
          var mu = n / 2, sig = Math.sqrt(n) / 2;
          ctx.strokeStyle = t.accent; ctx.lineWidth = 2;
          ctx.beginPath();
          for (k = 0; k <= 200; k++) {
            var xx = padL + (k / 200) * (m.W - padL * 2);
            var xv = (k / 200) * n;
            var y = m.H - padB - gauss(xv, mu, sig) * hScale;
            if (k === 0) ctx.moveTo(xx, y); else ctx.lineTo(xx, y);
          }
          ctx.stroke();
        }
        ctx.fillStyle = t.axis; ctx.font = font(10);
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.fillText("0", padL + bw * 0.5, m.H - padB + 5);
        ctx.fillText(String(n), padL + (n + 0.5) * bw, m.H - padB + 5);
        show("n = " + n + "　期望 n/2 = " + (n / 2) + "　σ = " + (Math.sqrt(n) / 2).toFixed(2));
        lab.textContent = "投币次数 n = " + n;
      };
      m.draw();

      toggleTimer(m.bar, "n 递增", 260, function () {
        if (n >= 60) return false;
        n++; inp.value = n; m.draw();
      });
    });
  }

  /* =========================================================
   * 动画 9：蒙特卡洛撒点求 π
   * ========================================================= */
  function demoMontecarlo(host) {
    mountDemo(host, 320, function (m) {
      var pts = [], inside = 0, CAP = 9000;
      var show = readout(m.bar);
      btn(m.bar, "🔄 清零", function () { pts = []; inside = 0; m.draw(); });

      m.draw = function () {
        var t = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        var side = Math.min(m.W, m.H) - 16;
        var x0 = (m.W - side) / 2, y0 = (m.H - side) / 2;
        ctx.strokeStyle = t.ghost; ctx.lineWidth = 1.2;
        ctx.strokeRect(x0, y0, side, side);
        ctx.beginPath();
        ctx.arc(x0 + side / 2, y0 + side / 2, side / 2, 0, Math.PI * 2);
        ctx.stroke();
        var i, r;
        for (i = 0; i < pts.length; i++) {
          ctx.fillStyle = pts[i][2] ? t.curve : t.alt;
          ctx.globalAlpha = 0.75;
          ctx.fillRect(x0 + pts[i][0] * side - 1, y0 + pts[i][1] * side - 1, 2.4, 2.4);
        }
        ctx.globalAlpha = 1;
        var est = pts.length ? 4 * inside / pts.length : NaN;
        show("撒点 " + pts.length.toLocaleString() + "　圆内 " + inside.toLocaleString() +
          "　π ≈ " + (isNaN(est) ? "–" : est.toFixed(4)));
      };

      animate(m, function () {
        if (pts.length < CAP) {
          var i, x, y;
          for (i = 0; i < 40; i++) {
            x = Math.random(); y = Math.random();
            var ok = (x - 0.5) * (x - 0.5) + (y - 0.5) * (y - 0.5) <= 0.25;
            if (ok) inside++;
            pts.push([x, y, ok]);
          }
        }
        m.draw();
      });
    });
  }

  /* =========================================================
   * 动画 10：中心极限定理（样本均值的钟形）
   * ========================================================= */
  function demoCLT(host) {
    mountDemo(host, 280, function (m) {
      var BINS = 44, bins = [], total = 0, n = 30;
      for (var i = 0; i < BINS; i++) bins.push(0);
      var lab = sliderLabel(m.bar, "每次抽样个数 n");
      var inp = slider(m.bar, 1, 100, 1, n, function (v) { n = Math.round(v); m.draw(); });
      var show = readout(m.bar);
      btn(m.bar, "🔄 清零", function () {
        bins = []; total = 0;
        for (var j = 0; j < BINS; j++) bins.push(0);
        m.draw();
      });

      function addMean() {
        var s = 0, j;
        for (j = 0; j < n; j++) s += Math.random();
        var mu = s / n;
        var b = Math.min(BINS - 1, Math.max(0, Math.floor(mu * BINS)));
        bins[b]++; total++;
      }
      function gauss(x, mu, sig) {
        return Math.exp(-((x - mu) * (x - mu)) / (2 * sig * sig)) / (sig * Math.sqrt(2 * Math.PI));
      }

      m.draw = function () {
        var t = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        var padL = 12, padB = 24, top = 12;
        var maxC = 1, i;
        for (i = 0; i < BINS; i++) maxC = Math.max(maxC, bins[i]);
        var hScale = (m.H - top - padB) / maxC;
        var bw = (m.W - padL * 2) / BINS;
        for (i = 0; i < BINS; i++) {
          if (!bins[i]) continue;
          var h = bins[i] * hScale;
          ctx.fillStyle = t.fill;
          ctx.strokeStyle = t.curve; ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.rect(padL + i * bw + 0.5, m.H - padB - h, bw - 1, h);
          ctx.fill(); ctx.stroke();
        }
        if (n >= 15 && total > 30) {
          var sig = 1 / Math.sqrt(12 * n);
          var maxPdf = gauss(0.5, 0.5, sig);
          ctx.strokeStyle = t.accent; ctx.lineWidth = 2;
          ctx.beginPath();
          for (i = 0; i <= 120; i++) {
            var xv = i / 120;
            var xx = padL + xv * (m.W - padL * 2);
            var y = m.H - padB - gauss(xv, 0.5, sig) / maxPdf * (m.H - top - padB) * 0.9;
            if (i === 0) ctx.moveTo(xx, y); else ctx.lineTo(xx, y);
          }
          ctx.stroke();
        }
        ctx.fillStyle = t.axis; ctx.font = font(10);
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.fillText("0", padL, m.H - padB + 5);
        ctx.fillText("0.5", padL + (m.W - padL * 2) / 2, m.H - padB + 5);
        ctx.fillText("1", m.W - padL, m.H - padB + 5);
        show("样本均值个数 " + total.toLocaleString() + "　每次抽 n = " + n);
        lab.textContent = "每次抽样个数 n = " + n;
      };

      animate(m, function () {
        addMean(); addMean();
        m.draw();
      });
    });
  }

  /* =========================================================
   * 动画 11：四类间断点一览（可去 / 跳跃 / 无穷 / 振荡）
   * ========================================================= */
  function demoDisc(host) {
    mountDemo(host, 320, function (m) {
      var tPhase = 0;

      function makePanel(rx, ry, rw, rh, xr, yr) {
        var pad = { l: 8, r: 8, t: 22, b: 8 };
        var sx = (rw - pad.l - pad.r) / (xr[1] - xr[0]);
        var sy = (rh - pad.t - pad.b) / (yr[1] - yr[0]);
        return {
          X: function (v) { return rx + pad.l + (v - xr[0]) * sx; },
          Y: function (v) { return ry + rh - pad.b - (v - yr[0]) * sy; },
          frame: function (ctx, th, title, sub) {
            ctx.strokeStyle = th.grid; ctx.lineWidth = 1;
            ctx.strokeRect(rx + 1, ry + 1, rw - 2, rh - 2);
            ctx.strokeStyle = th.axis;
            ctx.beginPath();
            if (yr[0] < 0 && yr[1] > 0) {
              ctx.moveTo(this.X(xr[0]), this.Y(0)); ctx.lineTo(this.X(xr[1]), this.Y(0));
            }
            if (xr[0] < 0 && xr[1] > 0) {
              ctx.moveTo(this.X(0), this.Y(yr[0])); ctx.lineTo(this.X(0), this.Y(yr[1]));
            }
            ctx.stroke();
            ctx.fillStyle = th.fg; ctx.font = font(12);
            ctx.textAlign = "left"; ctx.textBaseline = "top";
            ctx.fillText(title, rx + pad.l, ry + 4);
            if (sub) {
              ctx.fillStyle = th.axis; ctx.font = font(11);
              ctx.textAlign = "right";
              ctx.fillText(sub, rx + rw - pad.l, ry + 4);
            }
          },
          curve: function (ctx, th, f, xa, xb, color, w) {
            ctx.strokeStyle = color || th.curve; ctx.lineWidth = w || 1.8;
            ctx.beginPath();
            var n = 110, first = true;
            for (var i = 0; i <= n; i++) {
              var xv = xa + (xb - xa) * i / n;
              var yv = f(xv);
              if (!isFinite(yv)) { first = true; continue; }
              var py = this.Y(yv);
              if (py < ry + 3 || py > ry + rh - 3) { first = true; continue; }
              if (first) { ctx.moveTo(this.X(xv), py); first = false; }
              else ctx.lineTo(this.X(xv), py);
            }
            ctx.stroke();
          }
        };
      }

      function ring(ctx, x, y, r, color, w) {
        ctx.strokeStyle = color; ctx.lineWidth = w || 1.8;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      }
      function dashLine(ctx, x1, y1, x2, y2, color) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = color; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.restore();
      }

      m.draw = function () {
        var th = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        var pw = (m.W - 18) / 2, ph = (m.H - 12) / 2;

        /* ① 可去：y=(x²−1)/(x−1) 即 y=x+1，x=1 处挖洞（洞在脉冲呼吸） */
        var p1 = makePanel(6, 6, pw, ph, [-2, 3], [0.2, 3.3]);
        p1.frame(ctx, th, "① 可去间断点", "y=(x²−1)/(x−1)");
        p1.curve(ctx, th, function (x) { return x + 1; }, -2, 3);
        var hx = p1.X(1), hy = p1.Y(2);
        ring(ctx, hx, hy, 4.5, th.accent, 2);
        var pulse = (Math.sin(tPhase * 2.2) + 1) / 2;
        ctx.globalAlpha = pulse * 0.9;
        dot(ctx, hx, hy, 4, th.accent);
        ctx.globalAlpha = 1;
        ctx.fillStyle = th.axis; ctx.font = font(11);
        ctx.textAlign = "left"; ctx.textBaseline = "top";
        ctx.fillText("补 f(1)=2 → 连续", p1.X(-1.6), p1.Y(3.0));

        /* ② 跳跃：取整函数 [x] 在整数处断开 */
        var p2 = makePanel(12 + pw, 6, pw, ph, [-2.3, 3.3], [-0.6, 3.6]);
        p2.frame(ctx, th, "② 跳跃间断点", "f(x)=[x]");
        var k;
        for (k = -2; k <= 2; k++) {
          ctx.strokeStyle = th.curve; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p2.X(k), p2.Y(k));
          ctx.lineTo(p2.X(k + 1), p2.Y(k));
          ctx.stroke();
          dot(ctx, p2.X(k), p2.Y(k), 3, th.curve);
          ring(ctx, p2.X(k + 1), p2.Y(k), 3, th.curve, 1.4);
        }
        dashLine(ctx, p2.X(1), p2.Y(1), p2.X(1), p2.Y(2), th.alt);
        ctx.fillStyle = th.alt; ctx.font = font(11);
        ctx.textAlign = "left"; ctx.textBaseline = "top";
        ctx.fillText("跳跃!", p2.X(1) + 5, p2.Y(2) - 4);

        /* ③ 无穷：1/x 在 x=0 处两支奔向无穷 */
        var p3 = makePanel(6, 12 + ph, pw, ph, [-2, 2], [-6, 6]);
        p3.frame(ctx, th, "③ 无穷间断点", "f(x)=1/x");
        dashLine(ctx, p3.X(0), p3.Y(-6), p3.X(0), p3.Y(6), th.alt);
        p3.curve(ctx, th, function (x) { return 1 / x; }, -2, -0.22);
        p3.curve(ctx, th, function (x) { return 1 / x; }, 0.22, 2);

        /* ④ 振荡：sin(1/x) 在 x→0⁺ 越震越快（小球沿线滑向 0） */
        var p4 = makePanel(12 + pw, 12 + ph, pw, ph, [0, 1.25], [-1.7, 1.7]);
        p4.frame(ctx, th, "④ 振荡间断点", "f(x)=sin(1/x)");
        dashLine(ctx, p4.X(0), p4.Y(1), p4.X(1.25), p4.Y(1), th.ghost);
        dashLine(ctx, p4.X(0), p4.Y(-1), p4.X(1.25), p4.Y(-1), th.ghost);
        p4.curve(ctx, th, function (x) { return Math.sin(1 / x); }, 0.018, 1.25);
        var runner = 1.25 * Math.exp(-0.55 * tPhase);
        if (runner < 0.02) runner = 0.02;
        dot(ctx, p4.X(runner), p4.Y(Math.sin(1 / runner)), 4, th.accent);
      };

      if (!REDUCED) {
        animate(m, function (dt) {
          tPhase += dt / 1000;
          if (tPhase > 8) tPhase = 0;
          m.draw();
        });
      } else {
        tPhase = 1.2;
        m.draw();
      }
    });
  }

  /* =========================================================
   * 动画 12：二次曲面（3D 线框，可切换类型 + 自动旋转）
   * ========================================================= */
  function demoSurface3d(host) {
    mountDemo(host, 320, function (m) {
      var yaw = 0.7, pitch = 0.45;
      var preset = "ellipsoid";
      var NAMES = {
        ellipsoid: { label: "椭球面", eq: "x²/4 + y²/4 + z² = 1" },
        paraboloid: { label: "旋转抛物面", eq: "z = (x² + y²) / 2" },
        hyperboloid: { label: "单叶双曲面", eq: "x² + y² − z²/4 = 1" }
      };
      var btns = {};
      function setPreset(name) {
        preset = name;
        for (var k in btns) btns[k].style.fontWeight = k === name ? "700" : "400";
        m.draw();
      }
      btns.ellipsoid = btn(m.bar, "椭球面", function () { setPreset("ellipsoid"); });
      btns.paraboloid = btn(m.bar, "抛物面", function () { setPreset("paraboloid"); });
      btns.hyperboloid = btn(m.bar, "双曲面", function () { setPreset("hyperboloid"); });
      btns.ellipsoid.style.fontWeight = "700";
      var show = readout(m.bar);

      /* 参数方程：u ∈ [0,1] 绕一圈，v ∈ [0,1] 沿轴 */
      function param(u, v) {
        var ph = u * Math.PI * 2;
        if (preset === "ellipsoid") {
          var th = v * Math.PI;
          return [2 * Math.sin(th) * Math.cos(ph), 2 * Math.sin(th) * Math.sin(ph), Math.cos(th)];
        }
        if (preset === "paraboloid") {
          var r = v * 2;
          return [r * Math.cos(ph), r * Math.sin(ph), r * r / 2];
        }
        var z = (v - 0.5) * 4;
        var rr = Math.sqrt(1 + z * z / 4);
        return [rr * Math.cos(ph), rr * Math.sin(ph), z];
      }

      function proj(x, y, z) {
        var c1 = Math.cos(yaw), s1 = Math.sin(yaw);
        var x1 = x * c1 - y * s1, y1 = x * s1 + y * c1;
        var c2 = Math.cos(pitch), s2 = Math.sin(pitch);
        var y2 = y1 * c2 - z * s2, z2 = y1 * s2 + z * c2;
        var s = Math.min(m.W, m.H) / 6.4;
        return [m.W / 2 + x1 * s, m.H / 2 - z2 * s, y2];
      }

      function polylines() {
        var lines = [], N1 = 20, N2 = 12, i, j, arr;
        for (j = 0; j <= N2; j++) {
          arr = [];
          for (i = 0; i <= N1; i++) arr.push(proj.apply(null, param(i / N1, j / N2)));
          lines.push(arr);
        }
        for (i = 0; i <= N1; i += 2) {
          arr = [];
          for (j = 0; j <= N2; j++) arr.push(proj.apply(null, param(i / N1, j / N2)));
          lines.push(arr);
        }
        return lines;
      }

      function draw() {
        var t = theme(), ctx = m.ctx;
        ctx.clearRect(0, 0, m.W, m.H);
        var lines = polylines();
        lines.sort(function (A, B) {
          var da = 0, db = 0, i;
          for (i = 0; i < A.length; i++) da += A[i][2];
          for (i = 0; i < B.length; i++) db += B[i][2];
          return db / B.length - da / A.length;
        });
        ctx.lineWidth = 1.1;
        for (var L = 0; L < lines.length; L++) {
          var arr = lines[L], depth = 0, i;
          for (i = 0; i < arr.length; i++) depth += arr[i][2];
          depth /= arr.length;
          ctx.globalAlpha = 0.3 + 0.55 * Math.max(0, Math.min(1, (4 - depth) / 8));
          ctx.strokeStyle = t.curve;
          ctx.beginPath();
          ctx.moveTo(arr[0][0], arr[0][1]);
          for (i = 1; i < arr.length; i++) ctx.lineTo(arr[i][0], arr[i][1]);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        var o = proj(0, 0, 0), ax = proj(3.2, 0, 0), ay = proj(0, 3.2, 0), az = proj(0, 0, 2.8);
        drawArrow(ctx, o[0], o[1], ax[0], ax[1], t.ghost, 1.2);
        drawArrow(ctx, o[0], o[1], ay[0], ay[1], t.ghost, 1.2);
        drawArrow(ctx, o[0], o[1], az[0], az[1], t.ghost, 1.2);
        ctx.fillStyle = t.axis; ctx.font = font(11);
        ctx.fillText("x", ax[0] + 4, ax[1]);
        ctx.fillText("y", ay[0], ay[1] + 12);
        ctx.fillText("z", az[0], az[1] - 6);
        var nm = NAMES[preset];
        show(nm.label + "：" + nm.eq);
      }

      if (!REDUCED) {
        animate(m, function (dt) {
          yaw += dt * 0.00055;
          draw();
        });
      } else { draw(); }
    });
  }

  /* ---------------- 注册与初始化 ---------------- */
  var DEMOS = {
    "limit-circle": demoLimitCircle,
    "tangent": demoTangent,
    "riemann": demoRiemann,
    "taylor": demoTaylor,
    "matrix": demoMatrix,
    "eigen": demoEigen,
    "dice": demoDice,
    "binormal": demoBinormal,
    "montecarlo": demoMontecarlo,
    "clt": demoCLT,
    "disc": demoDisc,
    "surface3d": demoSurface3d
  };

  function initAll() {
    var nodes = document.querySelectorAll(".anim[data-anim]");
    Array.prototype.forEach.call(nodes, function (node) {
      if (node.dataset.animReady) return;
      node.dataset.animReady = "1";
      var fn = DEMOS[node.dataset.anim];
      if (fn) fn(node);
    });
    /* 纯 CSS 动画（anim-steps 等）也支持 data-caption 字幕 */
    var caps = document.querySelectorAll(".anim[data-caption]:not([data-anim])");
    Array.prototype.forEach.call(caps, function (node) {
      if (node.dataset.capReady) return;
      node.dataset.capReady = "1";
      node.appendChild(el("div", "anim-caption", node.dataset.caption));
    });
  }

  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(initAll);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }

  /* 明暗模式切换时重绘已挂载的动画 */
  if (typeof MutationObserver !== "undefined") {
    new MutationObserver(function () {
      REGISTERED.forEach(function (m) { if (m.draw) m.draw(); });
    }).observe(document.documentElement, {
      attributes: true, attributeFilter: ["data-md-color-scheme"]
    });
  }
})();
