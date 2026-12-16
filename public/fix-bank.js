(function() {
  const _origAbrirBanco = window.abrirBanco;
  window.abrirBanco = function(aba = "pix", manterCampos = false) {
    if (typeof _origAbrirBanco === "function") {
      _origAbrirBanco(aba, manterCampos);
    }
    const p = (typeof playerAtual !== "undefined" && playerAtual) ? playerAtual : null;
    if (aba === "cofre" && p && (!p.temPinBanco || (typeof bankDesbloqueado !== "undefined" && bankDesbloqueado))) {
      bankFoco = "val";
      const bc = document.getElementById("banco-conteudo");
      if (!bc) return;
      const naCarteira = Number(p.dinheiro || 0);
      const noCofre = Number(p.bancoCofre || 0);

      bc.innerHTML = `
        <div class="bank-card">
          <div class="bank-row-top"><span>TITULAR: ${p.nome.toUpperCase()}</span><span>CONTA #${p.id || 1}</span></div>
          <div class="bank-balances">
            <div class="bal-box"><div class="bal-lbl">CARTEIRA (ATIVA)</div><div class="bal-val">${naCarteira} GC</div></div>
            <div class="bal-box" style="border-color:rgba(41,246,255,0.4);"><div class="bal-lbl">COFRE (ANTI-HACK)</div><div class="bal-val" style="color:#29f6ff">${noCofre} GC</div></div>
          </div>
        </div>
        <div style="font-size:11px;color:#99c7a6;margin-bottom:8px;">O dinheiro guardado no Cofre Bancário fica 100% protegido contra invasões!</div>

        <div style="font-size:11px;font-weight:800;color:#29f6ff;margin-bottom:4px;">↓ DEPÓSITO RÁPIDO (CARTEIRA ➔ COFRE)</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px;">
          <button class="btn-cmd" style="padding:7px 4px;font-size:11px;border-color:#29f6ff;color:#29f6ff;" onclick="executarMovCofre('depositar', 500)">+500 GC</button>
          <button class="btn-cmd" style="padding:7px 4px;font-size:11px;border-color:#29f6ff;color:#29f6ff;" onclick="executarMovCofre('depositar', 2500)">+2.500 GC</button>
          <button class="btn-cmd" style="padding:7px 4px;font-size:11px;border-color:#1aff5c;color:#1aff5c;font-weight:800;" onclick="executarMovCofre('depositar', ${naCarteira})">TUDO (${naCarteira})</button>
        </div>

        <div style="font-size:11px;font-weight:800;color:#ffe033;margin-bottom:4px;">↑ SAQUE RÁPIDO (COFRE ➔ CARTEIRA)</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px;">
          <button class="btn-cmd" style="padding:7px 4px;font-size:11px;border-color:#ffe033;color:#ffe033;" onclick="executarMovCofre('sacar', 500)">-500 GC</button>
          <button class="btn-cmd" style="padding:7px 4px;font-size:11px;border-color:#ffe033;color:#ffe033;" onclick="executarMovCofre('sacar', 2500)">-2.500 GC</button>
          <button class="btn-cmd" style="padding:7px 4px;font-size:11px;border-color:#ff8b3b;color:#ff8b3b;font-weight:800;" onclick="executarMovCofre('sacar', ${noCofre})">TUDO (${noCofre})</button>
        </div>

        <div class="bank-field focado"><span>Outro Valor (GC):</span><span id="bf-val" style="color:#ffe033">${bankVal ? bankVal + " GC" : "0 GC"}</span></div>
        <div id="bank-kb" style="display:flex;flex-direction:column;gap:4px;margin:6px 0;"></div>
        <div class="grid-menu">
          <button class="btn-cmd" style="border-color:#29f6ff;color:#29f6ff;font-weight:800;" onclick="executarMovCofre('depositar', parseInt(bankVal))">↓ DEPOSITAR</button>
          <button class="btn-cmd" style="border-color:#ffe033;color:#ffe033;font-weight:800;" onclick="executarMovCofre('sacar', parseInt(bankVal))">↑ SACAR</button>
        </div>
      `;
      if (typeof desenharTecladoBanco === "function") desenharTecladoBanco();
    }
  };

  window.executarMovCofre = function(tipo, valor) {
    const v = Number(valor);
    if (!v || v <= 0) {
      return cyberAlert("⚠️ VALOR INVÁLIDO", "Digite ou escolha um valor acima de 0 GC!", "#ffe033");
    }
    bankVal = "";
    if (tipo === "depositar") socket.emit("comando", "depositar_banco " + v);
    else socket.emit("comando", "sacar_banco " + v);
  };

  window.enviarPixSilencioso = function() {
    if (!bankDest || !bankVal) return cyberAlert("⚠️ DADOS INCOMPLETOS", "Informe o #ID (ou Nick) e o valor da transferência!", "#ffe033");
    if (typeof socket !== "undefined") socket.emit("comando", "pix " + bankDest + " " + bankVal);
    bankVal = "";
    setTimeout(() => window.abrirBanco("ext"), 350);
  };
  const _origAbrirB2 = window.abrirBanco;
  window.abrirBanco = function(aba = "pix", manterCampos = false) {
    _origAbrirB2(aba, manterCampos);
    if (aba === "pix") {
      const bc = document.getElementById("banco-conteudo");
      const btnEnv = bc ? bc.querySelector("button.btn-cmd") : null;
      if (btnEnv && btnEnv.textContent.includes("ENVIAR")) {
        btnEnv.onclick = window.enviarPixSilencioso;
      }
    }
  };
  const agBankHud = setInterval(() => {
    if (typeof socket !== "undefined" && socket) {
      clearInterval(agBankHud);
      socket.on("hud", () => {
        const mb = document.getElementById("modal-bank");
        if (mb && mb.style.display === "block" && bankAbaAtual === "cofre") {
          setTimeout(() => window.abrirBanco("cofre", true), 20);
        }
      });
    }
  }, 300);
})();