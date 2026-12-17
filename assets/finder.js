(() => {
  const form=document.querySelector('.pick'), cards=[...document.querySelectorAll('#catalogue article')];
  const status=document.getElementById('matches');
  const nl=document.documentElement.lang==='nl';
  function refresh(){
    const {occasion,age,party}=form.elements;
    age.disabled=party.disabled=occasion.value==="quiz";
    let count=0;
    for(const card of cards){
      const {tags,ages,players}=card.dataset;
      const includes=(value,range)=>{
        const [min,max]=range.split('-').map(Number);
        return occasion.value==="quiz" || !value || (+value>=min && +value<=max);
      };
      card.hidden=(occasion.value && !tags.split(' ').includes(occasion.value)) ||
        !includes(age.value,ages) || !includes(party.value,players);
      if(!card.hidden) count++;
    }
    status.textContent=count ? (nl?'Aantal passende spellen: ':'Matching games: ')+count :
      (nl?'Geen match. Kies een andere gelegenheid of wis de filters.':'No match. Try another occasion or clear the filters.');
  }
  form.addEventListener('change',refresh);
  form.addEventListener('reset',()=>setTimeout(refresh,0));
  form.hidden=false;
  window.addEventListener('pageshow',refresh);
  refresh();
})();
