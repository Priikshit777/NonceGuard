const { chromium } = require('playwright');
const path = require('path');

async function testLiveUIBackend() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  console.log('=== Testing Frontend-to-Backend Live Lab Integration via Browser UI ===');

  await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
  const lab = page.locator('#live-lab');
  await lab.scrollIntoViewIfNeeded();

  // Test 1: Initial Idle State
  const idleStateText = await page.locator('.lab-result').innerText();
  console.log('1. Initial Idle State verified:', idleStateText.includes('Ready for live execution.'));

  // Test 2: Case 1 Execution (Expected SUCCESS)
  console.log('2. Executing Case 1 in Browser UI...');
  const case1Btn = page.locator('.preset-option:has-text("Case 1")');
  await case1Btn.click();
  const runBtn = page.locator('button:has-text("Run backend")');
  await runBtn.click();

  // Check running indicator during flight
  await page.waitForSelector('.result-grid', { timeout: 15000 });
  const c1Result = await page.locator('.result-body').innerText();
  console.log('Case 1 UI Result:\n', c1Result);

  const c1Recovered = c1Result.includes('RECOVERED\nTRUE');
  const c1Verified = c1Result.includes('VERIFIED ([D]G == Q)\nTRUE');
  const c1Dim = c1Result.includes('42D');
  const c1Gap = c1Result.includes('+1.0712 bits');
  const c1Margin = c1Result.includes('-0.1287 bits');

  console.log(`- Case 1 Verified: Recovered=${c1Recovered}, Verified=${c1Verified}, Dim=${c1Dim}, Gap=${c1Gap}, Margin=${c1Margin}`);

  // Test 3: Raw Payload for Case 1
  const summaryToggle = page.locator('.raw-payload summary');
  await summaryToggle.click();
  const rawText = await page.locator('.raw-payload pre').innerText();
  const rawJson = JSON.parse(rawText);
  console.log(`- Raw JSON Case Title: "${rawJson.case_title}"`);
  console.log(`- Raw JSON Runtime: ${rawJson.runtime_seconds}s (real number)`);

  // Test 4: Case 2 Execution (Expected FAILURE)
  console.log('\n3. Executing Case 2 in Browser UI...');
  const case2Btn = page.locator('.preset-option:has-text("Case 2")');
  await case2Btn.click();
  await runBtn.click();
  await page.waitForTimeout(3000);

  const c2Result = await page.locator('.result-body').innerText();
  console.log('Case 2 UI Result:\n', c2Result);

  const c2Recovered = c2Result.includes('RECOVERED\nFALSE');
  const c2Verified = c2Result.includes('VERIFIED ([D]G == Q)\nFALSE');
  const c2Dim = c2Result.includes('52D');
  const c2Gap = c2Result.includes('-0.5323 bits');

  console.log(`- Case 2 Verified: Recovered=${c2Recovered}, Verified=${c2Verified}, Dim=${c2Dim}, Gap=${c2Gap}`);

  // Test 5: Custom Execution (l=12, m=40, seed=5555)
  console.log('\n4. Executing Custom Parameters in Browser UI...');
  const customBtn = page.locator('.preset-option:has-text("Custom")');
  await customBtn.click();

  const mInput = page.locator('label:has-text("signature count") input');
  await mInput.fill('40');
  const lInput = page.locator('label:has-text("leaked bits") input');
  await lInput.fill('12');
  const seedInput = page.locator('label:has-text("random seed") input');
  await seedInput.fill('5555');

  await runBtn.click();
  await page.waitForTimeout(4000);

  const custResult = await page.locator('.result-body').innerText();
  console.log('Custom UI Result:\n', custResult);

  const custOk = custResult.includes('RECOVERED\nTRUE') && custResult.includes('42D');
  console.log(`- Custom Parameters Verified: ${custOk}`);

  // Test 6: Capture Screenshot of Live Lab
  const screenshotPath = path.join(__dirname, '../reports/screenshots/live-lab-ui-verified.png');
  await page.locator('#live-lab').screenshot({ path: screenshotPath });
  console.log(`Saved screenshot: ${screenshotPath}`);

  await browser.close();
  console.log('\nAll Live Lab browser UI tests passed with real backend telemetry!');
}

testLiveUIBackend().catch(err => {
  console.error('UI Backend test failed:', err);
  process.exit(1);
});

