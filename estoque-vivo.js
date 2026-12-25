/* Disponibilidade ao vivo + WhatsApp alternado. Usado por estoque.html e pelas páginas de cada código.
   VIVO: endereço do Apps Script (termina em /exec). Vazio = vale o estoque-dados.js, sem consulta automática. */
(()=>{'use strict';
const VIVO='',MAX_DIAS=3,VEND=[['Morais','5571993723365'],['Danilo','5571993881548']];
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/O/g,'0');
let vez=null;try{vez=localStorage.getItem('zapvez')}catch(e){}
vez=vez==='0'||vez==='1'?+vez:Math.random()<.5?0:1;
const link=m=>'https://wa.me/'+VEND[vez][1]+'?text='+encodeURIComponent(m.replace('Olá!','Olá, '+VEND[vez][0]+'!'));
const pinta=()=>document.querySelectorAll('a.zap').forEach(a=>a.href=link(a.dataset.m));
document.addEventListener('click',e=>{const a=e.target.closest('a.zap');if(!a)return;a.href=link(a.dataset.m);
 try{gtag('event','whatsapp_click',{vendedor:VEND[vez][0]})}catch(x){}
 vez=1-vez;try{localStorage.setItem('zapvez',vez)}catch(x){}setTimeout(pinta,300)});
/* origem de cada peça agora: 'O' original, 'P' Rhino, 'X' reposição (outra marca), 'OP' os dois, '' sem saldo */
const temE=!!window.ESTOQUE;
const diaDe=s=>{const m=/^(\d\d)\/(\d\d)\/(\d{4})/.exec(s);return m?new Date(+m[3],m[2]-1,+m[1]):null};
/* a planilha devolve a vitrine inteira já pronta; se vier velha, de outra versão ou quebrada, vale o arquivo do site */
let pv;const vivo=()=>pv=pv||(async()=>{
 if(!VIVO||!temE)return null;
 try{const c=new AbortController(),t=setTimeout(()=>c.abort(),25000),d=await(await fetch(VIVO,{signal:c.signal})).json();clearTimeout(t);
  const dia=diaDe(d.data),n=x=>x.m.reduce((s,m)=>s+m[1].length,0),e=x=>x.c.filter(y=>y[4]).length;
  if(!dia||Date.now()-dia>MAX_DIAS*864e5||d.v!==ESTOQUE.v||n(d)<n(ESTOQUE)*.6||e(d)<e(ESTOQUE)*.4)return null;
  d.t=ESTOQUE.t;return d}catch(e){return null}})();
/* Meu orçamento: fica guardado só no aparelho do cliente */
let O=[];try{O=JSON.parse(localStorage.getItem('ymorc2'))}catch(e){}
O=(Array.isArray(O)?O:[]).filter(x=>x&&x.n).map(x=>({c:String(x.c||''),n:String(x.n),m:String(x.m||''),q:Math.min(99,Math.max(1,x.q|0))}));
const aqui=!!document.querySelector('#fb'),EST=aqui?'':'estoque.html',tem=(c,m,n)=>O.some(x=>x.c===c&&x.m===m&&(c||x.n===n));
const pintaO=()=>{document.querySelectorAll('.orcn').forEach(e=>e.textContent=O.length||'');
 document.querySelectorAll('[data-add]').forEach(b=>{const d=tem(b.dataset.c,b.dataset.m||'',b.dataset.n);b.classList.toggle('dentro',d);b.textContent=d?'✓ Ver no carrinho':b.dataset.t||'Adicionar ao carrinho'});
 const v=aqui&&/[#&]orc=/.test(location.hash)?2:aqui?0:document.querySelector('#km')?1:-1;document.querySelectorAll('.barra a').forEach((a,i)=>i===v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))};
const grava=()=>{try{localStorage.setItem('ymorc2',JSON.stringify(O))}catch(e){}pintaO()};
const poe=(c,n,m,q)=>{if(!tem(c,m||'',n))O.push({c,n,m:m||'',q:q||1})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const {c,n,m}=b.dataset;if(tem(c,m||'',n)){if(aqui)location.hash='orc=1';else location.href='estoque.html#orc=1';return}poe(c,n,m);grava();avisa(n);try{gtag('event','add_orcamento',{codigo:c})}catch(x){}});
let ta;const avisa=n=>{let a=document.querySelector('.aviso');if(!a){document.body.insertAdjacentHTML('beforeend','<div class="aviso" role="status"><span></span><a>Ver carrinho</a></div>');a=document.querySelector('.aviso');a.lastChild.href=EST+'#orc=1'}
 a.firstChild.textContent='✓ '+n+' entrou no carrinho.';a.classList.add('on');clearTimeout(ta);ta=setTimeout(()=>a.classList.remove('on'),5000)};
addEventListener('hashchange',()=>{const a=document.querySelector('.aviso');if(a)a.classList.remove('on')});
const ico=d=>`<span><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg></span>`;
document.body.insertAdjacentHTML('beforeend',`<nav class="barra" aria-label="Atalhos"><a href="${EST}#">${ico('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>')}Estoque</a><a href="revisao.html">${ico('<path d="M14.5 6.5a4 4 0 0 1 5-3.9l-2.6 2.6 1.9 1.9 2.6-2.6a4 4 0 0 1-5.6 4.8L8 17a2.1 2.1 0 1 1-3-3l7.700-7.700"/>')}Revisão</a><a href="${EST}#orc=1">${ico('<path d="M3 4h3l2.600 11h10L21 7H7"/><circle cx="10" cy="19.500" r="1.300"/><circle cx="17" cy="19.500" r="1.300"/>')}Carrinho<b class="orcn"></b></a><a class="zap zb" data-m="Olá! Vim pelo site da YMac e quero um orçamento." href="https://wa.me/5571993723365" target="_blank" rel="noopener">${ico('<path d="M4 20l1.300-4A8 8 0 1 1 8.300 18.900z"/>')}WhatsApp</a></nav>`);
const volta=document.querySelector('.nav .voltar');if(volta)volta.insertAdjacentHTML('beforebegin',`<a class="orc-top" href="${EST}#orc=1">Carrinho<b class="orcn"></b></a>`);
pintaO();
pinta();
window.YM={orc:{ler:()=>O,grava,poe,tem,avisa,pinta:pintaO},link,pinta,vivo,norm,NOME:{S:'Informada no orçamento',O:'Original',P:'Rhino',X:'Reposição',OP:'Original e Rhino',OX:'Original e Reposição',PX:'Rhino e reposição',OPX:'Original, Rhino e reposição'}};
pinta();
})();
