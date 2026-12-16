(function() {
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <div id="modal-radar-ghost" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:9400;align-items:center;justify-content:center;padding:12px;" onclick="if(event.target===this)this.style.display='none'">
      <div style="background:#0a0f18;border:1px solid #38f2ff;border-radius:10px;width:100%;max-width:440px;max-height:84vh;display:flex;flex-direction:column;">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #1e293b;">
          <div><span style="color:#38f2ff;font-weight:900;font-size:14px;">📡 RADAR DE REDE</span><span id="radar-atk-badge" style="margin-left:8px;font-size:11px;color:#2dff75;font-weight:700;"></span></div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button onclick="rapido('scan')" style="background:#0d2536;border:1px solid #38f2ff;color:#38f2ff;border-radius:5px;padding:4px 8px;font-size:11px;font-weight:800;">🔄</button>
            <button onclick="document.getElementById('modal-radar-ghost').style.display='none'" style="background:none;border:none;color:#ff3b5c;font-size:18px;font-weight:bold;">✕</button>
          </div>
        </div>
        <div id="radar-contrato-box" style="padding:8px 12px 0 12px;"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:10px 12px 6px 12px;">
          <button id="rtab-bots" onclick="mudarAbaRadar('bots')" style="background:#112233;border:1px solid #38f2ff;color:#38f2ff;padding:8px;border-radius:6px;font-size:12px;font-weight:800;">🤖 SERVIDORES</button>
          <button id="rtab-players" onclick="mudarAbaRadar('players')" style="background:#0c131f;border:1px solid #1e293b;color:#94a3b8;padding:8px;border-radius:6px;font-size:12px;font-weight:800;">👤 HACKERS</button>
        </div>
        <div id="radar-lista-cards" style="padding:8px 12px 12px 12px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;"></div>
      </div>
    </div>
    <div id="modal-tutorial-ghost" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.9);z-index:9800;align-items:center;justify-content:center;padding:16px;">
      <div style="background:#0a0f18;border:1px solid #2dff75;border-radius:12px;width:100%;max-width:410px;padding:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span id="tut-step-badge" style="background:#11291d;border:1px solid #2dff75;color:#2dff75;font-size:10px;font-weight:800;padding:3px 8px;border-radius:99px;">PASSO 1 DE 5</span>
          <button onclick="fecharTutorialGhost()" style="background:none;border:none;color:#94a3b8;font-size:12px;font-weight:700;">Pular ✕</button>
        </div>
        <div id="tut-card-icon" style="font-size:32px;margin-bottom:6px;">📡</div>
        <div id="tut-card-titulo" style="font-size:16px;font-weight:900;color:#ffe033;margin-bottom:8px;"></div>
        <div id="tut-card-texto" style="font-size:13px;line-height:1.5;color:#cbd5e1;background:#060911;border:1px solid #1e293b;border-radius:8px;padding:12px;margin-bottom:14px;"></div>
        <div style="display:flex;gap:8px;">
          <button id="tut-btn-ant" onclick="mudarPassoTut(-1)" style="flex:1;background:#111827;border:1px solid #334155;color:#94a3b8;padding:10px;border-radius:7px;font-weight:800;font-size:12px;">⬅️ ANTERIOR</button>
          <button id="tut-btn-prox" onclick="mudarPassoTut(1)" style="flex:2;background:#2dff75;border:none;color:#000;padding:10px;border-radius:7px;font-weight:900;font-size:12px;">PRÓXIMO ➡️</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(wrap);
  window._dadosRadar = null;
  window._abaRadar = "bots";

  window.mudarAbaRadar = function(aba) {
    window._abaRadar = aba;
    const bBot = document.getElementById("rtab-bots");
    const bPly = document.getElementById("rtab-players");
    if (bBot && bPly) {
      bBot.style.background = aba === "bots" ? "#112233" : "#0c131f";
      bBot.style.borderColor = aba === "bots" ? "#38f2ff" : "#1e293b";
      bBot.style.color = aba === "bots" ? "#38f2ff" : "#94a3b8";
      bPly.style.background = aba === "players" ? "#261c0b" : "#0c131f";
      bPly.style.borderColor = aba === "players" ? "#ffe033" : "#1e293b";
      bPly.style.color = aba === "players" ? "#ffe033" : "#94a3b8";
    }
    window.renderizarRadarScan();
  };

  window.iniciarInvasaoRadar = function(ip, modoAuto = false) {
    document.getElementById("modal-radar-ghost").style.display = "none";
    if (modoAuto) rapido("suite_3em1 " + ip);
    else rapido("hack " + ip);
  };

  window.renderizarRadarScan = function() {
    const d = window._dadosRadar;
    if (!d) return;
    const badge = document.getElementById("radar-atk-badge");
    if (badge) badge.textContent = "⚔️ Ataque: Nv." + (d.meuAtk || 1);

    const cBox = document.getElementById("radar-contrato-box");
    if (cBox) {
      cBox.innerHTML = d.contrato ? `
        <div style="background:#1c1706;border:1px solid #ffe033;border-radius:8px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:10px;font-weight:800;color:#ffe033;">🎯 CONTRATO (+${d.contrato.bonus} GC)</div>
            <div style="font-size:12px;color:#fff;font-weight:700;">${d.contrato.nome} <span style="color:#94a3b8;font-size:11px;">(${d.contrato.ip})</span></div>
          </div>
          <button onclick="iniciarInvasaoRadar('${d.contrato.ip}')" style="background:#ffe033;color:#000;border:none;border-radius:6px;padding:7px 10px;font-size:11px;font-weight:900;">⚡ INVADIR</button>
        </div>` : "";
    }

    const cont = document.getElementById("radar-lista-cards");
    if (!cont) return;

    if (window._abaRadar === "bots") {
      const lista = d.bots || [];
      cont.innerHTML = lista.length ? lista.map(b => {
        const ehC = d.contrato && d.contrato.ip === b.ip;
        const ok = (d.meuAtk || 1) >= (b.def || 1);
        const cor = ok ? "#2dff75" : "#ff3b5c";
        const btnS = d.temSuite ? `<button onclick="iniciarInvasaoRadar('${b.ip}', true)" style="background:#1b1130;border:1px solid #a855f7;color:#d8b4fe;border-radius:6px;padding:7px 9px;font-size:11px;font-weight:800;">🤖 3-EM-1</button>` : "";
        return `<div style="background:#0d1421;border:1px solid ${ehC ? '#ffe033' : '#1e293b'};border-left:3px solid ${cor};border-radius:8px;padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div><div style="font-size:13px;font-weight:800;color:#fff;">${b.nome}</div><div style="font-size:11px;color:#94a3b8;margin-top:2px;">IP: <b style="color:#38f2ff;">${b.ip}</b> • Def: <b style="color:${cor};">Nv.${b.def}</b> • 💰 ~${b.recompensa} GC</div></div>
          <div style="display:flex;gap:5px;">${btnS}<button onclick="iniciarInvasaoRadar('${b.ip}')" style="background:#0d2b1d;border:1px solid #2dff75;color:#2dff75;border-radius:6px;padding:7px 11px;font-size:11px;font-weight:800;">⚡ INVADIR</button></div>
        </div>`;
      }).join("") : `<div style="text-align:center;color:#64748b;font-size:12px;padding:20px;">Nenhum servidor detectado.</div>`;
    } else {
      const lista = d.players || [];
      cont.innerHTML = lista.length ? lista.map(pl => {
        const tagC = pl.clan ? `<span style="color:#ffe033;">[${pl.clan}]</span> ` : "";
        return `<div style="background:#0d1421;border:1px solid #1e293b;border-left:3px solid #ffe033;border-radius:8px;padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div><div style="font-size:13px;font-weight:800;color:#fff;">${tagC}${pl.nome} (Nv.${pl.nivel})</div><div style="font-size:11px;color:#94a3b8;margin-top:2px;">IP: <b style="color:#38f2ff;">${pl.ip}</b> • FW: <b style="color:#ffe033;">Nv.${pl.def}</b></div></div>
          ${pl.escudo ? `<span style="font-size:11px;color:#38f2ff;font-weight:800;">🛡️ ESCUDO</span>` : `<button onclick="iniciarInvasaoRadar('${pl.ip}')" style="background:#2b1219;border:1px solid #ff3b5c;color:#ff3b5c;border-radius:6px;padding:7px 11px;font-size:11px;font-weight:800;">⚔️ ATACAR</button>`}
        </div>`;
      }).join("") : `<div style="text-align:center;color:#64748b;font-size:12px;padding:20px;">Nenhum outro hacker online agora.</div>`;
    }
  };

  const passosTut = [
    { ico: "📡", titulo: "1. RADAR DE REDE (SCAN)", texto: "Toque em <b>SCAN</b> para abrir o Radar Visual com <b>Servidores</b> e <b>Hackers Online</b>. Escolha alvos compatíveis com seu Ataque e toque em <b>⚡ INVADIR</b>." },
    { ico: "🎮", titulo: "2. MINIGAMES DE INVASÃO", texto: "Ao invadir, você enfrenta minigames aleatórios (<b>Labirinto</b>, <b>Sequência</b> e <b>Quebra de Nó</b>) antes do tempo acabar. Se for atacado, jogue o minigame de Defesa para bloquear!" },
    { ico: "🏦", titulo: "3. GHOST BANK, PIN & CRIPTO", texto: "Abra o <b>Ghost Bank</b> no menu Ações, crie seu <b>PIN</b> e guarde seu saldo no Cofre para protegê-lo de roubos. Opere na <b>Aba Cripto</b> para multiplicar seus GC." },
    { ico: "🤖", titulo: "4. BOTNET, CONTRATOS & DADOS", texto: "Compre o <b>Minerador Botnet</b> para ganhar GC passivamente nos servidores invadidos, cumpra <b>Contratos</b> (+80% bônus) e venda os <b>Pacotes de Dados</b> (máx. 4)." },
    { ico: "🛡️", titulo: "5. GANGUES, CHAT & ✉️ EMAIL", texto: "Entre em uma <b>Gangue</b> para ganhar bônus, conversar no <b>Chat do Clã</b> e usar a Tesouraria. Acompanhe transferências e alertas em <b>✉️ EMAIL</b>." }
  ];

  let idxTut = 0;
  window.abrirTutorialGhost = function(reset = true) {
    if (reset) idxTut = 0;
    const m = document.getElementById("modal-tutorial-ghost");
    if (!m) return;
    renderPassoTut();
    m.style.display = "flex";
  };
  window.fecharTutorialGhost = function() {
    document.getElementById("modal-tutorial-ghost").style.display = "none";
    localStorage.setItem("ghost_tut_v3_ok", "1");
  };
  window.mudarPassoTut = function(dir) {
    idxTut += dir;
    if (idxTut < 0) idxTut = 0;
    if (idxTut >= passosTut.length) return window.fecharTutorialGhost();
    renderPassoTut();
  };
  function renderPassoTut() {
    const p = passosTut[idxTut];
    document.getElementById("tut-step-badge").textContent = "PASSO " + (idxTut + 1) + " DE " + passosTut.length;
    document.getElementById("tut-card-icon").textContent = p.ico;
    document.getElementById("tut-card-titulo").textContent = p.titulo;
    document.getElementById("tut-card-texto").innerHTML = p.texto;
    document.getElementById("tut-btn-ant").style.visibility = idxTut === 0 ? "hidden" : "visible";
    document.getElementById("tut-btn-prox").textContent = idxTut === passosTut.length - 1 ? "✅ CONCLUIR" : "PRÓXIMO ➡️";
  }

  const agSock = setInterval(() => {
    if (typeof socket !== "undefined" && socket) {
      clearInterval(agSock);
      socket.on("abrir_radar_scan", (dados) => {
        window._dadosRadar = dados;
        window.renderizarRadarScan();
        document.getElementById("modal-radar-ghost").style.display = "flex";
      });
    }
  }, 300);

  setTimeout(() => {
    if (!localStorage.getItem("ghost_tut_v3_ok")) window.abrirTutorialGhost(true);
  }, 1800);
})();
