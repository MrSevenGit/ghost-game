'use strict';

document.addEventListener('DOMContentLoaded', () => {

    const alvos = {
        core: {
            nome: 'GHOST CORE',
            nivel: 1,
            recompensa: 0,
            deteccao: 0
        },
        nexa: {
            nome: 'NEXA TELECOM',
            nivel: 3,
            recompensa: 150,
            deteccao: 12
        },
        cloud: {
            nome: 'TITAN CLOUD',
            nivel: 6,
            recompensa: 300,
            deteccao: 20
        },
        med: {
            nome: 'CYBERMED',
            nivel: 8,
            recompensa: 450,
            deteccao: 25
        },
        delta: {
            nome: 'BOT DELTA',
            nivel: 10,
            recompensa: 500,
            deteccao: 35
        },
        vault: {
            nome: 'DATA VAULT',
            nivel: 12,
            recompensa: 700,
            deteccao: 40
        }
    };

    let alvoAtual = 'core';
    let ghostCoins = 0;
    let deteccao = 0;
    let invasoes = 0;

    const nomeAlvo = document.getElementById('target-name');
    const botaoHack = document.getElementById('hack-button');
    const campoGC = document.getElementById('gc-value');
    const barraDeteccao = document.getElementById('detection-fill');
    const valorDeteccao = document.getElementById('detection-value');
    const avisoDeteccao = document.getElementById('detection-warning');

    function atualizarHUD() {
        campoGC.textContent = ghostCoins.toLocaleString('pt-BR');

        barraDeteccao.style.width = deteccao + '%';
        valorDeteccao.textContent = deteccao + '%';

        avisoDeteccao.textContent =
            deteccao >= 80
                ? 'ALERTA: SISTEMA MONITORADO!'
                : deteccao >= 50
                    ? 'Atenção: atividade suspeita.'
                    : 'Conexão segura';
    }

    function selecionarAlvo(id) {
        if (!alvos[id]) return;

        alvoAtual = id;

        document.querySelectorAll('.network-node')
            .forEach(node => {
                node.classList.toggle(
                    'selected',
                    node.dataset.node === id
                );
            });

        nomeAlvo.textContent =
            alvos[id].nome + ' | NÍVEL ' + alvos[id].nivel;

        botaoHack.disabled = id === 'core';
    }

    document.querySelectorAll('.network-node')
        .forEach(node => {
            node.addEventListener('click', () => {
                selecionarAlvo(node.dataset.node);
            });

            node.addEventListener('keydown', event => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    selecionarAlvo(node.dataset.node);
                }
            });
        });

    botaoHack.addEventListener('click', () => {
        const alvo = alvos[alvoAtual];

        if (!alvo || alvoAtual === 'core') return;

        if (deteccao >= 100) {
            alert('Sistema bloqueado. Detecção máxima!');
            return;
        }

        const sucesso = Math.random() > alvo.nivel / 20;

        deteccao = Math.min(
            100,
            deteccao + alvo.deteccao
        );

        if (sucesso) {
            ghostCoins += alvo.recompensa;
            invasoes++;

            alert(
                'INVASÃO SIMULADA CONCLUÍDA!\n' +
                'Alvo: ' + alvo.nome + '\n' +
                'Recompensa DEMO: +' + alvo.recompensa + ' GC'
            );
        } else {
            alert(
                'INVASÃO SIMULADA FALHOU!\n' +
                'Firewall de ' + alvo.nome + ' bloqueou a operação.'
            );
        }

        atualizarHUD();
    });

    selecionarAlvo('core');
    atualizarHUD();


    const formularioChat = document.getElementById('chat-form');
    const entradaChat = document.getElementById('chat-input');
    const mensagens = document.getElementById('chat-messages');

    formularioChat.addEventListener('submit', event => {
        event.preventDefault();

        const texto = entradaChat.value.trim();

        if (!texto) return;

        const linha = document.createElement('p');
        const autor = document.createElement('b');

        autor.textContent = 'VOCÊ: ';

        linha.appendChild(autor);
        linha.appendChild(document.createTextNode(texto));

        mensagens.appendChild(linha);
        mensagens.scrollTop = mensagens.scrollHeight;

        entradaChat.value = '';
    });

    const botaoMenu = document.getElementById('menu-toggle');
    const menu = document.getElementById('ghost-menu');
    const overlay = document.getElementById('menu-overlay');
    const fecharMenu = document.getElementById('menu-close');

    function abrir() {
        menu.classList.add('open');
        overlay.hidden = false;
        botaoMenu.setAttribute('aria-expanded', 'true');
    }

    function fechar() {
        menu.classList.remove('open');
        overlay.hidden = true;
        botaoMenu.setAttribute('aria-expanded', 'false');
    }

    botaoMenu.addEventListener('click', abrir);
    fecharMenu.addEventListener('click', fechar);
    overlay.addEventListener('click', fechar);

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') fechar();
    });


    const ghostOS = document.getElementById('ghost-os');
    const fecharGhostOS = document.getElementById('ghost-os-close');

    function abrirComputador() {
        if (!ghostOS) return;
        ghostOS.hidden = false;
    }

    function fecharComputador() {
        if (!ghostOS) return;
        ghostOS.hidden = true;
    }


    const conteudoOS = document.getElementById('ghost-os-content');

    const pastasOS = {
        downloads: [
            '📦 Pacote de Dados NEXA',
            '💾 Fragmento Corporativo',
            '🔐 Token Virtual'
        ],
        files: [
            '📄 Relatório CyberMed',
            '💾 Arquivo Titan Cloud'
        ],
        credentials: [
            '🔑 Acesso NPC-Delta',
            '🔐 Chave Virtual NEXA'
        ],
        tools: [
            '🛰️ Ghost Scanner',
            '🔓 Cipher Breaker',
            '💾 Data Extractor'
        ],
        hardware: [
            '💻 CPU Nível 1',
            '🧠 RAM 4 GB',
            '💾 SSD 128 GB'
        ],
        trash: []
    };

    ghostOS?.querySelectorAll('[data-folder]')
        .forEach(botao => {
            botao.addEventListener('click', () => {
                const pasta = botao.dataset.folder;
                const arquivos = pastasOS[pasta] || [];

                conteudoOS.replaceChildren();

                const titulo = document.createElement('h3');
                titulo.textContent =
                    botao.textContent.trim();

                conteudoOS.appendChild(titulo);

                if (!arquivos.length) {
                    const vazio = document.createElement('p');
                    vazio.textContent = 'Pasta vazia.';
                    conteudoOS.appendChild(vazio);
                    return;
                }

                arquivos.forEach(nome => {
                    const item = document.createElement('p');
                    item.textContent = nome;
                    conteudoOS.appendChild(item);
                });
            });
        });

    fecharGhostOS?.addEventListener('click', fecharComputador);

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') fecharComputador();
    });


    menu.querySelectorAll('[data-page]')
        .forEach(botao => {
            botao.addEventListener('click', () => {
                const pagina = botao.dataset.page;

                fechar();

                if (pagina === 'network') {
                    return;
                }

                if (pagina === 'computer') {
                    abrirComputador();
                    return;
                }

                if (pagina === 'computer') {
                    abrirComputador();
                    return;
                }

                if (pagina === 'computer') {
                    abrirComputador();
                    return;
                }

                alert(
                    'GHOST NET REBUILD\n\n' +
                    'Módulo: ' + pagina.toUpperCase() + '\n' +
                    'Em desenvolvimento.'
                );
            });
        });


    const ghostProfile = document.getElementById('ghost-profile');
    const abrirPerfil = document.getElementById('profile-open');
    const fecharPerfil = document.getElementById('ghost-profile-close');

    function mostrarPerfil() {
        if (!ghostProfile) return;
        ghostProfile.hidden = false;
    }

    function ocultarPerfil() {
        if (!ghostProfile) return;
        ghostProfile.hidden = true;
    }

    abrirPerfil?.addEventListener('click', mostrarPerfil);
    fecharPerfil?.addEventListener('click', ocultarPerfil);

    ghostProfile?.addEventListener('click', event => {
        if (event.target === ghostProfile) {
            ocultarPerfil();
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') ocultarPerfil();
    });

    document.querySelectorAll('[data-profile-tab]')
        .forEach(botao => {
            botao.addEventListener('click', () => {
                const aba = botao.dataset.profileTab;

                document.getElementById('profile-stats').hidden =
                    aba !== 'stats';

                document.getElementById('profile-skills').hidden =
                    aba !== 'skills';

                document.querySelectorAll('[data-profile-tab]')
                    .forEach(item => {
                        item.classList.toggle(
                            'active',
                            item === botao
                        );
                    });
            });
        });

    console.log(
        '[GHOST NET] Interface demonstrativa inicializada.'
    );

});
