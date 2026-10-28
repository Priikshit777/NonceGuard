const { chromium } = require('playwright');
const path = require('path');

const OUT_DIR = path.resolve(__dirname, '../screenshots');

async function run() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

  console.log('Capturing clean mobile 390x844 screenshots...');
  await page.goto('http://127.0.0.1:8001', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.loading-state-card', { state: 'detached', timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(600);

  // Initial overview
  await page.screenshot({ path: path.join(OUT_DIR, 'overview_initial_390x844_light.png') });
  await page.screenshot({ path: path.join(OUT_DIR, 'overview_full_390x844_light.png'), fullPage: true });

  // Mobile drawer open
  await page.click('button.hamburger-btn');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT_DIR, 'mobile_drawer_390x844.png') });

  // Navigate to Baseline
  await page.click('button[data-section="phase2a"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT_DIR, 'baseline_390x844_light.png'), fullPage: true });

  // Navigate to Demo
  await page.click('button.hamburger-btn');
  await page.waitForTimeout(300);
  await page.click('button[data-section="demo"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT_DIR, 'demo_idle_390x844_light.png') });

  // Toggle Dark Theme on mobile
  await page.click('button.theme-toggle-btn-compact');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT_DIR, 'overview_initial_390x844_dark.png') });

  await browser.close();
  console.log('✓ Clean mobile screenshots captured.');
}

run().catch(err => {
  console.error('Error in clean mobile capture:', err);
  process.exit(1);
});
