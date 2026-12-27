// Survey-map contour lines behind the light sections. Drawn once per size from the shared noise field.
(function () {
  const { fbm } = window.Noise;
  document.querySelectorAll("[data-contours]").forEach((cv, k) => {
    const c = cv.getContext("2d");
    let w = 0, h = 0;
    function draw() {
      const W = cv.clientWidth, H = cv.clientHeight;
      if (!W || !H || (W === w && Math.abs(H - h) < 60)) return;
      w = W; h = H;
      const dpr = Math.min(devicePixelRatio || 1, 1.5), step = 14, cols = Math.ceil(W / step) + 1, rows = Math.ceil(H / step) + 1;
      cv.width = W * dpr; cv.height = H * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const f = new Float32Array(cols * rows);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) f[j * cols + i] = fbm((i * step) / 520 + 3 + k * 7, (j * step) / 520 + 5, 4);
      const ink = getComputedStyle(cv).color;
      for (let n = 0; n < 26; n++) {
        const t = 0.2 + n * 0.024;
        c.beginPath();
        // marching squares: join the points where each cell's edges cross this height
        for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
          const a = f[j * cols + i], b = f[j * cols + i + 1], d = f[(j + 1) * cols + i + 1], e = f[(j + 1) * cols + i], p = [];
          if (a > t !== b > t) p.push([i + (t - a) / (b - a), j]);
          if (b > t !== d > t) p.push([i + 1, j + (t - b) / (d - b)]);
          if (e > t !== d > t) p.push([i + (t - e) / (d - e), j + 1]);
          if (a > t !== e > t) p.push([i, j + (t - a) / (e - a)]);
          for (let q = 0; q + 1 < p.length; q += 2) { c.moveTo(p[q][0] * step, p[q][1] * step); c.lineTo(p[q + 1][0] * step, p[q + 1][1] * step); }
        }
        c.strokeStyle = ink;
        c.globalAlpha = n % 5 === 0 ? 0.24 : 0.1; // every fifth line is an index contour
        c.lineWidth = n % 5 === 0 ? 1.4 : 0.9;
        c.stroke();
      }
    }
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); draw(); new ResizeObserver(draw).observe(cv); } }, { rootMargin: "600px" }).observe(cv);
  });
})();
