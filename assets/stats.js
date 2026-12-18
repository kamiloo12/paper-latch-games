(()=>{
'use strict';
const host='playpaperlatch.com', key='plg-analytics-v1', lang=document.documentElement.lang.startsWith('nl')?'nl':'en', L=(en,nl)=>lang==='nl'?nl:en;
if(location.hostname!==host)return;
const paths=["/games/north-pole/","/games/christmas-quiz/","/games/new-year/","/games/holiday-bundle/","/games/birthday-vault/","/games/pirate-treasure/","/games/grand-hotel/","/games/dino-rescue/","/games/moonbase/","/tips/birthday-escape-room/","/tips/family-game-night/","/","/club/","/nl/spellen/noordpool/","/nl/spellen/quiz/","/nl/spellen/oud-en-nieuw/","/nl/spellen/kerstpakket/","/nl/spellen/kluis/","/nl/spellen/schat/","/nl/spellen/grand-hotel/","/nl/spellen/dino-redding/","/nl/spellen/maanbasis/","/nl/tips/escaperoom-kinderfeestje/","/nl/tips/spelletjesavond/","/nl/","/nl/club/","/privacy/","/nl/privacy/"];
const path=location.pathname.replace(/index\.html$/,'');
if(!paths.includes(path))return;
const games={"4632503320":"north-pole","4634378221":"christmas-quiz","4632872135":"new-year","4632903728":"holiday-bundle","4632875875":"birthday-vault","4635966789":"pirate-treasure","4640242739":"grand-hotel","4640239401":"dino-rescue","4640228666":"moonbase","4636087125":"north-pole","4636112932":"christmas-quiz","4636090279":"new-year","4636103726":"holiday-bundle","4636091498":"birthday-vault","4636092357":"pirate-treasure","4640236636":"grand-hotel","4640240951":"dino-rescue","4640237889":"moonbase"};
const blocked=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
let enabled=false,ready=false,loading=false,pending=[];
function read(){try{const p=JSON.parse(localStorage.getItem(key));if(p&&p.until>Date.now())return p.choice}catch{}}
const settings=document.createElement('button');
settings.className='btn line';settings.type='button';
const panel=document.createElement('aside');
panel.id='plg-choice';panel.setAttribute('aria-label',L('Optional statistics','Optionele statistieken'));
panel.innerHTML='<span>'+L('May we use Umami to count visits and game activity? No analytics cookies. Your codes stay private.','Mogen we met Umami bezoeken en spelactiviteit tellen? Geen analytische cookies. Je codes blijven privé.')+' <a href="'+L('/privacy/','/nl/privacy/')+'">Privacy</a></span><div><button class="btn line" type="button">'+L('No thanks','Nee, bedankt')+'</button><button class="btn line" type="button">'+L('Allow','Toestaan')+'</button></div>';
const style=document.createElement('style');
style.textContent='#plg-choice:not([hidden]){position:fixed;bottom:12px;left:50%;transform:translateX(-50%);z-index:20;width:min(760px,94vw);display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:10px;padding:14px 18px;font:15px/1.35 var(--body);color:var(--snow);background:var(--panel);box-shadow:0 4px 26px #36240830;border-radius:18px;border:1px solid var(--line);max-height:42dvh;overflow:auto}#plg-choice span{flex:1 1 300px}#plg-choice div{display:flex;gap:8px}#plg-choice button{padding:9px 13px;font-size:15px;min-height:44px}body:has(#plg-choice:not([hidden])){padding-bottom:185px}';
document.head.append(style);document.body.append(panel);document.querySelector('footer').append(settings);
let ref='';
try{
 const domain=new URL(document.referrer).hostname;
 const match=domain.match(/(?:^|\.)(google|pinterest|instagram|facebook|youtube|bing|etsy|tiktok|duckduckgo)\.[a-z.]+$/i);
 if(domain!==host)ref=match?'https://'+match[1]+'.com/':domain==='pin.it'?'https://pinterest.com/':domain==='t.co'?'https://x.com/':'https://other.invalid/';
}catch{}
const source=new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
if(['google','pinterest','instagram','facebook','youtube','etsy','tiktok'].includes(source))ref='https://'+source+'.com/';
const events=['puzzle_start','puzzle_hint','puzzle_win','puzzle_timeout','etsy_click','free_interest','free_download','video_start','video_half','video_finish','club_success'];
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
 panel.hidden=blocked||!!choice;
 settings.textContent=L('Statistics: ','Statistieken: ')+(enabled?L('on','aan'):L('off','uit'));
 if(blocked){settings.textContent=L('Statistics off (browser preference)','Statistieken uit (browserinstelling)');settings.disabled=true}
 if(!enabled){pending=[];return}
 if(loading)return;
 loading=true;
 const s=document.createElement('script');
 s.src='https://cloud.umami.is/script.js';s.referrerPolicy='no-referrer';
 Object.assign(s.dataset,{websiteId:'2fceda97-a602-4b7b-bbbc-a67283c586ab',autoTrack:'false',performance:'false',errors:'false',excludeSearch:'true',excludeHash:'true',beforeSend:'plgFilter'});
 s.onload=()=>{if(!window.umami)return;ready=true;if(enabled){try{window.umami.track()?.catch?.(()=>{})}catch{}pending.splice(0).forEach(args=>send(...args))}};
 document.head.append(s);
}
settings.onclick=()=>{panel.hidden=false;panel.querySelector('button').focus()};
panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
 const choice=i?'yes':'no';try{localStorage.setItem(key,JSON.stringify({choice,until:Date.now()+180*864e5}))}catch{}
 apply(choice);
});
window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(read())});
document.addEventListener('plg-round',e=>{
 const {action,game}=e.detail||{};
 if(['start','win','timeout','hint'].includes(action)&&Object.values(games).includes(game))send('puzzle_'+action,{game});
});
document.addEventListener('plg-club',()=>send('club_success'));
function click(e){
 const a=e.target.closest('a[href]');if(!a||!enabled)return;
 const u=new URL(a.href);
 if(u.hostname==='paperlatchgames.etsy.com'){
 const game=games[u.pathname.split('/')[2]]||'shop';
 send('etsy_click',{game,placement:a.closest('dialog')?'puzzle':a.closest('footer')?'footer':a.closest('.card-cta')?'catalog':'product'});
 }else if(u.hostname===host){
 if(/\/club\/$/.test(u.pathname)||['#start-free','#gratis'].includes(u.hash))send('free_interest',{step:u.hash?'section':'club'});
 if(u.pathname.startsWith('/downloads/')&&/\.pdf$/i.test(u.pathname))send('free_download',{format:u.pathname.includes('A4')?'A4':'Letter'});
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