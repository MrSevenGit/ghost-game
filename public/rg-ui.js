(function() {
  setInterval(() => {
    const p = (typeof playerAtual !== "undefined" && playerAtual) ? playerAtual : null;
    if (!p || !p.id) return;
    const nickEl = document.getElementById("hud-nick");
    if (nickEl && !nickEl.dataset.idSet) {
      nickEl.dataset.idSet = "1";
      nickEl.innerHTML = `${p.nome} <span onclick="navigator.clipboard&&navigator.clipboard.writeText(String(${p.id}));if(typeof cyberAlert==='function')cyberAlert('🪪 ID COPIADO!','Seu ID #${p.id} foi copiado para compartilhar!','#29f6ff');" style="background:rgba(41,246,255,0.14);border:1px solid #29f6ff;color:#29f6ff;padding:1px 6px;border-radius:6px;font-size:10px;margin-left:4px;cursor:pointer;">ID #${p.id}</span>`;
    }
    const destEl = document.getElementById("bf-dest");
    if (destEl && destEl.textContent && (destEl.textContent.includes("Digite") || destEl.textContent.includes("RG"))) {
      destEl.textContent = "ID (ex: 1) ou Nick";
    }
  }, 500);
})();