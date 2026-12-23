import {test,expect} from '@playwright/test';
test.use({actionTimeout:15000});
const guide=async page=>{await page.getByRole('button',{name:'Teacher guide',exact:true}).click();const details=page.locator('.practice-guide');if(!await details.evaluate(el=>el.open))await details.locator('summary').click()};
const start=async(page,track,round)=>{await guide(page);await page.getByRole('region',{name:track,exact:true}).getByRole('button',{name:`Start round ${round}`,exact:true}).click()};
const nav=(page,title)=>page.locator('.journey-item').filter({hasText:title}).click();

test('speaking lab has separate clocks, saved participation and all five original pages',async({page})=>{
 test.setTimeout(300000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'reduce'});await page.clock.install();await page.goto('/');
 await page.getByRole('button',{name:'Let’s make an entrance'}).click();await nav(page,'One Topic, Three Ways');
 await page.getByRole('button',{name:'Start activity timer'}).click();await page.clock.fastForward(5000);await page.getByRole('button',{name:'Pause activity timer'}).click();await expect(page.locator('.timer')).toContainText('4:55');
 await start(page,'Speaking lab',1);await expect(page.locator('.timer')).toContainText('4:00');await expect(page.locator('.practice-context')).toContainText('Round 1 of 5');await page.screenshot({path:'test-results/practice-lab-desktop.png',animations:'disabled'});
 await page.getByRole('button',{name:'Start practice timer'}).click();await page.clock.fastForward(4000);await page.getByRole('button',{name:'Pause practice timer'}).click();const savedPracticeClock=await page.locator('.timer').innerText();expect(savedPracticeClock).toMatch(/3:5[0-6]/);
 await page.getByRole('button',{name:'Check speaking & listening'}).click();
 for(const label of ['Partner A spoke','Partner B spoke','Partner A listened and responded','Partner B listened and responded'])await page.getByLabel(label,{exact:true}).check();
 await page.getByRole('button',{name:'Close guide'}).click();await expect(page.locator('.practice-context')).toContainText('4 of 4');
 await page.reload();await expect(page.locator('.practice-context')).toContainText('4 of 4');await expect(page.locator('.timer')).toHaveText(savedPracticeClock,{useInnerText:true});await expect(page.getByRole('button',{name:'Start practice timer'})).toBeVisible();
 await page.getByRole('button',{name:'Teacher guide',exact:true}).click();await page.getByRole('button',{name:'Return to original lesson'}).click();await expect(page.locator('.timer')).toContainText('4:55');await expect(page.locator('.response')).toContainText('1 of 5 rounds confirmed');
 await start(page,'Speaking lab',1);await expect(page.locator('.timer')).toContainText('4:00');
 const titles=['Be a Hook Detective','Your Two-Hook Challenge','Try It on a Listener','Leave Us Curious'];
 for(const title of titles){await page.getByRole('button',{name:'Next practice round'}).click();await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible()}
 await page.getByRole('button',{name:'Start practice timer'}).click();await page.clock.fastForward(360000);await expect(page.locator('.timer')).toContainText('0:00');await expect(page.locator('.practice-context')).toContainText('Round 5 of 5');
 await page.getByRole('button',{name:'Finish practice',exact:true}).click();await expect(page.locator('.practice-context')).toHaveCount(0);await expect(page.locator('.timer')).toContainText('2:00');await expect(page.getByRole('button',{name:'Finish session'})).toBeDisabled();expect(errors).toEqual([]);
});

test('revisit preserves both partners hook sheets and new session clears practice checks',async({page})=>{
 test.setTimeout(300000);await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.getByRole('button',{name:'Pair practice'}).click();await page.getByRole('button',{name:'Let’s make an entrance'}).click();
 await nav(page,'Your Two-Hook Challenge');
 for(const [i,name] of ['Partner A','Partner B'].entries()){
  await page.getByRole('button',{name,exact:true}).click();await page.getByLabel('My first opening').fill(`Can ${name} hear a talking dog?`);await page.getByLabel('My second opening').fill(`Tap! A crow called to ${name}.`);
  await nav(page,'Try It on a Listener');await page.getByRole('button',{name:'Show both hooks'}).click();await page.getByRole('button',{name:'I’ll use this hook'}).nth(i).click();await nav(page,'Your Two-Hook Challenge');
 }
 await start(page,'Quick revisit',2);await expect(page.locator('.timer')).toContainText('4:00');if(await page.getByRole('button',{name:'Show both hooks'}).count())await page.getByRole('button',{name:'Show both hooks'}).click();await expect(page.getByLabel('My first opening')).toHaveValue('Can Partner B hear a talking dog?');
 await page.locator('.learner-bar').getByRole('button',{name:'Partner A',exact:true}).click();await page.getByRole('button',{name:'Show both hooks'}).click();await expect(page.getByLabel('My first opening')).toHaveValue('Can Partner A hear a talking dog?');
 await page.getByRole('button',{name:'Next practice round'}).click();await expect(page.locator('.chosen-line')).toContainText('Can Partner A');await expect(page.getByRole('button',{name:'Print / Save as PDF'})).toBeEnabled();await page.emulateMedia({media:'print'});await expect(page.locator('.practice-context')).toBeHidden();await expect(page.locator('.hook-sheet')).toBeVisible();await page.emulateMedia({media:'screen',reducedMotion:'reduce'});
 await page.getByRole('button',{name:'Check speaking & listening'}).click();await page.getByLabel('Partner A spoke',{exact:true}).check();await page.locator('.practice-check').first().getByRole('checkbox').check();await page.getByRole('button',{name:'Close guide'}).click();
 await page.getByRole('button',{name:'Finish practice',exact:true}).click();await page.getByRole('button',{name:'New session'}).click();await page.getByRole('button',{name:'Start new session'}).click();await page.getByRole('button',{name:'Let’s make an entrance'}).click();
 await guide(page);await expect(page.getByRole('checkbox')).not.toBeChecked();await expect(page.getByRole('region',{name:'Quick revisit',exact:true})).toContainText('0 of 3 rounds confirmed');
});

test('mobile teacher guide keeps practice controls reachable and keyboard focus contained',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await guide(page);
 const drawer=page.getByRole('dialog',{name:'Teacher guide'});await drawer.getByRole('region',{name:'Quick revisit',exact:true}).getByRole('button',{name:'Start round 1',exact:true}).click();
 await expect(page.locator('.practice-context')).toContainText('Quick revisit');await expect(page.locator('.timer')).toContainText('2:00');
 await page.getByRole('button',{name:'Check speaking & listening'}).click();await page.getByLabel('Partner A spoke',{exact:true}).check();await expect(page.getByRole('button',{name:'Close guide'})).toBeInViewport();await page.screenshot({path:'test-results/practice-guide-mobile.png',animations:'disabled'});await page.getByRole('button',{name:'Return to original lesson'}).focus();await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:'Close guide'})).toBeFocused();await page.keyboard.press('Escape');await expect(drawer).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
