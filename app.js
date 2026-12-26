const D=window.APROVA_DATA, app=document.getElementById('app');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('aprova_'+k))??d}catch(e){return d}},set(k,v){localStorage.setItem('aprova_'+k,JSON.stringify(v))}};
let aba='inicio', concursoSel=store.get('concurso','pmpe'), sim=null;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const conc=()=>D.concursos.find(c=>c.id===concursoSel)||D.concursos[0];
function usuario(){const u=store.get('usuario',null);document.getElementById('usuario').textContent=u?('Olá, '+u.nome):'Conta gratuita online'}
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
 app.innerHTML=`<h2>Simulados comentados</h2><div class="card"><p>Questões autorais no estilo das bancas, com gabarito comentado ao final de cada resposta. Erros ficam salvos para revisão.</p>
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
 app.innerHTML=`<h2>Minha conta</h2><div class="card">${u?`<p>Conta online: <strong>${esc(u.nome)}</strong> (${esc(u.email)}).</p>
 <p>Sua conta fica online e você entra com o mesmo e-mail e senha em qualquer aparelho. Seu progresso de estudo fica salvo neste navegador.</p>
 <button class="btn sec" onclick="sair()">Sair</button>`:
 `<p>Cadastro gratuito e online: entre com o mesmo e-mail e senha em qualquer aparelho.</p>
 <label>Nome</label><input id="nome" autocomplete="name"><label>E-mail</label><input id="email" type="email" autocomplete="email">
 <button class="btn" onclick="cadastrar()">Criar cadastro gratuito</button>`}</div>`}
function cadastrar(){const nome=document.getElementById('nome').value.trim(),email=document.getElementById('email').value.trim();
 if(!nome||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){alert('Preencha nome e um e-mail válido.');return}
 store.set('usuario',{nome,email});usuario();ir('inicio')}
function render(){usuario();({inicio,concursos,apostilas,simulados,plano,conta})[aba]()}
render();
// Tela de entrada: login / cadastro (Supabase Auth)
const SB_URL='https://gueguglphqabdrsxxzwy.supabase.co';
const SB_KEY='sb_publishable_HwyYP5aiqEh1c4MjXSXIBA_dxwUiy0r';
let modoAuth='entrar';
function sbHeaders(token){const h={'apikey':SB_KEY,'Content-Type':'application/json'};if(token)h['Authorization']='Bearer '+token;return h}
async function sbFetch(path,opts){const r=await fetch(SB_URL+path,opts);let j=null;try{j=await r.json()}catch(e){}return{r,j}}
function sessao(){return store.get('sessao',null)}
function salvarSessao(j,nomeFallback){
 const u=j.user||{};const nome=(u.user_metadata&&u.user_metadata.nome)||nomeFallback||(u.email||'').split('@')[0];
 store.set('sessao',{access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Date.now()+(j.expires_in||3600)*1000,user:{id:u.id,email:u.email,nome}});
 store.set('usuario',{nome,email:u.email,id:u.id});
}
async function registrarOnline(evento){
 try{const s=sessao();if(!s)return;
  await sbFetch('/rest/v1/profiles',{method:'POST',headers:{...sbHeaders(s.access_token),'Prefer':'resolution=merge-duplicates'},body:JSON.stringify({id:s.user.id,nome:s.user.nome,email:s.user.email})});
  await sbFetch('/rest/v1/acessos',{method:'POST',headers:sbHeaders(s.access_token),body:JSON.stringify({user_id:s.user.id,email:s.user.email,evento})});
 }catch(e){/* tabelas ainda nao criadas ou rede: nao trava o login */}
}
async function validarSessao(){
 const s=sessao();if(!s)return false;
 if(s.expires_at>Date.now()+60000)return true;
 try{const{r,j}=await sbFetch('/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:sbHeaders(),body:JSON.stringify({refresh_token:s.refresh_token})});
  if(r.ok&&j.access_token){salvarSessao(j,s.user.nome);return true}}catch(e){}
 store.set('sessao',null);store.set('usuario',null);return false;
}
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
 <label>Senha</label><input id="auth-senha" type="password" autocomplete="${modoAuth==='cadastrar'?'new-password':'current-password'}" placeholder="Sua senha (mínimo 6 caracteres)">
 <p id="auth-erro" style="color:#ff6b6b"></p>
 <button class="btn" id="auth-btn" style="width:100%" onclick="${modoAuth==='cadastrar'?'fazerCadastro()':'fazerLogin()'}">${modoAuth==='cadastrar'?'Criar conta gratuita':'Entrar na plataforma'}</button>
 <p style="font-size:.9em;opacity:.8">Cadastro 100% gratuito, sem mensalidade. Sua conta fica online: entre com o mesmo e-mail e senha em qualquer aparelho.</p>
 </div>`;
}
function authErro(m){const e=document.getElementById('auth-erro');if(e)e.textContent=m}
function authCarregando(on){const b=document.getElementById('auth-btn');if(b){b.disabled=on;b.textContent=on?'Aguarde…':(modoAuth==='cadastrar'?'Criar conta gratuita':'Entrar na plataforma')}}
function traduzErroAuth(j){
 const m=((j&&(j.msg||j.message||j.error_description||j.error))||'').toLowerCase();
 if(m.includes('invalid login credentials'))return 'E-mail ou senha incorretos. Confira e tente de novo.';
 if(m.includes('already registered')||m.includes('already exists'))return 'Esse e-mail já tem cadastro. Use Entrar.';
 if(m.includes('password'))return 'A senha precisa de pelo menos 6 caracteres.';
 if(m.includes('email not confirmed'))return 'Confira seu e-mail pra confirmar o cadastro e depois entre.';
 if(m.includes('rate limit')||m.includes('too many'))return 'Muitas tentativas seguidas. Aguarde um minuto e tente de novo.';
 return 'Não foi possível concluir agora. Confira sua internet e tente de novo.';
}
async function fazerCadastro(){
 const nome=document.getElementById('auth-nome').value.trim(),email=document.getElementById('auth-email').value.trim().toLowerCase(),senha=document.getElementById('auth-senha').value;
 if(!nome)return authErro('Informe seu nome.');
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return authErro('Informe um e-mail válido.');
 if(senha.length<6)return authErro('A senha precisa de pelo menos 6 caracteres.');
 authCarregando(true);
 try{const{r,j}=await sbFetch('/auth/v1/signup',{method:'POST',headers:sbHeaders(),body:JSON.stringify({email,password:senha,data:{nome}})});
  if(!r.ok)return authErro(traduzErroAuth(j));
  if(!j.access_token){modoAuth='entrar';telaAuth();authErro('Confira seu e-mail pra confirmar o cadastro e depois entre.');return}
  salvarSessao(j,nome);registrarOnline('cadastro');entrarPlataforma();
 }catch(e){authErro('Sem conexão com o servidor. Confira sua internet e tente de novo.')}
 finally{authCarregando(false)}
}
async function fazerLogin(){
 const email=document.getElementById('auth-email').value.trim().toLowerCase(),senha=document.getElementById('auth-senha').value;
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return authErro('Informe um e-mail válido.');
 if(!senha)return authErro('Informe sua senha.');
 authCarregando(true);
 try{const{r,j}=await sbFetch('/auth/v1/token?grant_type=password',{method:'POST',headers:sbHeaders(),body:JSON.stringify({email,password:senha})});
  if(!r.ok)return authErro(traduzErroAuth(j));
  salvarSessao(j);registrarOnline('login');entrarPlataforma();
 }catch(e){authErro('Sem conexão com o servidor. Confira sua internet e tente de novo.')}
 finally{authCarregando(false)}
}
async function sair(){
 const s=sessao();
 try{if(s)await sbFetch('/auth/v1/logout',{method:'POST',headers:sbHeaders(s.access_token)})}catch(e){}
 store.set('sessao',null);store.set('usuario',null);usuario();telaAuth();
}
function entrarPlataforma(){document.querySelector('.abas').style.display='';aba='inicio';_renderOriginal()}
const _renderOriginal=render;
render=function(){if(!sessao()||!store.get('usuario',null)){usuario();telaAuth();return}_renderOriginal()};
(async()=>{if(sessao()){const ok=await validarSessao();if(ok){registrarOnline('acesso');document.querySelector('.abas').style.display='';_renderOriginal();return}}render()})();
