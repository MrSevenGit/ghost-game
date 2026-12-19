(function () {
    "use strict";

    const abrirOriginal = window.abrirPainelDono;

    if (typeof abrirOriginal !== "function") {
        console.error("Painel DONO original nao encontrado.");
        return;
    }

    let desbloqueado = false;
    let autorizadoAte = 0;
    let processando = false;

    const overlay = document.createElement("div");

    overlay.id = "supremo-login-v10";

    overlay.innerHTML = `
        <div class="supremo-login-card">
            <div class="supremo-login-icon">👑</div>

            <div class="supremo-login-title">
                GHOST NET
            </div>

            <div class="supremo-login-subtitle">
                PAINEL SUPREMO DO DONO v10.0
            </div>

            <div class="supremo-login-badge">
                🔐 ACESSO EXCLUSIVO DO PROPRIETÁRIO
            </div>

            <form id="supremo-login-form">
                <label for="supremo-senha">
                    CHAVE ADMINISTRATIVA
                </label>

                <div class="supremo-senha-wrap">
                    <input
                        id="supremo-senha"
                        type="password"
                        autocomplete="off"
                        placeholder="Digite sua senha administrativa"
                        required
                    >

                    <button
                        type="button"
                        id="supremo-ver-senha"
                    >👁️</button>
                </div>

                <button
                    type="submit"
                    id="supremo-desbloquear"
                >
                    🔓 DESBLOQUEAR PAINEL
                </button>
            </form>

            <p id="supremo-status" role="status"></p>

            <button type="button" id="supremo-fechar">
                ✕ CANCELAR
            </button>
        </div>
    `;

    const style = document.createElement("style");

    style.textContent = `
        #supremo-login-v10 {
            display: none;
            position: fixed;
            inset: 0;
            z-index: 9900;
            background: rgba(2, 6, 15, .96);
            align-items: center;
            justify-content: center;
            padding: 15px;
            box-sizing: border-box;
        }

        .supremo-login-card {
            width: 100%;
            max-width: 400px;
            max-height: 94dvh;
            overflow-y: auto;
            box-sizing: border-box;
            padding: 25px 20px;
            border-radius: 16px;
            border: 1px solid #38f2ff;
            background: linear-gradient(
                145deg, #0c172b, #050810
            );
            box-shadow: 0 0 35px rgba(56,242,255,.15);
            text-align: center;
            color: #fff;
        }

        .supremo-login-icon {
            font-size: 35px;
        }

        .supremo-login-title {
            font-size: 25px;
            font-weight: 900;
            color: #38f2ff;
            letter-spacing: 3px;
        }

        .supremo-login-subtitle {
            font-size: 12px;
            color: #ffe033;
            margin: 8px 0 15px;
        }

        .supremo-login-badge {
            font-size: 10px;
            color: #2dff75;
            padding: 10px;
            margin-bottom: 20px;
            border: 1px solid #205c39;
            border-radius: 8px;
        }

        #supremo-login-form label {
            display: block;
            text-align: left;
            color: #94a3b8;
            font-size: 11px;
            margin-bottom: 7px;
        }

        .supremo-senha-wrap {
            display: flex;
            gap: 5px;
        }

        #supremo-senha {
            flex: 1;
            min-width: 0;
            padding: 12px;
            background: #020617;
            border: 1px solid #334155;
            border-radius: 8px;
            color: #fff;
            font-size: 15px;
        }

        #supremo-ver-senha {
            background: #152238;
            color: #38f2ff;
            border: 1px solid #334155;
            border-radius: 8px;
            padding: 0 12px;
        }

        #supremo-desbloquear {
            width: 100%;
            margin-top: 15px;
            padding: 13px;
            background: #103525;
            color: #2dff75;
            border: 1px solid #2dff75;
            border-radius: 9px;
            font-weight: 900;
            cursor: pointer;
        }

        #supremo-desbloquear:disabled {
            opacity: .5;
        }

        #supremo-status {
            min-height: 18px;
            font-size: 12px;
            color: #ff4766;
        }

        #supremo-fechar {
            background: none;
            border: none;
            color: #94a3b8;
            padding: 10px;
            cursor: pointer;
        }
    `;

    document.head.appendChild(style);
    document.body.appendChild(overlay);

    const campo = document.getElementById("supremo-senha");
    const status = document.getElementById("supremo-status");
    const botao = document.getElementById("supremo-desbloquear");

    function fechar() {
        overlay.style.display = "none";
        campo.value = "";
        status.textContent = "";
    }

    window.abrirPainelDono = function (aba = "acoes") {
        if (desbloqueado && Date.now() < autorizadoAte) {
            if (window.GhostSupremoDashboard) {
                return window.GhostSupremoDashboard.abrir();
            }
            return;
        }

        desbloqueado = false;
        overlay.style.display = "flex";
        status.textContent = "";
        campo.value = "";
        campo.focus();
    };

    document.getElementById("supremo-fechar")
        .addEventListener("click", fechar);

    document.getElementById("supremo-ver-senha")
        .addEventListener("click", function () {
            campo.type = campo.type === "password"
                ? "text"
                : "password";
        });

    document.getElementById("supremo-login-form")
        .addEventListener("submit", function (event) {
            event.preventDefault();

            if (processando) return;

            if (typeof socket === "undefined" || !socket.connected) {
                status.textContent = "Servidor desconectado.";
                return;
            }

            processando = true;
            botao.disabled = true;
            status.textContent = "Autenticando...";

            socket.timeout(8000).emit(
                "admin_v10_login",
                campo.value,
                function (erro, resposta) {
                    processando = false;
                    botao.disabled = false;
                    campo.value = "";

                    if (erro || !resposta || !resposta.ok) {
                        status.textContent = erro
                            ? "Servidor nao respondeu."
                            : "Acesso negado: " +
                              (resposta?.erro || "ERRO");
                        return;
                    }

                    desbloqueado = true;
                    autorizadoAte = Date.now() + 60 * 60 * 1000;

                    fechar();

                    if (window.GhostSupremoDashboard) {
                        window.GhostSupremoDashboard.abrir();
                    } else {
                        abrirOriginal("acoes");
                    }
                }
            );
        });

    if (typeof socket !== "undefined") {
        socket.on("disconnect", function () {
            desbloqueado = false;
            autorizadoAte = 0;
            fechar();

            if (window.GhostSupremoDashboard) {
                window.GhostSupremoDashboard.fechar();
            }
        });

        socket.on("admin_v10_sessao", function (dados) {
            if (!dados || !dados.ok) {
                desbloqueado = false;
                autorizadoAte = 0;
                fechar();

                if (window.GhostSupremoDashboard) {
                    window.GhostSupremoDashboard.fechar();
                }
            }
        });
    }

})();
