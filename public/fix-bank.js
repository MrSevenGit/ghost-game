(function() {
  const _origAbrirBanco = window.abrirBanco;
  window.abrirBanco = function(aba = "pix", manterCampos = false) {
    if (typeof _origAbrirBanco === "function") {
      _origAbrirBanco(aba, manterCampos);
    }
    if (aba === "cofre" && window.playerAtual) {
      window.bankFoco = "val";
      const bc = document.getElementById("banco-conteudo");
      if (!bc) return;
      const p = window.playerAtual;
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
        <div style="font-size:11px;color:#99c7a6;margin-bottom:8px;">O dinheiro guardado no Cofre Bancário fica 100% protegido contra invasões de outros jogadores!</div>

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

        <div class="bank-field focado"><span>Outro Valor (GC):</span><span id="bf-val" style="color:#ffe033">${window.bankVal ? window.bankVal + " GC" : "0 GC"}</span></div>
        <div id="bank-kb" style="display:flex;flex-direction:column;gap:4px;margin:6px 0;"></div>
        <div class="grid-menu">
          <button class="btn-cmd" style="border-color:#29f6ff;color:#29f6ff;font-weight:800;" onclick="executarMovCofre('depositar', parseInt(window.bankVal))">↓ DEPOSITAR</button>
          <button class="btn-cmd" style="border-color:#ffe033;color:#ffe033;font-weight:800;" onclick="executarMovCofre('sacar', parseInt(window.bankVal))">↑ SACAR</button>
        </div>
      `;
      if (typeof desenharTecladoBanco === "function") desenharTecladoBanco();
    }
  };

  window.executarMovCofre = function(tipo, valor) {
    const v = Number(valor);
    if (!v || v <= 0) {
      return cyberAlert("⚠️ SALDO / VALOR", "Digite ou escolha um valor válido acima de 0 GC!", "#ffe033");
    }
    window.bankVal = "";
    if (tipo === "depositar") rapido("depositar_banco " + v);
    else rapido("sacar_banco " + v);
  };

  const agBankHud = setInterval(() => {
    if (typeof socket !== "undefined" && socket) {
      clearInterval(agBankHud);
      socket.on("hud", () => {
        const mb = document.getElementById("modal-bank");
        if (mb && mb.style.display === "block" && window.bankAbaAtual === "cofre") {
          setTimeout(() => window.abrirBanco("cofre", true), 30);
        }
      });
    }
  }, 300);
})();