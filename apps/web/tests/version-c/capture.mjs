import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const base=process.env.BASE_URL||'http://127.0.0.1:3000';
const out=process.env.ARTIFACT_DIR||'artifacts/version-c';
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const errors=[];
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
page.on('pageerror',e=>errors.push(e.message));
const checkWidth=async(label)=>{const result=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));if(result.scroll>result.client)throw new Error(`Horizontal scroll at ${label}: ${JSON.stringify(result)}`);};
const shot=async(name,fullPage=false)=>page.screenshot({path:path.join(out,name+'.png'),fullPage});
await page.goto(base+'/',{waitUntil:'networkidle'});
await checkWidth('home 390');
await shot('home-390-top');
await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await shot('home-390-bottom');await checkWidth('home bottom');
for(const [id,label] of [['pop','popularno'],['cat','kategorije'],['city','gradovi']]){
 const tab=page.getByRole('tab',{name:new RegExp(label,'i')});
 const count=await tab.count();
 if(count!==1)throw new Error(`Expected exactly one "${label}" tab, found ${count}`);
 await tab.click();
 await page.waitForTimeout(250);
 await shot('home-390-'+id);
 await checkWidth('home tab '+id);
}
await page.setViewportSize({width:390,height:844});
await page.goto(base+'/events/zeljko-joksimovic-ljubuski',{waitUntil:'networkidle'});
await checkWidth('event 390');await shot('event-390-top');
await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await shot('event-390-bottom');await checkWidth('event bottom');
await page.goto(base+'/search?q=jazz&city=Sarajevo&category=koncerti',{waitUntil:'networkidle'});
await page.waitForTimeout(500);await shot('search-q-city-category');
if(!(await page.locator('input').count()>=2))throw new Error('Search page does not expose both q and city inputs');
await page.goto(base+'/search?category=unknown-slug',{waitUntil:'networkidle'});
await page.waitForTimeout(400);
if(await page.getByText('Nepoznata kategorija: unknown-slug').count()!==1)throw new Error('Unknown category slug did not show empty state');
await shot('search-unknown-category');
for(const route of ['/events/zeljko-joksimovic-ljubuski/seats','/checkout']){
 await page.goto(base+route,{waitUntil:'domcontentloaded'});
 const has=await page.locator('.be-c').count();
 if(has)throw new Error(`Version C .be-c leaked into ${route}`);
}
for(const width of [768,1280]){
 await page.setViewportSize({width,height:844});
 await page.goto(base+'/',{waitUntil:'networkidle'});await checkWidth('home '+width);await shot('home-'+width);
 await page.goto(base+'/events/zeljko-joksimovic-ljubuski',{waitUntil:'networkidle'});await checkWidth('event '+width);await shot('event-'+width);
}
if(errors.length)throw new Error('Browser errors: '+errors.join(' | '));
await browser.close();
console.log('Visual checks and screenshots completed:',out);
