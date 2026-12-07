import LOGO_POINTS from './logo-points.json';

// The second source's seven-second particle choreography, mounted by React.
export function mountIntro({canvas, typeLayer, wordmarkEl, taglineEl, progressBar}, finishIntro) {
      const ctx = canvas.getContext('2d');
      if (!ctx) { finishIntro(); return; }
      const INTRO_DURATION = 7;
      let animId;
      let particles = [];
      let cw = 0, ch = 0, dpr = 1;
      let markCenterX = 0, markCenterY = 0, markScale = 180;
      const introRunning = true;
      const introStartTime = performance.now();
      function layoutIntroStage() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        cw = window.innerWidth;
        ch = window.innerHeight;
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const isPortrait = cw < 640;
        if (isPortrait) {
          markScale = Math.min(cw * 0.44, ch * 0.24, 185);
          markCenterX = cw * 0.5;
          markCenterY = ch * 0.41;
          wordmarkEl.style.fontSize = Math.round(markScale * 0.34) + 'px';
          taglineEl.style.fontSize = Math.max(12, Math.round(markScale * 0.1)) + 'px';
          typeLayer.style.left = '0px';
          typeLayer.style.right = '0px';
          typeLayer.style.top = Math.round(markCenterY + markScale * 0.58) + 'px';
          typeLayer.style.alignItems = 'center';
          typeLayer.style.textAlign = 'center';
        } else {
          markScale = Math.min(cw * 0.22, ch * 0.34, 210);
          const groupWidth = markScale + markScale * 2.6;
          const startX = (cw - groupWidth) * 0.5;
          markCenterX = startX + markScale * 0.5;
          markCenterY = ch * 0.5;
          const textX = startX + markScale + Math.round(markScale * 0.22);
          wordmarkEl.style.fontSize = Math.round(markScale * 0.40) + 'px';
          taglineEl.style.fontSize = Math.max(13, Math.round(markScale * 0.115)) + 'px';
          typeLayer.style.left = Math.round(textX) + 'px';
          typeLayer.style.right = 'auto';
          typeLayer.style.top = Math.round(markCenterY - markScale * 0.33) + 'px';
          typeLayer.style.alignItems = 'flex-start';
          typeLayer.style.textAlign = 'left';
        }

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.tx = markCenterX + p.nx * markScale;
          p.ty = markCenterY + p.ny * markScale;
        }
      }

      function initParticles() {
        const pts = LOGO_POINTS.length > 0 ? LOGO_POINTS : [[0, 0]];
        const count = pts.length;
        particles = new Array(count);

        for (let i = 0; i < count; i++) {
          const nx = pts[i][0];
          const ny = pts[i][1];
          const spreadAngle = (Math.random() - 0.5) * 1.4;
          const startX = -cw * 0.06 + Math.random() * cw * 0.32;
          const startY = ch * (0.28 + Math.random() * 0.44) + Math.sin(startX * 0.01) * 35;
          const order = i / count;
          const lockStart = 2.5 + order * 1.15 + Math.random() * 0.22;

          particles[i] = {
            x: startX,
            y: startY,
            vx: 2.2 + Math.random() * 2.4,
            vy: Math.sin(spreadAngle) * 1.6,
            nx: nx,
            ny: ny,
            tx: markCenterX + nx * markScale,
            ty: markCenterY + ny * markScale,
            size: 1.25 + (i % 3) * 0.28,
            lockStart: lockStart,
            phase: Math.random() * Math.PI * 2,
          };
        }
      }


      function runIntroFrame(now) {
        if (!introRunning) return;
        const t = (now - introStartTime) / 1000;
        const clampedT = Math.min(t, INTRO_DURATION);
        progressBar.style.width = ((clampedT / INTRO_DURATION) * 100).toFixed(2) + '%';

        ctx.clearRect(0, 0, cw, ch);

        const n = particles.length;
        const cellSize = 36;
        const grid = new Map();
        const doBoids = clampedT < 4.7;

        if (doBoids) {
          for (let i = 0; i < n; i++) {
            const p = particles[i];
            const gx = Math.floor(p.x / cellSize);
            const gy = Math.floor(p.y / cellSize);
            const key = gx + ',' + gy;
            let bucket = grid.get(key);
            if (!bucket) {
              bucket = [];
              grid.set(key, bucket);
            }
            if (bucket.length < 18) bucket.push(i);
          }
        }

        const beat = clampedT / 0.6;
        const sweepX = cw * (0.16 + 0.68 * Math.min(1, clampedT / 2.4) + Math.sin(beat * 0.9) * 0.08);
        const sweepY = ch * (0.48 + Math.sin(clampedT * 1.85) * 0.21 + Math.cos(clampedT * 1.1) * 0.07);

        ctx.fillStyle = '#f4f4f4';

        for (let i = 0; i < n; i++) {
          const p = particles[i];

          if (clampedT >= 5.55) {
            p.x = p.tx;
            p.y = p.ty;
          } else {
            if (doBoids) {
              const gx = Math.floor(p.x / cellSize);
              const gy = Math.floor(p.y / cellSize);
              let sepX = 0, sepY = 0, aliX = 0, aliY = 0, cohX = 0, cohY = 0, neighbors = 0;

              for (let ox = -1; ox <= 1; ox++) {
                for (let oy = -1; oy <= 1; oy++) {
                  const bucket = grid.get((gx + ox) + ',' + (gy + oy));
                  if (!bucket) continue;
                  for (let k = 0; k < bucket.length; k++) {
                    const j = bucket[k];
                    if (j === i) continue;
                    const q = particles[j];
                    const dx = p.x - q.x;
                    const dy = p.y - q.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 > 0.01 && d2 < 1296) {
                      neighbors++;
                      aliX += q.vx;
                      aliY += q.vy;
                      cohX += q.x;
                      cohY += q.y;
                      if (d2 < 196) {
                        const inv = 1 / Math.sqrt(d2);
                        sepX += dx * inv;
                        sepY += dy * inv;
                      }
                    }
                  }
                }
              }

              const lockProgress = Math.max(0, Math.min(1, (clampedT - p.lockStart) / 1.45));
              const boidWeight = 1 - lockProgress * 0.92;

              if (neighbors > 0 && boidWeight > 0.05) {
                aliX = aliX / neighbors - p.vx;
                aliY = aliY / neighbors - p.vy;
                cohX = cohX / neighbors - p.x;
                cohY = cohY / neighbors - p.y;
                p.vx += (sepX * 0.24 + aliX * 0.065 + cohX * 0.0065) * boidWeight;
                p.vy += (sepY * 0.24 + aliY * 0.065 + cohY * 0.0065) * boidWeight;
              }

              if (clampedT < p.lockStart) {
                const ax = sweepX - p.x;
                const ay = sweepY - p.y;
                const fold = Math.sin(p.y * 0.012 + clampedT * 2.4 + p.phase) * 0.22;
                p.vx += ax * 0.0019 + fold;
                p.vy += ay * 0.0019 + Math.cos(p.x * 0.01 + clampedT * 2.1) * 0.18;
                const spd = Math.hypot(p.vx, p.vy);
                if (spd > 6.2) {
                  p.vx = (p.vx / spd) * 6.2;
                  p.vy = (p.vy / spd) * 6.2;
                }
                p.x += p.vx;
                p.y += p.vy;
              } else {
                const dx = p.tx - p.x;
                const dy = p.ty - p.y;
                const swirl = (1 - lockProgress) * 0.09;
                p.vx = p.vx * 0.78 + (dx * (0.08 + lockProgress * 0.14) - dy * swirl);
                p.vy = p.vy * 0.78 + (dy * (0.08 + lockProgress * 0.14) + dx * swirl);
                p.x += p.vx * 0.42;
                p.y += p.vy * 0.42;
              }
            } else {
              p.x += (p.tx - p.x) * 0.22;
              p.y += (p.ty - p.y) * 0.22;
            }
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.min(p.size, markScale / 82), 0, Math.PI * 2);
          ctx.fill();
        }

        if (clampedT >= 4.55) {
          const wmPct = Math.min(1, (clampedT - 4.55) / 0.85);
          const wmEase = 1 - Math.pow(1 - wmPct, 3);
          wordmarkEl.style.clipPath = 'inset(0 ' + ((1 - wmEase) * 100).toFixed(2) + '% 0 0)';
        } else {
          wordmarkEl.style.clipPath = 'inset(0 100% 0 0)';
        }

        if (clampedT >= 5.05) {
          const tgPct = Math.min(1, (clampedT - 5.05) / 0.85);
          const tgEase = 1 - Math.pow(1 - tgPct, 3);
          taglineEl.style.clipPath = 'inset(0 ' + ((1 - tgEase) * 100).toFixed(2) + '% 0 0)';
        } else {
          taglineEl.style.clipPath = 'inset(0 100% 0 0)';
        }

        if (t >= INTRO_DURATION) {
          finishIntro();
          return;
        }
        animId = requestAnimationFrame(runIntroFrame);
      }


      layoutIntroStage();
      initParticles();
      animId = requestAnimationFrame(runIntroFrame);
      window.addEventListener('resize', layoutIntroStage);
      return () => {
        cancelAnimationFrame(animId);
        window.removeEventListener('resize', layoutIntroStage);
      };
}
