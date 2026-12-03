(() => {
  // Deterministic generator for flying spice pieces per product
  function buildFlyingPieces(count, baseSize, seedOffset, waveSpan = 0.58) {
    const pieces = [];
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const angle = t * Math.PI * 2 + ((i * 1.618 + seedOffset) % 0.72);
      // Spawn from wide outer perimeter (top, left, right, upper corners)
      const radius = 330 + ((i * 53 + seedOffset * 17) % 210);
      const sx = Math.cos(angle) * radius;
      const sy = Math.sin(angle) * radius * 0.78 - 80;

      // Land inside the hollow bowl interior
      const landAngle = ((i * 2.399 + seedOffset) % (Math.PI * 2));
      const landR = 10 + ((i * 19) % 68);
      const ex = Math.cos(landAngle) * landR;
      const ey = Math.sin(landAngle) * (landR * 0.46) - 6;

      const sRot = ((i % 2 === 0 ? 1 : -1) * (95 + ((i * 37) % 145)));
      const eRot = ((i % 2 === 0 ? -1 : 1) * ((i * 23) % 48));
      const size = Math.round(baseSize * (0.64 + ((i * 17) % 48) / 100));
      const delay = (i / count) * waveSpan;
      const flipX = i % 2 === 1 ? -1 : 1;

      pieces.push({ sx, sy, ex, ey, sRot, eRot, size, delay, flipX });
    }
    return pieces;
  }

  const PRODUCTS = [
    {
      index: "01",
      title: "Dry Red\nChilli",
      giantName: "Chilli",
      desc: "Sun-dried whole Guntur & Kashmiri chillies bursting with vibrant crimson heat and smoky aroma.",
      spec: "Whole & Powder • Export Grade",
      bowlImage: "assets/chilli-bowl.webp",
      pieceImage: "assets/chilli-piece.webp",
      glow: "rgba(185, 28, 28, 0.16)",
      glowSoft: "rgba(217, 119, 6, 0.06)",
      accent: "#a31616",
      pieces: buildFlyingPieces(54, 102, 1, 0.68)
    },
    {
      index: "02",
      title: "Golden\nTurmeric",
      giantName: "Turmeric",
      desc: "High-curcumin Salem & Sangli turmeric fingers stone-ground for deep golden colour and earthy warmth.",
      spec: "Curcumin 5%+ • Pure Haldi",
      bowlImage: "assets/turmeric-bowl.webp",
      pieceImage: "assets/turmeric-piece.webp",
      glow: "rgba(217, 148, 20, 0.18)",
      glowSoft: "rgba(180, 83, 9, 0.06)",
      accent: "#b45309",
      pieces: buildFlyingPieces(54, 96, 2, 0.68)
    },
    {
      index: "03",
      title: "Aromatic\nCoriander",
      giantName: "Coriander",
      desc: "Crisp green-gold Kota dhania seeds bursting with bright citrusy notes and fresh herbal sweetness.",
      spec: "Eagle & Scooter Grade • Dhania",
      bowlImage: "assets/coriander-bowl.webp",
      pieceImage: "assets/coriander-piece.webp",
      glow: "rgba(101, 163, 13, 0.16)",
      glowSoft: "rgba(132, 204, 22, 0.06)",
      accent: "#4d7c0f",
      pieces: buildFlyingPieces(58, 58, 3, 0.68)
    },
    {
      index: "04",
      title: "Roasted\nCumin",
      giantName: "Cumin",
      desc: "Bold Unjha jeera seeds rich in essential oils for an unmistakable nutty, peppery depth.",
      spec: "99.5% Machine Clean • Jeera",
      bowlImage: "assets/cumin-bowl.webp",
      pieceImage: "assets/cumin-piece.webp",
      glow: "rgba(180, 102, 42, 0.18)",
      glowSoft: "rgba(120, 62, 18, 0.06)",
      accent: "#9a4a16",
      pieces: buildFlyingPieces(58, 64, 4, 0.68)
    }
  ];

  // DOM References
  const track = document.getElementById("spice-showcase");
  const stageGlow = document.getElementById("stage-glow");
  const heroStage = document.getElementById("hero-stage");
  const infoPanel = document.getElementById("info-panel");
  const productIndexEl = document.getElementById("product-index");
  const productTitleEl = document.getElementById("product-title");
  const productDescEl = document.getElementById("product-desc");
  const productSpecEl = document.getElementById("product-spec");
  const bowlFrame = document.getElementById("bowl-frame");
  const bowlEmptyImg = document.getElementById("bowl-empty-img");
  const bowlImg = document.getElementById("bowl-img");
  const bowlShadow = document.getElementById("bowl-shadow");
  const marblePedestal = document.getElementById("marble-pedestal");
  const baseGarnish = document.getElementById("base-garnish");
  const garnishPiece1 = document.getElementById("garnish-piece-1");
  const garnishPiece2 = document.getElementById("garnish-piece-2");
  const garnishPiece3 = document.getElementById("garnish-piece-3");
  const flyingLayer = document.getElementById("flying-layer");
  const giantNameEl = document.getElementById("giant-name");
  const nameRuleLeft = document.getElementById("name-rule-left");
  const nameRuleRight = document.getElementById("name-rule-right");
  const introTaglineEl = document.getElementById("intro-tagline");
  const railNav = document.getElementById("rail-nav");
  const railItems = Array.from(document.querySelectorAll(".rail-item"));
  const scrollProgressFill = document.getElementById("scroll-progress-fill");
  const bottomCounterEl = document.querySelector(".bottom-counter");
  const counterCurrent = document.getElementById("counter-current");

  // Preload empty bowl + all filled bowl & transparent WebP piece images
  new Image().src = "assets/empty-bowl.webp";
  PRODUCTS.forEach((p) => {
    new Image().src = p.bowlImage;
    new Image().src = p.pieceImage;
  });

  let currentProductIdx = -1;
  let activePieceNodes = [];

  function mountProduct(idx) {
    if (idx === currentProductIdx) return;
    currentProductIdx = idx;
    const p = PRODUCTS[idx];

    productIndexEl.textContent = p.index;
    productTitleEl.innerHTML = p.title.replace("\n", "<br />");
    productDescEl.textContent = p.desc;
    productSpecEl.textContent = p.spec;
    giantNameEl.textContent = p.giantName;
    counterCurrent.textContent = p.index;

    bowlImg.src = p.bowlImage;
    bowlImg.alt = `${p.giantName} Bowl`;

    // Update resting base garnish pieces to match current product (adjust size for small seeds)
    const isSeed = idx >= 2;
    const w1 = isSeed ? "13%" : "28%";
    const w2 = isSeed ? "11%" : "24%";
    const w3 = isSeed ? "10%" : "19%";
    garnishPiece1.src = p.pieceImage;
    garnishPiece2.src = p.pieceImage;
    garnishPiece3.src = p.pieceImage;
    garnishPiece1.style.width = w1;
    garnishPiece2.style.width = w2;
    garnishPiece3.style.width = w3;

    stageGlow.style.background = `radial-gradient(circle at 50% 46%, ${p.glow} 0%, ${p.glowSoft} 36%, rgba(246, 238, 231, 0) 68%)`;
    document.documentElement.style.setProperty("--accent", p.accent);

    railItems.forEach((btn, i) => {
      btn.classList.toggle("active", i === idx);
    });

    // Rebuild 28+ flying transparent PNG pieces for this spice
    flyingLayer.innerHTML = "";
    activePieceNodes = p.pieces.map((cfg) => {
      const wrap = document.createElement("div");
      wrap.className = "flying-piece";
      wrap.style.width = `${cfg.size}px`;
      wrap.style.height = `${cfg.size}px`;

      const img = document.createElement("img");
      img.src = p.pieceImage;
      img.alt = "";
      img.draggable = false;

      wrap.appendChild(img);
      flyingLayer.appendChild(wrap);
      return { el: wrap, cfg };
    });
  }

  // Easing & Bouncy Physics Curves
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function easeOutBounce(t) {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) {
      return n1 * t * t;
    } else if (t < 2 / d1) {
      const u = t - 1.5 / d1;
      return n1 * u * u + 0.75;
    } else if (t < 2.5 / d1) {
      const u = t - 2.25 / d1;
      return n1 * u * u + 0.9375;
    } else {
      const u = t - 2.625 / d1;
      return n1 * u * u + 0.984375;
    }
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  let loadSequenceReleased = false;
  function releaseLoadAnimations() {
    if (loadSequenceReleased) return;
    loadSequenceReleased = true;
    heroStage.style.animation = "none";
    introTaglineEl.style.animation = "none";
  }
  setTimeout(releaseLoadAnimations, 1600);

  let targetScrollProgress = 0;
  let smoothScrollProgress = 0;

  function computeRawProgress() {
    const rect = track.getBoundingClientRect();
    const scrollable = track.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    return clamp(-rect.top / scrollable, 0, 1);
  }

  function renderFrame() {
    targetScrollProgress = computeRawProgress();
    if (targetScrollProgress > 0.004) {
      releaseLoadAnimations();
    }
    smoothScrollProgress += (targetScrollProgress - smoothScrollProgress) * 0.12;

    const totalProducts = PRODUCTS.length;
    const scaled = smoothScrollProgress * (totalProducts - 0.35);
    const idx = Math.min(totalProducts - 1, Math.floor(scaled));
    const isFirst = idx === 0;
    const isLast = idx === totalProducts - 1;
    // Remap the last product's [0..0.65] range to [0..1.0] so its blur-in & fill finish 100%
    const effectiveT = isLast
      ? clamp((scaled - (totalProducts - 1)) / 0.65, 0, 1)
      : clamp(scaled - idx, 0, 1);

    mountProduct(idx);
    scrollProgressFill.style.width = `${(smoothScrollProgress * 100).toFixed(2)}%`;

    // ------------------------------------------------------------------
    // ON INITIAL LOAD (scroll = 0):
    //   Bowl stays EMPTY, chillis do NOT fly yet, and CSS plays:
    //   1. Large empty bowl (from center)
    //   2. Left headings (from left)
    //   3. Right rail (from right)
    //   4. Headers (from top)
    //
    // ON SCROLL (effectiveT > 0):
    //   1. (0.01 -> 0.44): 54 chillis fly in a bouncy wave into the empty bowl
    //   2. (0.22 -> 0.50): Bowl smoothly fills up to the full filled bowl image
    //   3. (0.42 -> 0.62): Giant product name blurs in below the bowl
    //   4. (0.82 -> 1.00): Exit for next product
    // ------------------------------------------------------------------
    const exitT = isLast ? 0 : clamp((effectiveT - 0.82) / 0.18, 0, 1);
    const exitEase = easeOutCubic(exitT);

    // For Product 01, bowl/info/rail are already revealed on load (no re-entry animation!)
    const bowlEnterT = isFirst ? 1 : clamp(effectiveT / 0.15, 0, 1);
    const bowlEnterEase = isFirst ? 1 : easeOutBack(bowlEnterT);

    const impactDist = Math.abs(effectiveT - 0.38);
    const impactBounce =
      effectiveT > 0.04 && impactDist < 0.10
        ? Math.sin((1 - impactDist / 0.10) * Math.PI) * 0.045
        : 0;

    const bowlScale = 0.74 + bowlEnterEase * 0.26 + impactBounce - exitEase * 0.18;
    const bowlY = (1 - bowlEnterEase) * 44 - exitEase * 36;
    const bowlOpacity = clamp(bowlEnterT * 1.4, 0, 1) * (1 - exitEase);

    bowlFrame.style.transform = `translate3d(0, ${bowlY.toFixed(2)}px, 0) scale(${bowlScale.toFixed(4)})`;
    bowlFrame.style.opacity = bowlOpacity.toFixed(3);
    bowlShadow.style.opacity = (bowlOpacity * 0.85).toFixed(3);
    bowlShadow.style.transform = `translateX(-50%) scale(${(0.82 + bowlEnterEase * 0.18).toFixed(3)})`;

    marblePedestal.style.opacity = bowlOpacity.toFixed(3);
    marblePedestal.style.transform = `translateX(-50%) scale(${(0.86 + bowlEnterEase * 0.14 - exitEase * 0.14).toFixed(3)})`;

    // Keep empty bowl 100% solid underneath while filled bowl smoothly builds up on top
    const fillProgress = easeOutCubic(clamp((effectiveT - 0.22) / 0.26, 0, 1));
    bowlImg.style.opacity = fillProgress.toFixed(3);
    bowlEmptyImg.style.opacity = (1 - clamp((fillProgress - 0.78) / 0.22, 0, 1)).toFixed(3);

    // Resting base garnish around the marble coaster for ALL products (1-3 fallen pieces)
    const garnishVis = easeOutCubic(clamp((effectiveT - 0.26) / 0.24, 0, 1)) * (1 - exitEase);
    baseGarnish.style.opacity = garnishVis.toFixed(3);
    baseGarnish.style.transform = `translate3d(0, ${((1 - garnishVis) * 14).toFixed(1)}px, 0)`;

    // Bouncy flying transparent spice pieces (only active once user scrolls!)
    const vwScale = Math.min(1, window.innerWidth / 1280);
    activePieceNodes.forEach(({ el, cfg }) => {
      const pieceStart = 0.015 + cfg.delay * 0.42;
      const pieceT = clamp((effectiveT - pieceStart) / 0.24, 0, 1);
      if (pieceT <= 0.001) {
        el.style.opacity = "0";
        return;
      }
      const bounceT = easeOutBounce(pieceT);

      const arcLift = Math.sin(pieceT * Math.PI) * -78 * vwScale;
      const curX = (cfg.sx + (cfg.ex - cfg.sx) * bounceT) * vwScale;
      const curY = (cfg.sy + (cfg.ey - cfg.sy) * bounceT) * vwScale + arcLift;
      const curRot = cfg.sRot + (cfg.eRot - cfg.sRot) * bounceT;
      const curScale = (1.12 - 0.46 * bounceT) * (1 - exitEase * 0.4);
      const flipX = cfg.flipX || 1;

      const fadeIn = clamp(pieceT * 4.5, 0, 1);
      const mergeIntoBowl = 1 - easeOutCubic(clamp((fillProgress - 0.62) / 0.38, 0, 1));
      const op = fadeIn * mergeIntoBowl * (1 - exitEase);

      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(calc(-50% + ${curX.toFixed(1)}px), calc(-50% + ${curY.toFixed(1)}px), 0) rotate(${curRot.toFixed(1)}deg) scale(${(curScale * flipX).toFixed(3)}, ${curScale.toFixed(3)})`;
    });

    // Intro tagline: visible at scroll = 0, fades out FAST as soon as user starts scrolling
    if (loadSequenceReleased) {
      const introVis = 1 - easeOutCubic(clamp(smoothScrollProgress / 0.045, 0, 1));
      introTaglineEl.style.opacity = introVis.toFixed(3);
      introTaglineEl.style.filter = `blur(${((1 - introVis) * 10).toFixed(1)}px)`;
      introTaglineEl.style.transform = `translate3d(-50%, ${((1 - introVis) * -14).toFixed(1)}px, 0)`;
    }

    // Giant bottom name BLUR-IN from below (reveals as the bowl fills on scroll)
    const nameT = clamp((effectiveT - 0.40) / 0.18, 0, 1);
    const nameEase = easeOutCubic(nameT);
    const nameBlur = (1 - nameEase) * 20 + exitEase * 16;
    const nameY = (1 - nameEase) * 32 - exitEase * 18;
    const nameOp = nameEase * (1 - exitEase);

    giantNameEl.style.opacity = nameOp.toFixed(3);
    giantNameEl.style.filter = `blur(${nameBlur.toFixed(1)}px)`;
    giantNameEl.style.transform = `translate3d(0, ${nameY.toFixed(2)}px, 0)`;
    nameRuleLeft.style.opacity = nameOp.toFixed(3);
    nameRuleRight.style.opacity = nameOp.toFixed(3);

    // Left heading/info: hidden at scroll=0, slides & blurs in FROM LEFT on scroll for every product
    const sideT = isFirst
      ? clamp((effectiveT - 0.14) / 0.22, 0, 1)
      : clamp((effectiveT - 0.22) / 0.22, 0, 1);
    const sideEase = easeOutCubic(sideT);
    const sideBlur = (1 - sideEase) * 10 + exitEase * 10;
    const sideX = (1 - sideEase) * -48 - exitEase * 24;
    const sideOp = sideEase * (1 - exitEase);

    infoPanel.style.opacity = sideOp.toFixed(3);
    infoPanel.style.filter = `blur(${sideBlur.toFixed(1)}px)`;
    infoPanel.style.transform = `translate3d(${sideX.toFixed(2)}px, 0, 0)`;

    // Right rail & bottom counter: hidden at scroll=0, slide in from right on scroll & NEVER blur out
    const railReveal = easeOutCubic(clamp((smoothScrollProgress - 0.015) / 0.06, 0, 1));
    const railX = (1 - railReveal) * 48;
    railNav.style.opacity = railReveal.toFixed(3);
    railNav.style.transform = `translate3d(${railX.toFixed(1)}px, -50%, 0)`;

    bottomCounterEl.style.opacity = railReveal.toFixed(3);
    bottomCounterEl.style.transform = `translate3d(${(railX * 0.7).toFixed(1)}px, 0, 0)`;

    requestAnimationFrame(renderFrame);
  }

  // Click on right-side index rail smoothly scrolls to that product's completed showcase frame
  railItems.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.index);
      const scrollable = track.offsetHeight - window.innerHeight;
      const targetProgress = (idx + 0.74) / (PRODUCTS.length - 0.35);
      const targetY = track.offsetTop + clamp(targetProgress, 0, 1) * scrollable;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    });
  });

  mountProduct(0);
  requestAnimationFrame(renderFrame);
})();
