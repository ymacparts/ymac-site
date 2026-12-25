/* Página de um código: acerta o selo pelo estoque de hoje */
(()=>{const cod=document.body.dataset.cod,i=window.ESTOQUE?ESTOQUE.c.findIndex(x=>x[0]===cod):-1;
const poe=(og,lido)=>{const s=document.querySelector('#selo');s.textContent=og?'Em estoque':'Consulte a disponibilidade';s.classList.toggle('enc',!og);
 if(og)document.querySelector('#proc').textContent=YM.NOME[og];document.querySelector('#lido').textContent='Estoque conferido em '+lido};
if(!window.ESTOQUE)return;poe(i<0?'':ESTOQUE.c[i][4],ESTOQUE.data);
YM.vivo().then(v=>{if(v){const x=v.c.find(x=>x[0]===cod);poe(x?x[4]:'',v.data)}})})();
