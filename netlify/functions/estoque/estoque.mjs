/* Consulta protegida da vitrine: uma busca por vez, com limite por visitante. */
import {createHash,randomUUID} from 'node:crypto';
import {getStore} from '@netlify/blobs';
import {criaMotor} from './motor.mjs';
import dados from './dados.mjs';

export const config={path:'/api/estoque',rateLimit:{windowLimit:90,windowSize:60,aggregateBy:['ip','domain']}};
const DIA=600; // buscas por visitante em um dia, aproximado

let motor=criaMotor(dados),lido=0,vindo;
/* estoque ao vivo (opcional): endereço do script da planilha na variável ESTOQUE_VIVO do Netlify, nunca no site */
const nM=x=>x.m.reduce((s,m)=>s+m[1].length,0),nC=x=>x.c.filter(y=>y[4]).length;
const diaDe=s=>{const m=/^(\d\d)\/(\d\d)\/(\d{4})/.exec(s);return m?Date.UTC(+m[3],m[2]-1,+m[1]):0};
function atualiza(){const u=process.env.ESTOQUE_VIVO;if(!u||vindo||Date.now()-lido<6e5)return;lido=Date.now();
 vindo=fetch(u,{signal:AbortSignal.timeout(20000)}).then(r=>r.json()).then(d=>{if(Date.now()-diaDe(d.data)>4*864e5||d.v!==dados.v||nM(d)<nM(dados)*.6||nC(d)<nC(dados)*.4)return;motor=criaMotor({...d,t:dados.t,kit:dados.kit})}).catch(()=>{}).finally(()=>{vindo=null});return vindo}

/* conta do dia por visitante. Uma em cada 5 consultas, por sorteio, deixa uma marca própria: vários servidores
   contam juntos sem um apagar a conta do outro. Se o contador falhar, a loja continua funcionando */
const conta=new Map(),UMA=5;let limpo='';
const limpa=async(s,hoje)=>{try{for(const b of(await s.list()).blobs.filter(b=>!b.key.startsWith(hoje)).slice(0,200))await s.delete(b.key)}catch(e){}};
async function passou(ip,context){const hoje=new Date().toISOString().slice(0,10),k=hoje+'/'+createHash('sha256').update('ymac'+hoje+ip).digest('hex').slice(0,32)+'/';
 try{const s=getStore('consultas');if(limpo!==hoje){limpo=hoje;conta.clear();const l=limpa(s,hoje);if(context&&context.waitUntil)context.waitUntil(l)}
  let x=conta.get(k);const marca=Math.random()<1/UMA&&!(x&&x.n*UMA>=DIA);if(marca)await s.set(k+randomUUID(),'1');
  if(!x||marca||Date.now()-x.t>3e4){x={n:(await s.list({prefix:k})).blobs.length,t:Date.now()};if(conta.size>5000)conta.clear();conta.set(k,x)}
  return x.n*UMA>=DIA}catch(e){console.error('contador',e&&e.message);return false}}

const resp=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex, nofollow'}});
export default async(req,context)=>{
 if(req.method!=='GET')return resp({erro:'metodo'},405);
 const u=new URL(req.url),de=req.headers.get('sec-fetch-site'),ref=req.headers.get('referer');
 let nosso=de==='same-origin';if(!de)try{nosso=new URL(ref).host===u.host}catch(e){}
 if(!nosso)return resp({erro:'origem'},403);
 if(await passou(context&&context.ip||'?',context))return resp({erro:'limite'},429);
 const v=atualiza();if(v&&context&&context.waitUntil)context.waitUntil(v);
 try{return resp(motor(Object.fromEntries(u.searchParams)))}catch(e){return resp({erro:'busca'},500)}};
