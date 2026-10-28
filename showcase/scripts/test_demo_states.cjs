const { chromium } = require('playwright');
const path = require('path');

const OUT_DIR = path.resolve(__dirname, '../screenshots');

async function run() {
  console.log('Launching browser to capture Demo instrument states...');
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));

  await page.goto('http://127.0.0.1:8001', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);

  // Navigate to demo
  await page.click('button[data-section="demo"]');
  await page.waitForTimeout(500);

  // 1. Idle state
  await page.screenshot({ path: path.join(OUT_DIR, 'demo_idle_1440x900_light.png') });

  // 2. Trigger Case 1
  console.log('Clicking Case 1 execution...');
  await page.click('#execute-demo-button');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT_DIR, 'demo_running_1440x900.png') });

  console.log('Waiting for Case 1 verification ledger...');
  await page.waitForSelector('.state-content.verified', { timeout: 30000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT_DIR, 'demo_case1_verified_1440x900.png') });
  console.log('✓ Captured demo_case1_verified_1440x900.png');

  // 3. Select Case 2
  console.log('Selecting Case 2...');
  await page.click('div[data-case="case_2"]');
  await page.waitForTimeout(400);

  console.log('Clicking Case 2 execution...');
  await page.click('#execute-demo-button');
  await page.waitForTimeout(300);

  console.log('Waiting for Case 2 not-recovered state...');
  await page.waitForSelector('.state-content.not-recovered', { timeout: 30000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT_DIR, 'demo_case2_not_recovered_1440x900.png') });
  console.log('✓ Captured demo_case2_not_recovered_1440x900.png');

  await browser.close();
  console.log('Demo tests completed successfully!');
}

run().catch(err => {
  console.error('Demo test error:', err);
  process.exit(1);
});
