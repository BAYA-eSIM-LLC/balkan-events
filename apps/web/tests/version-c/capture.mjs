import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const base=process.env.BASE_URL||'http://127.0.0.1:3000';
const mock=process.env.MOCK_API_URL||'http://127.0.0.1:8000';
const out=process.env.ARTIFACT_DIR||'artifacts/version-c';
const baseOrigin=new URL(base).origin;
const mockOrigin=new URL(mock).origin;
if(new URL(base).hostname!=='127.0.0.1'||new URL(mock).hostname!=='127.0.0.1') {
  throw new Error('CI safety guard: BASE_URL and MOCK_API_URL must use 127.0.0.1');
}
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const errors=[];
let activeStep='browser setup';
const externalRequests=[];
const failedRequests=[];
const page=await browser.newPage({acceptDownloads:true,viewport:{width:390,height:844},deviceScaleFactor:1});
page.on('pageerror',e=>errors.push(`${activeStep} at ${page.url()}: ${e.message}`));
page.on('requestfailed', request => {
  // Playwright reports requests canceled by a subsequent page navigation as
  // requestfailed. These are expected for Next.js route prefetches/chunks and
  // must not be confused with genuine network failures.
  if (request.failure()?.errorText === 'net::ERR_ABORTED') return;

  const requestUrl = request.url();
  const wasIntentionallyBlocked = externalRequests.some(entry => entry.endsWith(requestUrl));
  if (wasIntentionallyBlocked) return;

  const origin = new URL(requestUrl).origin;
  if (origin === baseOrigin || origin === mockOrigin) {
    failedRequests.push(
      `${request.method()} ${requestUrl} :: ${request.failure()?.errorText || 'unknown'}`
    );
  }
});

await page.route('**/*',async route=>{
  const requestUrl=new URL(route.request().url());
  // Deterministic local artwork for fixture image URLs. The CI browser blocks
  // external hosts, so serve these mock assets locally rather than showing
  // broken-image icons in the visual snapshots.
  if(requestUrl.origin===baseOrigin && /^\/mock-event-[a-z-]+\.jpg$/.test(requestUrl.pathname)) {
    const label=requestUrl.pathname.replace('/mock-event-','').replace('.jpg','').replace(/-/g,' ').toUpperCase();
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#42251f"/><stop offset="1" stop-color="#e58a43"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><circle cx="1000" cy="80" r="260" fill="#ffffff" opacity=".08"/><circle cx="100" cy="600" r="300" fill="#ffffff" opacity=".06"/><text x="80" y="330" fill="#fff" font-family="Arial,sans-serif" font-size="64" font-weight="700">'+label+'</text><text x="84" y="395" fill="#ffe6ce" font-family="Arial,sans-serif" font-size="24" letter-spacing="8">BALKAN EVENTS</text></svg>';
    return route.fulfill({status:200,contentType:'image/svg+xml',body:svg});
  }
  if(requestUrl.origin===baseOrigin) {
    if(requestUrl.pathname.startsWith('/api/')) {
      const target=new URL(requestUrl.pathname+requestUrl.search,mockOrigin).toString();
      return route.continue({url:target});
    }
    return route.continue();
  }
  if(requestUrl.origin===mockOrigin) return route.continue();
  externalRequests.push(`${route.request().method()} ${requestUrl.toString()}`);
  return route.abort('blockedbyclient');
});

const checkWidth=async(label)=>{
  const result=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
  if(result.scroll>result.client)throw new Error(`Horizontal scroll at ${label}: ${JSON.stringify(result)}`);
};
const shot=async(name,fullPage=false)=>page.screenshot({path:path.join(out,name+'.png'),fullPage});
const navigate=async(route,selector,label)=>{
  activeStep=label;
  const response=await page.goto(base+route,{waitUntil:'domcontentloaded'});
  if(!response||!response.ok())throw new Error(`Navigation failed for ${label}: HTTP ${response?.status()??'no response'} at ${base+route}`);
  await page.locator(selector).waitFor({state:'visible'});
};

await navigate('/','.be-c-home','home 390');
await checkWidth('home 390');
await shot('home-390-top');
await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
await shot('home-390-bottom');
await checkWidth('home bottom');
for(const [id,label] of [['pop','popularno'],['cat','kategorije'],['city','gradovi']]){
 activeStep=`home tab ${label}`;
 const tab=page.getByRole('tab',{name:new RegExp(label,'i')});
 const count=await tab.count();
 if(count!==1)throw new Error(`Expected exactly one "${label}" tab, found ${count}`);
 await tab.click();
 await page.waitForTimeout(250);
 await shot('home-390-'+id);
 await checkWidth('home tab '+id);
}
await page.setViewportSize({width:390,height:844});
await navigate('/events/zeljko-joksimovic-ljubuski','.be-c-event','event 390');
await checkWidth('event 390');
await shot('event-390-top');
await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
await shot('event-390-bottom');
await checkWidth('event bottom');

await navigate('/search?q=jazz&city=Sarajevo&category=koncerti','.be-c-search-page','search q/city/category');
await page.locator('.be-c-search-form').waitFor({state:'visible'});
await page.locator('.be-c-search-results-heading').waitFor({state:'visible'});
await shot('search-q-city-category');
if(await page.locator('input').count()<2)throw new Error('Search page does not expose both q and city inputs');
await navigate('/search?category=unknown-slug','.be-c-search-page','unknown category search');
await page.getByText('Nepoznata kategorija: unknown-slug').waitFor({state:'visible'});
await shot('search-unknown-category');

await navigate('/login','form input[type="email"]','login form');
await page.locator('form input[type="password"]').waitFor({state:'visible'});
await checkWidth('login form');
await shot('login-390');
await navigate('/register','form input[type="email"]','registration form');
await page.locator('form input[type="password"]').waitFor({state:'visible'});
const passwordMinLength=await page.locator('form input[type="password"]').getAttribute('minlength');
if(Number(passwordMinLength)<8)throw new Error('Registration password must require at least 8 characters');
await checkWidth('registration form');
await shot('register-390');

for(const route of ['/events/zeljko-joksimovic-ljubuski/seats','/checkout']){
 activeStep=`route isolation ${route}`;
 await page.goto(base+route,{waitUntil:'domcontentloaded'});
 const has=await page.locator('.be-c').count();
 if(has)throw new Error(`Version C .be-c leaked into ${route}`);
}
for(const width of [768,1280]){
 await page.setViewportSize({width,height:844});
 await navigate('/','.be-c-home',`home ${width}`);
 await checkWidth('home '+width);
 await shot('home-'+width);
 await navigate('/events/zeljko-joksimovic-ljubuski','.be-c-event',`event ${width}`);
 await checkWidth('event '+width);
 await shot('event-'+width);
}

// Account portal captures must run at the intended mobile viewport, not inherit the 1280px desktop viewport from the preceding responsive pass.
await page.setViewportSize({width:390,height:844});
await navigate('/register','input[placeholder="Ime i prezime"]','registration page');
await page.getByPlaceholder('Ime i prezime').fill('Test Korisnik');
await page.getByPlaceholder('Email').fill('test.user@example.com');
await page.getByPlaceholder('Lozinka').fill('StrongPass123');
await page.getByRole('button',{name:'Registruj se'}).click();
await page.waitForURL('**/profile');
await page.getByRole('heading',{name:'Moj profil'}).waitFor({state:'visible'});
await page.getByText('test.user@example.com').first().waitFor({state:'visible'});
await page.getByRole('link',{name:'Test Korisnik'}).waitFor({state:'visible'});
if(await page.getByRole('link',{name:'Prijava'}).count()) throw new Error('Header still shows Prijava after successful registration');
await page.getByText('Moje ulaznice').waitFor({state:'visible'});
await shot('profile-390');
await page.getByRole('link',{name:/Moje ulaznice/}).click();
await page.getByText('Test koncert').waitFor({state:'visible'});
await shot('my-tickets-390');
const pdfRequestPromise=page.waitForRequest(request =>
  request.url().includes('/api/tickets/9001/pdf') && request.method()==='GET'
);
await page.getByRole('button',{name:'Preuzmi PDF'}).click();
const pdfRequest=await pdfRequestPromise;
const pdfResponse=await pdfRequest.response();
if(!pdfResponse) throw new Error('Authenticated PDF request returned no HTTP response');
if(!pdfResponse.ok()) throw new Error(`Authenticated PDF request failed: HTTP ${pdfResponse.status()}`);
if(!(pdfResponse.headers()['content-type']||'').includes('application/pdf')) throw new Error('Authenticated ticket response is not a PDF');
const pdfBytes=await pdfResponse.body();
if(pdfBytes.length<8 || pdfBytes.subarray(0,5).toString()!=='%PDF-') throw new Error('Authenticated ticket response does not contain a valid PDF payload');
await page.evaluate(()=>localStorage.clear());
await navigate('/login','input[placeholder="Email"]','login page');
await page.getByPlaceholder('Email').fill('test.user@example.com');
await page.getByPlaceholder('Lozinka').fill('StrongPass123');
await page.getByRole('button',{name:'Prijavi se'}).click();
await page.waitForURL('**/profile');
await page.getByRole('heading',{name:'Moj profil'}).waitFor({state:'visible'});
await page.getByRole('link',{name:'Test Korisnik'}).waitFor({state:'visible'});
if(await page.getByRole('link',{name:'Prijava'}).count()) throw new Error('Header still shows Prijava after successful login');
await shot('login-success-390');

if(externalRequests.length)console.log('Blocked external requests (never sent):',externalRequests.join(' | '));
if(errors.length)throw new Error('Browser errors: '+errors.join(' | '));
if(failedRequests.length)throw new Error('Failed browser requests: '+failedRequests.join(' | '));
await browser.close();
console.log('Visual checks and screenshots completed:',out);
