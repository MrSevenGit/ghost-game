"use strict";

const MAX_TENTATIVAS = 5;
const TEMPO_BLOQUEIO = 15 * 60 * 1000;

function criarLimitadorAdmin(agora = () => Date.now()) {
    let tentativas = 0;
    let bloqueadoAte = 0;

    function podeTentar() {
        return agora() >= bloqueadoAte;
    }

    function registrarFalha() {
        if (!podeTentar()) return false;

        tentativas++;

        if (tentativas >= MAX_TENTATIVAS) {
            bloqueadoAte = agora() + TEMPO_BLOQUEIO;
            tentativas = 0;
        }

        return podeTentar();
    }

    function registrarSucesso() {
        if (!podeTentar()) return false;

        tentativas = 0;
        bloqueadoAte = 0;
        return true;
    }

    function tempoRestante() {
        return Math.max(0, bloqueadoAte - agora());
    }

    return {
        podeTentar,
        registrarFalha,
        registrarSucesso,
        tempoRestante
    };
}

module.exports = { criarLimitadorAdmin };
