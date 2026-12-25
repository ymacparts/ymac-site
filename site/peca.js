/* Página de um código: acerta o selo pelo estoque de hoje */
(async()=>{try{const {og,data}=await YM.busca({selo:document.body.dataset.cod}),s=document.querySelector('#selo');
 s.textContent=og?'Em estoque':'Consulte a disponibilidade';s.classList.toggle('enc',!og);if(og)document.querySelector('#proc').textContent=YM.NOME[og];
 document.querySelector('#lido').textContent='Estoque conferido em '+data}catch(e){}})();
