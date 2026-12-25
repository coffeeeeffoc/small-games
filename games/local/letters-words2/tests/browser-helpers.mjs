import { pathToFileURL } from 'node:url';

export const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE
    ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
    : '@playwright/test'
);

export const browserOptions = {
  ...((process.env.PLAYWRIGHT_EXECUTABLE || process.env.PLAYWRIGHT_EXECUTABLE_PATH || process.env.CHROMIUM_PATH)
    ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE || process.env.PLAYWRIGHT_EXECUTABLE_PATH || process.env.CHROMIUM_PATH }
    : { channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' }),
  headless: true,
};

export async function savedValue(page,key){
  return page.evaluate(async key=>{
    const db=await new Promise((resolve,reject)=>{
      const open=indexedDB.open('ciyu-voyage');
      open.onsuccess=()=>resolve(open.result);
      open.onerror=()=>reject(open.error);
    });
    try{
      return await new Promise((resolve,reject)=>{
        const read=db.transaction('state').objectStore('state').get(key);
        read.onsuccess=()=>resolve(read.result??null);
        read.onerror=()=>reject(read.error);
      });
    }finally{db.close();}
  },key);
}

export async function activate(page, selector) {
  const control = typeof selector === 'string' ? page.locator(selector) : selector;
  if (await page.evaluate(() => navigator.maxTouchPoints > 0)) {
    try {await control.tap();return;}
    catch (e) {
      // A physical touchscreen on the test machine can affect navigator, even in
      // the desktop context where the Playwright touch dispatcher is disabled.
      if (!e.message.includes('The page does not support tap')) throw e;
    }
  }
  await control.click();
}

export async function continueGame(page) {
  await page.locator('#voyage').waitFor({state:'attached'});
  if (await page.locator('#resume-button').isVisible()) {
    await activate(page, '#resume-button');
  } else if (await page.locator('#focus-button').isVisible()) {
    await activate(page, '#focus-button');
  }
  await page.locator('#board').waitFor({ state: 'visible' });
}

export async function goHome(page) {
  for (let count = 0; count < 6; count++) {
    const next = page.locator('#voyage[data-page="catch"] [data-voyage="轻触继续"]');
    if(await next.isVisible()){
      await activate(page,next);
      continue;
    }
    if (await page.locator('#home-button').isVisible()) {
      await activate(page, '#home-button');
      break;
    }
    const dismiss = page.locator('dialog[open] [data-close],#settings-dialog [data-close]').last();
    if (await dismiss.isVisible()) {
      await activate(page, dismiss);
      continue;
    }
    if (await page.locator('#pause-button').isVisible()) {
      await activate(page, '#pause-button');
      continue;
    }
    break;
  }
  await page.locator('#focus-button').waitFor({ state: 'visible' });
}

export async function openLibrary(page) {
  await goHome(page);
  await activate(page, '#learn-button');
  await activate(page, '#open-library');
  await page.locator('#library-dialog').waitFor({ state: 'visible' });
}

export async function openImport(page) {
  await goHome(page);
  await activate(page, '#learn-button');
  await activate(page, '#my-words-button');
  await page.locator('#import-dialog').waitFor({ state: 'visible' });
}

export async function openSettings(page) {
  await goHome(page);
  await activate(page, '#settings-button');
  await page.locator('#settings-dialog').waitFor({ state: 'visible' });
}

export async function openHelp(page) {
  if (await page.locator('#pause-button').isVisible()) {
    await activate(page, '#pause-button');
    await activate(page, '#help-button');
  } else {
    await activate(page, '#home-help-button');
  }
  await page.locator('#help-dialog').waitFor({ state: 'visible' });
}

export async function pauseGame(page) {
  if (!(await page.locator('#pause-dialog').isVisible())) {
    if (await page.locator('#focus-button').isVisible()) await continueGame(page);
    await activate(page, '#pause-button');
  }
  await page.locator('#pause-dialog').waitFor({ state: 'visible' });
}

export const boardSnapshot = page => page.locator('.tile').evaluateAll(tiles => tiles.map(tile => ({
  id: tile.dataset.tileId, char: tile.dataset.char,
  left: tile.style.left, top: tile.style.top, z: tile.style.zIndex,
  selected: tile.getAttribute('aria-pressed'),
})));

export async function advanceClassic(page){
 const card=page.locator('#voyage[data-page="catch"]');
 await card.waitFor({state:'visible'});
 await activate(page,card.locator('[data-voyage="轻触继续"]'));
 await card.waitFor({state:'hidden'});
}
