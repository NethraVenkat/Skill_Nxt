import {test,expect} from '@playwright/test';
import {lessons} from '../../src/content.js';

const viewports=[{width:320,height:568},{width:390,height:844},{width:844,height:390},{width:768,height:1024},{width:1024,height:768},{width:1366,height:768},{width:1920,height:1080}];
for(const size of viewports)test(`fixed navigation and all eight pages fit ${size.width} x ${size.height}`,async({page})=>{
 test.setTimeout(180000);
 await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize(size);await page.goto('/');await page.evaluate(()=>localStorage.clear());await page.reload();
  const fit=async(selector)=>{
   const result=await page.locator(selector).evaluate(el=>({width:el.clientWidth,scrollWidth:el.scrollWidth,height:el.clientHeight,bottom:el.getBoundingClientRect().bottom,viewport:innerHeight,body:document.documentElement.scrollHeight}));
   expect(result.scrollWidth,`${size.width}: ${selector} horizontal overflow`).toBeLessThanOrEqual(result.width+1);
   expect(result.bottom).toBeLessThanOrEqual(size.height+1);expect(result.body).toBeLessThanOrEqual(size.height+1);
  };
  await fit('.approved-welcome');
  await page.getByRole('button',{name:'Let’s make an entrance'}).click();
  for(const [i,lesson] of lessons.entries()){
   if(size.width<=760)await page.getByRole('button',{name:'Activities',exact:true}).click();
   await page.locator('.journey-item').filter({hasText:lesson.title}).click();
   await expect(page.getByRole('heading',{name:lesson.title,exact:true})).toBeVisible();
   if(i===2)for(const card of ['Ask a question','Use a sound effect','Make a bold statement'])await page.getByRole('button',{name:new RegExp(card)}).click();
   if(i===4)await page.getByRole('button',{name:'Show an Idea'}).click();
   if(i===6)await page.getByRole('button',{name:'Show both hooks'}).click();
   await fit('.lesson-main');
   await page.locator('.lesson-main').evaluate(el=>el.scrollTop=el.scrollHeight);
   const header=await page.locator('.topbar').boundingBox();expect(header.y).toBe(0);expect(header.width).toBe(size.width);
   if(size.width<=760)await expect(page.getByRole('button',{name:'Activities',exact:true})).toBeInViewport();
   await expect(page.locator('.lesson-footer')).toBeInViewport();
   if(size.width>760){const side=await page.locator('.sidebar').boundingBox();expect(side.y).toBe(header.height);expect(side.y+side.height).toBeLessThanOrEqual(size.height+1);}
   if(i===7&&[390,1366].includes(size.width))await page.screenshot({path:`test-results/viewport-${size.width}.png`,animations:'disabled'});
  }
});
