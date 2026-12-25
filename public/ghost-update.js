(function () {
  "use strict";

  if (window.GhostUpdate) return;

  const modulo = {
    mostrar: function (versao, url) {
      if (!versao || !url) return;

      if (document.getElementById("ghost-update-box")) return;

      const box = document.createElement("div");
      box.id = "ghost-update-box";

      box.style.cssText = [
        "position:fixed",
        "bottom:20px",
        "left:50%",
        "transform:translateX(-50%)",
        "width:calc(100% - 32px)",
        "max-width:420px",
        "background:#07140d",
        "border:1px solid #00ff88",
        "border-radius:12px",
        "padding:16px",
        "color:#ffffff",
        "z-index:99999",
        "box-shadow:0 8px 30px #0009"
      ].join(";");

      const titulo = document.createElement("strong");
      titulo.textContent = "GHOST Network - Atualizacao disponivel";

      const texto = document.createElement("p");
      texto.textContent = "Nova versao: " + versao;

      const atualizar = document.createElement("button");
      atualizar.textContent = "ATUALIZAR";
      atualizar.style.cssText =
        "padding:10px;background:#00ff88;color:#000;border:0;border-radius:6px;font-weight:bold;margin-right:8px";

      atualizar.onclick = function () {
        window.open(url, "_blank");
      };

      const depois = document.createElement("button");
      depois.textContent = "DEPOIS";
      depois.style.cssText =
        "padding:10px;background:#26342c;color:#fff;border:0;border-radius:6px";

      depois.onclick = function () {
        box.remove();
      };

      box.append(titulo, texto, atualizar, depois);
      document.body.appendChild(box);
    }
  };


  async function obterVersaoNativaGhost() {
    try {
      const capacitor = window.Capacitor;
      if (!capacitor || !capacitor.isNativePlatform?.()) return null;

      const app = capacitor.Plugins?.App;
      if (!app || typeof app.getInfo !== "function") return null;

      const info = await app.getInfo();
      const versao = Number(info.build);

      if (!Number.isSafeInteger(versao) || versao < 1) return null;

      return versao;
    } catch (_) {
      return null;
    }
  }

  async function verificarManifestoGhost() {
    try {
      const resposta = await fetch(
        "/ghost-apk-version.json",
        { cache: "no-store" }
      );

      if (!resposta.ok) return;

      const dados = await resposta.json();

      if (dados.available !== true) return;

      let instalada = await obterVersaoNativaGhost();

      if (instalada === null) {
        const parametros = new URLSearchParams(location.search);
        const valor = parametros.get("ghostBuild");

        if (valor && /^[1-9][0-9]{0,8}$/.test(valor)) {
          instalada = Number(valor);
        }
      }

      if (!Number.isSafeInteger(instalada) || instalada < 1) {
        return;
      }

      const nova = Number(dados.versionCode);

      if (!Number.isSafeInteger(nova) || nova <= instalada) {
        return;
      }

      const url = new URL(dados.apkUrl, location.href);

      if (
        url.protocol !== "https:" ||
        url.hostname !== "github.com" ||
        !url.pathname.startsWith(
          "/MrSevenGit/ghost-game/releases/download/"
        ) ||
        !url.pathname.endsWith(".apk") ||
        url.username ||
        url.password ||
        url.search ||
        url.hash
      ) return;

      modulo.mostrar(dados.versionName, url.href);
    } catch (erro) {
      console.warn("Verificacao de atualizacao indisponivel");
    }
  }

  window.verificarManifestoGhost = verificarManifestoGhost;

  document.addEventListener("DOMContentLoaded", function () {
    verificarManifestoGhost();
  });

  window.GhostUpdate = modulo;
})();
