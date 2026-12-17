(()=>{
 const gallery=document.querySelector('.inside'), modal=gallery.querySelector('dialog'), views=[...gallery.querySelectorAll('.view')];
 let index=0;
 function show(n){
  index=(n+views.length)%views.length;
  const item=views[index];
  modal.querySelector('#caption').textContent=item.lastElementChild.textContent;
  modal.querySelector('.counter').textContent=(index+1)+' / '+views.length;
  const zoom=modal.querySelector('.zoom');
  zoom.replaceChildren(item.querySelector('.frame').firstElementChild.cloneNode(true));
  zoom.querySelectorAll('img').forEach(img=>img.loading='eager');
  if(!modal.open)modal.showModal();
 }
 views.forEach((v,i)=>v.onclick=()=>show(i));
 modal.querySelector('.close').onclick=()=>modal.close();
 modal.querySelector('.prev').onclick=()=>show(index-1);
 modal.querySelector('.next').onclick=()=>show(index+1);
 modal.onkeydown=e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1)};
 modal.onclick=e=>{if(e.target===modal&&!modal.matches(':hover'))modal.close()};
})();
