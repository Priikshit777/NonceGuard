const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function run() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    consoleErrors.push(err.toString());
  });

  console.log('1. Navigating to http://127.0.0.1:5173...');
  await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });

  // 1. Title and header
  const title = await page.title();
  console.log(`Page title: "${title}"`);
  if (!title.includes('NonceGuard')) {
    throw new Error(`Unexpected title: ${title}`);
  }

  // 2. Check signal strip
  const metricValues = await page.$$eval('.metric-value', els => els.map(e => e.textContent.trim()));
  console.log('Signal strip metrics:', metricValues);

  // 3. Test Research Tabs
  console.log('Testing Research Tabs...');
  const researchTabs = ['Phase 2A', 'Phase 2B', 'Benchmarks', 'Noisy timing'];
  for (const tabName of researchTabs) {
    const tabBtn = page.locator(`button[role="tab"]:has-text("${tabName}")`);
    await tabBtn.click();
    await page.waitForTimeout(300);
    console.log(`- Clicked tab: ${tabName}`);
  }

  // Back to Phase 2A and click a cell
  await page.locator('button[role="tab"]:has-text("Phase 2A")').click();
  const cells = page.locator('.heat-cell');
  const cellCount = await cells.count();
  console.log(`Phase 2A grid cell count: ${cellCount}`);
  if (cellCount !== 25) {
    console.warn(`Warning: Expected 25 cells in 5x5 grid, got ${cellCount}`);
  }

  // 4. Test Live Lab interaction
  console.log('Testing Live Lab Case 1 execution...');
  const labSection = page.locator('#live-lab');
  await labSection.scrollIntoViewIfNeeded();

  // Preset 1 is default
  const runBtn = page.locator('button:has-text("Run backend")');
  await runBtn.click();
  console.log('Clicked Run backend for Case 1, waiting for result...');

  // Wait for result grid
  await page.waitForSelector('.result-grid', { timeout: 15000 });
  const resultGridText = await page.locator('.result-grid').innerText();
  console.log('Case 1 Telemetry:\n', resultGridText);

  // Test Case 2
  console.log('Testing Live Lab Case 2 execution...');
  const case2Btn = page.locator('button.preset-option:has-text("Case 2")');
  await case2Btn.click();
  await page.waitForTimeout(200);

  const runBtn2 = page.locator('button:has-text("Run backend")');
  await runBtn2.click();
  console.log('Clicked Run backend for Case 2, waiting for result...');

  await page.waitForTimeout(2000);
  const resultGridText2 = await page.locator('.result-grid').innerText();
  console.log('Case 2 Telemetry:\n', resultGridText2);

  // Capture Desktop Screenshot
  const desktopPath = path.join(__dirname, '../reports/screenshots/desktop-manus-integrated.png');
  await page.screenshot({ path: desktopPath, fullPage: true });
  console.log(`Desktop screenshot saved: ${desktopPath}`);

  // Capture Mobile Screenshot
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'networkidle' });
  const mobilePath = path.join(__dirname, '../reports/screenshots/mobile-manus-integrated.png');
  await page.screenshot({ path: mobilePath, fullPage: true });
  console.log(`Mobile screenshot saved: ${mobilePath}`);

  if (consoleErrors.length > 0) {
    console.log('Console errors encountered:', consoleErrors);
  } else {
    console.log('Zero console errors encountered.');
  }

  await browser.close();
  console.log('Browser verification completed successfully!');
}

run().catch(err => {
  console.error('Browser verification failed:', err);
  process.exit(1);
});
