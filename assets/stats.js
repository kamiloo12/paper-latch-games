(()=>{
'use strict';
const host='playpaperlatch.com', key='plg-analytics-v1', lang=document.documentElement.lang.startsWith('nl')?'nl':'en', L=(en,nl)=>lang==='nl'?nl:en;
if(location.hostname!==host)return;
const path=location.pathname.replace(/index\.html$/,'');
// Public storefront routes only. Newly published guides use the same template.
const storefront=/^\/(?:nl\/)?(?:(?:club|privacy)\/|tips\/[a-z0-9-]+\/)?$|^\/(?:games|nl\/spellen)\/[a-z0-9-]+\/$/;
if(!storefront.test(path)||!document.querySelector('footer'))return;
if(path.includes('/tips/') && document.querySelector('link[rel="canonical"]')?.href!=='https://'+host+path)return;
const games={"4632503320":"north-pole","4634378221":"christmas-quiz","4632872135":"new-year","4632903728":"holiday-bundle","4632875875":"birthday-vault","4635966789":"pirate-treasure","4640242739":"grand-hotel","4640239401":"dino-rescue","4640228666":"moonbase","4636087125":"north-pole","4636112932":"christmas-quiz","4636090279":"new-year","4636103726":"holiday-bundle","4636091498":"birthday-vault","4636092357":"pirate-treasure","4640236636":"grand-hotel","4640240951":"dino-rescue","4640237889":"moonbase"};
const blocked=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
let enabled=false,ready=false,loading=false,pending=[];
function read(){
 try{
  const p=JSON.parse(localStorage.getItem(key));
  if(p && Number.isFinite(p.until) && p.until>Date.now() && ['yes','no'].includes(p.choice))return p.choice;
 }catch{}
}
const settings=document.createElement('button');
settings.id='plg-settings';
settings.type='button';
settings.setAttribute('aria-haspopup','dialog');
settings.textContent=L('Cookie & privacy settings','Cookie- en privacyinstellingen');
const panel=document.createElement('dialog');
panel.id='plg-choice';
panel.setAttribute('aria-labelledby','plg-title');
panel.setAttribute('aria-describedby','plg-info plg-storage');
panel.innerHTML=`
 <h2 id="plg-title">${L('Allow optional statistics?','Sta je statistieken toe?')}</h2>
 <p id="plg-info">${L('May we use Umami to count visits, clicks, club form submissions and mini puzzle activity? Your codes and email address stay out of these statistics.','Mogen we met Umami bezoeken, klikken, verstuurde clubformulieren en het gebruik van minipuzzels tellen? Je codes en e-mailadres komen niet in de statistieken.')}</p>
 <p id="plg-storage">${L('No analytics cookies. This browser remembers your choice for up to 180 days. You can play either way.','Geen analytische cookies. Deze browser onthoudt je keuze maximaal 180 dagen. Je kunt altijd spelen.')}
 <a href="${L('/privacy/','/nl/privacy/')}">${L('Privacy notice','Privacyverklaring')}</a></p>
 <p id="plg-status" hidden></p>
 <div><button type="button">${L('Decline','Weigeren')}</button><button type="button">${L('Allow','Toestaan')}</button></div>`;
const status=panel.querySelector('#plg-status');
const style=document.createElement('style');
style.textContent=`
#plg-settings{justify-self:center;width:auto;background:none;border:0;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;font:inherit;padding:10px 6px}
#plg-choice{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(460px,92vw);max-height:88vh;max-height:88dvh;overflow:auto;overscroll-behavior:contain;padding:clamp(18px,5vw,30px);border:1px solid #d5c7b5;border-radius:20px;box-shadow:0 12px 50px #39231638;color:#392718;background:#fffaf1;text-align:left}
#plg-choice:not([open]){display:none}
#plg-choice::backdrop{background:rgba(38,25,15,.48)}
#plg-choice h2{margin:0;font:800 clamp(22px,5vw,28px)/1.15 var(--display);color:inherit;letter-spacing:-.02em}
#plg-choice p{margin:14px 0 0;font:16px/1.45 var(--body);color:inherit}
#plg-choice #plg-storage,#plg-choice #plg-status{font-size:14px;color:#614b38}
#plg-choice a{color:#24533b;text-decoration:underline}
#plg-choice div{margin-top:20px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#plg-choice button{border:0;border-radius:24px;padding:12px 4px;min-height:46px;color:white;background:#345d46;font:700 16px/1.2 var(--body);cursor:pointer}
#plg-choice button:hover{background:#244631}
#plg-choice :focus-visible,#plg-settings:focus-visible{outline:3px solid #a34a15;outline-offset:3px}
@media(max-width:310px){#plg-choice div{grid-template-columns:1fr}}`;
document.head.append(style);
document.body.append(panel);
document.querySelector('footer').append(settings);
function openSettings(){
 if(blocked || panel.open)return;
 if(typeof panel.showModal==='function')panel.showModal();
 else panel.setAttribute('open','');
}
function dismiss(){
 if(!panel.open)return;
 if(typeof panel.close==='function')panel.close();
 else panel.removeAttribute('open');
}
let ref='';
try{
 const domain=new URL(document.referrer).hostname;
 const match=domain.match(/(?:^|\.)(google|pinterest|instagram|facebook|youtube|bing|etsy|tiktok|duckduckgo)\.[a-z.]+$/i);
 if(domain!==host)ref=match?'https://'+match[1]+'.com/':domain==='pin.it'?'https://pinterest.com/':domain==='t.co'?'https://x.com/':'https://other.invalid/';
}catch{}
const source=new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
if(['google','pinterest','instagram','facebook','youtube','etsy','tiktok'].includes(source))ref='https://'+source+'.com/';
const events=['puzzle_start','puzzle_hint','puzzle_win','puzzle_timeout','etsy_click','free_interest','free_lock_click','free_download','video_start','video_half','video_finish','club_success'];
window.plgFilter=(type,p)=>{
 if(!enabled||type!=='event'||(p.name&&!events.includes(p.name)))return false;
 const clean={website:p.website,hostname:host,url:path,referrer:ref,language:lang};
 if(p.name){clean.name=p.name;clean.data=p.data}
 return clean;
};
function send(name,data={}){
 if(!enabled)return;
 if(!ready){if(pending.length<30)pending.push([name,data]);return}
 try{window.umami.track(name,{lang,...data})?.catch?.(()=>{})}catch{}
}
function apply(choice){
 enabled=!blocked&&choice==='yes';
 status.hidden=!choice;
 status.textContent=enabled?L('Your current choice is to allow statistics.','Je staat statistieken nu toe.'):L('You currently decline statistics.','Je weigert statistieken op dit moment.');
 if(blocked){
  settings.textContent=L('Statistics off (browser preference)','Statistieken uit (browserinstelling)');
  settings.disabled=true;
 }
 if(!choice&&!blocked&&!path.endsWith('/privacy/'))openSettings();
 else dismiss();
 if(!enabled){pending=[];return}
 if(loading)return;
 loading=true;
 const s=document.createElement('script');
 s.src='https://cloud.umami.is/script.js';s.referrerPolicy='no-referrer';
 Object.assign(s.dataset,{websiteId:'2fceda97-a602-4b7b-bbbc-a67283c586ab',autoPageview:'false',performance:'false',errors:'false',excludeSearch:'true',excludeHash:'true',beforeSend:'plgFilter'});
 s.onerror=()=>{loading=false;pending=[];s.remove()};
 s.onload=()=>{
  if(!window.umami){s.onerror();return}
  ready=true;
  if(enabled){
   try{window.umami.track()?.catch?.(()=>{})}catch{}
   pending.splice(0).forEach(args=>send(...args));
  }
 };
 document.head.append(s);
}
settings.onclick=openSettings;
panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
 const choice=i?'yes':'no';try{localStorage.setItem(key,JSON.stringify({choice,until:Date.now()+180*864e5}))}catch{}
 apply(choice);
});
window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(read())});
document.addEventListener('plg-round',e=>{
 const {action,game}=e.detail||{};
 if(['start','win','timeout','hint'].includes(action)&&Object.values(games).includes(game))send('puzzle_'+action,{game});
});
document.addEventListener('plg-club',()=>send('club_success',{step:'form_response'}));
function click(e){
 const a=e.target.closest('a[href]');if(!a||!enabled)return;
 const u=new URL(a.href);
 if(u.hostname==='paperlatchgames.etsy.com'){
 const game=games[u.pathname.split('/')[2]]||'shop';
 send('etsy_click',{game,placement:a.closest('dialog')?'puzzle':a.closest('footer')?'footer':a.closest('.card-cta')?'catalog':'product'});
 }else if(u.hostname===host){
 if(/\/club\/$/.test(u.pathname)||['#start-free','#gratis'].includes(u.hash))send('free_interest',{step:u.hash?'section':'club'});
 const locks={'/free-pirate/':'pickles','/nl/papegaai/':'pickles','/starter/':'snowman','/free/':'winter-puzzle','/nl/winterpuzzel/':'winter-puzzle'};
 const game=locks[u.pathname.replace(/index\.html$/,'')];
 if(game)send('free_lock_click',{game});
 const pdf=u.pathname.match(/^\/downloads\/(PicklesLostKey-FREE|PapegaaiPickles-GRATIS|SnowmansLostHat-FREE)-(A4|Letter)(?:-NL)?\.pdf$/);
 if(pdf)send('free_download',{game:pdf[1].startsWith('Snowmans')?'snowman':'pickles',format:pdf[2],step:'click'});
 }
}
document.addEventListener('click',click,true);document.addEventListener('auxclick',e=>{if(e.button===1)click(e)},true);
const film=document.querySelector('.demo video');
if(film){
 let started=false,half=false;
 film.addEventListener('playing',()=>{if(enabled&&!started){started=true;send('video_start')}});
 film.addEventListener('timeupdate',()=>{if(started&&!half&&film.duration&&film.currentTime>=film.duration/2){half=true;send('video_half')}});
 film.addEventListener('ended',()=>{if(started)send('video_finish');started=half=false});
}
apply(read());
})();