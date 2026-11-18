const { chromium } = require('playwright');
const path = require('path');

const pagesToCapture = [
  { tab: 'phase2a', name: 'Phase 2A — Baseline Recovery', file: 'desktop_page_1_phase2a.png' },
  { tab: 'phase2b', name: 'Phase 2B — LLL vs. BKZ', file: 'desktop_page_2_phase2b.png' },
  { tab: 'external', name: 'External Benchmarks', file: 'desktop_page_3_external.png' },
  { tab: 'noisy', name: 'Noisy Timing Leakage', file: 'desktop_page_4_noisy.png' },
  { tab: 'live', name: 'Live Demonstration', file: 'desktop_page_5_live.png' },
  { tab: 'pipeline', name: 'Attack Pipeline', file: 'desktop_page_6_pipeline.png' },
  { tab: 'limitations', name: 'Methods & Limitations', file: 'desktop_page_7_limitations.png' }
];

async function captureAll() {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('Navigating to root http://localhost:5173 ...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });

  for (const item of pagesToCapture) {
    console.log(`Navigating to tab: ${item.tab} (${item.name}) ...`);
    const btn = page.locator(`button[data-tab="${item.tab}"], button:has-text("${item.name}")`);
    if (await btn.count() > 0) {
      await btn.first().click();
    } else {
      console.log(`Trying fallback click for ${item.tab}...`);
      await page.evaluate((t) => {
        const buttons = Array.from(document.querySelectorAll('button'));
        const target = buttons.find(b => b.textContent && b.textContent.includes(t));
        if (target) target.click();
      }, item.name);
    }

    await page.waitForTimeout(1200);
    const filePath = path.join('reports/figures', item.file);
    await page.screenshot({ path: filePath, fullPage: false });
    console.log(`Saved screenshot: ${filePath}`);
  }

  await browser.close();
  console.log('All 7 inner research pages captured successfully!');
}

captureAll().catch(err => {
  console.error('Capture failed:', err);
  process.exit(1);
});
