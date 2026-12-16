(function() {
  const _origAbrirBanco = window.abrirBanco;
  window.abrirBanco = function(aba = "pix", manterCampos = false) {
    if (typeof _origAbrirBanco === "function") {
      _origAbrirBanco(aba, manterCampos);
    }
    if (aba === "cofre" && window.playerAtual) {
      window.bankFoco = "val";
      const bc = document.getElementById("banco-conteudo");
      const kb = document.getElementById("bank-kb");
      if (bc && kb && !document.getElementById("cofre-atalhos-rapidos")) {
        const p = window.playerAtual;
        const maxV = Math.max(p.dinheiro || 0, p.bancoCofre || 0);
        const div = document.createElement("div");
        div.id = "cofre-atalhos-rapidos";
        div.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:6px 0;";
        div.innerHTML = `
          <button class="btn-cmd" style="padding:6px;font-size:11px;border-color:#2dff75;color:#2dff75;" onclick="bankVal='500';document.getElementById('bf-val').textContent='500 GC';">500 GC</button>
          <button class="btn-cmd" style="padding:6px;font-size:11px;border-color:#2dff75;color:#2dff75;" onclick="bankVal='2500';document.getElementById('bf-val').textContent='2500 GC';">2.500 GC</button>
          <button class="btn-cmd" style="padding:6px;font-size:11px;border-color:#ffe033;color:#ffe033;" onclick="bankVal='${maxV}';document.getElementById('bf-val').textContent='${maxV} GC';">MAX (${maxV})</button>
        `;
        kb.parentNode.insertBefore(div, kb);

        const btns = bc.querySelectorAll(".grid-menu button");
        if (btns.length >= 2) {
          btns[0].onclick = function() {
            const v = parseInt(window.bankVal);
            if (!v || v <= 0) return cyberAlert("⚠️ VALOR INVÁLIDO", "Digite ou toque em um valor acima de 0 GC!", "#ffe033");
            rapido("depositar_banco " + v);
            window.bankVal = "";
            setTimeout(() => window.abrirBanco("cofre"), 650);
          };
          btns[1].onclick = function() {
            const v = parseInt(window.bankVal);
            if (!v || v <= 0) return cyberAlert("⚠️ VALOR INVÁLIDO", "Digite ou toque em um valor acima de 0 GC!", "#ffe033");
            rapido("sacar_banco " + v);
            window.bankVal = "";
            setTimeout(() => window.abrirBanco("cofre"), 650);
          };
        }
      }
    }
  };
})();