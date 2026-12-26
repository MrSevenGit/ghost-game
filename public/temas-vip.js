(function() {
  const style = document.createElement("style");
  style.textContent = `
    body.tema-quantum {
      background: radial-gradient(circle at 50% 0%, #072c42 0%, #02080d 75%) !important;
      color: #ccf6ff !important;
    }
    body.tema-quantum .hud, body.tema-quantum .box-term, body.tema-quantum .modal-box {
      border-color: #00f0ff !important;
      box-shadow: 0 0 18px rgba(0, 240, 255, 0.22) !important;
    }
    body.tema-quantum .btn-cmd, body.tema-quantum .key {
      border-color: rgba(0, 240, 255, 0.45) !important;
      color: #66f7ff !important;
      background: #061824 !important;
    }

    body.tema-synthwave {
      background: radial-gradient(circle at 50% 0%, #2c0947 0%, #090212 75%) !important;
      color: #f7d6ff !important;
    }
    body.tema-synthwave .hud, body.tema-synthwave .box-term, body.tema-synthwave .modal-box {
      border-color: #ff2a85 !important;
      box-shadow: 0 0 20px rgba(255, 42, 133, 0.25) !important;
    }
    body.tema-synthwave .btn-cmd, body.tema-synthwave .key {
      border-color: rgba(217, 70, 239, 0.5) !important;
      color: #f0abfc !important;
      background: #190726 !important;
    }

    body.tema-gold {
      background: radial-gradient(circle at 50% 0%, #332404 0%, #080601 75%) !important;
      color: #fff3c4 !important;
    }
    body.tema-gold .hud, body.tema-gold .box-term, body.tema-gold .modal-box {
      border-color: #ffd700 !important;
      box-shadow: 0 0 20px rgba(255, 215, 0, 0.25) !important;
    }
    body.tema-gold .btn-cmd, body.tema-gold .key {
      border-color: rgba(255, 215, 0, 0.45) !important;
      color: #ffe45e !important;
      background: #1a1303 !important;
    }

    body.tema-blood {
      background: radial-gradient(circle at 50% 0%, #3b050e 0%, #0a0103 75%) !important;
      color: #ffd6dc !important;
    }
    body.tema-blood .hud, body.tema-blood .box-term, body.tema-blood .modal-box {
      border-color: #ff2a4b !important;
      box-shadow: 0 0 20px rgba(255, 42, 75, 0.28) !important;
    }
    body.tema-blood .btn-cmd, body.tema-blood .key {
      border-color: rgba(255, 42, 75, 0.5) !important;
      color: #ff758c !important;
      background: #1f0409 !important;
    }

    body.tema-toxic {
      background: radial-gradient(circle at 50% 0%, #1c3305 0%, #050a01 75%) !important;
      color: #e9ffc7 !important;
    }
    body.tema-toxic .hud, body.tema-toxic .box-term, body.tema-toxic .modal-box {
      border-color: #a3ff12 !important;
      box-shadow: 0 0 18px rgba(163, 255, 18, 0.24) !important;
    }
    body.tema-toxic .btn-cmd, body.tema-toxic .key {
      border-color: rgba(163, 255, 18, 0.48) !important;
      color: #bef264 !important;
      background: #101c04 !important;
    }

    body.tema-eclipse {
      background: radial-gradient(circle at 50% 0%, #1e2438 0%, #040508 75%) !important;
      color: #f1f5f9 !important;
    }
    body.tema-eclipse .hud, body.tema-eclipse .box-term, body.tema-eclipse .modal-box {
      border-color: #94a3b8 !important;
      box-shadow: 0 0 18px rgba(226, 232, 240, 0.2) !important;
    }
    body.tema-eclipse .btn-cmd, body.tema-eclipse .key {
      border-color: rgba(148, 163, 184, 0.45) !important;
      color: #e2e8f0 !important;
      background: #0f131f !important;
    }
  `;
  document.head.appendChild(style);

  const TODOS_TEMAS = [
    { id: "matrix", nome: "Verde Matrix (Padrão)", desc: "Terminal clássico fosforescente.", cores: ["#1aff5c", "#03070b", "#0d2b1d"], vip: false },
    { id: "quantum", nome: "Quantum Zero-Day", desc: "Ciano glacial elétrico de alta precisão.", cores: ["#00f0ff", "#072c42", "#061824"], vip: true },
    { id: "synthwave", nome: "Tokyo Synthwave 2099", desc: "Neon magenta e roxo futurista.", cores: ["#ff2a85", "#2c0947", "#190726"], vip: true },
    { id: "gold", nome: "Imperial Sovereign Gold", desc: "Ouro líquido de elite sobre obsidiana.", cores: ["#ffd700", "#332404", "#1a1303"], vip: true },
    { id: "blood", nome: "Crimson Demon Core", desc: "Alerta nuclear vermelho carmesim.", cores: ["#ff2a4b", "#3b050e", "#1f0409"], vip: true },
    { id: "toxic", nome: "Toxic Biohazard", desc: "Verde radioativo ácido e contenção.", cores: ["#a3ff12", "#1c3305", "#101c04"], vip: true },
    { id: "inferno", nome: "Inferno Ghost", desc: "Energia incandescente e vermelho infernal.", cores: ["#ff4d00", "#5c1600", "#200600"], vip: true },
    { id: "phantom", nome: "Phantom Royal", desc: "Roxo imperial e elegancia fantasma.", cores: ["#b86cff", "#3b1459", "#180826"], vip: true },
    { id: "zero", nome: "Zero Absoluto", desc: "Gelo digital e ciano glacial.", cores: ["#55e7ff", "#12435c", "#031a29"], vip: true },
    { id: "nebula", nome: "Nebula X", desc: "Energia cosmica e violeta profundo.", cores: ["#a855f7", "#39205e", "#170827"], vip: true },
    { id: "storm", nome: "Cyber Storm", desc: "Tempestade eletrica azul.", cores: ["#3b82f6", "#123c75", "#06152b"], vip: true },
    { id: "reaper", nome: "Dark Reaper", desc: "Sombras metalicas e prata espectral.", cores: ["#a8b2c1", "#29313b", "#101318"], vip: true },
    { id: "eclipse", nome: "Abyssal Eclipse", desc: "Prata lunar e índigo fantasma.", cores: ["#e2e8f0", "#1e2438", "#0f131f"], vip: true }
  ];

  window.aplicarClasseTema = function(t) {
    document.body.classList.remove("tema-quantum", "tema-synthwave", "tema-gold", "tema-blood", "tema-cyber", "tema-toxic", "tema-eclipse", "tema-inferno", "tema-phantom", "tema-zero", "tema-nebula", "tema-storm", "tema-reaper");
    if (t && t !== "matrix") document.body.classList.add("tema-" + t);
    localStorage.setItem("ghost_tema_local", t || "matrix");
  };

  const _origAbrirVip = window.abrirLojaVip;
  window.abrirLojaVip = function(aba = "prime") {
    if (typeof _origAbrirVip === "function") _origAbrirVip(aba);
    if (aba === "temas") {
      const vc = document.getElementById("vip-conteudo");
      if (!vc) return;
      const p = (typeof playerAtual !== "undefined" && playerAtual) ? playerAtual : null;
      const isVip = p && p.vipAte && p.vipAte > Date.now();
      const atual = (p && p.temaAtual) ? p.temaAtual : (localStorage.getItem("ghost_tema_local") || "matrix");

      vc.innerHTML = `
        <div style="background:linear-gradient(90deg,rgba(255,215,0,0.12),rgba(0,240,255,0.12));border:1px solid #ffd700;border-radius:8px;padding:8px 10px;margin-bottom:10px;font-size:11px;color:#fff3c4;">
          👑 Assinantes <b>GHOST PRIME</b> desbloqueiam todos os <b>12 Temas Exclusivos</b> com efeitos completos na interface!
        </div>
      ` + TODOS_TEMAS.map(tm => {
        const ativo = atual === tm.id;
        const bloqueado = tm.vip && !isVip;
        const sw = tm.cores.map(c => `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${c};border:1px solid rgba(255,255,255,0.3);"></span>`).join('');
        return `
          <div style="background:linear-gradient(135deg,${tm.cores[2]},#060a10);border:1px solid ${ativo ? '#1aff5c' : tm.cores[0]};border-radius:10px;padding:10px 12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="font-size:13px;font-weight:900;color:${tm.cores[0]};">${tm.nome}</span>
                ${tm.vip ? '<span style="font-size:9px;background:rgba(255,215,0,0.18);border:1px solid #ffd700;color:#ffd700;padding:1px 6px;border-radius:99px;font-weight:800;">VIP</span>' : ''}
              </div>
              <div style="font-size:11px;color:#cbd5e1;margin:2px 0 5px 0;">${tm.desc}</div>
              <div style="display:flex;align-items:center;gap:5px;">${sw}<span style="font-size:10px;color:#94a3b8;margin-left:4px;">Paleta completa</span></div>
            </div>
            <button onclick="selecionarTemaVip('${tm.id}', ${bloqueado})" style="background:${ativo ? '#1aff5c' : (bloqueado ? '#1e293b' : tm.cores[0])};color:${bloqueado ? '#94a3b8' : '#02080d'};border:none;border-radius:7px;padding:8px 12px;font-size:11px;font-weight:900;white-space:nowrap;cursor:pointer;">
              ${ativo ? '✓ ATIVO' : (bloqueado ? '🔒 VIP' : 'APLICAR')}
            </button>
          </div>
        `;
      }).join('');
    }
  };

  window.selecionarTemaVip = function(id, bloqueado) {
    if (bloqueado) {
      if (typeof cyberAlert === "function") cyberAlert("👑 TEMA EXCLUSIVO VIP", "Assine o GHOST PRIME na primeira aba para desbloquear todos os temas cinematográficos!", "#ffd700");
      return;
    }
    window.aplicarClasseTema(id);
    if (typeof socket !== "undefined") socket.emit("comando", "tema " + id);
    if (typeof fecharModais === "function") fecharModais();
  };

  const agTema = setInterval(() => {
    if (typeof socket !== "undefined" && socket) {
      clearInterval(agTema);
      socket.on("aplicar_tema", (t) => window.aplicarClasseTema(t));
    }
  }, 300);

  const salvo = localStorage.getItem("ghost_tema_local");
  if (salvo) window.aplicarClasseTema(salvo);
})();
