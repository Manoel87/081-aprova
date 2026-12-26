const D=window.APROVA_DATA, app=document.getElementById('app');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('aprova_'+k))??d}catch(e){return d}},set(k,v){localStorage.setItem('aprova_'+k,JSON.stringify(v))}};
let aba='inicio', concursoSel=store.get('concurso','pmpe'), sim=null;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const conc=()=>D.concursos.find(c=>c.id===concursoSel)||D.concursos[0];
function usuario(){const u=store.get('usuario',null);document.getElementById('usuario').textContent=u?('Olá, '+u.nome):'Cadastro gratuito neste aparelho'}
function ir(a){aba=a;document.querySelectorAll('.abas button').forEach(b=>b.classList.toggle('ativa',b.dataset.aba===a));render();window.scrollTo(0,0)}
document.getElementById('abas').addEventListener('click',e=>{if(e.target.dataset.aba)ir(e.target.dataset.aba)});
function progresso(){const feitos=store.get('feitos',{});const total=conc().disciplinas.reduce((s,d)=>s+d.topicos.length,0);
 const n=conc().disciplinas.reduce((s,d)=>s+d.topicos.filter((t,i)=>feitos[conc().id+'|'+d.nome+'|'+i]).length,0);
 return{total,n,pct:total?Math.round(n/total*100):0}}
function inicio(){const p=progresso();app.innerHTML=`
 <section class="hero"><h1>Estude de graça.<br><span>Aprovação é o plano.</span></h1>
 <p>A <strong>081 Aprova</strong> é a plataforma gratuita da 081 Digital Studio para quem está na luta pelo concurso: mural de concursos, apostilas por disciplina, simulados com gabarito comentado e plano de estudos — sem mensalidade.</p>
 <button class="btn" onclick="ir('concursos')">Ver concursos</button> <button class="btn sec" onclick="ir('simulados')">Fazer simulado</button></section>
 <div class="card"><h3>Seu progresso em ${esc(conc().sigla)}</h3><div class="progresso"><i style="width:${p.pct}%"></i></div>
 <p>${p.n} de ${p.total} tópicos concluídos (${p.pct}%).</p><button class="btn" onclick="ir('plano')">Continuar de onde parei</button></div>
 <h2>Concursos em destaque</h2><div class="grade">${D.concursos.map(c=>cardConcurso(c)).join('')}</div>`}
function cardConcurso(c){return`<article class="card"><span class="selo">${esc(c.area)}</span><span class="selo">Banca: ${esc(c.banca)}</span>
 <h3>${esc(c.nome)}</h3><p>${esc(c.status)}</p><p>${c.disciplinas.length} disciplinas com apostila e trilha de estudo.</p>
 <button class="btn" onclick="abrirConcurso('${c.id}')">Estudar para ${esc(c.sigla)}</button></article>`}
function abrirConcurso(id){concursoSel=id;store.set('concurso',id);ir('apostilas')}
function concursos(){app.innerHTML=`<h2>Mural de concursos</h2><p>Escolha o concurso e comece pela trilha de disciplinas. Prazos e regras oficiais devem ser confirmados no edital.</p>
 <div class="grade">${D.concursos.map(c=>cardConcurso(c)).join('')}</div>`}
function apostilas(){const c=conc(),feitos=store.get('feitos',{});
 app.innerHTML=`<h2>Apostilas — ${esc(c.nome)}</h2>
 <label>Concurso</label><select onchange="concursoSel=this.value;store.set('concurso',this.value);render()">
 ${D.concursos.map(x=>`<option value="${x.id}" ${x.id===c.id?'selected':''}>${esc(x.nome)}</option>`).join('')}</select>
 <div class="grade">${c.disciplinas.map(d=>`<article class="card"><h3>${esc(d.nome)}</h3><p>${esc(d.resumo)}</p>
 <p><strong>Como a banca cobra:</strong> ${esc(d.estrategia)}</p><p><strong>Pegadinha clássica:</strong> ${esc(d.pegadinha)}</p>
 ${d.topicos.map((t,i)=>{const k=c.id+'|'+d.nome+'|'+i;return`<div class="topico"><span>${feitos[k]?'✅':'⬜'} ${esc(t)}</span>
 <button class="btn" onclick="marcar('${k}')">${feitos[k]?'Desmarcar':'Concluir'}</button></div>`}).join('')}
 </article>`).join('')}</div><p><button class="btn sec" onclick="window.print()">Imprimir / salvar apostila em PDF</button></p>`}
function marcar(k){const f=store.get('feitos',{});f[k]=!f[k];store.set('feitos',f);render()}
function plano(){const c=conc(),p=progresso();const dias=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
 app.innerHTML=`<h2>Plano de estudos — ${esc(c.sigla)}</h2><div class="card"><div class="progresso"><i style="width:${p.pct}%"></i></div>
 <p>${p.pct}% da trilha concluída. Revise o que estudou em 24h, 7 dias e 30 dias (revisão espaçada).</p></div>
 <div class="grade">${dias.map((dia,i)=>{const d=c.disciplinas[i%c.disciplinas.length];return`<article class="card"><h3>${dia}</h3>
 <p><strong>${esc(d.nome)}</strong></p><p>${esc(d.topicos[i%d.topicos.length])} + 10 questões comentadas.</p></article>`}).join('')}</div>`}
function simulados(){if(sim)return questao();
 app.innerHTML=`<h2>Simulados comentados</h2><div class="card"><p>Questões autorais no estilo das bancas, com gabarito comentado ao final de cada resposta. Erros ficam salvos neste aparelho para revisão.</p>
 <button class="btn" onclick="iniciarSim(5)">Simulado rápido · 5 questões</button>
 <button class="btn sec" onclick="iniciarSim(10)">Simulado completo · 10 questões</button>
 <p>Questões respondidas até agora: ${store.get('respondidas',0)} · Acertos: ${store.get('acertos',0)}</p></div>`}
function iniciarSim(n){const qs=[...D.questoes].sort(()=>Math.random()-.5).slice(0,n);sim={qs,i:0,acertos:0,respondida:false};render()}
function questao(){const q=sim.qs[sim.i];app.innerHTML=`<h2>Simulado — questão ${sim.i+1} de ${sim.qs.length}</h2>
 <div class="card"><span class="selo">${esc(q.disciplina)}</span><p><strong>${esc(q.enunciado)}</strong></p>
 ${q.alternativas.map((a,i)=>`<button class="alt" id="alt${i}" onclick="responder(${i})">${'ABCD'[i]}) ${esc(a)}</button>`).join('')}
 <div id="coment"></div></div>`}
function responder(i){if(sim.respondida)return;sim.respondida=true;const q=sim.qs[sim.i],certa=i===q.correta;
 document.getElementById('alt'+q.correta).classList.add('certa');if(!certa)document.getElementById('alt'+i).classList.add('errada');
 if(certa)sim.acertos++;store.set('respondidas',store.get('respondidas',0)+1);if(certa)store.set('acertos',store.get('acertos',0)+1);
 document.getElementById('coment').innerHTML=`<div class="coment"><strong>${certa?'✅ Correto!':'❌ Não foi dessa vez.'}</strong> ${esc(q.comentario)}</div>
 <p><button class="btn" onclick="proxima()">${sim.i+1<sim.qs.length?'Próxima questão':'Ver resultado'}</button></p>`}
function proxima(){sim.i++;sim.respondida=false;if(sim.i>=sim.qs.length){const a=sim.acertos,t=sim.qs.length;sim=null;
 app.innerHTML=`<div class="card"><h2>Resultado: ${a} de ${t} acertos</h2><p>${a/t>=.7?'Ótimo ritmo! Continue revisando os erros.':'Bom começo — volte às apostilas dos temas que errou e tente de novo.'}</p>
 <button class="btn" onclick="ir('simulados')">Novo simulado</button> <button class="btn sec" onclick="ir('apostilas')">Revisar apostilas</button></div>`;return}render()}
function conta(){const u=store.get('usuario',null);
 app.innerHTML=`<h2>Minha conta</h2><div class="card">${u?`<p>Cadastro salvo neste aparelho: <strong>${esc(u.nome)}</strong> (${esc(u.email)}).</p>
 <p>Seu progresso, plano e simulados ficam guardados neste navegador. Em outro aparelho, faça o cadastro novamente.</p>
 <button class="btn sec" onclick="store.set('usuario',null);usuario();render()">Sair</button>`:
 `<p>Cadastro gratuito, sem senha de servidor: seus dados e progresso ficam salvos <strong>neste aparelho</strong>.</p>
 <label>Nome</label><input id="nome" autocomplete="name"><label>E-mail</label><input id="email" type="email" autocomplete="email">
 <button class="btn" onclick="cadastrar()">Criar cadastro gratuito</button>`}</div>`}
function cadastrar(){const nome=document.getElementById('nome').value.trim(),email=document.getElementById('email').value.trim();
 if(!nome||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){alert('Preencha nome e um e-mail válido.');return}
 store.set('usuario',{nome,email});usuario();ir('inicio')}
function render(){usuario();({inicio,concursos,apostilas,simulados,plano,conta})[aba]()}
render();
// Tela de entrada: login / cadastro
let modoAuth='entrar';
function hashSenha(s){let h=0;for(let i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))>>>0}return 'h'+h}
function telaAuth(){
 document.querySelector('.abas').style.display='none';
 app.innerHTML=`<section class="hero" style="text-align:center">
 <h1>081 <span>APROVA</span></h1>
 <p>Estude de graça. Aprovação é o plano.<br>Plataforma gratuita criada pela <strong>081 Digital Studio</strong> pra quem quer estudar e não consegue pagar um cursinho.</p></section>
 <div class="card" style="max-width:480px;margin:0 auto">
 <div style="display:flex;gap:8px;margin-bottom:16px">
 <button class="btn ${modoAuth==='entrar'?'':'sec'}" style="flex:1" onclick="modoAuth='entrar';telaAuth()">Entrar</button>
 <button class="btn ${modoAuth==='cadastrar'?'':'sec'}" style="flex:1" onclick="modoAuth='cadastrar';telaAuth()">Cadastrar</button></div>
 ${modoAuth==='cadastrar'?`<label>Nome completo</label><input id="auth-nome" autocomplete="name" placeholder="Seu nome">`:''}
 <label>E-mail</label><input id="auth-email" type="email" autocomplete="email" placeholder="seu@email.com">
 <label>Senha</label><input id="auth-senha" type="password" autocomplete="${modoAuth==='cadastrar'?'new-password':'current-password'}" placeholder="Sua senha">
 <p id="auth-erro" style="color:#ff6b6b"></p>
 <button class="btn" style="width:100%" onclick="${modoAuth==='cadastrar'?'fazerCadastro()':'fazerLogin()'}">${modoAuth==='cadastrar'?'Criar conta gratuita':'Entrar na plataforma'}</button>
 <p style="font-size:.9em;opacity:.8">Cadastro 100% gratuito, sem mensalidade. Sua conta e seu progresso ficam salvos neste aparelho.</p>
 </div>`;
}
function authErro(m){document.getElementById('auth-erro').textContent=m}
function fazerCadastro(){
 const nome=document.getElementById('auth-nome').value.trim(),email=document.getElementById('auth-email').value.trim().toLowerCase(),senha=document.getElementById('auth-senha').value;
 if(!nome)return authErro('Informe seu nome.');
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return authErro('Informe um e-mail válido.');
 if(senha.length<4)return authErro('A senha precisa de pelo menos 4 caracteres.');
 const contas=store.get('contas',{});
 if(contas[email])return authErro('Já existe cadastro com esse e-mail neste aparelho. Use Entrar.');
 contas[email]={nome,senha:hashSenha(senha)};store.set('contas',contas);
 store.set('usuario',{nome,email});entrarPlataforma();
}
function fazerLogin(){
 const email=document.getElementById('auth-email').value.trim().toLowerCase(),senha=document.getElementById('auth-senha').value;
 const contas=store.get('contas',{});
 const c=contas[email];
 if(!c)return authErro('Cadastro não encontrado neste aparelho. Toque em Cadastrar pra criar sua conta gratuita.');
 if(c.senha!==hashSenha(senha))return authErro('Senha incorreta. Tente de novo.');
 store.set('usuario',{nome:c.nome,email});entrarPlataforma();
}
function entrarPlataforma(){document.querySelector('.abas').style.display='';aba='inicio';render()}
const _renderOriginal=render;
render=function(){if(!store.get('usuario',null)){usuario();telaAuth();return}_renderOriginal()};
render();
