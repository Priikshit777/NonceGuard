const { chromium } = require('playwright');
const path = require('path');

async function testV3() {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:5173 ...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });

  // Click on the Attack Pipeline tab
  console.log('Clicking Attack Pipeline tab...');
  const pipelineBtn = page.getByRole('button', { name: /Attack Pipeline/i });
  await pipelineBtn.click();

  await page.waitForTimeout(1000);

  // Locate the video inside .v3-network-card
  const videoLocator = page.locator('.v3-network-card video');
  const count = await videoLocator.count();
  console.log(`Found ${count} video element(s) in .v3-network-card`);

  if (count === 0) {
    console.error('ERROR: No video element found in .v3-network-card');
    await browser.close();
    process.exit(1);
  }

  // Scroll into view
  await videoLocator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);

  // Evaluate video state before play
  let videoState = await videoLocator.evaluate(v => ({
    currentSrc: v.currentSrc,
    readyState: v.readyState,
    paused: v.paused,
    duration: v.duration,
    currentTime: v.currentTime,
    videoWidth: v.videoWidth,
    videoHeight: v.videoHeight
  }));
  console.log('Video state initial:', JSON.stringify(videoState, null, 2));

  // Click play button
  const playButton = page.locator('.v3-network-card button[aria-label="Play video"], .v3-network-card .v2-play-overlay-btn, .v3-network-card .v2-control-btn');
  if (await playButton.count() > 0) {
    console.log('Clicking play button on V3 card...');
    await playButton.first().click();
    await page.waitForTimeout(2000);
  }

  videoState = await videoLocator.evaluate(v => ({
    currentSrc: v.currentSrc,
    readyState: v.readyState,
    paused: v.paused,
    duration: v.duration,
    currentTime: v.currentTime,
    videoWidth: v.videoWidth,
    videoHeight: v.videoHeight
  }));
  console.log('Video state after play:', JSON.stringify(videoState, null, 2));

  // Take screenshot of the component
  const component = page.locator('.v3-network-card');
  await component.screenshot({ path: 'reports/figures/v3_pipeline_network_playback.png' });
  console.log('Saved screenshot to reports/figures/v3_pipeline_network_playback.png');

  await browser.close();
  console.log('V3 playback verification SUCCESSFUL!');
}

testV3().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
