(function() {
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <div id="ghost-lobby-screen" style="position:fixed;inset:0;background:radial-gradient(circle at 50% 20%,#0b2538 0%,#03070b 75%);z-index:12000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;font-family:'Segoe UI',Roboto,sans-serif;overflow-y:auto;">
      <div style="text-align:center;max-width:410px;width:100%;">

        <header class="ghost-command-header">
            <div class="ghost-command-tag">
                <span class="ghost-command-dot"></span>
                GHOST NETWORK
                <span class="ghost-command-edition">COMMAND OS</span>
            </div>

            <div class="ghost-command-logo">
                GHOST<span>NET</span>
            </div>

            <div class="ghost-command-subtitle">
                DARKNET MULTIPLAYER
            </div>

            <div class="ghost-command-divider"></div>
        </header>

        <!-- FASE 1: BARRA DE CARREGAMENTO -->
        <div id="lobby-loading-box" style="background:#071019;border:1px solid #1c354d;border-radius:12px;padding:18px;">
          <div style="width:100%;height:10px;background:#04080e;border:1px solid #29f6ff;border-radius:99px;overflow:hidden;margin-bottom:10px;">
            <div id="lobby-bar" style="height:100%;width:18%;background:linear-gradient(90deg,#1aff5c,#29f6ff);transition:width 0.35s;"></div>
          </div>
          <div id="lobby-load-txt" style="font-family:monospace;font-size:12px;color:#29f6ff;">Sincronizando kernel e servidores...</div>
        </div>

        <!-- FASE 2: MENU PRINCIPAL DO JOGO -->
        <div id="lobby-menu-box" style="display:none;background:#071019;border:1px solid #1e3b54;border-radius:14px;padding:18px;box-shadow:0 12px 35px rgba(0,0,0,0.8);">
          <div id="lobby-salvo-badge" style="display:none;background:#0b2416;border:1px solid #1aff5c;border-radius:8px;padding:8px 10px;margin-bottom:12px;font-size:12px;color:#b8ffd0;">
            🟢 Sessão salva: <b id="lobby-nick-salvo" style="color:#ffe033;"></b>
          </div>

          <button id="btn-lobby-jogar" onclick="lobbyAcaoJogar()" style="width:100%;background:linear-gradient(90deg,#00b837,#1aff5c);color:#021206;border:none;border-radius:10px;padding:15px;font-size:16px;font-weight:900;cursor:pointer;margin-bottom:10px;box-shadow:0 0 20px rgba(26,255,92,0.3);">
            ▶ JOGAR AGORA
          </button>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
            <button onclick="mostrarFormLobby('criar')" style="background:#0d1f30;border:1px solid #29f6ff;color:#29f6ff;border-radius:9px;padding:11px 8px;font-size:12px;font-weight:800;cursor:pointer;">
              🆕 CRIAR CONTA
            </button>
            <button onclick="mostrarFormLobby('login')" style="background:#0d1f30;border:1px solid #94a3b8;color:#e2e8f0;border-radius:9px;padding:11px 8px;font-size:12px;font-weight:800;cursor:pointer;">
              🔑 OUTRA CONTA
            </button>
          </div>

          <button onclick="mostrarFormLobby('gmail')" style="width:100%;background:linear-gradient(90deg,rgba(255,224,51,0.14),rgba(41,246,255,0.14));border:1px solid #ffe033;color:#ffe033;border-radius:9px;padding:11px;font-size:12.5px;font-weight:800;cursor:pointer;">
            📧 VINCULAR GMAIL (+5.000 GC PRÊMIO)
          </button>

          <!-- FORMULÁRIOS DINÂMICOS DO LOBBY -->
          <div id="lobby-form-area" style="display:none;margin-top:14px;padding-top:14px;border-top:1px solid #1b3147;text-align:left;"></div>
        </div>
      </div>
    </div>
  `;

  /* GHOST LOBBY PREMIUM 571 */
  const estiloLobby = document.createElement("style");

  estiloLobby.textContent = `
    #ghost-lobby-screen {
      background:
        radial-gradient(circle at 50% 20%,rgba(0,255,150,.13),transparent 35%),
        radial-gradient(circle at 85% 80%,rgba(41,246,255,.09),transparent 45%),
        linear-gradient(160deg,#071824,#020509) !important;
      padding:20px !important;
    }

    #ghost-lobby-screen > div {
      width:100% !important;
      max-width:430px !important;
    }

    #lobby-loading-box,
    #lobby-menu-box {
      background:linear-gradient(145deg,#0b2230,#050d15) !important;
      border:1px solid rgba(41,246,255,.45) !important;
      border-radius:22px !important;
      padding:24px !important;
      box-shadow:
        0 25px 65px rgba(0,0,0,.75),
        0 0 35px rgba(41,246,255,.07),
        inset 0 1px 0 rgba(255,255,255,.08) !important;
    }

    #lobby-salvo-badge {
      background:linear-gradient(90deg,rgba(26,255,92,.12),rgba(41,246,255,.07)) !important;
      border:1px solid rgba(26,255,92,.65) !important;
      border-radius:14px !important;
      padding:14px !important;
      margin-bottom:18px !important;
      font-size:13px !important;
    }

    #btn-lobby-jogar {
      background:linear-gradient(110deg,#00aa48,#1aff5c,#00e6a0) !important;
      color:#00190b !important;
      border-radius:16px !important;
      padding:21px 12px !important;
      font-size:18px !important;
      letter-spacing:.8px !important;
      box-shadow:0 12px 35px rgba(26,255,92,.25) !important;
      transition:transform .2s,filter .2s !important;
    }

    #btn-lobby-jogar:active {
      transform:scale(.97);
      filter:brightness(1.15);
    }

    #lobby-menu-box button:not(#btn-lobby-jogar) {
      min-height:54px !important;
      border-radius:14px !important;
      font-size:12px !important;
      transition:transform .2s,filter .2s;
    }

    #lobby-menu-box button:active {
      transform:scale(.97);
    }

    #lobby-form-area input {
      background:#06111b !important;
      border:1px solid #31516a !important;
      border-radius:12px !important;
      padding:14px !important;
      color:#fff !important;
      outline:none;
    }

    #lobby-form-area input:focus {
      border-color:#29f6ff !important;
      box-shadow:0 0 0 2px rgba(41,246,255,.15);
    }

    @media(max-width:380px) {
      #ghost-lobby-screen { padding:12px !important; }
      #lobby-loading-box,
      #lobby-menu-box { padding:17px !important; }
      #btn-lobby-jogar { font-size:16px !important; }
    }
  `;

  estiloLobby.textContent += "\n    /* GHOST COMMAND HEADER 589 */\n    .ghost-command-header {\n      margin-bottom: 25px;\n      text-align: center;\n    }\n\n    .ghost-command-tag {\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      gap: 8px;\n      color: #a6d9c8;\n      font-size: 10px;\n      font-weight: 800;\n      letter-spacing: 2px;\n      margin-bottom: 20px;\n    }\n\n    .ghost-command-dot {\n      width: 8px;\n      height: 8px;\n      border-radius: 50%;\n      background: #1aff5c;\n      box-shadow: 0 0 12px #1aff5c;\n    }\n\n    .ghost-command-edition {\n      color: #29f6ff;\n      border: 1px solid rgba(41,246,255,.35);\n      border-radius: 5px;\n      padding: 4px 7px;\n      letter-spacing: 1px;\n    }\n\n    .ghost-command-logo {\n      font-family: monospace;\n      font-size: clamp(40px,11vw,62px);\n      font-weight: 900;\n      letter-spacing: 4px;\n      line-height: 1.1;\n      color: #1aff5c;\n      text-shadow: 0 0 28px rgba(26,255,92,.3);\n    }\n\n    .ghost-command-logo span {\n      color: #29f6ff;\n    }\n\n    .ghost-command-subtitle {\n      margin-top: 12px;\n      color: #a3c8c5;\n      font-size: 11px;\n      letter-spacing: 3px;\n      font-weight: 700;\n    }\n\n    .ghost-command-divider {\n      width: 80px;\n      height: 3px;\n      margin: 22px auto 0;\n      border-radius: 5px;\n      background: linear-gradient(90deg,#1aff5c,#29f6ff);\n      box-shadow: 0 0 16px rgba(41,246,255,.3);\n    }\n\n    @media(max-width:380px) {\n      .ghost-command-logo {\n        letter-spacing: 2px;\n      }\n\n      .ghost-command-header {\n        margin-bottom: 18px;\n      }\n    }\n";

  document.head.appendChild(estiloLobby);

  document.body.appendChild(wrap); const c=document.getElementById("instant-boot-cover"); if(c) c.remove();

  const savedUser = localStorage.getItem("ghost_user") || "";
  const savedPass = localStorage.getItem("ghost_pass") || "";
  if (savedUser) {
    const b = document.getElementById("lobby-salvo-badge");
    const n = document.getElementById("lobby-nick-salvo");
    if (b && n) { b.style.display = "block"; n.textContent = savedUser; }
  }

  let pct = 20;
  const bar = document.getElementById("lobby-bar");
  const ltxt = document.getElementById("lobby-load-txt");
  const loadAnim = setInterval(() => {
    if (pct < 92) pct += 12;
    if (bar) bar.style.width = Math.min(92, pct) + "%";
  }, 350);

  function finalizarCarregamentoLobby() {
    clearInterval(loadAnim);
    if (bar) bar.style.width = "100%";
    if (ltxt) ltxt.textContent = "Servidor Online! Pronto para conectar.";
    setTimeout(() => {
      const lb = document.getElementById("lobby-loading-box");
      const mb = document.getElementById("lobby-menu-box");
      if (lb) lb.style.display = "none";
      if (mb) mb.style.display = "block";
    }, 350);
  }

  const chkSock = setInterval(() => {
    if (typeof socket !== "undefined" && socket && socket.connected) {
      clearInterval(chkSock);
      finalizarCarregamentoLobby();
    }
  }, 250);
  setTimeout(() => { clearInterval(chkSock); finalizarCarregamentoLobby(); }, 3500);

  window.lobbyAcaoJogar = function() {
    if (savedUser && savedPass) {
      document.getElementById("ghost-lobby-screen").style.display = "none";
      if (typeof rapido === "function") rapido("login " + savedUser + " " + savedPass);
    } else {
      window.mostrarFormLobby("login");
    }
  };

  window.mostrarFormLobby = function(tipo) {
    const area = document.getElementById("lobby-form-area");
    if (!area) return;
    area.style.display = "block";
    if (tipo === "criar" || tipo === "login") {
      const ehCriar = tipo === "criar";
      area.innerHTML = `
        <div style="font-size:12px;font-weight:800;color:${ehCriar ? '#29f6ff' : '#1aff5c'};margin-bottom:8px;">
          ${ehCriar ? '🆕 CRIAR NOVO USUÁRIO' : '🔑 ENTRAR NA CONTA'}
        </div>
        <input id="lob-inp-user" maxlength="15" placeholder="Usuário (sem espaços)" style="width:100%;background:#04080e;border:1px solid #334155;color:#fff;padding:10px;border-radius:7px;margin-bottom:7px;font-size:13px;">
        <input id="lob-inp-pass" type="password" maxlength="25" placeholder="Senha" style="width:100%;background:#04080e;border:1px solid #334155;color:#fff;padding:10px;border-radius:7px;margin-bottom:9px;font-size:13px;">
        <button onclick="executarAuthLobby(${ehCriar})" style="width:100%;background:#1aff5c;color:#021206;border:none;border-radius:8px;padding:11px;font-size:13px;font-weight:900;cursor:pointer;">
          ${ehCriar ? '⚡ CRIAR E CONTINUAR' : '▶ ENTRAR NO TERMINAL'}
        </button>
        <div style="text-align:center;margin-top:8px;">
          <a href="#" onclick="event.preventDefault();mostrarFormLobby('recuperar')" style="font-size:11px;color:#94a3b8;">Esqueci meu usuário (Recuperar por Gmail)</a>
        </div>
      `;
    } else if (tipo === "gmail") {
      area.innerHTML = `
        <div style="font-size:12px;font-weight:800;color:#ffe033;margin-bottom:4px;">📧 VINCULAR CONTA GMAIL (+5.000 GC)</div>
        <div style="font-size:11px;color:#94a3b8;margin-bottom:8px;">Proteja seu progresso na nuvem e ganhe 5.000 GC na hora!</div>
        <input id="lob-inp-guser" maxlength="15" value="${savedUser}" placeholder="Seu usuário do jogo" style="width:100%;background:#04080e;border:1px solid #334155;color:#fff;padding:9px;border-radius:7px;margin-bottom:6px;font-size:12px;">
        <input id="lob-inp-gpass" type="password" value="${savedPass}" placeholder="Sua senha do jogo" style="width:100%;background:#04080e;border:1px solid #334155;color:#fff;padding:9px;border-radius:7px;margin-bottom:6px;font-size:12px;">
        <input id="lob-inp-gmail" type="email" placeholder="seuemail@gmail.com" style="width:100%;background:#04080e;border:1px solid #ffe033;color:#fff;padding:9px;border-radius:7px;margin-bottom:8px;font-size:12px;">
        <button onclick="executarVincularGmailLobby()" style="width:100%;background:#ffe033;color:#000;border:none;border-radius:8px;padding:11px;font-size:13px;font-weight:900;cursor:pointer;">
          🎁 VINCULAR E RESGATAR +5.000 GC
        </button>
      `;
    } else if (tipo === "recuperar") {
      area.innerHTML = `
        <div style="font-size:12px;font-weight:800;color:#29f6ff;margin-bottom:6px;">🔍 RECUPERAR USUÁRIO PELO GMAIL</div>
        <input id="lob-inp-rec" type="email" placeholder="Digite seu @gmail.com vinculado" style="width:100%;background:#04080e;border:1px solid #29f6ff;color:#fff;padding:9px;border-radius:7px;margin-bottom:8px;font-size:12px;">
        <button onclick="const e=document.getElementById('lob-inp-rec').value.trim();if(e&&typeof rapido==='function')rapido('recuperar_gmail '+e);" style="width:100%;background:#29f6ff;color:#000;border:none;border-radius:8px;padding:10px;font-size:12px;font-weight:900;cursor:pointer;">
          BUSCAR MINHA CONTA
        </button>
      `;
    }
  };

  window.executarAuthLobby = function(ehCriar) {
    const u = (document.getElementById("lob-inp-user").value || "").trim().replace(/[^a-zA-Z0-9_-]/g, "");
    const p = (document.getElementById("lob-inp-pass").value || "").trim();
    if (!u || !p) return alert("Preencha usuário e senha!");
    localStorage.setItem("ghost_user", u);
    localStorage.setItem("ghost_pass", p);
    if (typeof rapido === "function") rapido("login " + u + " " + p);
    if (ehCriar) {
      window.mostrarFormLobby("gmail");
      document.getElementById("lob-inp-guser").value = u;
      document.getElementById("lob-inp-gpass").value = p;
    } else {
      document.getElementById("ghost-lobby-screen").style.display = "none";
    }
  };

  window.executarVincularGmailLobby = function() {
    const u = (document.getElementById("lob-inp-guser").value || "").trim();
    const p = (document.getElementById("lob-inp-gpass").value || "").trim();
    const g = (document.getElementById("lob-inp-gmail").value || "").trim().toLowerCase();
    if (!u || !p) return alert("Informe seu usuário e senha do jogo!");
    if (!g.endsWith("@gmail.com")) return alert("Digite um endereço @gmail.com válido!");
    localStorage.setItem("ghost_user", u);
    localStorage.setItem("ghost_pass", p);
    if (typeof rapido === "function") {
      rapido("login " + u + " " + p);
      setTimeout(() => rapido("vincular_gmail " + g), 500);
    }
  };

  const agG = setInterval(() => {
    if (typeof socket !== "undefined" && socket) {
      clearInterval(agG);
      socket.on("gmail_vinculado_ok", (d) => {
        document.getElementById("ghost-lobby-screen").style.display = "none";
        if (typeof cyberAlert === "function") {
          cyberAlert("📧 GMAIL VINCULADO!", "Conta protegida com " + d.gmail + "! Você ganhou +" + d.premio + " GC!", "#1aff5c");
        }
      });
      socket.on("recuperacao_resultado", (d) => {
        alert(d.msg);
      });
    }
  }, 300);
})();
