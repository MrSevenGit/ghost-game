"use strict";

const TEMPO_SESSAO = 15 * 60 * 1000;

function ehProprietario(socket, online, bancoDados) {
    if (!socket || !online || !bancoDados) return false;

    const nome = online[socket.id];
    if (!nome) return false;

    const jogador = bancoDados[nome];

    return !!(
        jogador &&
        jogador.nome === "dom" &&
        jogador.id === 1 &&
        nome === "dom"
    );
}

function iniciarSessaoAdmin(socket) {
    if (!socket) return false;

    socket.data = socket.data || {};
    socket.data.adminAutorizadoAte =
        Date.now() + TEMPO_SESSAO;

    return true;
}

function sessaoAdminValida(socket, online, bancoDados) {
    if (!ehProprietario(socket, online, bancoDados)) {
        return false;
    }

    return !!(
        socket.data &&
        socket.data.adminAutorizadoAte > Date.now()
    );
}

function encerrarSessaoAdmin(socket) {
    if (socket && socket.data) {
        delete socket.data.adminAutorizadoAte;
    }
}

module.exports = {
    ehProprietario,
    iniciarSessaoAdmin,
    sessaoAdminValida,
    encerrarSessaoAdmin
};
