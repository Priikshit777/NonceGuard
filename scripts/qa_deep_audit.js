const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function audit() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const auditResults = {
    checks: [],
    consoleErrors: [],
    networkFailures: []
  };

  page.on('console', msg => {
    if (msg.type() === 'error') {
      auditResults.consoleErrors.push(msg.text());
    }
  });

  page.on('requestfailed', request => {
    auditResults.networkFailures.push(`${request.method()} ${request.url()} - ${request.failure()?.errorText}`);
  });

  console.log('--- 1. Testing Page Load & Assets ---');
  const response = await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
  const status = response.status();
  auditResults.checks.push({ name: 'Page Load HTTP 200', pass: status === 200, status });

  // Check critical media assets directly
  const assetUrls = [
    'http://127.0.0.1:5173/assets/hero_lattice_v1.mp4',
    'http://127.0.0.1:5173/assets/reduction_transform_v2.mp4',
    'http://127.0.0.1:5173/assets/pipeline_network_v3.mp4',
    'http://127.0.0.1:5173/assets/hero_lattice_poster.webp',
    'http://127.0.0.1:5173/assets/reduction_transform_poster.webp',
    'http://127.0.0.1:5173/assets/pipeline_network_poster.webp',
    'http://127.0.0.1:5173/assets/nonceguard-mark.svg',
    'http://127.0.0.1:5173/assets/poster-lattice.svg'
  ];

  for (const url of assetUrls) {
    const res = await page.request.get(url);
    const pass = res.status() === 200;
    auditResults.checks.push({ name: `Asset fetch: ${path.basename(url)}`, pass, status: res.status() });
  }

  // 2. Navigation
  console.log('--- 2. Testing Navigation ---');
  const navLinks = ['Home', 'Research', 'Live Lab', 'Methodology'];
  for (const link of navLinks) {
    const btn = page.locator(`.primary-nav button:has-text("${link}")`);
    const count = await btn.count();
    auditResults.checks.push({ name: `Nav link present: ${link}`, pass: count > 0 });
    if (count > 0) {
      await btn.click();
      await page.waitForTimeout(200);
    }
  }

  // 3. Signal Strip
  console.log('--- 3. Testing Signal Strip ---');
  const metricValues = await page.$$eval('.metric-value', els => els.map(e => e.textContent.trim()));
  const expectedMetrics = ['22 / 250', '35 / 68', '93 / 100', '36 / 40'];
  const metricsMatch = JSON.stringify(metricValues) === JSON.stringify(expectedMetrics);
  auditResults.checks.push({
    name: 'Signal strip metrics match ground truth',
    pass: metricsMatch,
    actual: metricValues,
    expected: expectedMetrics
  });

  // 4. Research Subnav & Content
  console.log('--- 4. Testing Research Tabs ---');
  // Phase 2A
  await page.locator('button[role="tab"]:has-text("Phase 2A")').click();
  const cells = page.locator('.heat-cell');
  const cellCount = await cells.count();
  auditResults.checks.push({ name: 'Phase 2A 5x5 grid (25 cells)', pass: cellCount === 25, count: cellCount });

  // Click cell l=8, m=40 (cell index 23: row 4, col 3)
  const cellL8M40 = page.locator('button.heat-cell[aria-label*="l=8 m=40"]');
  await cellL8M40.click();
  await page.waitForTimeout(200);
  const inspectorText = await page.locator('.cell-inspector').innerText();
  const cellOk = inspectorText.includes('10 / 10 recovered') && inspectorText.includes('42D');
  auditResults.checks.push({ name: 'Phase 2A cell inspector l=8, m=40', pass: cellOk });

  // Close the cell inspector
  await page.locator('.cell-inspector-top button').click();
  await page.waitForTimeout(100);
  const closedCount = await page.locator('.cell-inspector').count();
  auditResults.checks.push({ name: 'Phase 2A cell inspector close button', pass: closedCount === 0 });

  // Phase 2B
  await page.locator('button[role="tab"]:has-text("Phase 2B")').click();
  await page.waitForTimeout(100);
  const pairedText = await page.locator('.paired-matrix').innerText();
  const pairedOk = pairedText.includes('14') && pairedText.includes('35') && pairedText.includes('19');
  auditResults.checks.push({ name: 'Phase 2B contingency values (14, 35, 0, 19)', pass: pairedOk });

  // Benchmarks
  await page.locator('button[role="tab"]:has-text("Benchmarks")').click();
  await page.waitForTimeout(100);
  const benchRows = await page.locator('.research-table tbody tr').count();
  const benchText = await page.locator('.table-foot').innerText();
  auditResults.checks.push({ name: 'Benchmarks table 5 configurations', pass: benchRows === 5 && benchText.includes('93 / 100') });

  // Noisy timing
  await page.locator('button[role="tab"]:has-text("Noisy timing")').click();
  await page.waitForTimeout(100);
  const jitterRows = await page.locator('.jitter-row').count();
  const jitterText = await page.locator('.jitter-list').innerText();
  auditResults.checks.push({ name: 'Noisy timing 4 conditions', pass: jitterRows === 4 && jitterText.includes('10 / 10') && jitterText.includes('6 / 10') });

  // 5. Live Lab Execution
  console.log('--- 5. Testing Live Lab Controls ---');
  await page.locator('#live-lab').scrollIntoViewIfNeeded();

  // Test Case 1
  await page.locator('button.preset-option:has-text("Case 1")').click();
  await page.locator('button:has-text("Run backend")').click();
  await page.waitForSelector('.result-grid', { timeout: 15000 });
  const c1Text = await page.locator('.result-grid').innerText();
  const c1Pass = c1Text.includes('TRUE') && c1Text.includes('42D');
  auditResults.checks.push({ name: 'Live Lab Case 1 execution', pass: c1Pass, text: c1Text.split('\n') });

  // Test Case 2
  await page.locator('button.preset-option:has-text("Case 2")').click();
  await page.locator('button:has-text("Run backend")').click();
  await page.waitForTimeout(3000);
  const c2Text = await page.locator('.result-grid').innerText();
  const c2Pass = c2Text.includes('FALSE') && c2Text.includes('52D');
  auditResults.checks.push({ name: 'Live Lab Case 2 execution', pass: c2Pass, text: c2Text.split('\n') });

  // Test Custom Parameters
  await page.locator('button.preset-option:has-text("Custom")').click();
  // Fill inputs: m=45, l=10, seed=1234
  const mInput = page.locator('label:has-text("signature count") input');
  await mInput.fill('45');
  const lInput = page.locator('label:has-text("leaked bits") input');
  await lInput.fill('10');
  const seedInput = page.locator('label:has-text("random seed") input');
  await seedInput.fill('1234');

  await page.locator('button:has-text("Run backend")').click();
  await page.waitForTimeout(4000);
  const custText = await page.locator('.result-grid').innerText();
  const custPass = custText.includes('TRUE') && custText.includes('47D');
  auditResults.checks.push({ name: 'Live Lab Custom Parameters (l=10, m=45)', pass: custPass, text: custText.split('\n') });

  // Raw payload toggle
  const payloadSummary = page.locator('.raw-payload summary');
  await payloadSummary.click();
  const preText = await page.locator('.raw-payload pre').innerText();
  const payloadPass = preText.includes('"case_id": "custom"');
  auditResults.checks.push({ name: 'Raw backend payload viewer toggle', pass: payloadPass });

  // 6. Pipeline Walkthrough (5 stages)
  console.log('--- 6. Testing Pipeline Walkthrough ---');
  const steps = page.locator('.pipeline-step');
  const stepCount = await steps.count();
  auditResults.checks.push({ name: 'Pipeline has 5 stages', pass: stepCount === 5 });

  for (let i = 0; i < stepCount; i++) {
    await steps.nth(i).click();
    await page.waitForTimeout(150);
    const title = await page.locator('.pipeline-detail h3').innerText();
    const hasEquation = (await page.locator('.equation-stage').count()) > 0;
    auditResults.checks.push({ name: `Pipeline Stage ${i + 1} (${title})`, pass: hasEquation });
  }

  // 7. Mobile Viewport & Menu
  console.log('--- 7. Testing Mobile Viewport ---');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'networkidle' });
  const menuBtn = page.locator('.menu-button');
  const menuVisible = await menuBtn.isVisible();
  auditResults.checks.push({ name: 'Mobile hamburger menu toggle visible', pass: menuVisible });
  if (menuVisible) {
    await menuBtn.click();
    await page.waitForTimeout(200);
    const navOpen = (await page.locator('.primary-nav--open').count()) > 0;
    auditResults.checks.push({ name: 'Mobile menu opens on click', pass: navOpen });
  }

  await browser.close();
  console.log('--- Audit Completed ---');
  console.log(JSON.stringify(auditResults, null, 2));
}

audit().catch(err => {
  console.error('Audit script error:', err);
  process.exit(1);
});
