import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Check, Copy, Plus, Search, X} from 'lucide-react';
import {addCid, containsCid, findCid, indexCid, type CidEntry} from '../utils/cid10';
import './cid-search.css';

let pending:Promise<CidEntry[]>|undefined;
function loadIndex(){
  if(!pending) pending=import('../data/cid10.json').then(module=>indexCid(module.default))
    .catch(error=>{pending=undefined;throw error});
  return pending;
}
const pageSize=20;
const examples=['Bipolar','Depressão','Ansiedade','TDAH','Insônia'];

export function CidButton({onClick}:{onClick:()=>void}){
  return <button type="button" className="cid-launch" aria-haspopup="dialog" onClick={onClick}>
    <Search size={16} aria-hidden="true"/>Buscar CID
  </button>;
}

interface Props {
  assessment:string;
  onInsert:(text:string)=>void;
  onClose:()=>void;
}
export function CidSearch({assessment,onInsert,onClose}:Props){
  const modal=useRef<HTMLDialogElement>(null);
  const field=useRef<HTMLInputElement>(null);
  const results=useRef<HTMLDivElement>(null);
  const [data,setData]=useState<CidEntry[]>();
  const [error,setError]=useState(false);
  const [attempt,setAttempt]=useState(0);
  const [query,setQuery]=useState('');
  const [limit,setLimit]=useState(pageSize);
  const [copy,setCopy]=useState('');
  const [failed,setFailed]=useState('');
  useEffect(()=>{
    const dialog=modal.current!;
    dialog.showModal();
    field.current?.focus();
    return ()=>dialog.close();
  },[]);
  useEffect(()=>{
    let active=true;
    loadIndex().then(index=>{if(active)setData(index)}).catch(()=>{if(active)setError(true)});
    return ()=>{active=false};
  },[attempt]);
  const matches=useMemo(()=>data?findCid(data,query):[],[data,query]);
  const ready=query.trim().length>=2;
  const search=(value:string)=>{
    setQuery(value);setLimit(pageSize);setCopy('');setFailed('');
    if(results.current)results.current.scrollTop=0;
  };
  async function copyCode(code:string){
    setCopy('');setFailed('');
    try{await navigator.clipboard.writeText(code);setCopy(code)}
    catch{setFailed(code)}
  }
  return <dialog className="cid-dialog" ref={modal} aria-labelledby="cid-title"
    onCancel={event=>{event.preventDefault();onClose()}}>
    <div className="cid-body">
      <div className="cid-head">
        <div><span className="nx-kicker">Avaliação · SOAP</span><h2 id="cid-title">Buscar CID-10</h2></div>
        <button className="cid-icon" type="button" aria-label="Fechar busca de CID" onClick={onClose}><X size={21}/></button>
      </div>
      <div className="cid-field">
        <Search size={19} aria-hidden="true"/>
        <input ref={field} type="text" inputMode="search" aria-label="Nome ou código da CID-10" autoComplete="off"
          autoCorrect="off" spellCheck={false} placeholder="Ex. ansiedade, F41.1 ou F411" value={query}
          onChange={event=>search(event.target.value)}/>
        {query&&<button type="button" className="cid-icon" aria-label="Limpar busca" onClick={()=>{search('');field.current?.focus()}}><X size={16}/></button>}
      </div>
      <div className="cid-results" ref={results} aria-busy={!data&&!error}>
        {error?<div className="cid-empty" role="alert">Não foi possível carregar a tabela.
          <button type="button" onClick={()=>{setError(false);setAttempt(n=>n+1)}}>Tentar novamente</button></div>
        :!data?<div className="cid-empty" role="status">Carregando a tabela…</div>
        :!ready?<div className="cid-empty">
          <p>Busque por nome ou código. Confirme a descrição antes de inserir na Avaliação.</p>
          <div className="cid-chips">{examples.map(example=>
            <button type="button" key={example} onClick={()=>search(example)}>{example}</button>)}</div>
        </div>:<>
          <p className="cid-count" role="status">{matches.length===0?'Nenhum resultado nesta edição. Tente outro termo ou confira o código.':
            matches.length===1?'1 resultado':matches.length+' resultados'}</p>
          <ul>{matches.slice(0,limit).map(row=>{
            const added=containsCid(assessment,row);
            return <li key={row.code} data-code={row.code}>
              <div className="cid-title-row"><strong>{row.code}{row.mark==='+'?'†':row.mark}</strong><span>{row.title}</span></div>
              {row.mark==='*'&&<small>Código de manifestação. Confira o código da doença de base.</small>}
              {row.mark==='+'&&<small>Código de causa. Confira a manifestação associada.</small>}
              <div className="cid-actions">
                <button type="button" aria-label={'Copiar código '+row.code} onClick={()=>copyCode(row.code)}>
                  {copy===row.code?<Check size={16}/>:<Copy size={16}/>}{copy===row.code?'Copiado':'Copiar código'}</button>
                <button className="cid-add" type="button" disabled={added} aria-label={added?row.code+' já inserido':'Inserir '+row.code+' na Avaliação'}
                  onClick={()=>{modal.current?.close();onInsert(addCid(assessment,row))}}>{added?<Check size={16}/>:<Plus size={16}/>}{added?'Já inserido':'Inserir na Avaliação'}</button>
              </div>
              {failed===row.code&&<small role="alert">Não foi possível copiar. Selecione o código {row.code} manualmente.</small>}
            </li>;
          })}</ul>
          {matches.length>limit&&<button type="button" className="cid-more" onClick={()=>setLimit(n=>n+pageSize)}>Mostrar mais resultados</button>}
        </>}
      </div>
      <div className="cid-source">CID-10 · DATASUS / CBCD, edição 2008. Confira a versão usada no prontuário. A busca é local.</div>
    </div>
  </dialog>;
}
