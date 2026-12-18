// Carregado antes dos estilos e do aplicativo, inclusive nas páginas estáticas.
(()=>{
  let choice='dark';
  try { if(localStorage.getItem('nx-theme')==='light') choice='light'; } catch {}
  const root=document.documentElement;
  root.dataset.theme=choice;
  const bar=document.querySelector('meta[name="theme-color"]');
  const paint=()=>{ if(bar)bar.content=root.dataset.theme==='light'?'#f8fafc':'#101a23'; };
  paint();
  new MutationObserver(paint).observe(root,{attributes:true,attributeFilter:['data-theme']});
})();
