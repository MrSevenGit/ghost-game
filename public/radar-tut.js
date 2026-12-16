(function() {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes tutPulse {
      0%, 100% { box-shadow: 0 0 0 9999px rgba(0,0,0,0.82), 0 0 18px #2dff75; }
      50% { box-shadow: 0 0 0 9999px rgba(0,0,0,0.82), 0 0 32px #38f2ff; }
    }
    @keyframes tutBounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }
    #tut-spotlight-ring {
      position: fixed; z-index: 10050; border: 2px solid #2dff75; border-radius: 10px;
      pointer-events: none; transition: all 0.28s ease; animation: tutPulse 1.4s infinite; display: none;
    }
    #tut-coach-card {
      position: fixed; left: 50%; transform: translateX(-50%); width: 92%; max-width: 410px;
      background: #0a1019; border: 1px solid #2dff75; border-radius: 12px; padding: 14px;
      z-index: 10060; box-shadow: 0 10px 30px rgba(0,0,0,0.9); display: none;
    }
  `;
  document.head.appendChild(style);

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
          <button id="rtab-bots" onclick="mudarAbaRadar('bots')" style="background:#112233;border:1px solid #38f2ff;color:#38f2ff;padding:8px;border-radius:6px;font-size:12px;font-weight:800;">🖥️ SERVIDORES</button>
          <button id="rtab-players" onclick="mudarAbaRadar('players')" style="background:#0c131f;border:1px solid #1e293b;color:#94a3b8;padding:8px;border-radius:6px;font-size:12px;font-weight:800;">👤 HACKERS</button>
        </div>
        <div id="radar-lista-cards" style="padding:8px 12px 12px 12px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;"></div>
      </div>
    </div>

    <div id="tut-spotlight-ring"></div>
    <div id="tut-coach-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span id="tut-step-badge" style="background:#11291d;border:1px solid #2dff75;color:#2dff75;font-size:10px;font-weight:800;padding:3px 8px;border-radius:99px;">PASSO 1 DE 5</span>
        <button onclick="fecharTutorialGhost()" style="background:none;border:none;color:#94a3b8;font-size:12px;font-weight:700;">Pular Tutorial ✕</button>
      </div>
      <div id="tut-card-titulo" style="font-size:15px;font-weight:900;color:#ffe033;margin-bottom:4px;"></div>
      <div id="tut-card-texto" style="font-size:12.5px;line-height:1.45;color:#cbd5e1;margin-bottom:10px;"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span id="tut-card-dica" style="font-size:11px;color:#2dff75;font-weight:700;animation:tutBounce 1.2s infinite;">👆 Toque no botão destacado</span>
        <button id="tut-btn-prox" onclick="mudarPassoTut(1)" style="background:#111827;border:1px solid #334155;color:#94a3b8;padding:7px 12px;border-radius:7px;font-size:11px;font-weight:800;">Pular passo ➔</button>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);
  window.__dadosRadar = null;
  window.__abaRadar = "bots";

  window.mudarAbaRadar = function(aba) {
    window.__abaRadar = aba;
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
    if (window.__tutAtivo && idxTut === 1) {
      setTimeout(() => window.mudarPassoTut(1), 600);
    }
  };

  window.renderizarRadarScan = function() {
    const d = window.__dadosRadar;
    if (!d) return;
    const badge = document.getElementById("radar-atk-badge");
    if (badge) badge.textContent = "⚔️ Ataque: Nv." + (d.meuAtk || 1);
    const cBox = document.getElementById("radar-contrato-box");
    if (cBox) {
      cBox.innerHTML = d.contrato ? `
        <div style="background:#1c1706;border:1px solid #ffe033;border-radius:8px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:10px;font-weight:800;color:#ffe033;">📜 CONTRATO (+${d.contrato.bonus} GC)</div>
            <div style="font-size:12px;color:#fff;font-weight:700;">${d.contrato.nome} <span style="color:#94a3b8;font-size:11px;">(${d.contrato.ip})</span></div>
          </div>
          <button onclick="iniciarInvasaoRadar('${d.contrato.ip}')" style="background:#ffe033;color:#000;border:none;border-radius:6px;padding:7px 10px;font-size:11px;font-weight:900;">⚡ INVADIR</button>
        </div>` : "";
    }
    const cont = document.getElementById("radar-lista-cards");
    if (!cont) return;
    if (window.__abaRadar === "bots") {
      const lista = d.bots || [];
      cont.innerHTML = lista.length ? lista.map((b, i) => {
        const ehC = d.contrato && d.contrato.ip === b.ip;
        const ok = (d.meuAtk || 1) >= (b.def || 1);
        const cor = ok ? "#2dff75" : "#ff3b5c";
        const btnS = d.temSuite ? `<button onclick="iniciarInvasaoRadar('${b.ip}', true)" style="background:#1b1130;border:1px solid #a855f7;color:#d8b4fe;border-radius:6px;padding:7px 9px;font-size:11px;font-weight:800;">⚡ 3-EM-1</button>` : "";
        return `<div style="background:#0d1421;border:1px solid ${ehC ? '#ffe033' : '#1e293b'};border-left:3px solid ${cor};border-radius:8px;padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div><div style="font-size:13px;font-weight:800;color:#fff;">${b.nome}</div><div style="font-size:11px;color:#94a3b8;margin-top:2px;">IP: <b style="color:#38f2ff;">${b.ip}</b> • Def: <b style="color:${cor};">Nv.${b.def}</b> • ~${b.recompensa} GC</div></div>
          <div style="display:flex;gap:5px;">${btnS}<button id="radar-invadir-${i}" onclick="iniciarInvasaoRadar('${b.ip}')" style="background:#0d2b1d;border:1px solid #2dff75;color:#2dff75;border-radius:6px;padding:7px 11px;font-size:11px;font-weight:800;">⚡ INVADIR</button></div>
        </div>`;
      }).join("") : '<div style="text-align:center;color:#64748b;font-size:12px;padding:20px;">Nenhum servidor detectado.</div>';
    } else {
      const lista = d.players || [];
      cont.innerHTML = lista.length ? lista.map(pl => {
        const tagC = pl.clan ? `<span style="color:#ffe033;">[${pl.clan}]</span> ` : "";
        return `<div style="background:#0d1421;border:1px solid #1e293b;border-left:3px solid #ffe033;border-radius:8px;padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div><div style="font-size:13px;font-weight:800;color:#fff;">${tagC}${pl.nome} (Nv.${pl.nivel})</div><div style="font-size:11px;color:#94a3b8;margin-top:2px;">IP: <b style="color:#38f2ff;">${pl.ip}</b> • FW: <b style="color:#ffe033;">Nv.${pl.def}</b></div></div>
          ${pl.escudo ? '<span style="font-size:11px;color:#38f2ff;font-weight:800;">🛡️ ESCUDO</span>' : `<button onclick="iniciarInvasaoRadar('${pl.ip}')" style="background:#2b1219;border:1px solid #ff3b5c;color:#ff3b5c;border-radius:6px;padding:7px 11px;font-size:11px;font-weight:800;">⚔️ ATACAR</button>`}
        </div>`;
      }).join("") : '<div style="text-align:center;color:#64748b;font-size:12px;padding:20px;">Nenhum outro hacker online agora.</div>';
    }
  };

  const passosTut = [
    {
      titulo: "1. VARRER A REDE (SCAN)",
      texto: "Toque no botão destacado <b>SCAN</b> abaixo para rastrear servidores e hackers online.",
      alvo: () => Array.from(document.querySelectorAll("button")).find(b => b.textContent.trim() === "SCAN")
    },
    {
      titulo: "2. INVADIR SEU PRIMEIRO ALVO",
      texto: "Escolha um servidor compatível e toque em <b>⚡ INVADIR</b> para iniciar o ataque!",
      alvo: () => document.getElementById("radar-invadir-0")
    },
    {
      titulo: "3. PROTEGER SEU LUCRO (AÇÕES)",
      texto: "Toque em <b>AÇÕES</b> no topo para acessar o <b>Ghost Bank</b> (proteja seus GC no Cofre) e a <b>Loja Tech</b>.",
      alvo: () => Array.from(document.querySelectorAll("button")).find(b => b.textContent.includes("AÇÕES"))
    },
    {
      titulo: "4. EVOLUIR HARDWARE & BOTNET",
      texto: "Aqui em <b>AÇÕES</b> você abre a <b>Loja Tech</b> para melhorar CPU/Firewall e o <b>Ghost Bank</b> para guardar GC.",
      alvo: () => Array.from(document.querySelectorAll("#menu-dinamico button")).find(b => b.textContent.includes("Loja Tech"))
    },
    {
      titulo: "5. GANGUES & REDE SOCIAL",
      texto: "Toque em <b>CLÃ</b> no topo para entrar ou criar uma gangue e ganhar bônus em todos os hacks!",
      alvo: () => Array.from(document.querySelectorAll("button")).find(b => b.textContent.trim() === "CLÃ")
    }
  ];

  let idxTut = 0;
  window.__tutAtivo = false;
  let tutTimer = null;

  function atualizarPosicaoSpotlight() {
    if (!window.__tutAtivo) return;
    const p = passosTut[idxTut];
    const ring = document.getElementById("tut-spotlight-ring");
    const card = document.getElementById("tut-coach-card");
    if (!p || !ring || !card) return;

    const el = p.alvo ? p.alvo() : null;
    if (el && el.offsetParent !== null) {
      const r = el.getBoundingClientRect();
      ring.style.display = "block";
      ring.style.top = (r.top - 5) + "px";
      ring.style.left = (r.left - 5) + "px";
      ring.style.width = (r.width + 10) + "px";
      ring.style.height = (r.height + 10) + "px";

      if (r.top > window.innerHeight * 0.52) {
        card.style.top = Math.max(14, r.top - card.offsetHeight - 16) + "px";
        card.style.bottom = "auto";
      } else {
        card.style.top = Math.min(window.innerHeight - card.offsetHeight - 14, r.bottom + 16) + "px";
        card.style.bottom = "auto";
      }
    } else {
      ring.style.display = "none";
      card.style.top = "50%";
      card.style.transform = "translate(-50%, -50%)";
      return;
    }
    card.style.transform = "translateX(-50%)";
  }

  window.abrirTutorialGhost = function(reset = true) {
    if (reset) idxTut = 0;
    window.__tutAtivo = true;
    const card = document.getElementById("tut-coach-card");
    if (card) card.style.display = "block";
    renderPassoTut();
    if (tutTimer) clearInterval(tutTimer);
    tutTimer = setInterval(atualizarPosicaoSpotlight, 250);
  };

  window.fecharTutorialGhost = function() {
    window.__tutAtivo = false;
    if (tutTimer) clearInterval(tutTimer);
    const ring = document.getElementById("tut-spotlight-ring");
    const card = document.getElementById("tut-coach-card");
    if (ring) ring.style.display = "none";
    if (card) card.style.display = "none";
    localStorage.setItem("ghost_tut_v3_ok", "1");
  };

  window.mudarPassoTut = function(dir) {
    idxTut += dir;
    if (idxTut < 0) idxTut = 0;
    if (idxTut >= passosTut.length) {
      window.fecharTutorialGhost();
      if (typeof cyberAlert === "function") {
        cyberAlert("🎓 TREINAMENTO CONCLUÍDO!", "Você dominou o radar, invasões, banco e gangues! Boas invasões!", "#2dff75");
      }
      return;
    }
    renderPassoTut();
  };

  function renderPassoTut() {
    const p = passosTut[idxTut];
    document.getElementById("tut-step-badge").textContent = "PASSO " + (idxTut + 1) + " DE " + passosTut.length;
    document.getElementById("tut-card-titulo").textContent = p.titulo;
    document.getElementById("tut-card-texto").innerHTML = p.texto;
    const btnProx = document.getElementById("tut-btn-prox");
    if (btnProx) btnProx.textContent = idxTut === passosTut.length - 1 ? "✅ CONCLUIR" : "Pular passo ➔";
    setTimeout(atualizarPosicaoSpotlight, 60);
  }

  document.addEventListener("click", (e) => {
    if (!window.__tutAtivo) return;
    const p = passosTut[idxTut];
    const el = p && p.alvo ? p.alvo() : null;
    if (el && (e.target === el || el.contains(e.target))) {
      setTimeout(() => window.mudarPassoTut(1), 350);
    }
  }, true);

  const agSock = setInterval(() => {
    if (typeof socket !== "undefined" && socket) {
      clearInterval(agSock);
      socket.on("abrir_radar_scan", (dados) => {
        window.__dadosRadar = dados;
        window.renderizarRadarScan();
        document.getElementById("modal-radar-ghost").style.display = "flex";
        if (window.__tutAtivo && idxTut === 0) {
          setTimeout(() => window.mudarPassoTut(1), 300);
        }
      });
    }
  }, 300);

  setTimeout(() => {
    if (!localStorage.getItem("ghost_tut_v3_ok")) window.abrirTutorialGhost(true);
  }, 1800);
})();
