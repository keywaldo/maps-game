// Renders the icon SVGs to PNGs with the preinstalled Playwright Chromium.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const jobs = [
    ['scripts/.icon.svg', 'public/icons/icon-192.png', 192],
    ['scripts/.icon.svg', 'public/icons/icon-512.png', 512],
    ['scripts/.icon.svg', 'public/icons/apple-touch-icon.png', 180],
    ['scripts/.icon-maskable.svg', 'public/icons/icon-maskable-512.png', 512],
  ];
  for (const [src, out, size] of jobs) {
    const svg = fs.readFileSync(src, 'utf8').replace('width="512" height="512"', `width="${size}" height="${size}"`);
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>html,body{margin:0}</style>${svg}`);
    await page.screenshot({ path: out, clip: { x: 0, y: 0, width: size, height: size } });
    console.log('wrote', out);
  }
  await browser.close();
})();
