import {test,expect} from '@playwright/test';
const nav=(page,title)=>page.locator('.journey-item').filter({hasText:title}).click();
test('sharing keeps keyboard focus while the lesson clock runs',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.clock.install();await page.goto('/');await page.getByRole('button',{name:'Let’s make an entrance'}).click();
 await nav(page,'Your Two-Hook Challenge');await expect(page.locator('.chosen-topic')).toContainText('What if animals could talk?');
 await page.getByLabel('My first opening').fill('Can your cat keep a secret?');await page.getByLabel('My second opening').fill('Tap! A crow knocked on my window.');
 await nav(page,'Try It on a Listener');await page.getByRole('button',{name:'Show both hooks'}).click();await page.getByRole('button',{name:'I’ll use this hook'}).first().click();
 await nav(page,'Leave Us Curious');await page.getByRole('button',{name:'Start activity timer'}).click();await page.getByRole('button',{name:'Share my starred hook'}).click();
 await expect(page.getByRole('button',{name:'Close sharing stage'})).toBeFocused();await page.clock.fastForward(3000);await expect(page.getByRole('button',{name:'Close sharing stage'})).toBeFocused();
 await page.getByRole('button',{name:'A question for the listener'}).click();await expect(page.getByRole('button',{name:'Close sharing stage'})).toBeFocused();
 await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.getByRole('button',{name:'Share my starred hook'})).toBeFocused();
 await page.getByRole('button',{name:'Teacher guide'}).click();await expect(page.getByRole('button',{name:'Close guide'})).toBeFocused();
 await page.keyboard.press('Tab');await expect(page.locator('.practice-guide summary')).toBeFocused();
 expect(await page.getByRole('dialog',{name:'Teacher guide'}).evaluate(el=>el.matches(':modal'))).toBe(true);await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Teacher guide'})).toBeFocused();
 await page.getByRole('button',{name:'Finish session'}).click();await page.locator('.brand').click();await page.getByRole('button',{name:'Pair practice'}).click();await page.getByRole('button',{name:'Resume my journey'}).click();
 await expect(page.getByRole('button',{name:'Finish session'})).toBeDisabled();await expect(page.locator('.pair-completion')).toContainText('Partner B');
});
test('blocked browser storage keeps the lesson usable and explains that saving is unavailable',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value(){throw new DOMException('Storage full','QuotaExceededError')}}));
 await page.goto('/');await page.getByRole('button',{name:'Let’s make an entrance'}).click();await nav(page,'Your Two-Hook Challenge');
 await page.getByLabel('My first opening').fill('A first hook?');await page.getByLabel('My second opening').fill('A second hook!');
 await expect(page.getByRole('status')).toContainText('Browser saving unavailable');await nav(page,'Try It on a Listener');await page.getByRole('button',{name:'Show both hooks'}).click();
 await expect(page.getByLabel('My first opening')).toHaveValue('A first hook?');expect(errors).toEqual([]);
});
test('damaged saved progress recovers safely in the actual application',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('hook-studio-v1',JSON.stringify({step:7,hooks:42,sheets:[null,{}],cards:{includes:4},chosen:1})));
 await page.goto('/');await expect(page.getByRole('heading',{name:'Leave Us Curious',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Finish session'})).toBeDisabled();
 await nav(page,'Your Two-Hook Challenge');await expect(page.getByLabel('My first opening')).toHaveValue('');await page.getByLabel('My first opening').fill('A fresh beginning?');
});
