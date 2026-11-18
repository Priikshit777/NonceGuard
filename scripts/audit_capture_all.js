const { chromium } = require('playwright');
const path = require('path');

const sections = [
  { hash: 'overview', name: 'Overview', id: '01_overview' },
  { hash: 'phase2a', name: 'Phase 2A Baseline Grid', id: '02_phase2a' },
  { hash: 'phase2b', name: 'Phase 2B LLL vs BKZ', id: '03_phase2b' },
  { hash: 'replication', name: 'External Benchmarks', id: '04_external_benchmarks' },
  { hash: 'noisy-leakage', name: 'Noisy Timing Leakage', id: '05_noisy_leakage' },
  { hash: 'demo', name: 'Live Demonstration', id: '06_live_demo' },
  { hash: 'pipeline', name: 'Attack Pipeline', id: '07_attack_pipeline' },
  { hash: 'limitations', name: 'Methods & Limitations', id: '08_methods_limitations' }
];

async function run() {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true
  });

  const outDir = path.join(__dirname, '..', 'reports', 'figures', 'audit');

  // 1. Desktop
  console.log('Capturing Desktop screenshots (1440x900)...');
  const desktopContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const desktopPage = await desktopContext.newPage();

  for (const s of sections) {
    const url = `http://127.0.0.1:5173/#${s.hash}`;
    console.log(`[Desktop] Navigating to ${url}...`);
    await desktopPage.goto(url, { waitUntil: 'networkidle' });
    await desktopPage.waitForTimeout(1000);

    const vpFile = path.join(outDir, `desktop_vp_${s.id}.png`);
    const fpFile = path.join(outDir, `desktop_full_${s.id}.png`);

    await desktopPage.screenshot({ path: vpFile, fullPage: false });
    await desktopPage.screenshot({ path: fpFile, fullPage: true });
    console.log(`Saved: ${vpFile} and ${fpFile}`);
  }
  await desktopContext.close();

  // 2. Mobile
  console.log('Capturing Mobile screenshots (390x844)...');
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true
  });
  const mobilePage = await mobileContext.newPage();

  for (const s of sections) {
    const url = `http://127.0.0.1:5173/#${s.hash}`;
    console.log(`[Mobile] Navigating to ${url}...`);
    await mobilePage.goto(url, { waitUntil: 'networkidle' });
    await mobilePage.waitForTimeout(1000);

    const vpFile = path.join(outDir, `mobile_vp_${s.id}.png`);
    const fpFile = path.join(outDir, `mobile_full_${s.id}.png`);

    await mobilePage.screenshot({ path: vpFile, fullPage: false });
    await mobilePage.screenshot({ path: fpFile, fullPage: true });
    console.log(`Saved: ${vpFile} and ${fpFile}`);
  }
  await mobileContext.close();

  await browser.close();
  console.log('Finished capturing all 32 screenshots!');
}

run().catch(err => {
  console.error('Capture failed:', err);
  process.exit(1);
});

