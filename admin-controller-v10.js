"use strict";

const auth = require("./admin-auth-v10");
const { verificarSenhaAdmin } = require("./admin-password-v10");
const { criarLimitadorAdmin } = require("./admin-limiter-v10");

function criarControladorAdmin(hashConfigurado) {
    const limite = criarLimitadorAdmin();
    let verificando = false;

    async function autenticar(socket, online, bancoDados, senha) {
        if (!auth.ehProprietario(socket, online, bancoDados)) {
            return { ok: false, erro: "ACESSO_NEGADO" };
        }

        if (typeof hashConfigurado !== "string" ||
            !hashConfigurado.startsWith("scrypt:")) {
            return { ok: false, erro: "NAO_CONFIGURADO" };
        }

        if (!limite.podeTentar()) {
            return { ok: false, erro: "BLOQUEADO" };
        }

        if (verificando) {
            return { ok: false, erro: "AGUARDE" };
        }

        verificando = true;

        try {
            const valido = await verificarSenhaAdmin(
                senha,
                hashConfigurado
            );

            if (!valido) {
                limite.registrarFalha();
                return { ok: false, erro: "CREDENCIAIS_INVALIDAS" };
            }

            if (!limite.registrarSucesso()) {
                return { ok: false, erro: "BLOQUEADO" };
            }

            auth.iniciarSessaoAdmin(socket);

            return { ok: true };

        } finally {
            verificando = false;
        }
    }

    function autorizado(socket, online, bancoDados) {
        return auth.sessaoAdminValida(
            socket, online, bancoDados
        );
    }

    function sair(socket) {
        auth.encerrarSessaoAdmin(socket);
    }

    return { autenticar, autorizado, sair };
}

module.exports = { criarControladorAdmin };
