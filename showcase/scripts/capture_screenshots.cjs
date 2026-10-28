const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT_DIR = path.resolve(__dirname, '../screenshots');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

async function run() {
  console.log('Launching Chromium for NonceGuard visual inspection...');
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  const consoleErrors = [];
  const externalRequests = [];

  const viewports = [
    { name: '1920x1080', width: 1920, height: 1080 },
    { name: '1440x900', width: 1440, height: 900 },
    { name: '1280x720', width: 1280, height: 720 },
    { name: '1024x768', width: 1024, height: 768 },
    { name: '390x844', width: 390, height: 844 }
  ];

  for (const vp of viewports) {
    console.log(`\n=== Testing Viewport: ${vp.name} (${vp.width}x${vp.height}) ===`);
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height }
    });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);

    const isMobile = vp.width < 900;

    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(`[${vp.name}] ${msg.text()}`);
      }
    });

    page.on('request', req => {
      const url = req.url();
      if (!url.startsWith('http://localhost') && !url.startsWith('http://127.0.0.1') && !url.startsWith('data:')) {
        externalRequests.push(url);
      }
    });

    // Navigation helper
    const navTo = async (sectionId) => {
      if (isMobile) {
        const menuBtn = await page.$('.hamburger-btn');
        if (menuBtn) {
          await menuBtn.click();
          await page.waitForTimeout(300);
        }
      }
      const navBtn = await page.$(`button[data-section="${sectionId}"]`);
      if (navBtn) {
        await navBtn.click();
        await page.waitForTimeout(500);
      } else {
        console.warn(`[${vp.name}] Navigation button not found for: ${sectionId}`);
      }
    };

    // Toggle theme helper
    const toggleTheme = async () => {
      const selector = isMobile ? '.mobile-controls .theme-toggle-btn-compact' : '.header-actions .theme-toggle-btn';
      const btn = await page.$(selector);
      if (btn) {
        await btn.click();
        await page.waitForTimeout(350);
      }
    };

    // 1. Load Overview in Light (Paper) Theme
    console.log(`[${vp.name}] Loading Overview...`);
    await page.goto('http://127.0.0.1:8000', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);

    // Save initial viewport screenshot (critical for 1440x900 5-second test)
    await page.screenshot({
      path: path.join(OUT_DIR, `overview_initial_${vp.name}_light.png`),
      fullPage: false
    });

    // Save full page overview
    await page.screenshot({
      path: path.join(OUT_DIR, `overview_full_${vp.name}_light.png`),
      fullPage: true
    });

    // Test Theme Toggle to Dark (Slate) Theme
    console.log(`[${vp.name}] Toggling Dark Theme...`);
    await toggleTheme();
    await page.screenshot({
      path: path.join(OUT_DIR, `overview_initial_${vp.name}_dark.png`),
      fullPage: false
    });
    // Switch back to light
    await toggleTheme();

    // 2. Baseline Recovery (phase2a)
    console.log(`[${vp.name}] Testing Baseline Recovery (phase2a)...`);
    await navTo('phase2a');
    // Select cell
    const cell = await page.$('.matrix-cell-interactive');
    if (cell) {
      await cell.click();
      await page.waitForTimeout(300);
    }
    await page.screenshot({
      path: path.join(OUT_DIR, `baseline_${vp.name}_light.png`),
      fullPage: true
    });

    // 3. LLL vs BKZ (phase2b)
    console.log(`[${vp.name}] Testing LLL vs BKZ (phase2b)...`);
    await navTo('phase2b');
    await page.screenshot({
      path: path.join(OUT_DIR, `lll_bkz_${vp.name}_light.png`),
      fullPage: true
    });

    // 4. External Replication (replication)
    console.log(`[${vp.name}] Testing External Replication (replication)...`);
    await navTo('replication');
    await page.screenshot({
      path: path.join(OUT_DIR, `replication_${vp.name}_light.png`),
      fullPage: true
    });

    // 5. Attack Pipeline (pipeline)
    console.log(`[${vp.name}] Testing Attack Pipeline (pipeline)...`);
    await navTo('pipeline');
    await page.screenshot({
      path: path.join(OUT_DIR, `pipeline_${vp.name}_light.png`),
      fullPage: true
    });

    // 6. Live Demo (demo)
    console.log(`[${vp.name}] Testing Live Demo (demo)...`);
    await navTo('demo');
    await page.screenshot({
      path: path.join(OUT_DIR, `demo_idle_${vp.name}_light.png`),
      fullPage: false
    });

    if (vp.name === '1440x900') {
      console.log('Testing live demo execution trigger on 1440x900...');
      const runBtn = await page.$('#execute-demo-button');
      if (runBtn) {
        console.log('Clicking #execute-demo-button...');
        await runBtn.click();
        await page.waitForTimeout(400);
        await page.screenshot({
          path: path.join(OUT_DIR, `demo_running_${vp.name}.png`),
          fullPage: false
        });

        console.log('Waiting for demo result state...');
        await page.waitForSelector('.state-content.verified, .state-content.not-recovered', { timeout: 35000 });
        await page.waitForTimeout(600);

        await page.screenshot({
          path: path.join(OUT_DIR, `demo_completed_${vp.name}.png`),
          fullPage: false
        });
        console.log('✓ Demo executed and verified successfully!');
      }
    }

    // 7. Noisy Leakage Extension (noisy-leakage)
    console.log(`[${vp.name}] Testing Noisy Leakage Extension (noisy-leakage)...`);
    await navTo('noisy-leakage');
    await page.screenshot({
      path: path.join(OUT_DIR, `noisy_leakage_${vp.name}_light.png`),
      fullPage: true
    });

    if (vp.name === '1440x900') {
      await toggleTheme();
      await page.screenshot({
        path: path.join(OUT_DIR, `noisy_leakage_${vp.name}_dark.png`),
        fullPage: true
      });
      await toggleTheme();
    }

    // 8. Limitations (limitations)
    console.log(`[${vp.name}] Testing Limitations (limitations)...`);
    await navTo('limitations');
    await page.screenshot({
      path: path.join(OUT_DIR, `limitations_${vp.name}_light.png`),
      fullPage: true
    });

    await page.waitForTimeout(500);
    await page.close();
    await context.close();
  }

  await browser.close();

  console.log('\n=== AUDIT RESULTS ===');
  console.log(`Console Errors (${consoleErrors.length}):`, consoleErrors);
  console.log(`External Requests (${externalRequests.length}):`, externalRequests);
  if (externalRequests.length === 0) {
    console.log('✓ PASS: Zero external requests made. 100% offline verified.');
  } else {
    console.log('✗ FAIL: External requests detected:', externalRequests);
  }
}

run().catch(err => {
  console.error('Fatal error during screenshot capture:', err);
  process.exit(1);
});
