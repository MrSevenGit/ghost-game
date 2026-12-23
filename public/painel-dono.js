(function() {
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <button id="btn-floating-dono" onclick="abrirPainelDono('acoes')" style="display:none;position:fixed;top:54px;right:10px;z-index:9300;background:linear-gradient(135deg,#2b1d04,#140e02);border:1px solid #ffe033;color:#ffe033;border-radius:99px;padding:8px 13px;font-size:11px;font-weight:900;box-shadow:0 0 16px rgba(255,224,51,0.4);cursor:pointer;">
      👑 DONO
    </button>

    <div id="modal-painel-dono" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:9600;align-items:center;justify-content:center;padding:12px;" onclick="if(event.target===this)this.style.display='none'">
      <div style="background:#090e17;border:1px solid #ffe033;border-radius:12px;width:100%;max-width:440px;max-height:85vh;display:flex;flex-direction:column;overflow:hidden;">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #26200c;background:#120f05;">
          <span style="color:#ffe033;font-weight:900;font-size:14px;">👑 CENTRAL DO ADMINISTRADOR</span>
          <button onclick="document.getElementById('modal-painel-dono').style.display='none'" style="background:none;border:none;color:#ff3b5c;font-size:18px;font-weight:bold;cursor:pointer;">✕</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:10px 12px 6px 12px;">
          <button id="dtab-acoes" onclick="abrirPainelDono('acoes')" style="background:#261e08;border:1px solid #ffe033;color:#ffe033;padding:8px;border-radius:7px;font-size:12px;font-weight:800;cursor:pointer;">⚡ AÇÕES RÁPIDAS</button>
          <button id="dtab-cmds" onclick="abrirPainelDono('cmds')" style="background:#0c131f;border:1px solid #1e293b;color:#94a3b8;padding:8px;border-radius:7px;font-size:12px;font-weight:800;cursor:pointer;">📜 COMANDOS</button>
        </div>

        <div id="dono-conteudo-aba" style="padding:10px 12px 14px 12px;overflow-y:auto;"></div>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);

  window.abrirPainelDono = function(aba = "acoes") {
    const modal = document.getElementById("modal-painel-dono");
    const box = document.getElementById("dono-conteudo-aba");
    const bA = document.getElementById("dtab-acoes");
    const bC = document.getElementById("dtab-cmds");
    if (!modal || !box) return;
    modal.style.display = "flex";

    if (bA && bC) {
      bA.style.background = aba === "acoes" ? "#261e08" : "#0c131f";
      bA.style.borderColor = aba === "acoes" ? "#ffe033" : "#1e293b";
      bA.style.color = aba === "acoes" ? "#ffe033" : "#94a3b8";
      bC.style.background = aba === "cmds" ? "#0d2233" : "#0c131f";
      bC.style.borderColor = aba === "cmds" ? "#29f6ff" : "#1e293b";
      bC.style.color = aba === "cmds" ? "#29f6ff" : "#94a3b8";
    }

            if (aba === "acoes") {
      const meuNick = (typeof playerAtual !== "undefined" && playerAtual && playerAtual.nome) ? playerAtual.nome : "dom";
      const meuNv = (typeof playerAtual !== "undefined" && playerAtual && playerAtual.nivel) ? playerAtual.nivel : 1;
      const runCmd = (c) => { if (typeof socket !== "undefined") socket.emit("comando", c); };
      window.__admRun = runCmd;
      box.innerHTML = `
        <div style="font-size:11px;font-weight:800;color:#2dff75;margin-bottom:6px;">ATALHOS PARA SUA CONTA (${meuNick} • Nv.${meuNv})</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px;">
          <button class="btn-cmd" style="border-color:#2dff75;color:#2dff75;padding:9px;font-size:11px;" onclick="__admRun('admin_gc ${meuNick} 100000')">💰 +100.000 GC</button>
          <button class="btn-cmd" style="border-color:#38f2ff;color:#38f2ff;padding:9px;font-size:11px;" onclick="__admRun('admin_nivel ${meuNick} ${meuNv + 5}');setTimeout(()=>abrirPainelDono('acoes'),350);">⬆️ Subir +5 Níveis</button>
          <button class="btn-cmd" style="border-color:#ff8b3b;color:#ff8b3b;padding:9px;font-size:11px;" onclick="__admRun('admin_hardware ${meuNick} 25')">🖥️ Hardware Nv.25</button>
          <button class="btn-cmd" style="border-color:#a855f7;color:#d8b4fe;padding:9px;font-size:11px;" onclick="__admRun('admin_botnet ${meuNick} 20')">🤖 +20 Botnets</button>
          <button class="btn-cmd" style="border-color:#ffe033;color:#ffe033;padding:9px;font-size:11px;" onclick="__admRun('admin_vip ${meuNick} 30')">⭐ +30 Dias VIP</button>
          <button class="btn-cmd" style="border-color:#ffe033;color:#ffe033;padding:9px;font-size:11px;font-weight:900;" onclick="__admRun('admin_godmode')">⚡ GODMODE (30d)</button>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span style="font-size:11px;font-weight:800;color:#ffe033;">GERENCIAR JOGADOR (POR ID OU NICK)</span><button class="btn-cmd" style="padding:3px 7px;font-size:10px;border-color:#ffe033;color:#ffe033;" onclick="__admRun('admin_listar_ids');document.getElementById('modal-painel-dono').style.display='none';">📋 VER IDs</button></div>
        <input id="adm-alvo" type="text" autocomplete="off" placeholder="ID (#1 ou 1) ou Nick do jogador" value="#1" onclick="this.focus()" style="width:100%;background:#05090d;border:1px solid #334155;color:#fff;padding:8px;border-radius:6px;font-size:12px;margin-bottom:6px;">
        <div style="display:flex;gap:5px;margin-bottom:6px;">
          <input id="adm-valor" type="number" inputmode="numeric" placeholder="Qtd (GC / Nv / Dias)" onclick="this.focus()" style="flex:1;background:#05090d;border:1px solid #334155;color:#fff;padding:8px;border-radius:6px;font-size:12px;">
          <button class="btn-buy" style="padding:0 9px;font-size:11px;" onclick="const u=document.getElementById('adm-alvo').value.trim();const v=document.getElementById('adm-valor').value;if(u&&v)__admRun('admin_gc '+u+' '+v);">+GC</button>
          <button class="btn-cmd" style="border-color:#29f6ff;color:#29f6ff;padding:0 9px;font-size:11px;font-weight:800;" onclick="const u=document.getElementById('adm-alvo').value.trim();const v=document.getElementById('adm-valor').value;if(u&&v)__admRun('admin_nivel '+u+' '+v);">NV</button>
          <button class="btn-cmd" style="border-color:#ff8b3b;color:#ff8b3b;padding:0 9px;font-size:11px;font-weight:800;" onclick="const u=document.getElementById('adm-alvo').value.trim();const v=document.getElementById('adm-valor').value||10;if(u)__admRun('admin_hardware '+u+' '+v);">HW</button>
          <button class="btn-cmd" style="border-color:#ffe033;color:#ffe033;padding:0 9px;font-size:11px;font-weight:800;" onclick="const u=document.getElementById('adm-alvo').value.trim();const v=document.getElementById('adm-valor').value;if(u&&v&&Number(v)>0)__admRun('admin_vip '+u+' '+v);">+VIP</button>
        </div>
        <div style="display:flex;gap:6px;margin-bottom:8px;">
          <button class="btn-cmd" style="flex:1;border-color:#ff8b3b;color:#ff8b3b;padding:8px;font-size:11px;font-weight:800;" onclick="const u=document.getElementById('adm-alvo').value.trim();const v=Number(document.getElementById('adm-valor').value);if(u&&Number.isInteger(v)&&v>0)__admRun('admin_vip '+u+' -'+v);">➖ REDUZIR VIP</button>
          <button class="btn-cmd" style="flex:1;border-color:#ff3b5c;color:#ff3b5c;padding:8px;font-size:11px;font-weight:800;" onclick="const u=document.getElementById('adm-alvo').value.trim();if(u&&confirm('Desativar VIP de '+u+'?'))__admRun('admin_vip '+u+' 0');">🚫 ZERAR VIP</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:6px;">
          <button class="btn-cmd" style="border-color:#38f2ff;color:#38f2ff;padding:6px 2px;font-size:10px;" onclick="const u=document.getElementById('adm-alvo').value.trim();const v=document.getElementById('adm-valor').value||15;if(u)__admRun('admin_softwares '+u+' '+v);">💾 SOFT</button>
          <button class="btn-cmd" style="border-color:#ffe033;color:#ffe033;padding:6px 2px;font-size:10px;" onclick="const u=document.getElementById('adm-alvo').value.trim();const v=document.getElementById('adm-valor').value||10;if(u)__admRun('admin_cripto '+u+' '+v);">₿ CRIPTO</button>
          <button class="btn-cmd" style="border-color:#29f6ff;color:#29f6ff;padding:6px 2px;font-size:10px;" onclick="const u=document.getElementById('adm-alvo').value.trim();const v=document.getElementById('adm-valor').value||24;if(u)__admRun('admin_escudo '+u+' '+v);">🛡️ ESCUDO</button>
          <button class="btn-cmd" style="border-color:#1aff5c;color:#1aff5c;padding:6px 2px;font-size:10px;" onclick="const u=document.getElementById('adm-alvo').value.trim();const v=document.getElementById('adm-valor').value||500;if(u)__admRun('admin_xp '+u+' '+v);">✨ +XP</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:10px;">
          <button class="btn-cmd" style="border-color:#29f6ff;color:#29f6ff;padding:7px 2px;font-size:10px;" onclick="const u=document.getElementById('adm-alvo').value.trim();if(u){__admRun('admin_teleport_ip '+u);document.getElementById('modal-painel-dono').style.display='none';}">🎯 VER IP</button>
          <button class="btn-cmd" style="border-color:#29f6ff;color:#29f6ff;padding:7px 4px;font-size:10px;" onclick="const u=document.getElementById('adm-alvo').value.trim();if(u){__admRun('admin_inspecionar '+u);document.getElementById('modal-painel-dono').style.display='none';}">🔍 VER CONTA</button>
          <button class="btn-cmd" style="border-color:#ff8b3b;color:#ff8b3b;padding:7px 4px;font-size:10px;" onclick="const u=document.getElementById('adm-alvo').value.trim();if(u&&confirm('Resetar '+u+'?'))__admRun('admin_resetar '+u);">🔄 RESETAR</button>
          <button class="btn-cmd" style="border-color:#ff3b5c;color:#ff3b5c;padding:7px 4px;font-size:10px;" onclick="const u=document.getElementById('adm-alvo').value.trim();if(u&&confirm('Banir '+u+'?'))__admRun('admin_ban '+u);">🚫 BANIR</button>
        </div>

        <div style="font-size:11px;font-weight:800;color:#b86bff;margin-bottom:5px;">🏴‍☠️ COFRE DE CLÃ / GANGUE</div>
        <div style="display:flex;gap:6px;margin-bottom:10px;">
          <input id="adm-clan-tag" maxlength="4" placeholder="TAG" onclick="this.focus()" style="width:72px;text-transform:uppercase;background:#05090d;border:1px solid #b86bff;color:#fff;padding:8px;border-radius:6px;font-size:12px;">
          <input id="adm-clan-val" type="number" inputmode="numeric" placeholder="GC para o cofre" onclick="this.focus()" style="flex:1;background:#05090d;border:1px solid #334155;color:#fff;padding:8px;border-radius:6px;font-size:12px;">
          <button class="btn-cmd" style="border-color:#b86bff;color:#d8b4fe;padding:0 10px;font-size:11px;font-weight:800;" onclick="const t=document.getElementById('adm-clan-tag').value.trim();const v=document.getElementById('adm-clan-val').value;if(t&&v)__admRun('admin_clan_gc '+t+' '+v);">+COFRE</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:10px;">
          <button class="btn-cmd" style="border-color:#ff8b3b;color:#ff8b3b;padding:7px 4px;font-size:10px;font-weight:800;" onclick="const u=document.getElementById('adm-alvo').value.trim();const m=document.getElementById('adm-valor').value||10;if(u)__admRun('admin_mute '+u+' '+m);">🔇 MUTAR CHAT</button>
          <button class="btn-cmd" style="border-color:#ffe033;color:#ffe033;padding:7px 4px;font-size:10px;font-weight:800;" onclick="__admRun('admin_manutencao')">🚧 MANUTENÇÃO ON/OFF</button>
        </div>

        <div style="font-size:11px;font-weight:800;color:#29f6ff;margin-bottom:5px;">📢 ANÚNCIO GLOBAL & SERVIDOR</div>
        <div style="display:flex;gap:6px;">
          <input id="adm-msg-global" type="text" autocomplete="off" placeholder="Mensagem para todos..." onclick="this.focus()" style="flex:1;background:#05090d;border:1px solid #29f6ff;color:#fff;padding:8px;border-radius:6px;font-size:12px;">
          <button class="btn-buy" style="padding:0 10px;font-size:11px;" onclick="const m=document.getElementById('adm-msg-global').value.trim();if(m){__admRun('admin_anuncio '+m);document.getElementById('adm-msg-global').value='';}">ENVIAR</button>
          <button class="btn-cmd" style="border-color:#2dff75;color:#2dff75;padding:0 9px;font-size:11px;" onclick="__admRun('admin_status');document.getElementById('modal-painel-dono').style.display='none';">📊</button>
        </div>
      `;
    } else {
      const listaCmds = [
        { cmd: "admin_gc <nick> <valor>", desc: "Adiciona ou remove GhostCoins (use valor negativo para remover)." },
        { cmd: "admin_nivel <nick> <nivel>", desc: "Define o nível exato de qualquer conta." },
        { cmd: "admin_vip <nick> <dias>", desc: "Ativa ou soma dias de VIP para o jogador." },
        { cmd: "admin_zerar", desc: "Zera seu rastreamento para 0% e limpa cooldowns." },
        { cmd: "admin_anuncio <mensagem>", desc: "Envia alerta global destacado para todos online." },
        { cmd: "admin_ban <nick>", desc: "Suspende a conta e desconecta o jogador na hora." },
        { cmd: "admin_desban <nick>", desc: "Remove o banimento de uma conta." },
        { cmd: "admin_mute <id> <min>", desc: "Silencia um jogador no chat por X minutos (0 = desmutar)." },
        { cmd: "admin_manutencao <on|off>", desc: "Bloqueia novos logins durante testes de atualização." },
        { cmd: "admin_status", desc: "Mostra jogadores online, total de contas, clãs e RAM." }
      ];
      box.innerHTML = listaCmds.map(c => `
        <div style="background:#0d1421;border:1px solid #1e293b;border-left:3px solid #29f6ff;border-radius:7px;padding:8px 10px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-family:monospace;font-size:12px;font-weight:800;color:#ffe033;">${c.cmd}</div>
            <div style="font-size:11px;color:#94a3b8;margin-top:2px;">${c.desc}</div>
          </div>
          <button onclick="const inp=document.getElementById('comando');if(inp){inp.value='${c.cmd.split(' ')[0]} ';inp.focus();}document.getElementById('modal-painel-dono').style.display='none';" style="background:#112233;border:1px solid #29f6ff;color:#29f6ff;border-radius:6px;padding:6px 9px;font-size:10px;font-weight:800;white-space:nowrap;cursor:pointer;">USAR</button>
        </div>
      `).join('');
    }
  };

  function checarVisibilidadeDono() {
    const btn = document.getElementById("btn-floating-dono");
    if (!btn) return;
    const p = (typeof playerAtual !== "undefined" && playerAtual) ? playerAtual : null;
    const saved = (localStorage.getItem("ghost_user") || "").toLowerCase();
    const ehDono = (p && ((p.nome && p.nome.toLowerCase() === "dom") || p.id === 1)) || saved === "dom";
    btn.style.display = ehDono ? "block" : "none";
  }
  setInterval(checarVisibilidadeDono, 500);
  
  document.addEventListener("keydown", function(e) {
    const m = document.getElementById("modal-painel-dono");
    if (m && m.style.display === "flex") {
      e.stopPropagation();
    }
  }, true);

  checarVisibilidadeDono();

  (function ativarArrasteDono() {
    const b = document.getElementById("btn-floating-dono");
    if (!b) return;
    const posSalva = JSON.parse(localStorage.getItem("ghost_dono_pos") || "null");
    if (posSalva && posSalva.top && posSalva.left) {
      b.style.top = posSalva.top;
      b.style.left = posSalva.left;
      b.style.right = "auto";
      b.style.bottom = "auto";
    }
    let arrastando = false, moveu = false, offX = 0, offY = 0;
    b.addEventListener("touchstart", (e) => {
      const t = e.touches[0];
      const r = b.getBoundingClientRect();
      offX = t.clientX - r.left;
      offY = t.clientY - r.top;
      arrastando = true; moveu = false;
    }, { passive: true });
    b.addEventListener("touchmove", (e) => {
      if (!arrastando) return;
      moveu = true;
      const t = e.touches[0];
      const nx = Math.max(4, Math.min(window.innerWidth - b.offsetWidth - 4, t.clientX - offX));
      const ny = Math.max(4, Math.min(window.innerHeight - b.offsetHeight - 4, t.clientY - offY));
      b.style.left = nx + "px";
      b.style.top = ny + "px";
      b.style.right = "auto";
      b.style.bottom = "auto";
    }, { passive: true });
    b.addEventListener("touchend", () => {
      if (arrastando && moveu) {
        localStorage.setItem("ghost_dono_pos", JSON.stringify({ top: b.style.top, left: b.style.left }));
      }
      arrastando = false;
    });
    b.onclick = function(ev) {
      if (moveu) { ev.preventDefault(); moveu = false; return; }
      abrirPainelDono("acoes");
    };
  })();

  // 2. Remove aba PLACAR do Cla e adiciona botao TOP / RANKING no menu ACOES
  setInterval(() => {
    const mc = document.getElementById("menu-clan-dinamico");
    if (mc) {
      mc.querySelectorAll("button").forEach(btn => {
        if (btn.textContent && btn.textContent.toUpperCase().includes("PLACAR")) {
          btn.style.display = "none";
        }
      });
    }
    const md = document.getElementById("menu-dinamico");
    if (md && md.offsetParent !== null && !document.getElementById("btn-acoes-top-rank")) {
      const grid = md.querySelector(".grid-menu") || md;
      const bTop = document.createElement("button");
      bTop.id = "btn-acoes-top-rank";
      bTop.className = "btn-cmd";
      bTop.style.cssText = "border-color:#ffe033;color:#ffe033;";
      bTop.innerHTML = "🏆 TOP / RANKING";
      bTop.onclick = function() {
        if (typeof fecharModais === "function") fecharModais();
        if (typeof socket !== "undefined") socket.emit("comando", "top");
      };
      grid.appendChild(bTop);
    }
  }, 300);

})();
