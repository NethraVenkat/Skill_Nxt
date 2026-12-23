import {test, expect} from '@playwright/test';

async function openMysteryPractice(page) {
 await page.getByRole('button', {name:'Reveal the speaker'}).click();
 await page.getByRole('button', {name:'Practice examples', exact:true}).click();
 return page.getByRole('region', {name:'Interactive learning studio'});
}

test('practice checkpoints and character choices survive refresh', async ({page}) => {
 await page.setViewportSize({width:1280,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 await page.getByRole('button', {name:'Let’s make an entrance'}).click();
 const lab = await openMysteryPractice(page);
 await lab.getByRole('button', {name:'Customize guide'}).click();
 const studio = page.getByRole('dialog', {name:'Character studio'});
 await studio.getByRole('button', {name:/Olive Question owl/}).click();
 await expect(studio.locator('canvas')).toBeVisible();
 await studio.getByRole('button', {name:'Close',exact:true}).click();
 await lab.getByRole('button', {name:'Try it yourself'}).click();
 await lab.getByRole('button', {name:'What',exact:true}).click();
 await expect(lab.getByRole('status').last()).toContainText('Exactly');
 await lab.getByRole('button', {name:/Example 2/}).click();
 await page.reload();
 await openMysteryPractice(page);
 await expect(lab.getByRole('heading', {name:'The morning rush'})).toBeVisible();
 await lab.getByRole('button', {name:/Example 1/}).click();
 await expect(lab.getByRole('button', {name:'What',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('dialog', {name:'Practice examples'}).getByRole('button', {name:'Close',exact:true}).click();
 await page.getByRole('button', {name:'Learning progress',exact:true}).click();
 await expect(page.getByRole('dialog', {name:'Learning progress'}).getByRole('button', {name:/Who Said That.*1 \/ 5/})).toBeVisible();
});

test('an object repeats and edits a line with browser speech', async ({page}) => {
 await page.addInitScript(() => {
  window.SpeechRecognition = class {
   start() {
    queueMicrotask(() => this.onresult({results:[Object.assign([{transcript:'A small door opened.'}],{isFinal:true})]}));
   }
   stop(){ queueMicrotask(() => this.onend()); }
   abort(){}
  };
  window.voiceLines = [];
  window.SpeechSynthesisUtterance = class { constructor(text){ this.text = text; } };
  Object.defineProperty(window, 'speechSynthesis', {value:{
   getVoices(){ return []; },
   speak(line){ window.voiceLines.push(line.text); queueMicrotask(() => line.onend()); },
   cancel(){},
  }});
 });
 await page.goto('/');
 await page.getByRole('button', {name:'Let’s make an entrance'}).click();
 await page.getByRole('button', {name:'Reveal the speaker'}).click();
 const speaker = page.locator('.mystery-object-stage');
 await speaker.getByRole('button', {name:'Talk to Schoolbag'}).click();
 const line = speaker.getByRole('textbox', {name:'Line for Schoolbag'});
 await expect(line).toHaveValue('A small door opened.');
 await line.fill('A golden door opened.');
 await speaker.getByRole('button', {name:'Say this line'}).click();
 expect(await page.evaluate(() => window.voiceLines)).toEqual(['A small door opened.','A golden door opened.']);
});
