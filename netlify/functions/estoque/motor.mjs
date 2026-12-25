/* Busca da vitrine. Roda no servidor: o navegador recebe só a página de resultados pedida. */
export function criaMotor(D){
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/O/g,'0');
const POR=24,MAXPG=10,semZero=s=>s.replace(/^0+(?=.)/,''),ord=(a,b)=>a.localeCompare(b,'pt',{numeric:true}),pal=s=>s.split(/[^\p{L}]+/u).map(norm);
const M=D.m.flatMap(([a,l])=>l.map(x=>({marca:a,mod:x[0],nome:a+' '+x[0],k:norm(a+x[0]),f:x[1]})));
/* C: busca por código, sem máquina. A: anúncio por máquina, sem código (a série define a peça). */
const C=D.c.map(x=>({cod:x[0],nome:x[1],tipo:x[2],med:x[3],og:x[4],k:[norm(x[0])],t:norm(x[1]+x[2]+(x[6]||'')),w:pal(x[1]+' '+x[2]+' '+(x[6]||'')),sem:x[5],sub:x[6]||''}));
const MARCAS=[...new Set(M.map(m=>m.marca))].sort(ord);
const PRINC=['Hyundai','Caterpillar','Komatsu','Volvo','Case','New Holland','John Deere','JCB','Doosan','Bobcat'],CATS=['Filtros','Motor','Elétrica','Hidráulica','Vedação','Pinos e buchas','Outros'];
const AB='abcdefghijklmnopqrstuvwxyzGHIJKLMNOPQRSTUVWXYZàáâãäåæçèéêëìíîïðñòóôõö',COB=[];let A;
{const T=D.t.map(([nome,tipo,op,sub])=>({nome,tipo,op,sub,t:norm(nome+tipo+sub+op),w:pal(nome+' '+tipo+' '+sub+' '+op),de:new Map()}));
 const LG=h=>{const b=parseInt(h||'0',16);return(b&1?'O':'')+(b&2?'P':'')+(b&4?'X':'')||(b?'S':'')};
 M.forEach((m,i)=>{COB[i]=0;for(const [,a,h] of m.f.matchAll(/([a-zG-Zà-ö])([0-9A-F]?)/g)){T[AB.indexOf(a)].de.set(i,LG(h));if(h)COB[i]++}});
 /* As primeiras voltas variam marca e máquina; Hyundai aparece mais porque é a linha principal */
 const um={},ub={},peso=i=>{const p=PRINC.includes(M[i].marca);return(ub[M[i].marca]||0)/(M[i].marca==='Hyundai'?3:p?1:.15)*100+(p?0:60)+(um[i]||0)*10-COB[i]/10};
 const fila=T.map(t=>({t,r:[...t.de.keys()].filter(i=>t.de.get(i)),z:[...t.de.keys()].filter(i=>!t.de.get(i)),o:[]}));
 for(let v=0;v<8;v++)fila.forEach(f=>{if(!f.r.length)return;let b=0,pb=1/0;f.r.forEach((i,k)=>{const w=peso(i);if(w<pb){pb=w;b=k}});const i=f.r.splice(b,1)[0];um[i]=(um[i]||0)+1;ub[M[i].marca]=(ub[M[i].marca]||0)+1;f.o.push(i)});
 A=[];fila.forEach(f=>f.o.push(...f.r,...f.z));
 for(let i=0,tem=true;tem;i++){tem=false;fila.forEach(({t,o})=>{if(i<o.length){tem=true;A.push({nome:t.nome,tipo:t.tipo,sub:t.sub,op:t.op,t:t.t,w:t.w,m:M[o[i]],og:t.de.get(o[i])})}});if(i===1)A.push(...C.filter(c=>c.sem))}
 A.sort((x,y)=>!x.og-!y.og)}
const VAZ=['DE','DO','DA','PARA','E','COM'];
/* por máquina ou nome da peça */
function acha(q,so){const t=q.trim();if(!t)return()=>true;const w=semZero(norm(t)),ps=t.split(/\s+/).filter(x=>!VAZ.includes(x.toUpperCase())).map(x=>semZero(norm(x))).filter(Boolean);
 if(!w)return()=>false;
 return a=>{const t=so?norm(a.nome):a.t;return(a.m&&a.m.k.includes(w))||t.includes(w)||(ps.length>1&&ps.every(x=>/^[A-Z0]{1,2}$/.test(x)?a.w.includes(x):t.includes(x)||(a.m&&a.m.k.includes(x))))}}
/* por código: só aparece para quem digitou o código (5 letras ou números em diante) */
const porCod=q=>{const v=x=>x.length>4&&/\d/.test(x),t=(q||'').trim(),w=semZero(norm(t));const ex=C.filter(c=>c.k.some(k=>semZero(k)===w));if(v(w)&&ex.length)return ex;let r=v(w)?C.filter(c=>c.k.some(k=>k.includes(w))):[];
 if(!r.length)t.split(/\s+/).map(x=>semZero(norm(x))).filter(x=>v(x)&&!M.some(m=>m.k.includes(x))).forEach(x=>C.forEach(c=>{if(c.k.some(k=>k.includes(x))&&!r.includes(c))r.push(c)}));return r.slice(0,6)};
/* busca tolerante, igual à do aplicativo: O/0, I/1, zeros à esquerda e um caractere errado */
const solto=s=>norm(s).replace(/I/g,'1').replace(/(^|[A-Z])0+(?=\d)/g,'$1');
const perto=(a,b)=>{if(a===b)return true;const x=a.length,y=b.length;if(Math.abs(x-y)>1)return false;
 if(x===y){const d=[];for(let i=0;i<x;i++)if(a[i]!==b[i])d.push(i);return d.length===1&&d[0]<x-1||d.length===2&&d[1]===d[0]+1&&a[d[0]]===b[d[1]]&&a[d[1]]===b[d[0]]}
 const [s,l]=x<y?[a,b]:[b,a];let i=0,j=0,p=0;while(i<s.length&&j<l.length){if(s[i]===l[j]){i++;j++}else if(++p>1)return false;else j++}return true};
const parecidos=q=>{const s=solto(q||'');if(s.length<5||!/\d/.test(s))return[];return C.filter(c=>c.k.some(k=>perto(s,solto(k)))).sort((a,b)=>(solto(b.k[0])===s)-(solto(a.k[0])===s)).slice(0,6)};
const EX={hy:[['11N8-70110','11Q6-28030','11E1-70210'],['R220LC-9S','R210LC-7','HL740-9S']],mm:[['269-8325','RE509031','156-1200'],['EC210B','320D2','L120D']]};
const exs=Object.fromEntries(Object.entries(EX).map(([k,[c,m]])=>[k,[c.find(x=>C.some(y=>y.cod===x))||'',m.find(x=>M.some(y=>norm(y.mod)===norm(x)))||'']]));
/* só o que a tela mostra: anúncio de máquina vai sem código, anúncio de código vai sem máquina */
const sai=a=>a.m?{nome:a.nome,tipo:a.tipo,sub:a.sub,op:a.op,og:a.og,m:{marca:a.m.marca,mod:a.m.mod,nome:a.m.nome}}:{nome:a.nome,tipo:a.tipo,sub:a.sub,med:a.med,og:a.og,cod:a.cod};
function lista(h){
 const qn=norm(h.q||''),livre=!h.marca&&!h.modelo&&!h.multi,kq=semZero(qn);
 if(!livre&&kq.length>4&&C.some(c=>c.k.some(x=>semZero(x)===kq)))return{exato:1};
 /* o nome da peça manda; categoria e subcategoria só valem se nenhum nome bater ou se a busca for a própria categoria */
 const fn=acha(h.q||'',true),f=qn&&!A.some(a=>norm(a.tipo)===qn||norm(a.sub)===qn)&&A.some(fn)?fn:acha(h.q||''),pg=Math.max(1,parseInt(h.pg)||1);
 const cs=livre&&h.q?porCod(h.q).filter(c=>(!h.proc||c.og.includes(h.proc))):[];
 const r0=[...cs,...A.filter(a=>(!h.multi||h.marca||a.m&&a.m.marca!=='Hyundai')&&(!h.marca||a.m&&a.m.marca===h.marca)&&(!h.modelo||a.m&&norm(a.m.mod)===norm(h.modelo))&&(!h.proc||a.og.includes(h.proc))&&!cs.includes(a)&&f(a))];
 if(h.modelo){const o=a=>{const i=CATS.indexOf(a.tipo);return i<0?99:i};r0.sort((x,y)=>o(x)-o(y)||ord(x.sub,y.sub)||ord(x.nome,y.nome))}
 /* só aparecem categorias e subcategorias que têm peça para a máquina ou a busca escolhida */
 const r1=h.tipo?r0.filter(a=>a.tipo===h.tipo):r0,r=h.sub?r1.filter(a=>a.sub===h.sub):r1,tem=new Set(r0.map(a=>a.tipo).concat(h.tipo||[]));
 const cats=[...CATS.filter(c=>tem.has(c)),...[...tem].filter(c=>!CATS.includes(c))],subs=h.tipo?[...new Set(r1.map(a=>a.sub).concat(h.sub||[]))].filter(Boolean).sort(ord):[];
 const cheias=Math.max(1,Math.ceil(r.length/POR)),nP=h.marca&&h.modelo?cheias:Math.min(MAXPG,cheias),at=Math.min(pg,nP);
 return{data:D.data,exs,marcas:MARCAS,n:r.length,nP,mais:cheias>nP?1:0,at,cats,subs,itens:r.slice((at-1)*POR,at*POR).map(sai),sug:r.length?[]:parecidos(h.q).map(p=>[p.cod,p.nome]),
  mods:h.marca?[...new Set(M.filter(m=>m.marca===h.marca).map(m=>m.mod))].sort(ord):[],
  mm:h.marca&&!h.modelo&&!h.q?M.map((m,i)=>[m,COB[i]||0]).filter(([m,n])=>n&&m.marca===h.marca).sort((x,y)=>y[1]-x[1]||ord(x[0].mod,y[0].mod)).map(([m])=>m.mod):[],
  mb:h.multi&&!h.marca?MARCAS.filter(x=>x!=='Hyundai').map(x=>[x,M.filter(m=>m.marca===x).length]).sort((x,y)=>y[1]-x[1]).map(([x])=>x):[]}}
function item(h){const a=h.peca?C.find(x=>x.cod===h.peca):A.find(x=>x.m&&x.nome===h.item&&x.m.k===norm(h.maq||''));if(!a)return{a:null};
 return{data:D.data,exs,a:sai(a),outros:a.m?A.filter(x=>x.m===a.m&&x!==a).map(sai):[],kit:a.m&&a.m.marca==='Hyundai'&&(D.kit||[]).find(k=>norm(k)===norm(a.m.mod))||''}}
const maq=q=>{const k=norm(q),m=k.length>3&&M.find(m=>norm(m.mod)===k||m.k===k);return m?{marca:m.marca,mod:m.mod,nome:m.nome}:{}};
const selo=c=>{const x=C.find(x=>x.cod===c);return{data:D.data,og:x?x.og:''}};
return p=>{const h={};for(const k of['q','marca','modelo','tipo','sub','proc','pg','multi','peca','item','maq','selo','m'])if(p[k])h[k]=String(p[k]).slice(0,160);
 return h.selo?selo(h.selo):h.m?maq(h.m):h.peca||h.item?item(h):lista(h)}}
