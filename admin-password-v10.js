"use strict";

const crypto = require("node:crypto");
const { promisify } = require("node:util");

const scrypt = promisify(crypto.scrypt);

async function criarHashSenha(senha) {
    if (typeof senha !== "string" || senha.length < 12) {
        throw new Error("Senha administrativa muito curta");
    }

    const salt = crypto.randomBytes(16);
    const hash = await scrypt(senha, salt, 64);

    return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

async function verificarSenhaAdmin(senha, hashSalvo) {
    if (typeof senha !== "string" ||
        typeof hashSalvo !== "string" ||
        senha.length === 0 ||
        senha.length > 1024) {
        return false;
    }

    const partes = hashSalvo.split(":");

    if (partes.length !== 3 || partes[0] !== "scrypt") {
        return false;
    }

    const [, saltHex, hashHex] = partes;

    if (!/^[a-f0-9]{32}$/i.test(saltHex) ||
        !/^[a-f0-9]{128}$/i.test(hashHex)) {
        return false;
    }

    try {
        const salt = Buffer.from(saltHex, "hex");
        const esperado = Buffer.from(hashHex, "hex");
        const recebido = await scrypt(senha, salt, 64);

        return crypto.timingSafeEqual(recebido, esperado);
    } catch {
        return false;
    }
}

module.exports = {
    criarHashSenha,
    verificarSenhaAdmin
};
