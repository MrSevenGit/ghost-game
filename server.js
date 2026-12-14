const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

const SAVE_FILE = 'saves.json';
let bancoDados = {};
if (fs.existsSync(SAVE_FILE)) {
    try { bancoDados = JSON.parse(fs.readFileSync(SAVE_FILE, 'utf8')); } catch (e) {}
}
function salvarBanco() { fs.writeFileSync(SAVE_FILE, JSON.stringify(bancoDados, null, 2)); }

const bots = [
    { ip: '10.0.0.12', nome: 'Roteador_Vizinho', def: 1, recompensa: 80, xp: 20 },
    { ip: '172.16.4.88', nome: 'Loja_Local_PC', def: 2, recompensa: 250, xp: 50 },
    { ip: '45.33.12.90', nome: 'Servidor_Empresa', def: 3, recompensa: 700, xp: 120 },
    { ip: '198.51.100.5', nome: 'Banco_Central_Node', def: 5, recompensa: 2000, xp: 300 }
];

let online = {};
function gerarIp() { return `192.168.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*254)+1}`; }
function atualizarHud(s) { if (online[s.id]) s.emit('hud', bancoDados[online[s.id]]); }

function verificarNivel(p, s) {
    if (p.xp >= p.nivel * 100) {
        p.xp -= p.nivel * 100;
        p.nivel++;
        s.emit('msg', { texto: `[LEVEL UP!] Nível ${p.nivel}!`, cor: '#d580ff' });
    }
}

function verificarRastro(p, s) {
    if (p.rastreamento >= 100) {
        const multa = Math.floor(p.dinheiro * 0.5);
        p.dinheiro -= multa;
        p.rastreamento = 0;
        p.ip = gerarIp();
        s.emit('msg', { texto: `[POLÍCIA] Rastreado! Multa de $${multa} e novo IP: ${p.ip}`, cor: '#ff4444' });
    }
}
io.on('connection', (socket) => {
    socket.emit('msg', { texto: 'Rede GHOST conectada. Digite: login SeuNome', cor: '#00ffff' });

    socket.on('comando', (raw) => {
        const partes = raw.trim().split(' ');
        const acao = partes[0].toLowerCase();
        const nick = online[socket.id];

        if (acao === 'login') {
            const nome = (partes[1] || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 15);
            if (!nome) return socket.emit('msg', { texto: 'Use: login SeuNome', cor: '#ff4444' });
            online[socket.id] = nome;
            if (!bancoDados[nome]) {
                bancoDados[nome] = { nome, ip: gerarIp(), dinheiro: 100, xp: 0, nivel: 1, cpu: 1, firewall: 1, rastreamento: 0, contratoAtual: null };
                salvarBanco();
                socket.emit('msg', `Conta criada! Bem-vindo, ${nome}.`);
            } else {
                bancoDados[nome].ip = gerarIp();
                socket.emit('msg', `Save carregado! Bem-vindo, ${nome}.`);
            }
            atualizarHud(socket);
            io.emit('msg', { texto: `[REDE] ${nome} entrou (${bancoDados[nome].ip}).`, cor: '#00bfff' });
            return;
        }

        if (!nick) return socket.emit('msg', { texto: 'Faça login primeiro: login SeuNome', cor: '#ff4444' });
        const p = bancoDados[nick];

        if (acao === 'help') {
            socket.emit('msg', 'Comandos: scan | hack [IP] | minerar | contrato | limpar | proxy | loja | comprar [cpu/firewall] | chat [msg]');
        } else if (acao === 'chat') {
            const txt = partes.slice(1).join(' ');
            if (txt) io.emit('msg', { texto: `[CHAT] ${p.nome}: ${txt}`, cor: '#ffff00' });
        } else if (acao === 'scan') {
            socket.emit('msg', { texto: '--- JOGADORES ONLINE ---', cor: '#00ffff' });
            Object.entries(online).forEach(([id, n]) => {
                const j = bancoDados[n];
                if (j) socket.emit('msg', `IP: ${j.ip} | ${j.nome}${id === socket.id ? ' (VOCÊ)' : ''} | Def: Nv.${j.firewall}`);
            });
            socket.emit('msg', { texto: '--- SERVIDORES ALVO ---', cor: '#00ffff' });
            bots.forEach(b => socket.emit('msg', `IP: ${b.ip} | ${b.nome} | Def: Nv.${b.def} | ~$${b.recompensa}`));
        } else if (acao === 'minerar') {
            socket.emit('acao_progresso', { texto: 'Minerando...', tempo: 1800 });
            setTimeout(() => {
                const ganho = 40 * p.cpu;
                p.dinheiro += ganho;
                salvarBanco(); atualizarHud(socket);
                socket.emit('msg', `[+] Minerado: +$${ganho}`);
            }, 1800);
        } else if (acao === 'contrato') {
            if (!p.contratoAtual) {
                const esc = bots.filter(b => b.def <= p.cpu + 1)[0] || bots[0];
                p.contratoAtual = { ip: esc.ip, nome: esc.nome, bonus: Math.floor(esc.recompensa * 0.8) };
                salvarBanco();
            }
            socket.emit('msg', { texto: `[CONTRATO] Invadir ${p.contratoAtual.nome} (${p.contratoAtual.ip}) -> Bônus: +$${p.contratoAtual.bonus}`, cor: '#d580ff' });
        } else if (acao === 'limpar') {
            socket.emit('acao_progresso', { texto: 'Limpando logs...', tempo: 1200 });
            setTimeout(() => {
                p.rastreamento = Math.max(0, p.rastreamento - 35);
                salvarBanco(); atualizarHud(socket);
                socket.emit('msg', `[+] Rastreamento: ${p.rastreamento}%`);
            }, 1200);
        } else if (acao === 'proxy') {
            if (p.dinheiro < 120) return socket.emit('msg', { texto: 'Precisa de $120.', cor: '#ff4444' });
            p.dinheiro -= 120; p.rastreamento = 0; p.ip = gerarIp();
            salvarBanco(); atualizarHud(socket);
            socket.emit('msg', `[+] Novo IP: ${p.ip} | Rastro: 0%`);
        } else if (acao === 'loja') {
            socket.emit('msg', { texto: `Upgrades: cpu ($${p.cpu * 150}) | firewall ($${p.firewall * 150})`, cor: '#ffff00' });
        } else if (acao === 'comprar') {
            const item = (partes[1] || '').toLowerCase();
            if (item === 'cpu' && p.dinheiro >= p.cpu * 150) {
                p.dinheiro -= p.cpu * 150; p.cpu++;
                salvarBanco(); atualizarHud(socket);
                socket.emit('msg', `[+] CPU Nv.${p.cpu}!`);
            } else if (item === 'firewall' && p.dinheiro >= p.firewall * 150) {
                p.dinheiro -= p.firewall * 150; p.firewall++;
                salvarBanco(); atualizarHud(socket);
                socket.emit('msg', `[+] Firewall Nv.${p.firewall}!`);
            } else { socket.emit('msg', { texto: 'Saldo insuficiente ou item inválido.', cor: '#ff4444' }); }
        } else if (acao === 'hack') {
            const targetIp = partes[1];
            const bot = bots.find(b => b.ip === targetIp);
            const pEntry = Object.entries(online).find(([id, n]) => bancoDados[n] && bancoDados[n].ip === targetIp);
            if (!bot && !pEntry) return socket.emit('msg', { texto: 'IP não encontrado.', cor: '#ff4444' });
            if (targetIp === p.ip) return socket.emit('msg', { texto: 'Não pode atacar seu próprio IP.', cor: '#ff4444' });

            socket.emit('acao_progresso', { texto: `Invadindo ${targetIp}...`, tempo: 2200 });
            setTimeout(() => {
                if (bot) {
                    if (p.cpu >= bot.def) {
                        let ganho = bot.recompensa;
                        p.xp += bot.xp;
                        p.rastreamento += Math.max(10, (bot.def * 25) - (p.firewall * 5));
                        socket.emit('msg', `[SUCESSO] Invadiu ${bot.nome}! +$${ganho}`);
                        if (p.contratoAtual && p.contratoAtual.ip === bot.ip) {
                            ganho += p.contratoAtual.bonus;
                            socket.emit('msg', { texto: `[CONTRATO] Bônus +$${p.contratoAtual.bonus}!`, cor: '#d580ff' });
                            p.contratoAtual = null;
                        }
                        p.dinheiro += ganho;
                        verificarNivel(p, socket); verificarRastro(p, socket);
                    } else {
                        p.rastreamento += 20;
                        socket.emit('msg', { texto: `[FALHA] Firewall Nv.${bot.def} bloqueou você.`, cor: '#ff4444' });
                        verificarRastro(p, socket);
                    }
                } else {
                    const [alvoId, alvoNick] = pEntry;
                    const alvo = bancoDados[alvoNick];
                    if (p.cpu >= alvo.firewall) {
                        const roubo = Math.floor(alvo.dinheiro * 0.4);
                        alvo.dinheiro -= roubo; p.dinheiro += roubo; p.xp += 60; p.rastreamento += 25;
                        socket.emit('msg', `[PVP] Roubou $${roubo} de ${alvo.nome}!`);
                        io.to(alvoId).emit('msg', { texto: `[ALERTA] ${p.nome} roubou $${roubo} de você!`, cor: '#ff4444' });
                        io.to(alvoId).emit('hud', alvo);
                        verificarNivel(p, socket); verificarRastro(p, socket);
                    } else {
                        p.rastreamento += 25;
                        socket.emit('msg', { texto: `[BLOQUEADO] Firewall de ${alvo.nome} deteve o ataque!`, cor: '#ff4444' });
                        verificarRastro(p, socket);
                    }
                }
                salvarBanco(); atualizarHud(socket);
            }, 2200);
        }
    });

    socket.on('disconnect', () => {
        if (online[socket.id]) {
            io.emit('msg', { texto: `[REDE] ${online[socket.id]} saiu.`, cor: '#888' });
            delete online[socket.id];
        }
    });
});

server.listen(process.env.PORT || 3000, () => console.log('Servidor GHOST rodando na porta 3000'));
