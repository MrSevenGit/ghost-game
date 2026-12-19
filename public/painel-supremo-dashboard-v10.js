(function () {
"use strict";

if (window.GhostSupremoDashboard) return;

const menus = [
  ["👑","PAINEL PRINCIPAL"],
  ["👥","JOGADORES"],
  ["🏦","ECONOMIA & BANK"],
  ["⭐","VIP & BENEFÍCIOS"],
  ["⚔️","PVP & GUERRAS"],
  ["💀","DARKNET & CLÃS"],
  ["🛡️","SEGURANÇA"],
  ["💻","TERMINAL ROOT"],
  ["⚙️","EVENTOS GLOBAIS"],
  ["🔧","CONFIGURAÇÕES"],
  ["📜","LOGS & AUDITORIA"],
  ["🚪","SAIR DO PAINEL"]
];

const secoes = [
  ["👥","GERENCIAMENTO DE JOGADORES","#00cfff",
   ["Ver Jogadores","Banir","Desbanir","Kick","Suspender"]],
  ["🪙","ECONOMIA & GHOST BANK","#ffbf35",
   ["Adicionar GC","Retirar GC","Criar Código","Ver Transações"]],
  ["👑","VIP & BENEFÍCIOS","#bb55ff",
   ["Gerenciar VIP","Criar Benefício","Renovar em Massa"]],
  ["⚔️","PVP & GUERRAS","#ff405b",
   ["Iniciar Guerra","Ver Estatísticas","Configurar Eventos"]],
  ["💀","DARKNET & CLÃS","#00cfff",
   ["Criar Contrato","Gerenciar Clãs","Controlar Territórios"]],
  ["🛡️","SEGURANÇA E TERMINAL ROOT","#00ed95",
   ["Ver Logs","Ativar Modo Seguro","Executar Comandos"]]
];

const css = document.createElement("style");

css.textContent = `
#ghost-supremo-v10,
#ghost-supremo-v10 * {box-sizing:border-box}

#ghost-supremo-v10 {
 position:fixed;
 inset:0;
 z-index:12000;
 display:none;
 background:#030915;
 color:#ecf8ff;
 font:12px Arial,sans-serif;
 overflow:hidden;
}

#ghost-supremo-v10 .gs-app {
 display:grid;
 grid-template-rows:62px minmax(0,1fr) 38px;
 height:100%;
}

#ghost-supremo-v10 .gs-header {
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:12px;
 padding:8px 15px;
 border-bottom:2px solid #087ac2;
 background:linear-gradient(90deg,#071123,#091e35,#030810);
}

#ghost-supremo-v10 .gs-brand {
 color:#e9f8ff;
 font-size:23px;
 font-weight:900;
 text-shadow:0 0 12px #00baff;
 white-space:nowrap;
}

#ghost-supremo-v10 .gs-brand small {
 display:block;
 font-size:10px;
 color:#7edfff;
}

#ghost-supremo-v10 .gs-badge {
 color:#29ff90;
 border:1px solid #126b67;
 padding:8px;
 border-radius:6px;
}

#ghost-supremo-v10 .gs-layout {
 display:grid;
 grid-template-columns:185px minmax(0,1fr) 205px;
 min-height:0;
 gap:8px;
 padding:8px;
}

#ghost-supremo-v10 .gs-nav,
#ghost-supremo-v10 .gs-center,
#ghost-supremo-v10 .gs-right {
 min-height:0;
 overflow-y:auto;
}

#ghost-supremo-v10 button {
 cursor:pointer;
 color:#edfaff;
 background:#082039;
 border:1px solid #126fae;
 border-radius:5px;
 padding:8px;
 font:inherit;
 text-align:left;
}

#ghost-supremo-v10 button:focus-visible {
 outline:2px solid #ffe033;
}

#ghost-supremo-v10 .gs-nav {
 display:flex;
 flex-direction:column;
 gap:4px;
}

#ghost-supremo-v10 .gs-nav button {
 padding:10px 8px;
 font-weight:bold;
}

#ghost-supremo-v10 .gs-nav button.gs-active {
 background:#5b1019;
 border-color:#ff354d;
 box-shadow:inset 0 0 12px #a91b30;
}

#ghost-supremo-v10 .gs-welcome {
 padding:16px;
 margin-bottom:9px;
 border:1px solid #087fcf;
 border-radius:7px;
 background:linear-gradient(110deg,#081426,#153450,#070c18);
}

#ghost-supremo-v10 .gs-welcome strong {
 color:#ffdf49;
 font-size:19px;
}

#ghost-supremo-v10 .gs-cards {
 display:grid;
 grid-template-columns:repeat(2,minmax(0,1fr));
 gap:9px;
}

#ghost-supremo-v10 .gs-card,
#ghost-supremo-v10 .gs-sidebox {
 border:1px solid var(--accent,#00cfff);
 border-radius:7px;
 background:#07111f;
 box-shadow:inset 0 0 16px #071e34;
 overflow:hidden;
}

#ghost-supremo-v10 .gs-card h3,
#ghost-supremo-v10 .gs-sidebox h3 {
 margin:0;
 padding:10px;
 color:#fff;
 background:color-mix(in srgb,var(--accent,#00cfff) 23%,#07111f);
 font-size:13px;
}

#ghost-supremo-v10 .gs-card-body {
 display:grid;
 grid-template-columns:1fr 1fr;
 gap:9px;
 padding:10px;
}

#ghost-supremo-v10 .gs-illustration {
 display:flex;
 flex-direction:column;
 justify-content:center;
 align-items:center;
 gap:8px;
 color:#ffde57;
 border-right:1px solid #1a344b;
 text-align:center;
}

#ghost-supremo-v10 .gs-illustration span {
 font-size:48px;
}

#ghost-supremo-v10 .gs-actions {
 display:flex;
 flex-direction:column;
 gap:5px;
}

#ghost-supremo-v10 .gs-actions button {
 color:#a9e8ff;
 padding:7px;
}

#ghost-supremo-v10 .gs-right {
 display:flex;
 flex-direction:column;
 gap:9px;
}

#ghost-supremo-v10 .gs-sidebox {
 --accent:#00cfff;
 padding-bottom:8px;
}

#ghost-supremo-v10 .gs-sidebox p {
 padding:0 10px;
 line-height:1.6;
}


#ghost-supremo-v10 #gs-jogadores-modal {
  position:absolute;
  inset:0;
  z-index:50;
  display:none;
  align-items:center;
  justify-content:center;
  background:rgba(0,5,15,.88);
  padding:16px;
}
#ghost-supremo-v10 .gs-jogadores-box {
  width:min(760px,96%);
  max-height:85%;
  background:#071527;
  border:1px solid #00cfff;
  border-radius:12px;
  box-shadow:0 0 35px #00cfff33;
  padding:20px;
  display:flex;
  flex-direction:column;
  gap:12px;
}
#ghost-supremo-v10 .gs-jogadores-topo {
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:10px;
  color:#00eaff;
  font-size:16px;
}
#ghost-supremo-v10 #gs-jogadores-fechar {
  background:#10243b;
  color:#fff;
  border:1px solid #00cfff;
  padding:8px 12px;
  cursor:pointer;
}
#ghost-supremo-v10 #gs-jogadores-busca {
  background:#020817;
  border:1px solid #1c6789;
  color:#fff;
  padding:12px;
  border-radius:6px;
  width:100%;
}
#ghost-supremo-v10 .gs-jogadores-lista {
  overflow-y:auto;
  min-height:70px;
}
#ghost-supremo-v10 .gs-jogador-linha {
  display:flex;
  justify-content:space-between;
  gap:15px;
  padding:12px;
  border-bottom:1px solid #17334d;
}

#ghost-supremo-v10 .gs-jogador-acoes {
 display:flex;
 gap:8px;
}
#ghost-supremo-v10 .gs-kick-btn {
 background:#501423;
 color:#ffb3c0;
 border:1px solid #ff405b;
 border-radius:5px;
 padding:6px 12px;
 cursor:pointer;
}
#ghost-supremo-v10 .gs-kick-btn:disabled {
 opacity:.35;
 cursor:not-allowed;
}
#ghost-supremo-v10 .gs-kick-confirmar {
 position:absolute;
 inset:0;
 z-index:60;
 display:flex;
 align-items:center;
 justify-content:center;
 background:rgba(0,0,0,.85);
}
#ghost-supremo-v10 .gs-kick-box {
 width:min(420px,92%);
 padding:24px;
 background:#091526;
 border:1px solid #ff405b;
 border-radius:12px;
 text-align:center;
 box-shadow:0 0 30px #ff405b33;
}
#ghost-supremo-v10 .gs-kick-box h3 {
 color:#ff6075;
}
#ghost-supremo-v10 .gs-kick-botoes {
 display:flex;
 gap:10px;
 justify-content:center;
 margin-top:20px;
}
#ghost-supremo-v10 .gs-kick-botoes button {
 padding:10px;
 border-radius:6px;
 cursor:pointer;
}
#ghost-supremo-v10 .gs-kick-cancelar {
 background:#13253b;
 color:white;
 border:1px solid #3977a5;
}
#ghost-supremo-v10 .gs-kick-executar {
 background:#751b2d;
 color:white;
 border:1px solid #ff405b;
}
#ghost-supremo-v10 .gs-kick-resultado {
 color:#2dff8b;
}

#ghost-supremo-v10 .gs-ban-btn {
  background:#651728;
  color:#ffd6de;
  border:1px solid #ff405b;
  border-radius:5px;
  padding:6px 10px;
  cursor:pointer;
}
#ghost-supremo-v10 .gs-desban-btn {
  background:#103d30;
  color:#55ffae;
  border-color:#21d88b;
}
#ghost-supremo-v10 .gs-ban-btn:disabled {
  opacity:.35;
  cursor:not-allowed;
}
#ghost-supremo-v10 .gs-ban-executar {
  background:#751b2d;
  color:white;
  border:1px solid #ff405b;
}
#ghost-supremo-v10 .gs-ban-executar:disabled {
  opacity:.5;
  cursor:wait;
}
#ghost-supremo-v10 .gs-jogador-acoes {
  flex-wrap:wrap;
  justify-content:flex-end;
}

#ghost-supremo-v10 .gs-suspender-btn {
  background:#554016;
  color:#ffe4a0;
  border:1px solid #ffbf35;
  border-radius:5px;
  padding:6px 10px;
  cursor:pointer;
}
#ghost-supremo-v10 .gs-suspender-btn:disabled {
  opacity:.35;
  cursor:not-allowed;
}
#ghost-supremo-v10 .gs-suspender-duracao {
  display:block;
  width:100%;
  margin-top:16px;
  padding:11px;
  background:#020817;
  color:white;
  border:1px solid #ffbf35;
  border-radius:6px;
}
#ghost-supremo-v10 .gs-suspender-executar {
  background:#715015;
  color:white;
  border:1px solid #ffbf35;
}
#ghost-supremo-v10 .gs-suspender-executar:disabled {
  opacity:.5;
  cursor:wait;
}

#ghost-supremo-v10 #gs-financeiro-modal {
 position:absolute;
 inset:0;
 z-index:55;
 display:none;
 align-items:center;
 justify-content:center;
 background:rgba(0,5,15,.9);
 padding:15px;
}
#ghost-supremo-v10 .gs-financeiro-box {
 width:min(600px,96%);
 max-height:90%;
 overflow-y:auto;
 background:#071527;
 border:1px solid #ffbf35;
 border-radius:12px;
 padding:22px;
 display:flex;
 flex-direction:column;
 gap:12px;
 box-shadow:0 0 35px #ffbf3533;
}
#ghost-supremo-v10 .gs-financeiro-topo {
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:12px;
 color:#ffcf55;
 font-size:17px;
}
#ghost-supremo-v10 .gs-financeiro-fechar {
 background:#10243b;
 color:white;
 border:1px solid #00cfff;
 padding:8px 12px;
 cursor:pointer;
}
#ghost-supremo-v10 .gs-financeiro-box h3 {
 color:#ffcf55;
}
#ghost-supremo-v10 .gs-financeiro-box input,
#ghost-supremo-v10 .gs-financeiro-box select {
 width:100%;
 background:#020817;
 color:white;
 border:1px solid #805e20;
 border-radius:6px;
 padding:12px;
}
#ghost-supremo-v10 .gs-financeiro-saldos {
 display:grid;
 grid-template-columns:1fr 1fr;
 gap:10px;
}
#ghost-supremo-v10 .gs-financeiro-saldos div,
#ghost-supremo-v10 .gs-financeiro-previa {
 background:#102239;
 padding:13px;
 border:1px solid #29445b;
 border-radius:7px;
}
#ghost-supremo-v10 .gs-financeiro-saldos strong,
#ghost-supremo-v10 .gs-financeiro-previa strong {
 color:#2dff8b;
}
#ghost-supremo-v10 .gs-financeiro-status {
 color:#8edfff;
}
#ghost-supremo-v10 .gs-financeiro-confirmar {
 padding:12px;
 background:#755315;
 color:white;
 border:1px solid #ffbf35;
 border-radius:7px;
}
#ghost-supremo-v10 .gs-financeiro-confirmar:disabled {
 opacity:.45;
 cursor:not-allowed;
}
#ghost-supremo-v10 .gs-footer {
 display:flex;
 justify-content:space-between;
 align-items:center;
 padding:5px 12px;
 border-top:2px solid #087ac2;
 color:#2dff8b;
 background:#061323;
}

#ghost-supremo-v10 .gs-note {
 color:#ffc84a;
}

@media (max-width:900px) and (orientation:landscape) {
 #ghost-supremo-v10 .gs-layout {
   grid-template-columns:145px minmax(0,1fr) 150px;
   gap:5px;
   padding:5px;
 }
 #ghost-supremo-v10 .gs-brand {font-size:17px}
 #ghost-supremo-v10 .gs-nav button {padding:7px 5px}
 #ghost-supremo-v10 .gs-card-body {gap:5px;padding:6px}
 #ghost-supremo-v10 .gs-illustration span {font-size:29px}
}

@media (orientation:portrait) {
 #ghost-supremo-v10 .gs-layout {
   display:block;
   overflow-y:auto;
 }
 #ghost-supremo-v10 .gs-nav,
 #ghost-supremo-v10 .gs-center,
 #ghost-supremo-v10 .gs-right {overflow:visible}
 #ghost-supremo-v10 .gs-nav {
   display:grid;
   grid-template-columns:repeat(2,minmax(0,1fr));
   margin-bottom:12px;
 }
 #ghost-supremo-v10 .gs-cards {grid-template-columns:1fr}
 #ghost-supremo-v10 .gs-right {margin-top:12px}
}
`;

document.head.appendChild(css);

const root = document.createElement("div");
root.id = "ghost-supremo-v10";

root.innerHTML = `
<div class="gs-app">
 <header class="gs-header">
  <div class="gs-brand">
   👑 GHOST NET
   <small>PAINEL SUPREMO DO DONO v10.0</small>
  </div>
  <span class="gs-badge">PRÉVIA VISUAL · SEM DADOS REAIS</span>
  <button type="button" id="gs-close">✕ FECHAR</button>
 </header>

 <div class="gs-layout">
  <nav class="gs-nav" aria-label="Menu administrativo"></nav>

  <main class="gs-center">
   <section class="gs-welcome">
    <strong>👑 BEM-VINDO, DONO DO JOGO!</strong>
    <p>Controle Total • Domínio Absoluto</p>
    <div class="gs-note">Modo demonstração. Nenhum comando é enviado.</div>
   </section>
   <div class="gs-cards"></div>
  </main>

  <aside class="gs-right">
   <div class="gs-sidebox">
    <h3>📊 ESTATÍSTICAS DO SERVIDOR</h3>
    <p>Jogadores Online: aguardando integração</p>
    <p>GC em circulação: aguardando integração</p>
    <p>Clãs registrados: aguardando integração</p>
   </div>
   <div class="gs-sidebox">
    <h3>⚡ ATIVIDADE RECENTE</h3>
    <p>Nenhum evento real carregado.</p>
   </div>
   <div class="gs-sidebox">
    <h3>🌐 CONTROLE GLOBAL</h3>
    <p>Avisos disponíveis após integração segura.</p>
   </div>
  </aside>
 </div>

 <footer class="gs-footer">
  <span>● MODO PRÉVIA</span>
  <span id="gs-feedback">Comandos desativados</span>
 </footer>
</div>`;

document.body.appendChild(root);

const nav = root.querySelector(".gs-nav");
const cards = root.querySelector(".gs-cards");
const feedback = root.querySelector("#gs-feedback");

menus.forEach(([icone, nome], indice) => {
 const botao = document.createElement("button");
 botao.type = "button";
 botao.textContent = `${icone} ${nome}`;

 if (!indice) botao.classList.add("gs-active");

 botao.addEventListener("click", () => {
   if (indice === menus.length - 1) {
     root.style.display = "none";
     return;
   }

   nav.querySelectorAll("button")
      .forEach(b => b.classList.remove("gs-active"));

   botao.classList.add("gs-active");
   feedback.textContent = `Seção selecionada: ${nome}`;
 });

 nav.appendChild(botao);
});

secoes.forEach(([icone,titulo,cor,acoes]) => {
 const card = document.createElement("section");
 card.className = "gs-card";
 card.style.setProperty("--accent",cor);

 card.innerHTML = `
  <h3>${icone} ${titulo}</h3>
  <div class="gs-card-body">
   <div class="gs-illustration">
    <span>${icone}</span>
    <small>PAINEL DE CONTROLE</small>
   </div>
   <div class="gs-actions"></div>
  </div>`;

 const area = card.querySelector(".gs-actions");

 acoes.forEach(acao => {
   const botao = document.createElement("button");
   botao.type = "button";
   botao.textContent = acao;
   botao.addEventListener("click", () => {
     if (acao === "Ver Jogadores") {
       if (typeof socket === "undefined" || !socket.connected) {
         feedback.textContent = "Servidor desconectado.";
         return;
       }

       feedback.textContent = "Consultando jogadores...";

       socket.timeout(8000).emit(
         "admin_v10_jogadores",
         (erro, resposta) => {
           if (erro || !resposta || !resposta.ok) {
             feedback.textContent =
               "Erro ao consultar jogadores: " +
               (resposta?.erro || "sem resposta");
             return;
           }

           const jogadores = Array.isArray(resposta.jogadores)
             ? resposta.jogadores : [];

           let janela = root.querySelector("#gs-jogadores-modal");

           if (!janela) {
             janela = document.createElement("div");
             janela.id = "gs-jogadores-modal";
             janela.setAttribute("role", "dialog");
             janela.setAttribute("aria-modal", "true");
             janela.setAttribute("aria-label", "Gerenciamento de jogadores");

             janela.innerHTML = `
               <div class="gs-jogadores-box">
                 <div class="gs-jogadores-topo">
                   <strong>👥 GERENCIAMENTO DE JOGADORES</strong>
                   <button type="button" id="gs-jogadores-fechar">✕</button>
                 </div>
                 <div class="gs-jogadores-info"></div>
                 <input id="gs-jogadores-busca"
                   aria-label="Pesquisar jogador"
                   placeholder="Pesquisar jogador..."
                   autocomplete="off">
                 <div class="gs-jogadores-lista"></div>
               </div>
             `;

             root.appendChild(janela);

             janela.querySelector("#gs-jogadores-fechar")
               .addEventListener("click", () => {
                 janela.style.display = "none";
               });

             janela.addEventListener("click", event => {
               if (event.target === janela) {
                 janela.style.display = "none";
               }
             });
           }

           janela.querySelector(".gs-jogadores-info").textContent =
             "Total de contas: " + resposta.total;

           const lista = janela.querySelector(".gs-jogadores-lista");
           const busca = janela.querySelector("#gs-jogadores-busca");

           function renderizar(filtro = "") {
             lista.replaceChildren();

             const filtrados = jogadores.filter(j =>
               String(j.nome || "").toLowerCase()
                 .includes(filtro.toLowerCase())
             );

             filtrados.forEach(j => {
               const linha = document.createElement("div");
               linha.className = "gs-jogador-linha";

               const nome = document.createElement("span");
               nome.textContent = "#" + (j.id ?? "?") + "  " + j.nome;

               const estado = document.createElement("span");
               estado.textContent = j.online ? "● ONLINE" : "● OFFLINE";
               estado.style.color = j.online ? "#2dff8b" : "#94a3b8";

               const acoes = document.createElement("div");
               acoes.className = "gs-jogador-acoes";

               const kick = document.createElement("button");
               kick.type = "button";
               kick.textContent = "KICK";
               kick.className = "gs-kick-btn";

               const protegido =
                 String(j.nome).toLowerCase() === "dom" ||
                 j.id === 1;

               kick.disabled = protegido || !j.online;

               kick.addEventListener("click", () => {
                 const confirmar = document.createElement("div");
                 confirmar.className = "gs-kick-confirmar";

                 confirmar.innerHTML = `
                   <div class="gs-kick-box">
                     <h3>⚠️ CONFIRMAR KICK</h3>
                     <p>Desconectar o jogador selecionado?</p>
                     <strong class="gs-kick-alvo"></strong>
                     <div class="gs-kick-botoes">
                       <button type="button" class="gs-kick-cancelar">CANCELAR</button>
                       <button type="button" class="gs-kick-executar">CONFIRMAR KICK</button>
                     </div>
                     <p class="gs-kick-resultado"></p>
                   </div>
                 `;

                 confirmar.querySelector(".gs-kick-alvo").textContent =
                   "#" + j.id + " " + j.nome;

                 janela.appendChild(confirmar);

                 confirmar.querySelector(".gs-kick-cancelar")
                   .addEventListener("click", () => confirmar.remove());

                 confirmar.querySelector(".gs-kick-executar")
                   .addEventListener("click", () => {
                     const executar = confirmar.querySelector(".gs-kick-executar");
                     executar.disabled = true;

                     socket.timeout(8000).emit(
                       "admin_v10_kick",
                       j.nome,
                       (erro, resposta) => {
                         const resultado = confirmar.querySelector(".gs-kick-resultado");

                         if (erro || !resposta || !resposta.ok) {
                           resultado.textContent =
                             "ERRO: " + (resposta?.erro || "Sem resposta");
                           executar.disabled = false;
                           return;
                         }

                         resultado.textContent =
                           "Jogador desconectado com sucesso.";

                         kick.disabled = true;
                         estado.textContent = "● OFFLINE";
                         estado.style.color = "#94a3b8";

                         setTimeout(() => confirmar.remove(), 1500);
                       }
                     );
                   });
               });

               const banir = document.createElement("button");
               banir.type = "button";
               banir.className = "gs-ban-btn";

               function atualizarBotoes() {
                 banir.textContent = j.banido ? "DESBANIR" : "BANIR";
                 banir.classList.toggle("gs-desban-btn", !!j.banido);
                 banir.disabled = protegido;
                 kick.disabled = protegido || !j.online || !!j.banido;
               }

               banir.addEventListener("click", () => {
                 if (protegido) return;

                 const desbanindo = !!j.banido;
                 const acao = desbanindo ? "DESBANIR" : "BANIR";
                 const evento = desbanindo
                   ? "admin_v10_desbanir"
                   : "admin_v10_banir";

                 const confirmar = document.createElement("div");
                 confirmar.className = "gs-kick-confirmar";

                 confirmar.innerHTML = `
                   <div class="gs-kick-box">
                     <h3 class="gs-ban-titulo"></h3>
                     <p class="gs-ban-descricao"></p>
                     <strong class="gs-ban-alvo"></strong>

                     <div class="gs-kick-botoes">
                       <button type="button" class="gs-kick-cancelar">
                         CANCELAR
                       </button>
                       <button type="button" class="gs-ban-executar"></button>
                     </div>

                     <p class="gs-kick-resultado" role="status"></p>
                   </div>
                 `;

                 confirmar.querySelector(".gs-ban-titulo").textContent =
                   "CONFIRMAR " + acao;

                 confirmar.querySelector(".gs-ban-descricao").textContent =
                   desbanindo
                     ? "Restaurar o acesso desta conta?"
                     : "Bloquear o acesso desta conta?";

                 confirmar.querySelector(".gs-ban-alvo").textContent =
                   "#" + j.id + " " + j.nome;

                 const executar = confirmar.querySelector(".gs-ban-executar");
                 executar.textContent = "CONFIRMAR " + acao;

                 confirmar.querySelector(".gs-kick-cancelar")
                   .addEventListener("click", () => confirmar.remove());

                 executar.addEventListener("click", () => {
                   executar.disabled = true;

                   const resultado = confirmar.querySelector(".gs-kick-resultado");
                   resultado.textContent = "Processando...";

                   if (typeof socket === "undefined" || !socket.connected) {
                     resultado.textContent = "Servidor desconectado.";
                     executar.disabled = false;
                     return;
                   }

                   socket.timeout(10000).emit(
                     evento,
                     j.nome,
                     (erro, resposta) => {
                       if (erro || !resposta || !resposta.ok) {
                         resultado.textContent =
                           "ERRO: " + (resposta?.erro || "Sem resposta");
                         executar.disabled = false;
                         return;
                       }

                       j.banido = !!resposta.banido;

                       if (j.banido) {
                         j.online = false;
                       }

                       atualizarBotoes();

                       resultado.textContent = j.banido
                         ? "Conta banida com sucesso."
                         : "Conta desbanida com sucesso.";

                       feedback.textContent = resultado.textContent;

                       setTimeout(() => {
                         confirmar.remove();
                         renderizar(busca.value);
                       }, 1200);
                     }
                   );
                 });

                 janela.appendChild(confirmar);
               });

               acoes.appendChild(kick);
               const suspender = document.createElement("button");
               suspender.type = "button";
               suspender.textContent = "SUSPENDER";
               suspender.className = "gs-suspender-btn";
               suspender.disabled = protegido || !!j.banido;

               suspender.addEventListener("click", () => {
                 if (protegido || j.banido) return;

                 const confirmar = document.createElement("div");
                 confirmar.className = "gs-kick-confirmar";

                 confirmar.innerHTML = `
                   <div class="gs-kick-box">
                     <h3>⏱️ SUSPENSÃO TEMPORÁRIA</h3>
                     <p>Suspender o acesso deste jogador?</p>
                     <strong class="gs-suspender-alvo"></strong>

                     <select class="gs-suspender-duracao">
                       <option value="10">10 minutos</option>
                       <option value="60">1 hora</option>
                       <option value="1440">24 horas</option>
                       <option value="10080">7 dias</option>
                     </select>

                     <div class="gs-kick-botoes">
                       <button type="button" class="gs-kick-cancelar">
                         CANCELAR
                       </button>
                       <button type="button" class="gs-suspender-executar">
                         CONFIRMAR SUSPENSÃO
                       </button>
                     </div>

                     <p class="gs-kick-resultado" role="status"></p>
                   </div>
                 `;

                 confirmar.querySelector(".gs-suspender-alvo").textContent =
                   "#" + j.id + " " + j.nome;

                 confirmar.querySelector(".gs-kick-cancelar")
                   .addEventListener("click", () => confirmar.remove());

                 confirmar.querySelector(".gs-suspender-executar")
                   .addEventListener("click", () => {
                     const executar = confirmar.querySelector(".gs-suspender-executar");
                     const duracao = confirmar.querySelector(".gs-suspender-duracao");
                     const minutos = Number(duracao.value);
                     const resultado = confirmar.querySelector(".gs-kick-resultado");

                     if (![10, 60, 1440, 10080].includes(minutos)) {
                       resultado.textContent = "Duração inválida.";
                       return;
                     }

                     if (typeof socket === "undefined" || !socket.connected) {
                       resultado.textContent = "Servidor desconectado.";
                       return;
                     }

                     executar.disabled = true;
                     resultado.textContent = "Processando suspensão...";

                     socket.timeout(10000).emit(
                       "admin_v10_suspender",
                       { nome: j.nome, minutos },
                       (erro, resposta) => {
                         if (erro || !resposta || !resposta.ok) {
                           resultado.textContent =
                             "ERRO: " + (resposta?.erro || "Sem resposta");
                           executar.disabled = false;
                           return;
                         }

                         j.online = false;
                         estado.textContent = "● OFFLINE";
                         estado.style.color = "#94a3b8";
                         kick.disabled = true;

                         resultado.textContent =
                           "Conta suspensa temporariamente.";

                         feedback.textContent = resultado.textContent;

                         setTimeout(() => {
                           confirmar.remove();
                           renderizar(busca.value);
                         }, 1200);
                       }
                     );
                   });

                 janela.appendChild(confirmar);
               });

               acoes.appendChild(banir);
               acoes.appendChild(suspender);
               atualizarBotoes();
               linha.append(nome, estado, acoes);
               lista.appendChild(linha);
             });

             if (!filtrados.length) {
               lista.textContent = "Nenhum jogador encontrado.";
             }
           }

           busca.value = "";
           busca.oninput = () => renderizar(busca.value);
           renderizar();
           janela.style.display = "flex";
           busca.focus();

           feedback.textContent =
             "Lista de jogadores carregada: " + resposta.total;
         }
       );
       return;
     }


     if (acao === "Adicionar GC" || acao === "Retirar GC") {
       const retirandoGC = acao === "Retirar GC";
       let janela = root.querySelector("#gs-financeiro-modal");

       if (!janela) {
         janela = document.createElement("div");
         janela.id = "gs-financeiro-modal";
         janela.setAttribute("role", "dialog");
         janela.setAttribute("aria-modal", "true");
         janela.setAttribute("aria-label", "Adicionar GhostCoins");

         janela.innerHTML = `
           <div class="gs-financeiro-box">
             <div class="gs-financeiro-topo">
               <strong>🪙 ECONOMIA & GHOST BANK</strong>
               <button type="button" class="gs-financeiro-fechar">✕</button>
             </div>

             <h3>ADICIONAR GHOSTCOINS</h3>

             <label for="gs-financeiro-jogador">Jogador</label>
             <select id="gs-financeiro-jogador"></select>

             <div class="gs-financeiro-saldos">
               <div>Carteira: <strong id="gs-saldo">---</strong></div>
               <div>Cofre: <strong id="gs-cofre">---</strong></div>
             </div>

             <label for="gs-financeiro-valor">Quantidade de GC</label>
             <input
               id="gs-financeiro-valor"
               type="number"
               min="1"

               step="1"
               placeholder="Digite a quantidade"
             >

             <div class="gs-financeiro-previa">
               Novo saldo previsto:
               <strong id="gs-financeiro-novo">---</strong>
             </div>

             <p class="gs-financeiro-status" role="status"></p>

             <button type="button" class="gs-financeiro-confirmar" disabled>
               CONFIRMAR ADIÇÃO DE GC
             </button>

             <small>Operações administrativas registradas no extrato.</small>
           </div>
         `;

         root.appendChild(janela);

         janela.querySelector(".gs-financeiro-fechar")
           .addEventListener("click", () => {
             janela.style.display = "none";
           });
       }

       janela.setAttribute(
         "aria-label",
         retirandoGC ? "Retirar GhostCoins" : "Spawnar GhostCoins"
       );

       janela.querySelector(".gs-financeiro-box h3").textContent =
         retirandoGC ? "RETIRAR GHOSTCOINS" : "SPAWNAR GHOSTCOINS";

       janela.querySelector(".gs-financeiro-confirmar").textContent =
         retirandoGC ? "CONFIRMAR RETIRADA DE GC" : "CONFIRMAR SPAWN DE GC";

       const seletor = janela.querySelector("#gs-financeiro-jogador");
       const campo = janela.querySelector("#gs-financeiro-valor");
       const status = janela.querySelector(".gs-financeiro-status");
       const saldoEl = janela.querySelector("#gs-saldo");
       const cofreEl = janela.querySelector("#gs-cofre");
       const novoEl = janela.querySelector("#gs-financeiro-novo");

       let saldoAtual = null;
       let consultaAtual = 0;

       const formatar = valor =>
         Number(valor).toLocaleString("pt-BR") + " GC";

       function atualizarPrevia() {
         const valor = Number(campo.value);

         novoEl.textContent =
           saldoAtual !== null &&
           campo.value.trim() !== "" &&
           Number.isSafeInteger(valor) &&
           valor >= 1 &&
           valor > 0 &&
           Number.isSafeInteger(saldoAtual + (retirandoGC ? -valor : valor)) && (!retirandoGC || valor <= saldoAtual)
             ? formatar(saldoAtual + (retirandoGC ? -valor : valor))
             : "---";
       }

       function consultar() {
         const pedido = ++consultaAtual;
         saldoAtual = null;
         saldoEl.textContent = "---";
         cofreEl.textContent = "---";
         atualizarPrevia();

         if (typeof socket === "undefined" || !socket.connected) {
           status.textContent = "Servidor desconectado.";
           return;
         }

         if (!seletor.value) {
           status.textContent = "Selecione um jogador.";
           return;
         }

         status.textContent = "Consultando saldo...";

         socket.timeout(8000).emit(
           "admin_v10_consultar_gc",
           seletor.value,
           (erro, resposta) => {
             if (pedido !== consultaAtual) return;

             if (erro || !resposta || !resposta.ok) {
               status.textContent =
                 "Consulta indisponível: " +
                 (resposta?.erro || "sem resposta");
               return;
             }

             const dados = resposta.jogador;

             if (!dados ||
                 !Number.isSafeInteger(dados.saldo) ||
                 !Number.isSafeInteger(dados.cofre)) {
               status.textContent = "Dados financeiros inválidos.";
               return;
             }

             saldoAtual = dados.saldo;
             saldoEl.textContent = formatar(dados.saldo);
             cofreEl.textContent = formatar(dados.cofre);
             status.textContent = "Saldo consultado com sucesso.";
             atualizarPrevia();
             validarGC();
           }
         );
       }


       const confirmarGC = janela.querySelector(".gs-financeiro-confirmar");

       function validarGC() {
         const valor = Number(campo.value);
         const valido =
           saldoAtual !== null &&
           campo.value.trim() !== "" &&
           Number.isSafeInteger(valor) &&
           valor >= 1 &&
           Number.isSafeInteger(saldoAtual + (retirandoGC ? -valor : valor)) && (!retirandoGC || valor <= saldoAtual);

         confirmarGC.disabled = !valido;
         return valido;
       }

       confirmarGC.onclick = () => {
         if (!validarGC() || !seletor.value) return;

         const nome = seletor.value;
         const valor = Number(campo.value);
         const saldoEsperado = saldoAtual;

         const confirmacao = document.createElement("div");
         confirmacao.className = "gs-kick-confirmar";
         confirmacao.id = "gs-financeiro-confirmacao-final";

         confirmacao.innerHTML = `
           <div class="gs-kick-box">
             <h3 class="gs-gc-titulo"></h3>
             <p class="gs-gc-resumo"></p>
             <div class="gs-kick-botoes">
               <button type="button" class="gs-kick-cancelar">
                 CANCELAR
               </button>
               <button type="button" class="gs-gc-executar">
                 CONFIRMAR
               </button>
             </div>
             <p class="gs-kick-resultado" role="status"></p>
           </div>
         `;

         confirmacao.querySelector(".gs-gc-titulo").textContent =
           retirandoGC ? "CONFIRMAR RETIRADA" : "CONFIRMAR SPAWN";

         confirmacao.querySelector(".gs-gc-resumo").textContent =
           nome + (retirandoGC ? " | -" : " | +") + formatar(valor) +
           " | Saldo previsto: " + formatar(saldoEsperado + (retirandoGC ? -valor : valor));

         confirmacao.querySelector(".gs-kick-cancelar").onclick =
           () => confirmacao.remove();

         confirmacao.querySelector(".gs-gc-executar").onclick = () => {
           const executar = confirmacao.querySelector(".gs-gc-executar");
           const resultado = confirmacao.querySelector(".gs-kick-resultado");

           if (!socket.connected ||
               seletor.value !== nome ||
               saldoAtual !== saldoEsperado ||
               Number(campo.value) !== valor) {
             resultado.textContent = "Dados alterados. Consulte novamente.";
             return;
           }

           executar.disabled = true;
           confirmarGC.disabled = true;
           resultado.textContent = "Processando...";

           socket.timeout(10000).emit(
             retirandoGC ? "admin_v10_retirar_gc" : "admin_v10_adicionar_gc",
             { nome, valor },
             (erro, resposta) => {
               if (erro || !resposta || !resposta.ok) {
                 resultado.textContent =
                   "Não foi possível confirmar a operação: " +
                   (resposta?.erro || "verifique o saldo antes de tentar novamente");
                 return;
               }

               resultado.textContent = retirandoGC
               ? "Retirada confirmada pelo servidor."
               : "Spawn confirmado pelo servidor.";
               campo.value = "";
               saldoAtual = null;
               novoEl.textContent = "---";
               status.textContent = "Operação registrada. Atualizando saldo...";
               setTimeout(() => {
                 confirmacao.remove();
                 consultar();
               }, 1000);
             }
           );
         };

         janela.appendChild(confirmacao);
       };

       seletor.onchange = consultar;
       campo.oninput = () => {
         atualizarPrevia();
         validarGC();
       };

       seletor.replaceChildren();
       campo.value = "";
       status.textContent = "Carregando jogadores...";
       saldoAtual = null;
       saldoEl.textContent = "---";
       cofreEl.textContent = "---";
       novoEl.textContent = "---";
       janela.style.display = "flex";

       if (typeof socket === "undefined" || !socket.connected) {
         status.textContent = "Servidor desconectado.";
         return;
       }

       socket.timeout(8000).emit(
         "admin_v10_jogadores",
         (erro, resposta) => {
           if (janela.style.display !== "flex") return;

           if (erro || !resposta || !resposta.ok) {
             status.textContent = "Erro ao carregar jogadores.";
             return;
           }

           const jogadores = Array.isArray(resposta.jogadores)
             ? resposta.jogadores : [];

           jogadores.forEach(j => {
             const opcao = document.createElement("option");
             opcao.value = j.nome;
             opcao.textContent = "#" + (j.id ?? "?") + " " + j.nome;
             seletor.appendChild(opcao);
           });

           consultar();
         }
       );

       return;
     }

     feedback.textContent = `${acao}: disponível após integração`;
   });
   area.appendChild(botao);
 });

 cards.appendChild(card);
});

root.querySelector("#gs-close")
 .addEventListener("click", () => {
   root.style.display = "none";
 });


function carregarEstatisticasV10() {
 const caixa = root.querySelector(".gs-right .gs-sidebox");

 if (!caixa) return;

 const mostrar = (texto) => {
   let area = caixa.querySelector(".gs-stats-dados");

   if (!area) {
     area = document.createElement("div");
     area.className = "gs-stats-dados";
     caixa.querySelectorAll("p").forEach(p => p.remove());
     caixa.appendChild(area);
   }

   area.textContent = texto;
   area.style.padding = "12px";
   area.style.lineHeight = "1.8";
   area.style.whiteSpace = "pre-line";
 };

 if (typeof socket === "undefined" || !socket.connected) {
   mostrar("Servidor desconectado.");
   return;
 }

 mostrar("Consultando estatisticas...");

 socket.timeout(8000).emit(
   "admin_v10_status",
   (erro, resposta) => {
     if (erro || !resposta || !resposta.ok) {
       mostrar("Consulta indisponivel ou acesso negado.");
       return;
     }

     const d = resposta.dados || {};

     const numero = (v) =>
       Number.isFinite(v) && v >= 0 ? v : "N/D";

     mostrar(
       "Jogadores Online: " + numero(d.online) +
       "\nContas: " + numero(d.contas) +
       "\nClas: " + numero(d.clas) +
       "\nRAM: " + numero(d.ramMB) + " MB"
     );
   }
 );
}

window.GhostSupremoDashboard = {
 abrir() {
   document.getElementById("modal-painel-dono")?.style
      .setProperty("display","none");
   root.style.display = "block";
   carregarEstatisticasV10();
 },
 fechar() {
   root.style.display = "none";
 }
};

})();
