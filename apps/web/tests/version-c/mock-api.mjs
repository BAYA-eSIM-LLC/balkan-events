import http from 'node:http';

const events=[
{id:101,title:'Željko Joksimović – Ljubuški',slug:'zeljko-joksimovic-ljubuski',city:'Ljubuški',country:'BA',venue_name:'Gradska sportska dvorana',start_at:'2026-12-28T20:00:00+01:00',end_at:'2026-12-28T23:00:00+01:00',timezone:'Europe/Sarajevo',image_url:'/mock-event-zeljko.jpg',short_description:'Koncert u Ljubuškom.',is_featured:true,performers:[{id:1,name:'Željko Joksimović',role:'Izvođač',bio:'Regionalni muzičar.'}]},
{id:102,title:'Mostar Summer Festival',slug:'mostar-summer-festival',city:'Mostar',country:'BA',venue_name:'Park Zrinjevac',start_at:'2027-07-15T20:00:00+02:00',timezone:'Europe/Sarajevo',image_url:'/mock-event-mostar.jpg',short_description:'Ljetni muzički festival.'},
{id:103,title:'Sarajevo Jazz Night',slug:'sarajevo-jazz-night',city:'Sarajevo',country:'BA',venue_name:'Dom mladih',start_at:'2027-08-02T20:00:00+02:00',timezone:'Europe/Sarajevo',image_url:'/mock-event-sarajevo.jpg',short_description:'Jazz koncert.'},
{id:104,title:'Zagreb Theatre Week',slug:'zagreb-theatre-week',city:'Zagreb',country:'HR',venue_name:'HNK Zagreb',start_at:'2027-09-10T19:00:00+02:00',timezone:'Europe/Zagreb',image_url:'/mock-event-zagreb.jpg',short_description:'Sedmica pozorišta.'}
];
const categories=[{id:11,name:'Koncerti',slug:'koncerti',parent_id:null},{id:12,name:'Festivali',slug:'festivali',parent_id:null},{id:13,name:'Sport',slug:'sport',parent_id:null},{id:14,name:'Teatar',slug:'teatar',parent_id:null},{id:15,name:'Kultura',slug:'kultura',parent_id:null},{id:16,name:'Noćni život',slug:'nightlife',parent_id:null}];
const json=(res,data,status=200)=>{res.writeHead(status,{'content-type':'application/json','access-control-allow-origin':'*'});res.end(JSON.stringify(data));};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1:8000');
 const p=u.pathname.replace(/^\/api(?=\/)/,'');
 console.log(`[${new Date().toISOString()}] ${req.method} ${u.pathname}`);
 if(req.method==='OPTIONS'){res.writeHead(204,{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type,authorization'});return res.end();}
 if(p==='/auth/register'||p==='/auth/login') return json(res,{access_token:'test-access-token',refresh_token:'test-refresh-token',token_type:'bearer'});
 if(p==='/me') return json(res,{id:77,email:'test.user@example.com',full_name:'Test Korisnik',phone:'',role:'user',is_verified:true,created_at:'2026-11-29T10:00:00Z'});
 if(p==='/tickets/9001/pdf'&&req.method==='GET') {
  if(req.headers.authorization!=='Bearer test-access-token') return json(res,{detail:'Not authenticated'},401);
  res.writeHead(200,{'content-type':'application/pdf','content-disposition':'attachment; filename=ticket-BE-TEST-9001.pdf'});
  return res.end('%PDF-1.4\\n% Version C authenticated PDF fixture\\n%%EOF');
 }
 if(p==='/payments/my-tickets') return json(res,[{id:9001,code:'BE-TEST-9001',is_used:false,order_status:'paid',ticket_type:'Regular',reference:'TEST-ORDER-9001',total_amount:35,currency:'EUR',event_title:'Test koncert',venue_name:'Demo dvorana',city:'Sarajevo',start_at:'2026-12-12T20:00:00+01:00',qr_png:'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 21 21%22%3E%3Crect width=%2221%22 height=%2221%22 fill=%22white%22/%3E%3Cpath fill=%22black%22 d=%22M1 1h7v7H1zM3 3v3h3V3zM13 1h7v7h-7zM15 3v3h3V3zM1 13h7v7H1zM3 15v3h3v-3zM10 1h2v2h-2zM10 5h2v2h-2zM9 9h3v3H9zM13 10h2v2h-2zM17 10h3v2h-3zM10 14h2v2h-2zM13 14h2v2h-2zM16 15h4v2h-4zM10 18h2v2h-2zM13 18h2v2h-2z%22/%3E%3C/svg%3E'}]);
 if(p==='/categories') return json(res,categories);
 if(p==='/events/upcoming'||p==='/events') return json(res,events);
 if(p==='/events/search'){
  const q=(u.searchParams.get('q')||'').toLowerCase(), city=(u.searchParams.get('city')||'').toLowerCase(), cat=u.searchParams.get('category_id'), page=Number(u.searchParams.get('page')||1), limit=Math.min(100,Number(u.searchParams.get('limit')||20));
  const rows=events.filter(e=>(!q||e.title.toLowerCase().includes(q)||e.short_description.toLowerCase().includes(q))&&(!city||e.city.toLowerCase().includes(city))&&(!cat||Number(cat)===11));
  return json(res,{results:rows.slice((page-1)*limit,page*limit),total:rows.length,page,limit});
 }
 const slug=p.match(/^\/events\/slug\/(.+)$/); if(slug){const e=events.find(x=>x.slug===decodeURIComponent(slug[1]));return e?json(res,e):json(res,{detail:'Event not found',path:p},404);}
 const tickets=p.match(/^\/events\/(\d+)\/ticket-types$/);if(tickets)return json(res,[{id:201,name:'Regular',price:35,currency:'EUR',available:250},{id:202,name:'VIP',price:65,currency:'EUR',available:40}]);
 if(p==='/public/sponsors')return json(res,[{id:1,name:'BAYA eSIM',level:'PARTNER',website:null}]);
 if(p.startsWith('/sponsors/placements/'))return json(res,{ok:true});
 console.error(`[MOCK 404] ${req.method} ${u.pathname}`);
 return json(res,{detail:'Mock endpoint not found',path:p},404);
});
server.on('error',error=>{console.error('[MOCK SERVER ERROR]',error);process.exitCode=1;});
server.listen(8000,'127.0.0.1',()=>console.log('Version C mock API listening on 127.0.0.1:8000'));
