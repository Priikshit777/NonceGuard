/**
 * NonceGuard Research Showcase Interactive Logic
 * Renders CSV-backed charts and tables with dark-mode cryptography aesthetics.
 */

document.addEventListener("DOMContentLoaded", async () => {
  let data = window.NONCEGUARD_DATA;
  if (!data) {
    try {
      const resp = await fetch("data.json");
      data = await resp.json();
    } catch (e) {
      console.error("Could not load data.json:", e);
      return;
    }
  }

  initOverview(data);
  initPhase2AHeatmap(data);
  initLatticeIntelligence(data);
  initBKZPilot(data);
  initReplicationTable(data);
  setupScrollSpy();
});

// Configure Chart.js global dark theme defaults
Chart.defaults.color = "#94a3b8";
Chart.defaults.font.family = "'Inter', -apple-system, sans-serif";
Chart.defaults.plugins.tooltip.backgroundColor = "rgba(15, 23, 42, 0.95)";
Chart.defaults.plugins.tooltip.titleColor = "#f8fafc";
Chart.defaults.plugins.tooltip.bodyColor = "#cbd5e1";
Chart.defaults.plugins.tooltip.borderColor = "#334155";
Chart.defaults.plugins.tooltip.borderWidth = 1;
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.cornerRadius = 6;

let charts = {};

/* ==========================================================================
   Section 1: Overview
   ========================================================================== */
function initOverview(data) {
  const p2a = data.phase2a;
  const p2b = data.phase2b_pilot;
  
  const elTotal = document.getElementById("val-p2a-total");
  const elSucc = document.getElementById("val-p2a-succ");
  const elRuns = document.getElementById("val-p2b-runs");
  const elPaired = document.getElementById("val-p2b-paired");

  if (elTotal) elTotal.textContent = p2a.total_runs;
  if (elSucc) elSucc.textContent = `${p2a.total_successes} Verified Recoveries (${(p2a.overall_rate * 100).toFixed(1)}%)`;
  if (elRuns) elRuns.textContent = p2b.total_reduction_runs;
  if (elPaired) elPaired.textContent = `${p2b.paired_instance_count} Paired Instances (3 Algorithms)`;
}

/* ==========================================================================
   Section 2: Phase 2A Heatmap
   ========================================================================== */
function initPhase2AHeatmap(data) {
  const table = document.getElementById("phase2a-heatmap-table");
  if (!table) return;

  const bitsList = [8, 6, 5, 4, 3]; // Order descending for natural matrix viewing
  const sigsList = [10, 20, 30, 40, 50];
  const grid = data.phase2a.grid;

  // Header row
  let html = `<thead><tr><th>Bits (l) \\ Sigs (m)</th>`;
  sigsList.forEach(m => {
    html += `<th>m = ${m}<br><span style="font-size:0.7rem;color:var(--text-dim);">D = ${m+2}</span></th>`;
  });
  html += `</tr></thead><tbody>`;

  bitsList.forEach(l => {
    html += `<tr><th style="text-align:left;padding-left:1rem;">l = ${l} bits</th>`;
    sigsList.forEach(m => {
      const cell = grid[l]?.[m] || { successes: 0, total: 10, rate: 0, mean_runtime: 0 };
      const rate = cell.rate;
      const s = cell.successes;
      const tot = cell.total;
      
      // Calculate background color based on rate
      let bgStyle = "";
      if (rate === 0) {
        bgStyle = "background-color: #141c2e; color: #64748b;";
      } else if (rate <= 0.3) {
        bgStyle = "background-color: rgba(99, 102, 241, 0.45); color: #e0e7ff; border-color: rgba(99, 102, 241, 0.7);";
      } else if (rate <= 0.7) {
        bgStyle = "background-color: rgba(14, 165, 233, 0.6); color: #fff; border-color: rgba(14, 165, 233, 0.9);";
      } else {
        bgStyle = "background-color: rgba(16, 185, 129, 0.75); color: #fff; border-color: #10b981; box-shadow: 0 0 10px rgba(16,185,129,0.25);";
      }

      html += `<td class="heatmap-cell" style="${bgStyle}" onclick="inspectCell(${l}, ${m})" onmouseenter="inspectCell(${l}, ${m})">
        <div class="cell-rate">${(rate * 100).toFixed(0)}%</div>
        <div class="cell-count">${s}/${tot} rec</div>
      </td>`;
    });
    html += `</tr>`;
  });

  html += `</tbody>`;
  table.innerHTML = html;
}

window.inspectCell = function(l, m) {
  const data = window.NONCEGUARD_DATA;
  if (!data) return;

  const cell = data.phase2a.grid[l]?.[m];
  if (!cell) return;

  const dim = m + 2;
  const bitsTotal = m * l;
  const rho = (bitsTotal / 256.0).toFixed(2);
  const ratePct = (cell.rate * 100).toFixed(1);

  // Mean gap approximation from analytical model
  let gapApprox = "";
  if (l === 8 && m >= 40) gapApprox = "+1.1 to +2.4 bits (Surplus margin)";
  else if (l === 6 && m === 50) gapApprox = "+0.47 bits (Borderline threshold)";
  else if (bitsTotal < 256) gapApprox = `Negative (Under-determined: ${bitsTotal} < 256 bits)`;
  else gapApprox = "Negative or marginal gap under LLL 1.02^D penalty";

  let interp = "";
  if (cell.rate === 1.0) {
    interp = "<span style='color:var(--accent-emerald);font-weight:600;'>Full Empirical Saturation:</span> LLL consistently isolates the planted target vector across all 10 independent trials.";
  } else if (cell.rate > 0) {
    interp = "<span style='color:var(--accent-cyan);font-weight:600;'>Borderline Recovery Zone:</span> Target vector is slightly shorter than Gaussian Heuristic, but LLL's approximation factor successfully recovers it in only a subset of instances.";
  } else {
    interp = "<span style='color:var(--accent-rose);font-weight:600;'>Sub-Threshold Extinction:</span> Target vector norm exceeds expected shortest vector or lacks sufficient margin; LLL returns unrelated shorter vectors in all 10 trials.";
  }

  const inspector = document.getElementById("inspector-content");
  if (inspector) {
    inspector.innerHTML = `
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; margin-bottom: 0.75rem;">
        <div><strong>Parameters:</strong> <span style="font-family:var(--font-mono);color:var(--accent-cyan);">l=${l} bits, m=${m} sigs</span></div>
        <div><strong>Lattice Dimension:</strong> <span style="font-family:var(--font-mono);">D = ${dim}</span></div>
        <div><strong>Acquired Leakage:</strong> <span style="font-family:var(--font-mono);">${bitsTotal} bits (&rho;=${rho})</span></div>
        <div><strong>Success Rate:</strong> <span style="font-family:var(--font-mono);color:#fff;">${cell.successes}/${cell.total} (${ratePct}%)</span></div>
        <div><strong>Mean Runtime:</strong> <span style="font-family:var(--font-mono);">${cell.mean_runtime.toFixed(3)}s</span></div>
        <div><strong>Gaussian Gap:</strong> <span style="font-family:var(--font-mono);font-size:0.8rem;">${gapApprox}</span></div>
      </div>
      <div style="font-size:0.85rem;line-height:1.5;">${interp}</div>
    `;
  }
};

/* ==========================================================================
   Section 3: Lattice Intelligence Charts
   ========================================================================== */
function initLatticeIntelligence(data) {
  const points = data.lattice_intelligence.points;

  // Chart 1: Success vs Margin
  const ctxMargin = document.getElementById("chart-margin");
  if (ctxMargin) {
    const successPoints = points.filter(p => p.success).map(p => ({ x: p.margin, y: 1 }));
    const failPoints = points.filter(p => !p.success).map(p => ({ x: p.margin, y: 0 }));

    // Generate logistic curve points
    const minM = Math.min(...points.map(p => p.margin));
    const maxM = Math.max(...points.map(p => p.margin));
    const curvePoints = [];
    for (let x = -5.0; x <= 3.5; x += 0.1) {
      const logit = 12.1303 + 18.7720 * x;
      const prob = 1.0 / (1.0 + Math.exp(-logit));
      curvePoints.push({ x: Number(x.toFixed(2)), y: Number(prob.toFixed(4)) });
    }

    charts.margin = new Chart(ctxMargin, {
      type: "scatter",
      data: {
        datasets: [
          {
            label: "Failure Instances (N=" + failPoints.length + ")",
            data: failPoints,
            backgroundColor: "rgba(239, 68, 68, 0.4)",
            borderColor: "rgba(239, 68, 68, 0.8)",
            pointRadius: 4,
            pointHoverRadius: 6
          },
          {
            label: "Success Instances (N=" + successPoints.length + ")",
            data: successPoints,
            backgroundColor: "rgba(16, 185, 129, 0.6)",
            borderColor: "rgba(16, 185, 129, 1.0)",
            pointRadius: 4,
            pointHoverRadius: 6
          },
          {
            label: "Fitted Logistic Model P(succ | margin)",
            data: curvePoints,
            type: "line",
            borderColor: "#38bdf8",
            borderWidth: 2.5,
            pointRadius: 0,
            fill: false,
            tension: 0.3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: { display: true, text: "LLL Approximation Margin: [log2(GH) - log2(||v||)] - log2(1.02) · D (bits)" },
            grid: { color: "rgba(51, 65, 85, 0.4)" }
          },
          y: {
            title: { display: true, text: "Probability of Key Recovery" },
            min: -0.05,
            max: 1.05,
            ticks: { stepSize: 0.2 },
            grid: { color: "rgba(51, 65, 85, 0.4)" }
          }
        },
        plugins: {
          legend: { position: "top" }
        }
      }
    });
  }

  // Chart 2: Success vs Rho
  const ctxRho = document.getElementById("chart-rho");
  if (ctxRho) {
    const bitLengths = [8, 6, 5, 4, 3];
    const datasets = [];
    const colors = { 8: "#10b981", 6: "#38bdf8", 5: "#f59e0b", 4: "#f43f5e", 3: "#8b5cf6" };

    bitLengths.forEach(l => {
      const sub = points.filter(p => p.l === l);
      const groups = {};
      sub.forEach(p => {
        const k = p.rho.toFixed(2);
        if (!groups[k]) groups[k] = { succ: 0, tot: 0 };
        groups[k].tot += 1;
        if (p.success) groups[k].succ += 1;
      });

      const lineData = Object.keys(groups).sort((a,b) => Number(a)-Number(b)).map(k => ({
        x: Number(k),
        y: groups[k].succ / groups[k].tot
      }));

      datasets.push({
        label: `l = ${l} bits`,
        data: lineData,
        borderColor: colors[l],
        backgroundColor: colors[l],
        pointRadius: 5,
        borderWidth: 2,
        tension: 0.1,
        fill: false
      });
    });

    charts.rho = new Chart(ctxRho, {
      type: "line",
      data: { datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: "linear",
            title: { display: true, text: "Normalized Leakage Load: ρ = (m · l) / 256" },
            grid: { color: "rgba(51, 65, 85, 0.4)" }
          },
          y: {
            title: { display: true, text: "Empirical Recovery Rate" },
            min: -0.05,
            max: 1.05,
            grid: { color: "rgba(51, 65, 85, 0.4)" }
          }
        },
        plugins: {
          legend: { position: "top" }
        }
      }
    });
  }

  // Chart 3: Gap Rug Plot
  const ctxGap = document.getElementById("chart-gap");
  if (ctxGap) {
    const successGaps = points.filter(p => p.success).map(p => ({ x: p.gap, y: 1 }));
    const failGaps = points.filter(p => !p.success).map(p => ({ x: p.gap, y: 0 }));

    charts.gap = new Chart(ctxGap, {
      type: "scatter",
      data: {
        datasets: [
          {
            label: "Failures (N=" + failGaps.length + ")",
            data: failGaps,
            backgroundColor: "rgba(239, 68, 68, 0.45)",
            pointRadius: 4
          },
          {
            label: "Successes (N=" + successGaps.length + ")",
            data: successGaps,
            backgroundColor: "rgba(16, 185, 129, 0.7)",
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: { display: true, text: "Gaussian Heuristic Gap: log2(GH) - log2(||v||) (bits)" },
            grid: { color: "rgba(51, 65, 85, 0.4)" }
          },
          y: {
            title: { display: true, text: "Recovery Outcome" },
            min: -0.2,
            max: 1.2,
            ticks: {
              stepSize: 1,
              callback: v => v === 0 ? "Failure (0)" : v === 1 ? "Success (1)" : ""
            },
            grid: { color: "rgba(51, 65, 85, 0.4)" }
          }
        },
        plugins: {
          legend: { position: "top" }
        }
      }
    });
  }
}

window.switchIntelTab = function(tabId) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));

  const targetTab = document.getElementById(tabId);
  if (targetTab) targetTab.classList.add("active");

  const btn = Array.from(document.querySelectorAll(".tab-btn")).find(b => b.getAttribute("onclick")?.includes(tabId));
  if (btn) btn.classList.add("active");

  // Re-render chart size if needed
  if (tabId === "tab-margin" && charts.margin) charts.margin.resize();
  if (tabId === "tab-rho" && charts.rho) charts.rho.resize();
  if (tabId === "tab-gap" && charts.gap) charts.gap.resize();
};

/* ==========================================================================
   Section 4: BKZ Pilot Comparison
   ========================================================================== */
function initBKZPilot(data) {
  const summaryRows = data.phase2b_pilot.summary_table;
  const paired = data.phase2b_pilot.paired_outcomes;

  const elBoth = document.getElementById("paired-both");
  const elOnlyBKZ = document.getElementById("paired-only-bkz");
  const elOnlyLLL = document.getElementById("paired-only-lll");
  const elNeither = document.getElementById("paired-neither");

  if (elBoth) elBoth.textContent = paired.both;
  if (elOnlyBKZ) elOnlyBKZ.textContent = `+${paired.only_bkz20}`;
  if (elOnlyLLL) elOnlyLLL.textContent = paired.only_lll;
  if (elNeither) elNeither.textContent = paired.neither;

  // Group summary data by cell
  const cellMap = {};
  summaryRows.forEach(r => {
    const key = `(${r.l},${r.m})`;
    if (!cellMap[key]) {
      cellMap[key] = { l: r.l, m: r.m, dim: r.dim, gap: r.mean_gap, LLL: 0, "BKZ-10": 0, "BKZ-20": 0, runtimes: {} };
    }
    cellMap[key][r.algorithm] = Number(r.success_rate);
    cellMap[key].runtimes[r.algorithm] = Number(r.median_runtime_s);
  });

  const cellsOrder = ["(8,50)", "(8,36)", "(6,56)", "(6,52)", "(6,47)", "(5,82)", "(5,67)", "(4,90)"];
  const labels = cellsOrder.filter(k => cellMap[k]);

  const lllData = labels.map(k => cellMap[k].LLL * 100);
  const bkz10Data = labels.map(k => cellMap[k]["BKZ-10"] * 100);
  const bkz20Data = labels.map(k => cellMap[k]["BKZ-20"] * 100);

  const ctxBKZ = document.getElementById("chart-bkz-comparison");
  if (ctxBKZ) {
    charts.bkz = new Chart(ctxBKZ, {
      type: "bar",
      data: {
        labels: labels.map(k => `${k}\n(D=${cellMap[k].dim})`),
        datasets: [
          {
            label: "Standard LLL",
            data: lllData,
            backgroundColor: "#38bdf8",
            borderWidth: 0,
            borderRadius: 4
          },
          {
            label: "BKZ-10 (β=10)",
            data: bkz10Data,
            backgroundColor: "#f59e0b",
            borderWidth: 0,
            borderRadius: 4
          },
          {
            label: "BKZ-20 (β=20)",
            data: bkz20Data,
            backgroundColor: "#10b981",
            borderWidth: 0,
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: { display: true, text: "Parameter Cell (l, m) and Dimension D" },
            grid: { display: false }
          },
          y: {
            title: { display: true, text: "Recovery Rate (%)" },
            min: 0,
            max: 105,
            ticks: { stepSize: 20 },
            grid: { color: "rgba(51, 65, 85, 0.4)" }
          }
        },
        plugins: {
          legend: { position: "top" }
        }
      }
    });
  }

  // Populate Table
  const tbody = document.querySelector("#bkz-summary-table tbody");
  if (tbody) {
    let tbodyHtml = "";
    labels.forEach(k => {
      const c = cellMap[k];
      const gapVal = Number(c.gap);
      const gapStr = gapVal >= 0 ? `+${gapVal.toFixed(2)}` : gapVal.toFixed(2);
      const rtLLL = c.runtimes.LLL !== undefined ? `${c.runtimes.LLL.toFixed(2)}s` : "-";
      const rtB10 = c.runtimes["BKZ-10"] !== undefined ? `${c.runtimes["BKZ-10"].toFixed(2)}s` : "-";
      const rtB20 = c.runtimes["BKZ-20"] !== undefined ? `${c.runtimes["BKZ-20"].toFixed(2)}s` : "-";

      tbodyHtml += `
        <tr>
          <td style="font-weight:600;color:#fff;">${k} ${k === "(8,50)" ? "<span style='color:var(--accent-amber);font-size:0.75rem;'>[Control]</span>" : ""}</td>
          <td>${c.dim}</td>
          <td style="color:${gapVal >= 0 ? 'var(--accent-cyan)' : 'var(--accent-rose)'};">${gapStr} bits</td>
          <td>${(c.LLL * 100).toFixed(0)}%</td>
          <td>${(c["BKZ-10"] * 100).toFixed(0)}%</td>
          <td style="font-weight:700;color:${c["BKZ-20"] > c.LLL ? 'var(--accent-emerald)' : '#fff'};">${(c["BKZ-20"] * 100).toFixed(0)}%</td>
          <td style="color:var(--text-muted);font-size:0.8rem;">${rtLLL} / ${rtB10} / ${rtB20}</td>
        </tr>
      `;
    });
    tbody.innerHTML = tbodyHtml;
  }
}

/* ==========================================================================
   Section 5: External Replication Table
   ========================================================================== */
function initReplicationTable(data) {
  const summary = data.external_replication.summary;
  const tbody = document.querySelector("#replication-table tbody");
  if (!tbody) return;

  let html = "";
  summary.forEach(r => {
    const measuredPct = (r.rate * 100).toFixed(1);
    const ciStr = `[${(r.ci_lower * 100).toFixed(1)}%, ${(r.ci_upper * 100).toFixed(1)}%]`;
    html += `
      <tr>
        <td style="font-weight:600;color:#fff;">l${r.l}_m${r.m}</td>
        <td>${r.nonce_bits} bits</td>
        <td>(${r.l}, ${r.m})</td>
        <td style="color:var(--accent-cyan);font-weight:700;">${r.dim}</td>
        <td style="color:var(--text-dim);">${r.bh_dim}</td>
        <td style="color:#f1f5f9;font-weight:600;">${r.bh_published_rate}</td>
        <td style="color:var(--accent-emerald);font-weight:700;">${r.successes}/${r.total} (${measuredPct}%)</td>
        <td style="color:var(--text-muted);">${ciStr}</td>
        <td style="color:var(--text-dim);">${r.mean_runtime.toFixed(4)}s</td>
      </tr>
    `;
  });
  tbody.innerHTML = html;
}

/* ==========================================================================
   Section 6: Demo Command Copying & Scroll Spy
   ========================================================================== */
window.copyDemoCmd = function() {
  const text = document.getElementById("demo-cmd-text")?.textContent;
  if (!text) return;

  navigator.clipboard.writeText(text).then(() => {
    const btn = document.querySelector(".copy-btn");
    if (btn) {
      const orig = btn.textContent;
      btn.textContent = "Copied!";
      btn.style.borderColor = "var(--accent-emerald)";
      btn.style.color = "var(--accent-emerald)";
      setTimeout(() => {
        btn.textContent = orig;
        btn.style.borderColor = "";
        btn.style.color = "";
      }, 2000);
    }
  });
};

function setupScrollSpy() {
  const navLinks = document.querySelectorAll("nav.main-nav a");
  const sections = document.querySelectorAll("section.dashboard-section");

  window.addEventListener("scroll", () => {
    let current = "";
    sections.forEach(s => {
      const top = s.offsetTop - 120;
      if (window.scrollY >= top) {
        current = s.getAttribute("id");
      }
    });

    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${current}`) {
        link.classList.add("active");
      }
    });
  });
}
