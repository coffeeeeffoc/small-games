import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { clubGames, gameRoot, json, repo } from '../stage.mjs';
import { startBrowser } from './phone.mjs';

// Each gallery contains only recorded layouts, public names and hit areas.
// Embed the sheet once per game so the review file works without a site or API.
const docs = await Promise.all(
  clubGames.map(async (id) => {
    const root = gameRoot(id);
    const { title } = await json(path.join(root, 'creator/project.json'));
    const dir = path.join(root, 'docs/design/creator');
    const html = await readFile(path.join(dir, 'atlas.html'), 'utf8');
    assert(html.includes('screens.jpg') && !/https?:|file:/i.test(html));
    return { id, title, html, art: await readFile(path.join(dir, 'screens.jpg'), 'base64') };
  }),
);
const out = path.join(repo, 'outputs/trio');
await mkdir(out, { recursive: true });
const index = path.join(out, 'index.html');
const data = JSON.stringify(docs).replaceAll('<', '\\u003c');
await writeFile(
  index,
  `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>三款小游戏 · 交互图集</title>
<style>
*{box-sizing:border-box}
body{background:#11171e;margin:0;color:#eef4f8;font:14px/1.4 "Microsoft YaHei UI","PingFang SC",system-ui,sans-serif;display:flex;flex-direction:column;height:100vh;height:100dvh}
nav{background:#0b1015;display:flex;justify-content:center;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left);border-bottom:1px solid #343e46}
button{color:#a3b3c1;cursor:pointer;font:inherit;letter-spacing:.04em;border:none;background:transparent;min-height:48px;min-width:135px;white-space:nowrap;border-bottom:3px solid transparent;padding:6px 16px 3px}
button:hover{color:#fff}
button:focus-visible{outline:2px solid var(--color);outline-offset:-5px}
button[aria-pressed=true]{color:var(--color);font-weight:700;background:linear-gradient(0deg,#ffffff0e,transparent);border-color:var(--color)}
iframe{border:none;flex:1;display:block;width:100%;min-height:0}
@media(max-width:530px){button{min-width:0;padding:4px 9px 1px;min-height:44px;font-size:13px;letter-spacing:0}}
</style></head>
<body><nav aria-label="切换游戏"></nav>
<iframe title="交互图集"></iframe>
<script>
const games=${data};
const frame=document.querySelector('iframe');
const buttons=games.map(({title,id},i)=>{
 const button=document.createElement('button');
 button.textContent=title;
 button.style.setProperty('--color',['#ffd771','#65ebde','#dce79c'][i]);
 button.onclick=()=>{location.hash=id};
 document.querySelector('nav').append(button);
 return button;
});
function show(){
 const current=Math.max(0,games.findIndex(g=>location.hash.slice(1)===g.id));
 const game=games[current];
 if(!game.url){
   const bytes=Uint8Array.from(atob(game.art),s=>s.charCodeAt(0));
   game.url=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
   game.art=null;
 }
 document.title=game.title+' · 交互图集';
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
 frame.title=game.title;
 frame.srcdoc=game.html.replaceAll('screens.jpg',game.url);
}
window.onhashchange=show;
show();
</script></body></html>`,
);
const browser = await startBrowser();
try {
  const page = await browser.newPage({ offline: true });
  const failures = [];
  page.on('pageerror', (e) => failures.push(e.message));
  page.on('request', (r) => {
    if (!/^(?:file|about|blob):/.test(r.url())) failures.push(r.url().slice(0, 80));
  });
  await page.goto(pathToFileURL(index).href);
  const sheet = page.frameLocator('iframe');
  for (const [i, { id, title }] of docs.entries()) {
    await page.setViewportSize({ width: 1360, height: 894 });
    await page.locator('nav button').nth(i).click();
    await sheet.getByRole('heading', { name: title, exact: true }).waitFor({ timeout: 6500 });
    await sheet.locator('#demo').evaluate(async (d) => {
      const image = new Image();
      image.src = getComputedStyle(d).backgroundImage.split('"')[1];
      await image.decode();
    });
    await page.screenshot({ path: path.join(out, 'review-' + i + '.png') });
    for (const [width, height] of [
      [320, 640],
      [390, 844],
      [844, 390],
      [1360, 894],
    ]) {
      await page.setViewportSize({ width, height });
      const fits = (el) => el.scrollWidth <= el.clientWidth + 1;
      assert(await page.locator('html').evaluate(fits), 'wrapper overflow ' + id + ' ' + width);
      assert(await sheet.locator('html').evaluate(fits), 'page overflow ' + id + ' ' + width);
      await sheet.locator('#overview').click();
      assert.equal(await sheet.locator('#all button').count(), i === 1 ? 80 : 78);
      assert(await sheet.locator('html').evaluate(fits), 'gallery overflow ' + id + ' ' + width);
      await sheet.locator('#all button[data-name="home"]').click();
      await sheet.locator('#hint').click();
      await sheet.locator('#demo [data-target="mail"]').first().click();
      await sheet.locator('#demo [data-target="notice"]').first().click();
      await sheet.locator('#home').click();
    }
    console.log('OFFLINE_DESIGN_OK', id);
  }
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
}
