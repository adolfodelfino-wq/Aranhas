(()=>{
 const get=id=>document.getElementById(id);
 const theme=get('theme');
 function set(dark){
   document.documentElement.classList.toggle('dark',dark);
   theme.setAttribute('aria-label',dark?'Ativar modo claro':'Ativar modo escuro');
 }
 let mode;
 try{mode=localStorage.getItem('nx-theme')}catch{}
 set(mode?mode==='dark':matchMedia('(prefers-color-scheme:dark)').matches);
 theme.hidden=false;
 theme.onclick=()=>{
   const dark=!document.documentElement.classList.contains('dark');
   set(dark);
   try{localStorage.setItem('nx-theme',dark?'dark':'light')}catch{}
 };
 const filters=get('filters');
 if(filters){
   filters.hidden=false;
   const metas=get('metas');
   metas.hidden=false;
   metas.onclick=()=>{
     metas.setAttribute('aria-pressed',String(metas.getAttribute('aria-pressed')!=='true'));
     apply();
   };
   const items=Array.from(document.querySelectorAll('.piece'));
   const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
   const fields=['query','topic','format'].map(get);
   function apply(){
     const [q,t,f]=fields.map(el=>el.value.trim());
     const onlyMeta=metas.getAttribute('aria-pressed')==='true';
     let n=0;
     for(const a of items){
       const text=norm(a.textContent+' '+a.dataset.format);
       a.hidden=!!((onlyMeta&&a.dataset.meta!=='true')||(t&&a.dataset.topic!==t)||(f&&a.dataset.format!==f)||!norm(q).split(/\s+/).every(w=>text.includes(w)));
       if(!a.hidden)n++;
     }
     get('count').textContent=n?(n===1?'1 leitura':n+' leituras'):'Nenhuma leitura encontrada. Tente outro termo ou limpe os filtros.';
   }
   filters.oninput=apply;
   filters.onchange=apply;
   get('reset').onclick=()=>{metas.setAttribute('aria-pressed','false');fields.forEach(e=>e.value='');apply();fields[0].focus()};
   apply();
 }
 const copy=get('copy');
 if(copy){
   copy.hidden=false;
   copy.onclick=async()=>{
     const url=document.querySelector('link[rel=canonical]').href;
     try{await navigator.clipboard.writeText(url);get('copied').textContent='Link copiado'}
     catch{get('copied').textContent=url}
   };
 }
})();
