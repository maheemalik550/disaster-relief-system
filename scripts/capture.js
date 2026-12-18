import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
await page.screenshot({ path: 'screenshots/dashboard.png', fullPage: true });

await page.click('[data-page="requests"]');
await page.waitForTimeout(300);
await page.screenshot({ path: 'screenshots/requests.png', fullPage: true });

await page.click('[data-page="priority"]');
await page.waitForTimeout(300);
await page.screenshot({ path: 'screenshots/priority.png', fullPage: true });

await page.click('[data-page="allocation"]');
await page.waitForTimeout(300);
await page.screenshot({ path: 'screenshots/allocation.png', fullPage: true });

await page.click('[data-page="analysis"]');
await page.waitForTimeout(800);
await page.screenshot({ path: 'screenshots/analysis.png', fullPage: true });

await browser.close();
