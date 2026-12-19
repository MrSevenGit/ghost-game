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
       "\\nContas: " + numero(d.contas) +
       "\\nClas: " + numero(d.clas) +
       "\\nRAM: " + numero(d.ramMB) + " MB"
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
