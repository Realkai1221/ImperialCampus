// A native modal keeps keyboard focus and touch events off the game.
// The room summaries and available stops come from the actual lift.
export function floorChooser(dialog,choose){
  const list=dialog.querySelector('.lift-levels');
  dialog.querySelector('button').onclick=()=>choose(null);
  dialog.addEventListener('cancel',e=>{
    e.preventDefault();choose(null);
  });
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(/^[0-9]$/.test(e.key)){
      list.querySelector('button[value="'+e.key+'"]')?.click();
    }
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      const buttons=Array.from(list.querySelectorAll('button:enabled'));
      const index=buttons.indexOf(document.activeElement);
      const d=e.key==='ArrowDown'?1:-1;
      e.preventDefault();
      buttons[index<0?(d===1?0:buttons.length-1):(index+d+buttons.length)%buttons.length].focus();
    }
  });
  return ({bank,l})=>{
    dialog.querySelector('h2').textContent=bank.name;
    list.replaceChildren();
    for(let i=bank.stops.length-1;i>=0;i--){
      if(!bank.stops[i])continue;
      const btn=document.createElement('button'),key=document.createElement('b');
      btn.type='button';btn.disabled=i===l;btn.value=String(i);
      key.textContent=String(i);
      btn.append(key,bank.stops[i]);
      btn.setAttribute('aria-label','Level '+i+', '+bank.stops[i]+(i===l?', current floor':''));
      if(i===l){
        const mark=document.createElement('small');
        mark.textContent='Here';btn.append(mark);
      }
      btn.onclick=()=>choose(i);
      list.append(btn);
    }
    dialog.showModal();
  };
}
