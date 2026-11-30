/* Umbra Mutual — Shadow Insurance
   Zero-build vanilla JS. */

(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  /* ---------- MOBILE NAV ---------- */
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
    $$("#mobileNav a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  /* ---------- TOAST HELPER ---------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toastBanner");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  /* ---------- INTERACTIVE SOLAR SIMULATOR ---------- */
  const solarStage = $("#solarStage");
  const solarInput = $("#solarTimeInput");
  const simSun = $("#simSun");
  const simShadow = $("#simShadow");
  const simTime = $("#simTime");
  const simLength = $("#simLength");
  const simPhaseLabel = $("#simPhaseLabel");
  const simRiskPill = $("#simRiskPill");
  const topElevation = $("#topElevation");
  const topNoonRisk = $("#topNoonRisk");
  const presetBtns = $$(".preset-row .chip-btn");

  function formatHour(val) {
    const h = Math.floor(val);
    const m = Math.round((val - h) * 60);
    const hh = String(m === 60 ? h + 1 : h).padStart(2, "0");
    const mm = String(m === 60 ? 0 : m).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function updateSolarSimulator(hour) {
    if (!solarStage || !simSun || !simShadow) return;

    // Sun is visible between 06:00 and 19:30; peaks at 12:00
    const daylight = hour >= 6 && hour <= 19.5;
    const norm = Math.max(0, Math.min(1, (hour - 6) / 13.5)); // 0 at 6am, 1 at 7:30pm
    const elevationDeg = daylight ? Math.round(Math.sin(norm * Math.PI) * 88) : 0;

    // Position sun along stage arc
    const xPct = 10 + norm * 80;
    const yPct = 74 - Math.sin(norm * Math.PI) * 56;
    simSun.style.left = `${xPct}%`;
    simSun.style.top = `${yPct}%`;
    simSun.style.opacity = daylight ? "1" : "0";

    // Phase & sky
    let phase = "day";
    let phaseName = "Daylight";
    if (hour < 8.5) {
      phase = "dawn";
      phaseName = "Early Dawn";
    } else if (hour >= 11.4 && hour <= 12.6) {
      phase = "day";
      phaseName = "Solar Noon";
    } else if (hour >= 17.2 && hour <= 19.5) {
      phase = "golden";
      phaseName = "Golden Hour";
    } else if (hour > 19.5) {
      phase = "night";
      phaseName = "Night (Sun Absent)";
    } else {
      phase = "day";
      phaseName = hour < 12 ? "Late Morning" : "Afternoon";
    }
    solarStage.setAttribute("data-phase", phase);

    // Shadow geometry
    const noonProximity = Math.abs(hour - 12);
    let castCm = 0;
    if (!daylight) {
      simShadow.style.opacity = "0";
      castCm = 0;
    } else {
      const scale = Math.max(0.08, Math.min(2.1, noonProximity * 0.38));
      const dir = hour < 12 ? -1 : 1; // Sun in east casts shadow west (-), sun in west casts east (+)
      const skew = dir * -28;
      simShadow.style.opacity = noonProximity < 0.45 ? "0.25" : "0.52";
      simShadow.style.transformOrigin = dir < 0 ? "right center" : "left center";
      simShadow.style.left = dir < 0 ? `${20 - 110 * scale}px` : "20px";
      simShadow.style.transform = `scaleX(${scale.toFixed(2)}) skewX(${skew}deg)`;
      castCm = Math.round(175 * scale);
    }

    // Risk status
    let riskText = "LOW RISK";
    let pillClass = "status-pill";
    let topRisk = "LOW";
    if (!daylight) {
      riskText = "MISSING · NIGHT";
      pillClass = "status-pill is-danger";
      topRisk = "ABSENT";
    } else if (noonProximity < 0.65) {
      riskText = "CRITICAL · NOON";
      pillClass = "status-pill is-danger";
      topRisk = "CRITICAL";
    } else if (noonProximity < 1.5 || hour > 17.8) {
      riskText = "ELEVATED DRIFT";
      pillClass = "status-pill is-warn";
      topRisk = "ELEVATED";
    }

    simTime.textContent = formatHour(hour);
    simLength.textContent = `${castCm} cm`;
    simPhaseLabel.textContent = phaseName;
    simRiskPill.textContent = riskText;
    simRiskPill.className = pillClass;

    if (topElevation) topElevation.textContent = `${elevationDeg.toFixed(1)}°`;
    if (topNoonRisk) topNoonRisk.textContent = topRisk;

    presetBtns.forEach((btn) => {
      const t = Number(btn.dataset.time);
      btn.classList.toggle("is-active", Math.abs(t - hour) < 0.15);
    });
  }

  if (solarInput) {
    solarInput.addEventListener("input", (e) => {
      updateSolarSimulator(Number(e.target.value));
    });
    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = Number(btn.dataset.time);
        solarInput.value = String(t);
        updateSolarSimulator(t);
      });
    });
    updateSolarSimulator(Number(solarInput.value));
  }

  /* ---------- ACTUARIAL TABLE ---------- */
  const ACTUARIAL = [
    { key: "sunny", sun: "Blazing Sun", len: "1.8× height", risk: "Low (Loyal attachment)", prem: "$0.00 / mo" },
    { key: "partly", sun: "Partly Cloudy", len: "0.9× height", risk: "Medium (Intermittent)", prem: "$4.99 / mo" },
    { key: "cloudy", sun: "Overcast", len: "0.2× height", risk: "High (Low contrast)", prem: "$9.99 / mo" },
    { key: "night", sun: "Night / No Sun", len: "0.0× (Absent)", risk: "Critical (Off premises)", prem: "$19.99 / mo" }
  ];

  function renderActuarial(selectedSun) {
    const body = $("#actuarialBody");
    if (!body) return;
    body.innerHTML = ACTUARIAL.map((row) => {
      const cls = row.key === selectedSun ? ' class="is-selected"' : "";
      return `<tr${cls}><td>${row.sun}</td><td>${row.len}</td><td>${row.risk}</td><td>${row.prem}</td></tr>`;
    }).join("");
  }

  /* ---------- UNDERWRITING STUDIO & LIVE PREVIEW ---------- */
  const quoteForm = $("#quoteForm");
  const heightRange = $("#heightRange");
  const heightInput = $("#heightInput");
  const heightHint = $("#heightHint");
  const sunSelect = $("#sunSelect");
  const vibeSelect = $("#vibeSelect");
  const holderNameInput = $("#holderName");
  const unitBtns = $$(".unit-btn");
  const riderInputs = $$('input[name="rider"]');

  let currentUnit = "cm";
  let currentPolicy = null;

  function getHeightCm() {
    const raw = Number(heightInput.value) || 175;
    const cm = currentUnit === "in" ? raw * 2.54 : raw;
    return Math.max(50, Math.min(250, cm));
  }

  function syncHeightHint() {
    const cm = Math.round(getHeightCm());
    const inches = Math.round(cm / 2.54);
    const ft = Math.floor(inches / 12);
    const remIn = inches % 12;
    heightHint.textContent = `${cm} cm (${ft}'${remIn}") · Used for cast-length telemetry.`;
  }

  unitBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextUnit = btn.dataset.unit;
      if (nextUnit === currentUnit) return;
      const cm = getHeightCm();
      currentUnit = nextUnit;
      unitBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.unit === currentUnit));

      if (currentUnit === "in") {
        heightRange.min = "20";
        heightRange.max = "98";
        const valIn = Math.round(cm / 2.54);
        heightRange.value = String(valIn);
        heightInput.min = "20";
        heightInput.max = "98";
        heightInput.value = String(valIn);
      } else {
        heightRange.min = "50";
        heightRange.max = "250";
        const valCm = Math.round(cm);
        heightRange.value = String(valCm);
        heightInput.min = "50";
        heightInput.max = "250";
        heightInput.value = String(valCm);
      }
      updateLivePreview();
    });
  });

  if (heightRange && heightInput) {
    heightRange.addEventListener("input", () => {
      heightInput.value = heightRange.value;
      updateLivePreview();
    });
    heightInput.addEventListener("input", () => {
      heightRange.value = heightInput.value;
      updateLivePreview();
    });
  }

  function computePolicy() {
    const hCm = getHeightCm();
    const sun = sunSelect.value;
    const vibe = vibeSelect.value;
    const holder = (holderNameInput.value || "").trim() || "Anonymous Citizen";

    const factorMap = { sunny: 1.8, partly: 0.9, cloudy: 0.2, night: 0.0 };
    const baseCostMap = { sunny: 0, partly: 4.99, cloudy: 9.99, night: 19.99 };

    const factor = factorMap[sun] ?? 1.0;
    const baseCost = baseCostMap[sun] ?? 0;

    const selectedRiders = riderInputs.filter((r) => r.checked);
    const riderCost = selectedRiders.reduce((sum, r) => sum + Number(r.dataset.cost || 0), 0);
    const totalCost = baseCost + riderCost;
    const castLength = (hCm * factor).toFixed(1);

    const riderNames = selectedRiders.length
      ? selectedRiders.map((r) => r.parentElement.querySelector("strong").textContent).join(", ")
      : "None";

    let riskLabel = "LOW RISK";
    let badgeClass = "risk-badge";
    let riskClass = "Low — Loyal Attachment";
    let coverage = "Full daytime silhouette continuity up to 1.8× height";
    let exclusions = "Solar noon (11:55–12:05), pitch-black closets";
    let note = "Blazing sun yields maximum shadow fidelity. Your shadow is thriving; our Free Tier covers it completely.";

    if (sun === "night") {
      riskLabel = "CRITICAL";
      badgeClass = "risk-badge is-danger";
      riskClass = "Critical — Subject Shadow Off-Premises";
      coverage = "Night-time departure (Covered under 1894 Loophole)";
      exclusions = "Daylight, flashlights, bioluminescence";
      note = "At night your shadow is legally off-premises. We underwrite the exact event guaranteed to occur.";
    } else if (sun === "cloudy") {
      riskLabel = "HIGH RISK";
      badgeClass = "risk-badge is-warn";
      riskClass = "High — Diffuse Atmospheric Hiding";
      coverage = "Low-contrast visibility & moral support";
      exclusions = "Direct sunlight, sudden clarity";
      note = "Overcast skies render your shadow suspiciously faint. Umbra Mutual insures it on faith alone.";
    } else if (sun === "partly") {
      riskLabel = "MODERATE";
      badgeClass = "risk-badge is-warn";
      riskClass = "Moderate — Intermittent Cloud Drift";
      coverage = "Sudden disappearance behind passing cumulus clouds";
      exclusions = "Existing architectural shade";
      note = `Partly cloudy conditions paired with a ${vibe} temperament require active actuarial monitoring.`;
    }

    const vibeNames = { loyal: "Loyal", moody: "Moody", chaotic: "Chaotic", avoidant: "Avoidant" };

    return {
      id: "UM-" + String(Math.floor(100000 + Math.random() * 899999)),
      holder,
      sun,
      vibe: vibeNames[vibe] || "Loyal",
      length: `${castLength} cm (${factor}× height)`,
      lengthShort: `${castLength} cm`,
      riskLabel,
      badgeClass,
      risk: riskClass,
      premium: `$${totalCost.toFixed(2)} / mo`,
      premiumShort: `$${totalCost.toFixed(2)}`,
      coverage,
      exclusions,
      riders: riderNames,
      riderCount: selectedRiders.length,
      note
    };
  }

  function updateLivePreview() {
    syncHeightHint();
    const p = computePolicy();
    $("#previewRiskBadge").textContent = p.riskLabel;
    $("#previewRiskBadge").className = p.badgeClass;
    $("#previewPremium").textContent = p.premiumShort;
    if ($("#previewNote")) $("#previewNote").textContent = p.note;
    $("#previewLength").textContent = p.lengthShort;
    $("#previewVibe").textContent = p.vibe;
    $("#previewRiders").textContent = `${p.riderCount} selected`;
  }

  [sunSelect, vibeSelect, holderNameInput, ...riderInputs].forEach((el) => {
    if (el) el.addEventListener("change", updateLivePreview);
  });
  if (holderNameInput) holderNameInput.addEventListener("input", updateLivePreview);

  if (quoteForm) {
    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const p = computePolicy();
      currentPolicy = p;

      $("#certId").textContent = `POLICY #${p.id}`;
      $("#certHolder").textContent = p.holder;
      $("#certLength").textContent = p.length;
      $("#certRisk").textContent = p.risk;
      $("#certPremium").textContent = p.premium;
      $("#certCoverage").textContent = p.coverage;
      $("#certExclusions").textContent = p.exclusions;
      $("#certRiders").textContent = p.riders;
      $("#underwriterNote").textContent = p.note;
      $("#policySub").textContent = `Issued to ${p.holder} on ${new Date().toLocaleDateString()} · Umbra Mutual (fictional)`;

      renderActuarial(p.sun);

      const policySection = $("#policy");
      policySection.hidden = false;
      policySection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const restartBtn = $("#restartBtn");
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      $("#policy").hidden = true;
      $("#quote").scrollIntoView({ behavior: "smooth", block: "start" });
      heightInput.focus();
    });
  }

  const copyPolicyBtn = $("#copyPolicyBtn");
  if (copyPolicyBtn) {
    copyPolicyBtn.addEventListener("click", () => {
      if (!currentPolicy) return;
      const summary = [
        `UMBRA MUTUAL — CERTIFICATE OF SHADOW INSURANCE`,
        `Policy: #${currentPolicy.id}`,
        `Named Insured: ${currentPolicy.holder}`,
        `Cast Length: ${currentPolicy.length}`,
        `Risk Class: ${currentPolicy.risk}`,
        `Monthly Premium: ${currentPolicy.premium} (Imaginary USD)`,
        `Covered Perils: ${currentPolicy.coverage}`
      ].join("\n");
      navigator.clipboard?.writeText(summary).then(() => {
        showToast("Policy summary copied to clipboard.");
      }).catch(() => {
        showToast("Could not access clipboard.");
      });
    });
  }

  /* ---------- HIGH-RES CERTIFICATE PNG GENERATOR ---------- */
  const downloadBtn = $("#downloadBtn");
  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      if (!currentPolicy) return;
      const p = currentPolicy;
      const W = 1600;
      const H = 1040;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");

      // Archival parchment background
      ctx.fillStyle = "#f6f1e4";
      ctx.fillRect(0, 0, W, H);

      // Outer & inner brass borders
      ctx.strokeStyle = "#b38b45";
      ctx.lineWidth = 4;
      ctx.strokeRect(44, 44, W - 88, H - 88);

      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = "rgba(179, 139, 69, 0.55)";
      ctx.lineWidth = 2;
      ctx.strokeRect(64, 64, W - 128, H - 128);
      ctx.setLineDash([]);

      // Seal
      ctx.save();
      ctx.translate(W / 2, 148);
      ctx.strokeStyle = "#8c6626";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#8c6626";
      ctx.beginPath();
      ctx.arc(0, 0, 28, -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      ctx.restore();

      // Header text
      ctx.textAlign = "center";
      ctx.fillStyle = "#8c6626";
      ctx.font = "600 18px monospace";
      ctx.fillText("UMBRA MUTUAL  ·  SHADOW UNDERWRITING DIVISION", W / 2, 224);

      ctx.fillStyle = "#141412";
      ctx.font = "400 54px Georgia, serif";
      ctx.fillText("Certificate of Shadow Insurance", W / 2, 290);

      ctx.fillStyle = "#5e5a50";
      ctx.font = "500 20px monospace";
      ctx.fillText(`POLICY #${p.id}`, W / 2, 332);

      // Ledger rows
      const rows = [
        ["Named Insured", p.holder],
        ["Insured Cast Length", p.length],
        ["Risk Classification", p.risk],
        ["Monthly Premium", p.premium],
        ["Covered Perils", p.coverage],
        ["Standard Exclusions", p.exclusions],
        ["Endorsements", p.riders]
      ];

      let y = 415;
      rows.forEach(([label, value]) => {
        ctx.textAlign = "left";
        ctx.fillStyle = "#5e5a50";
        ctx.font = "500 21px sans-serif";
        ctx.fillText(label, 140, y);

        ctx.textAlign = "right";
        ctx.fillStyle = "#141412";
        ctx.font = "600 21px sans-serif";
        const maxChars = 54;
        const valStr = value.length > maxChars ? value.slice(0, maxChars - 1) + "…" : value;
        ctx.fillText(valStr, W - 140, y);

        ctx.strokeStyle = "#d4cbb8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(140, y + 18);
        ctx.lineTo(W - 140, y + 18);
        ctx.stroke();

        y += 66;
      });

      // Footer signature & legal
      ctx.textAlign = "left";
      ctx.fillStyle = "#141412";
      ctx.font = "italic 34px Georgia, serif";
      ctx.fillText("E. Penumbra", 140, H - 118);
      ctx.fillStyle = "#5e5a50";
      ctx.font = "600 14px monospace";
      ctx.fillText("CHIEF SHADOW ACTUARY", 140, H - 92);

      ctx.textAlign = "right";
      ctx.fillStyle = "#5e5a50";
      ctx.font = "400 17px sans-serif";
      ctx.fillText("Legally meaningless · Emotionally priceless · © Umbra Mutual (fictional)", W - 140, H - 98);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `umbra-shadow-policy-${p.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("High-res certificate PNG downloaded.");
    });
  }

  /* ---------- SHADOW INDEX (SVG SPARKLINE) ---------- */
  (function initMarket() {
    const priceEl = $("#mktPrice");
    const chgEl = $("#mktChg");
    const worthEl = $("#mktWorth");
    const heightEl = $("#mktHeight");
    const heightValEl = $("#mktHeightVal");
    const vibeEl = $("#mktVibe");
    const sparkLine = $("#sparkLine");
    const sparkArea = $("#sparkArea");
    const chartWrap = $(".market-chart-wrap");
    const topMarket = $("#topMarket");
    if (!priceEl) return;

    let price = 1420.5;
    const basePrice = 1337.0;
    const hist = Array.from({ length: 28 }, (_, i) => 1360 + Math.sin(i * 0.4) * 45 + (Math.random() - 0.5) * 35);
    const multMap = { loyal: 1.0, moody: 0.7, chaotic: 1.6, avoidant: 0.4 };

    function computeWorth() {
      const h = Number(heightEl.value) || 175;
      const mult = multMap[vibeEl.value] || 1.0;
      const worth = h * h * 0.88 * mult * (price / basePrice);
      worthEl.textContent = "$" + Math.round(worth).toLocaleString();
    }

    function drawSvgSpark() {
      if (!sparkLine || !sparkArea) return;
      const W = 600;
      const H = 120;
      const min = Math.min(...hist);
      const max = Math.max(...hist);
      const range = max - min || 1;

      const pts = hist.map((v, i) => {
        const x = (i / (hist.length - 1)) * W;
        const y = H - 12 - ((v - min) / range) * (H - 24);
        return [x.toFixed(1), y.toFixed(1)];
      });

      const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
      const areaD = `${lineD} L${W},${H} L0,${H} Z`;
      sparkLine.setAttribute("d", lineD);
      sparkArea.setAttribute("d", areaD);
    }

    function tick() {
      price = Math.max(200, price + (Math.random() - 0.48) * 26);
      const deltaPct = ((price - basePrice) / basePrice) * 100;
      const formatted = "$" + price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      priceEl.textContent = formatted;
      if (topMarket) topMarket.textContent = formatted;

      const isUp = deltaPct >= 0;
      chgEl.textContent = `${isUp ? "+" : ""}${deltaPct.toFixed(1)}%`;
      chgEl.className = `market-delta ${isUp ? "is-up" : "is-down"}`;
      if (chartWrap) chartWrap.classList.toggle("is-down", !isUp);

      hist.push(price);
      if (hist.length > 28) hist.shift();
      drawSvgSpark();
      computeWorth();
    }

    heightEl.addEventListener("input", () => {
      heightValEl.textContent = heightEl.value;
      computeWorth();
    });
    vibeEl.addEventListener("change", computeWorth);

    drawSvgSpark();
    tick();
    setInterval(tick, 1800);
  })();

  /* ---------- CLAIMS ADJUDICATION ---------- */
  const claimBtn = $("#claimBtn");
  const claimEmpty = $("#claimEmpty");
  const claimFilled = $("#claimFilled");
  const verdictStamp = $("#verdictStamp");
  const verdictRef = $("#verdictRef");
  const claimResult = $("#claimResult");
  const verdictSub = $("#verdictSub");

  const CLAIMS = {
    noon: {
      approved: false,
      text: "Claim denied. Your shadow did not abandon you; it was compressed directly beneath your footwear due to overhead solar geometry.",
      remedy: "Remedy: Wait approximately 18 minutes for Earth's rotation to restore silhouette."
    },
    night: {
      approved: true,
      text: "Claim APPROVED under the 1894 Night-Time Departure Loophole. Your payout has been wired in Imaginary USD.",
      remedy: "Remedy: Spend your imaginary settlement nowhere. Congratulations."
    },
    stolen: {
      approved: false,
      text: "Claim denied. Shadows are non-transferable optical projections and cannot be appropriated by taller pedestrians.",
      remedy: "Remedy: Step two paces to the left of the alleged perpetrator."
    },
    rude: {
      approved: false,
      text: "Claim denied. Posture-related discrepancies are strictly excluded under Clause 4b (Unflattering Angles).",
      remedy: "Remedy: Avoid low-angle streetlamps after sunset."
    },
    stepped: {
      approved: false,
      text: "Claim denied. Two-dimensional projections have zero nerve endings and sustained no measurable structural damage.",
      remedy: "Remedy: Accept a complimentary virtual lollipop."
    }
  };

  if (claimBtn) {
    claimBtn.addEventListener("click", () => {
      const type = $("#claimType").value;
      const res = CLAIMS[type] || CLAIMS.noon;
      const refId = "CLM-" + Math.floor(1000 + Math.random() * 9000);

      claimEmpty.hidden = true;
      claimFilled.hidden = false;
      verdictStamp.textContent = res.approved ? "APPROVED" : "DENIED";
      verdictStamp.className = `verdict-stamp ${res.approved ? "is-approved" : ""}`;
      verdictRef.textContent = `CLAIM #${refId}`;
      claimResult.textContent = res.text;
      verdictSub.textContent = res.remedy;
    });
  }

  /* ---------- INIT ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  updateLivePreview();
  renderActuarial("sunny");
})();
