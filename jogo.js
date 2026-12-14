const readline = require('readline');
const fs = require('fs');

const SAVE_FILE = 'save.json';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let player = {
    ip: '192.168.1.105',
    dinheiro: 100,
    xp: 0,
    nivel: 1,
    cpu: 1,
    firewall: 1,
    rastreamento: 0,
    contratoAtual: null
};

if (fs.existsSync(SAVE_FILE)) {
    try {
        const dadosSalvos = JSON.parse(fs.readFileSync(SAVE_FILE, 'utf8'));
        player = { ...player, ...dadosSalvos };
    } catch (e) {}
}

function salvar() {
    fs.writeFileSync(SAVE_FILE, JSON.stringify(player, null, 2));
}

const alvos = [
    { ip: '10.0.0.12', nome: 'Roteador_Vizinho', def: 1, recompensa: 80, xp: 20 },
    { ip: '172.16.4.88', nome: 'Loja_Local_PC', def: 2, recompensa: 250, xp: 50 },
    { ip: '45.33.12.90', nome: 'Servidor_Empresa', def: 3, recompensa: 700, xp: 120 },
    { ip: '198.51.100.5', nome: 'Banco_Central_Node', def: 5, recompensa: 2000, xp: 300 },
    { ip: '8.8.4.4', nome: 'Satelite_Orbital', def: 8, recompensa: 6500, xp: 800 }
];

const verde = '\x1b[32m';
const vermelho = '\x1b[31m';
const amarelo = '\x1b[33m';
const ciano = '\x1b[36m';
const roxo = '\x1b[35m';
const reset = '\x1b[0m';

function log(msg, cor = verde) {
    console.log(`${cor}${msg}${reset}`);
}

function verificarNivel() {
    const xpNecessario = player.nivel * 100;
    if (player.xp >= xpNecessario) {
        player.xp -= xpNecessario;
        player.nivel++;
        log(`[LEVEL UP!] Você subiu para o Nível ${player.nivel}!`, roxo);
    }
}

function verificarRastreamento() {
    if (player.rastreamento >= 100) {
        const multa = Math.floor(player.dinheiro * 0.5);
        player.dinheiro -= multa;
        player.rastreamento = 0;
        player.ip = `192.168.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*254)+1}`;
        log(`\n[ALERTA POLICIAL] Seu IP foi rastreado! Conta bloqueada, multa de $${multa} aplicada e novo IP atribuído: ${player.ip}\n`, vermelho);
    }
}

function prompt() {
    const corTrace = player.rastreamento >= 70 ? vermelho : verde;
    rl.question(`${corTrace}[Rastro:${player.rastreamento}%] root@ghost:~# ${reset}`, (input) => {
        processarComando(input.trim());
    });
}

function barraProgresso(texto, segundos, callback) {
    let progresso = 0;
    const total = 20;
    const intervalo = setInterval(() => {
        progresso++;
        const barra = '█'.repeat(progresso) + '░'.repeat(total - progresso);
        process.stdout.write(`\r${ciano}${texto} [${barra}] ${progresso * 5}%${reset}`);
        if (progresso >= total) {
            clearInterval(intervalo);
            console.log('');
            callback();
        }
    }, (segundos * 1000) / total);
}

function processarComando(cmd) {
    const partes = cmd.split(' ');
    const acao = partes[0].toLowerCase();

    if (acao === 'help') {
        log('\n=== COMANDOS DO SISTEMA GHOST ===');
        log('  status          - Ver dinheiro, nível, XP e rastreamento');
        log('  scan            - Escanear alvos na rede');
        log('  hack [IP]       - Invadir um alvo (ex: hack 10.0.0.12)');
        log('  minerar         - Minerar criptomoedas');
        log('  contrato        - Pegar ou ver missão com bônus em dinheiro');
        log('  limpar          - Apagar logs do sistema (-35% rastreamento)');
        log('  proxy           - Trocar IP e zerar rastreamento (Custo: $120)');
        log('  loja            - Ver upgrades disponíveis');
        log('  comprar [item]  - Comprar upgrade (cpu ou firewall)');
        log('  clear           - Limpar a tela');
        log('  sair            - Salvar e fechar o jogo\n');
        prompt();
    } else if (acao === 'status') {
        log(`\n[PERFIL GHOST]`, amarelo);
        log(`  IP Atual     : ${player.ip}`);
        log(`  Nível / XP   : Nv.${player.nivel} (${player.xp}/${player.nivel * 100} XP)`);
        log(`  Saldo        : $${player.dinheiro}`);
        log(`  Hardware     : CPU Nv.${player.cpu} | Firewall Nv.${player.firewall}`);
        log(`  Rastreamento : ${player.rastreamento}%\n`);
        prompt();
    } else if (acao === 'scan') {
        barraProgresso('Escaneando portas na rede...', 1.2, () => {
            log('\nAlvos encontrados:');
            alvos.forEach(a => {
                log(`  IP: ${a.ip.padEnd(15)} | Alvo: ${a.nome.padEnd(20)} | Def: Nv.${a.def} | Recompensa: ~$${a.recompensa}`);
            });
            console.log('');
            prompt();
        });
    } else if (acao === 'contrato') {
        if (!player.contratoAtual) {
            const elegiveis = alvos.filter(a => a.def <= player.cpu + 1);
            const escolhido = elegiveis[Math.floor(Math.random() * elegiveis.length)];
            player.contratoAtual = {
                ip: escolhido.ip,
                nome: escolhido.nome,
                bonus: Math.floor(escolhido.recompensa * 0.8)
            };
            salvar();
        }
        log(`\n[CONTRATO ATIVO] Invadir ${player.contratoAtual.nome} (${player.contratoAtual.ip}) -> Bônus extra: +$${player.contratoAtual.bonus}\n`, roxo);
        prompt();
    } else if (acao === 'minerar') {
        barraProgresso('Minerando blocos...', 1.8, () => {
            const ganho = 40 * player.cpu;
            player.dinheiro += ganho;
            salvar();
            log(`[+] Mineração concluída! +$${ganho} (Saldo: $${player.dinheiro})\n`);
            prompt();
        });
    } else if (acao === 'limpar') {
        if (player.rastreamento === 0) {
            log('[!] Seus logs já estão limpos.\n', amarelo);
            return prompt();
        }
        barraProgresso('Apagando rastros nos servidores...', 1.5, () => {
            player.rastreamento = Math.max(0, player.rastreamento - 35);
            salvar();
            log(`[+] Logs apagados! Rastreamento reduzido para ${player.rastreamento}%.\n`);
            prompt();
        });
    } else if (acao === 'proxy') {
        if (player.dinheiro < 120) {
            log('[!] Você precisa de $120 para rotear um novo Proxy.\n', vermelho);
            return prompt();
        }
        barraProgresso('Roteando conexão via Proxy Tor...', 1.5, () => {
            player.dinheiro -= 120;
            player.rastreamento = 0;
            player.ip = `10.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*254)+1}`;
            salvar();
            log(`[+] Novo IP ativo: ${player.ip} | Rastreamento zerado!\n`);
            prompt();
        });
    } else if (acao === 'loja') {
        log(`\n[DARK MARKET]`, amarelo);
        log(`  cpu      - Aumenta poder de invasão e mineração (Custo: $${player.cpu * 150})`);
        log(`  firewall - Reduz o rastreamento ganho ao invadir (Custo: $${player.firewall * 150})\n`);
        prompt();
    } else if (acao === 'comprar') {
        const item = (partes[1] || '').toLowerCase();
        if (item === 'cpu' && player.dinheiro >= player.cpu * 150) {
            player.dinheiro -= player.cpu * 150;
            player.cpu++;
            salvar();
            log(`[+] CPU atualizada para o Nível ${player.cpu}!\n`);
        } else if (item === 'firewall' && player.dinheiro >= player.firewall * 150) {
            player.dinheiro -= player.firewall * 150;
            player.firewall++;
            salvar();
            log(`[+] Firewall atualizado para o Nível ${player.firewall}!\n`);
        } else {
            log(`[!] Saldo insuficiente ou item inválido.\n`, vermelho);
        }
        prompt();
    } else if (acao === 'hack') {
        const targetIp = partes[1];
        const alvo = alvos.find(a => a.ip === targetIp);
        if (!alvo) {
            log('[!] IP não encontrado. Use "scan" para listar alvos.\n', vermelho);
            return prompt();
        }
        barraProgresso(`Executando exploit em ${alvo.nome}...`, 2.5, () => {
            if (player.cpu >= alvo.def) {
                let ganhoTotal = alvo.recompensa;
                player.xp += alvo.xp;
                const rastroGanho = Math.max(10, (alvo.def * 25) - (player.firewall * 5));
                player.rastreamento += rastroGanho;

                log(`[SUCESSO] Acesso root obtido em ${alvo.ip}! +$${alvo.recompensa} | +${alvo.xp} XP | +${rastroGanho}% Rastro`);

                if (player.contratoAtual && player.contratoAtual.ip === alvo.ip) {
                    ganhoTotal += player.contratoAtual.bonus;
                    log(`[CONTRATO CONCLUÍDO] Bônus recebido: +$${player.contratoAtual.bonus}!`, roxo);
                    player.contratoAtual = null;
                }

                player.dinheiro += ganhoTotal;
                verificarNivel();
                verificarRastreamento();
                salvar();
                console.log('');
            } else {
                player.rastreamento += 20;
                log(`[FALHA] Firewall Nv.${alvo.def} bloqueou sua CPU Nv.${player.cpu}. (+20% Rastro)\n`, vermelho);
                verificarRastreamento();
                salvar();
            }
            prompt();
        });
    } else if (acao === 'clear') {
        console.clear();
        prompt();
    } else if (acao === 'sair') {
        salvar();
        log('Progresso salvo em save.json. Encerrando conexão...');
        rl.close();
    } else if (acao === '') {
        prompt();
    } else {
        log(`Comando desconhecido: "${acao}". Digite "help".\n`, vermelho);
        prompt();
    }
}

console.clear();
log('=========================================');
log('     GHOST HACKER TERMINAL - v2.0        ');
log('=========================================');
log('Save carregado. Digite "help" para começar.\n');
prompt();
