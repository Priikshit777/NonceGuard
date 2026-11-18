const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const RESOLUTIONS = [
  { name: '1920x1080', width: 1920, height: 1080, isMobile: false },
  { name: '1440x900',  width: 1440, height: 900,  isMobile: false },
  { name: '1024x768',  width: 1024, height: 768,  isMobile: false },
  { name: '390x844',   width: 390,  height: 844,   isMobile: true }
];

async function runMultiResAudit() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const allResults = [];

  for (const res of RESOLUTIONS) {
    console.log(`\n========================================`);
    console.log(`Testing Resolution: ${res.name} (${res.width}x${res.height})`);
    console.log(`========================================`);

    const context = await browser.newContext({
      viewport: { width: res.width, height: res.height },
      isMobile: res.isMobile
    });
    const page = await context.newPage();

    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    const resResult = {
      resolution: res.name,
      checks: [],
      consoleErrors: consoleErrors
    };

    await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });

    // 1. Check title & page frame overflow
    const title = await page.title();
    const hasHorizontalScroll = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    resResult.checks.push({ name: 'Page Title OK', pass: title.includes('NonceGuard') });
    resResult.checks.push({ name: 'No Horizontal Overflow', pass: !hasHorizontalScroll });

    // 2. Check hero video & background
    const videoCount = await page.locator('video.hero-video').count();
    const hasPoster = await page.locator('video.hero-video[poster*="poster"]').count() > 0;
    resResult.checks.push({ name: 'Hero Video Tag Present', pass: videoCount > 0 });
    resResult.checks.push({ name: 'Hero Video Poster Attribute', pass: hasPoster });

    // 3. Check 4 metrics
    const metrics = await page.$$eval('.metric-value', els => els.map(e => e.textContent.trim()));
    const expectedMetrics = ['22 / 250', '35 / 68', '93 / 100', '36 / 40'];
    const metricsPass = JSON.stringify(metrics) === JSON.stringify(expectedMetrics);
    resResult.checks.push({ name: '4 Signal Strip Metrics', pass: metricsPass, values: metrics });

    // 4. Research Subnav tabs & interactions
    // Phase 2A
    await page.locator('button[role="tab"]:has-text("Phase 2A")').click();
    await page.waitForTimeout(200);
    const cellCount = await page.locator('.heat-cell').count();
    resResult.checks.push({ name: 'Phase 2A 25-cell grid', pass: cellCount === 25 });

    // Cell selection & telemetry card opening
    const targetCell = page.locator('button.heat-cell[aria-label*="l=8 m=40"]');
    await targetCell.click();
    await page.waitForTimeout(200);
    const inspectorVisible = await page.locator('.cell-inspector').isVisible();
    const inspectorText = await page.locator('.cell-inspector').innerText();
    const inspectorOk = inspectorVisible && inspectorText.includes('10 / 10 recovered');
    resResult.checks.push({ name: 'Cell Telemetry Opened', pass: inspectorOk });

    // Dismiss cell inspector
    await page.locator('.cell-inspector-top button').click();
    await page.waitForTimeout(150);
    const inspectorDismissed = !(await page.locator('.cell-inspector').isVisible());
    resResult.checks.push({ name: 'Cell Telemetry Dismissed', pass: inspectorDismissed });

    // Supplementary boundary sweep disclosure
    const disclosureText = await page.locator('.disclosure-card').innerText();
    const disclosureOk = disclosureText.includes('m = 36') && disclosureText.includes('12/20');
    resResult.checks.push({ name: 'Supplementary Boundary Sweep Note', pass: disclosureOk });

    // Phase 2B
    await page.locator('button[role="tab"]:has-text("Phase 2B")').click();
    await page.waitForTimeout(200);
    const matrixText = await page.locator('.paired-matrix').innerText();
    const p2bOk = matrixText.includes('14') && matrixText.includes('35') && matrixText.includes('19') && matrixText.includes('0');
    resResult.checks.push({ name: 'Phase 2B Contingency Matrix', pass: p2bOk });

    const formulaText = await page.locator('.formula-card').innerText();
    const mcnemarOk = formulaText.includes('5.82') && formulaText.includes('McNemar');
    resResult.checks.push({ name: 'McNemar Statistical Display', pass: mcnemarOk });

    // Benchmarks
    await page.locator('button[role="tab"]:has-text("Benchmarks")').click();
    await page.waitForTimeout(200);
    const benchCount = await page.locator('.research-table tbody tr').count();
    const benchFoot = await page.locator('.table-foot').innerText();
    resResult.checks.push({ name: 'Benchmarks Table (5 rows, 93/100)', pass: benchCount === 5 && benchFoot.includes('93 / 100') });

    // Noisy Timing
    await page.locator('button[role="tab"]:has-text("Noisy timing")').click();
    await page.waitForTimeout(200);
    const jitterCount = await page.locator('.jitter-row').count();
    const noisyNote = await page.locator('.noisy-note').innerText();
    const noisyOk = jitterCount === 4 && noisyNote.includes('t_iter = 10 µs') && noisyNote.includes('synthetic Gaussian noise');
    resResult.checks.push({ name: 'Noisy Timing (4 conditions & disclosures)', pass: noisyOk });

    // 5. Live Lab controls
    await page.locator('#live-lab').scrollIntoViewIfNeeded();
    const presetCount = await page.locator('.preset-option').count();
    resResult.checks.push({ name: 'Live Lab Presets (Case 1, Case 2, Custom)', pass: presetCount === 3 });

    // 6. Pipeline Walkthrough (5 stages)
    const pipelineSteps = page.locator('.pipeline-step');
    const pStepCount = await pipelineSteps.count();
    resResult.checks.push({ name: 'Pipeline 5 Stages Present', pass: pStepCount === 5 });
    for (let s = 0; s < pStepCount; s++) {
      await pipelineSteps.nth(s).click();
      await page.waitForTimeout(100);
    }
    const stage5Ok = (await page.locator('.equation-stage').count()) > 0;
    resResult.checks.push({ name: 'Pipeline Stages Switch and Render KaTeX', pass: stage5Ok });

    // 7. Methodology & Boundaries
    await page.locator('#methodology').scrollIntoViewIfNeeded();
    const glossaryCount = await page.locator('.glossary-item').count();
    resResult.checks.push({ name: 'Glossary (5 terms)', pass: glossaryCount === 5 });

    const limitationsText = await page.locator('.boundary-list').innerText();
    const limOk = limitationsText.includes('22-test') &&
                  limitationsText.includes('McNemar') &&
                  limitationsText.includes('Zero false positives') &&
                  limitationsText.includes('Gaussian Heuristic') &&
                  limitationsText.includes('RFC 6979');
    resResult.checks.push({ name: 'Calibrated Scientific Limitations', pass: limOk });

    // 8. Mobile Navigation Toggle (if mobile)
    if (res.isMobile) {
      const menuBtn = page.locator('.menu-button');
      await menuBtn.click();
      await page.waitForTimeout(200);
      const isNavOpen = await page.locator('.primary-nav--open').isVisible();
      resResult.checks.push({ name: 'Mobile Menu Opens', pass: isNavOpen });
      await menuBtn.click();
      await page.waitForTimeout(200);
      const isNavClosed = !(await page.locator('.primary-nav--open').isVisible());
      resResult.checks.push({ name: 'Mobile Menu Closes', pass: isNavClosed });
    }

    // Capture Full Page Screenshot
    const screenshotPath = path.join(__dirname, `../reports/screenshots/screen-${res.name}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Saved screenshot: ${screenshotPath}`);

    allResults.push(resResult);
    await context.close();
  }

  await browser.close();
  console.log('\n========================================');
  console.log('MULTI-RESOLUTION AUDIT SUMMARY');
  console.log('========================================');
  for (const r of allResults) {
    const passedChecks = r.checks.filter(c => c.pass).length;
    console.log(`Resolution ${r.resolution}: ${passedChecks}/${r.checks.length} checks passed. Console errors: ${r.consoleErrors.length}`);
    for (const c of r.checks) {
      if (!c.pass) console.error(`  FAIL: ${c.name}`);
    }
  }
}

runMultiResAudit().catch(err => {
  console.error('Multi-resolution audit failed:', err);
  process.exit(1);
});

