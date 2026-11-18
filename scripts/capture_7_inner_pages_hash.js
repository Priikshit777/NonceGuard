const { chromium } = require('playwright');
const path = require('path');

const sections = [
  { hash: 'phase2a', name: 'Phase 2A — Baseline Recovery', file: 'desktop_page_1_phase2a.png' },
  { hash: 'phase2b', name: 'Phase 2B — LLL vs. BKZ', file: 'desktop_page_2_phase2b.png' },
  { hash: 'replication', name: 'External Benchmarks', file: 'desktop_page_3_external.png' },
  { hash: 'noisy-leakage', name: 'Noisy Timing Leakage', file: 'desktop_page_4_noisy.png' },
  { hash: 'demo', name: 'Live Demonstration', file: 'desktop_page_5_live.png' },
  { hash: 'pipeline', name: 'Attack Pipeline', file: 'desktop_page_6_pipeline.png' },
  { hash: 'limitations', name: 'Methods & Limitations', file: 'desktop_page_7_limitations.png' }
];

async function capture() {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  for (const s of sections) {
    const url = `http://localhost:5173/#${s.hash}`;
    console.log(`Navigating to ${url} (${s.name}) ...`);
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const outPath = path.join('reports/figures', s.file);
    await page.screenshot({ path: outPath, fullPage: false });
    console.log(`Saved screenshot to ${outPath}`);
  }

  await browser.close();
  console.log('Finished capturing all 7 inner pages via hash routing.');
}

capture().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
