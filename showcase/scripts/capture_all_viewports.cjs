const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUT_DIR = path.resolve(__dirname, '../screenshots');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

async function run() {
  console.log('Starting NonceGuard visual inspection & screenshot capture...');
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  const viewports = [
    { name: '1920x1080', width: 1920, height: 1080 },
    { name: '1440x900', width: 1440, height: 900 },
    { name: '1280x720', width: 1280, height: 720 },
    { name: '1024x768', width: 1024, height: 768 },
    { name: '390x844', width: 390, height: 844 }
  ];

  for (const vp of viewports) {
    console.log(`\n=== Processing Viewport: ${vp.name} (${vp.width}x${vp.height}) ===`);
    const isMobile = vp.width < 900;
    const page = await browser.newPage({
      viewport: { width: vp.width, height: vp.height }
    });
    page.setDefaultTimeout(15000);

    const toggleTheme = async () => {
      const btn = await page.$(isMobile ? 'button.theme-toggle-btn-compact' : 'button.theme-toggle-btn');
      if (btn) {
        await btn.click();
        await page.waitForTimeout(300);
      }
    };

    const navTo = async (sectionId) => {
      if (isMobile) {
        const menuBtn = await page.$('button.hamburger-btn');
        if (menuBtn) {
          await menuBtn.click();
          await page.waitForTimeout(250);
        }
      }
      const navBtn = await page.$(`button[data-section="${sectionId}"]`);
      if (navBtn) {
        await navBtn.click();
        await page.waitForTimeout(400);
      }
    };

    // Load initial page
    await page.goto('http://127.0.0.1:8001', { waitUntil: 'domcontentloaded' });
    // Wait for dataset loading indicator to disappear
    await page.waitForSelector('.loading-state-card', { state: 'detached', timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(600);

    // Initial Viewport (Light)
    await page.screenshot({
      path: path.join(OUT_DIR, `overview_initial_${vp.name}_light.png`),
      fullPage: false
    });

    // Full Overview (Light)
    await page.screenshot({
      path: path.join(OUT_DIR, `overview_full_${vp.name}_light.png`),
      fullPage: true
    });

    // Initial Viewport (Dark)
    await toggleTheme();
    await page.screenshot({
      path: path.join(OUT_DIR, `overview_initial_${vp.name}_dark.png`),
      fullPage: false
    });
    // Return to Light
    await toggleTheme();

    // Baseline Recovery
    await navTo('phase2a');
    const cell = await page.$('.matrix-cell-interactive');
    if (cell) {
      await cell.click();
      await page.waitForTimeout(200);
    }
    await page.screenshot({
      path: path.join(OUT_DIR, `baseline_${vp.name}_light.png`),
      fullPage: true
    });

    // LLL vs BKZ
    await navTo('phase2b');
    await page.screenshot({
      path: path.join(OUT_DIR, `lll_bkz_${vp.name}_light.png`),
      fullPage: true
    });

    // External Replication
    await navTo('replication');
    await page.screenshot({
      path: path.join(OUT_DIR, `replication_${vp.name}_light.png`),
      fullPage: true
    });

    // Attack Pipeline
    await navTo('pipeline');
    await page.screenshot({
      path: path.join(OUT_DIR, `pipeline_${vp.name}_light.png`),
      fullPage: true
    });

    // Live Demo
    await navTo('demo');
    await page.screenshot({
      path: path.join(OUT_DIR, `demo_idle_${vp.name}_light.png`),
      fullPage: false
    });

    if (vp.name === '1440x900') {
      console.log('Running interactive demo execution test on 1440x900...');
      const runBtn = await page.$('#execute-demo-button');
      if (runBtn) {
        await runBtn.click();
        await page.waitForTimeout(400);
        await page.screenshot({
          path: path.join(OUT_DIR, `demo_running_${vp.name}.png`),
          fullPage: false
        });

        // Wait for real python demo execution
        console.log('Waiting for verification ledger completion...');
        await page.waitForSelector('.state-content.verified, .state-content.not-recovered', { timeout: 35000 });
        await page.waitForTimeout(500);

        await page.screenshot({
          path: path.join(OUT_DIR, `demo_completed_${vp.name}.png`),
          fullPage: false
        });
        console.log('✓ Demo completed and verified.');
      }
    }

    // Noisy Leakage Extension
    await navTo('noisy-leakage');
    await page.screenshot({
      path: path.join(OUT_DIR, `noisy_leakage_${vp.name}_light.png`),
      fullPage: true
    });

    if (vp.name === '1440x900' || vp.name === '1920x1080') {
      await toggleTheme();
      await page.screenshot({
        path: path.join(OUT_DIR, `noisy_leakage_${vp.name}_dark.png`),
        fullPage: true
      });
      await toggleTheme();
    }

    // Limitations
    await navTo('limitations');
    await page.screenshot({
      path: path.join(OUT_DIR, `limitations_${vp.name}_light.png`),
      fullPage: true
    });

    if (isMobile) {
      // Capture open drawer
      const menuBtn = await page.$('button.hamburger-btn');
      if (menuBtn) {
        await menuBtn.click();
        await page.waitForTimeout(300);
        await page.screenshot({
          path: path.join(OUT_DIR, `mobile_drawer_${vp.name}.png`),
          fullPage: false
        });
        await menuBtn.click();
      }
    }

    await page.close();
  }

  await browser.close();
  console.log('\n✓ All screenshots across all 5 viewports captured successfully!');
}

run().catch(err => {
  console.error('Fatal screenshot error:', err);
  process.exit(1);
});
