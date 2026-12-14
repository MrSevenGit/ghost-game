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
    { ip: '10.0.0.12', nome: 'Roteador_Vizinho', def: 1, recompensa: 80, xp: 20, dado: 'Senhas_WiFi_Local' },
    { ip: '172.16.4.88', nome: 'Loja_Local_PC', def: 2, recompensa: 250, xp: 50, dado: 'Cartoes_Clientes_DB' },
    { ip: '45.33.12.90', nome: 'Servidor_Empresa', def: 3, recompensa: 700, xp: 120, dado: 'Planilha_Faturamento' },
    { ip: '198.51.100.5', nome: 'Banco_Central_Node', def: 5, recompensa: 2000, xp: 300, dado: 'Chaves_PIX_Corporativo' },
    { ip: '104.22.19.8', nome: 'Corretora_Cripto', def: 7, recompensa: 4500, xp: 550, dado: 'Seed_Phrases_Carteiras' },
    { ip: '8.8.4.4', nome: 'Satelite_Orbital', def: 10, recompensa: 9000, xp: 1000, dado: 'Codigos_Telemetria_Gov' },
    { ip: '192.0.2.254', nome: 'Mainframe_Pentagono', def: 14, recompensa: 20000, xp: 2500, dado: 'Arquivos_Classificados_X' }
];

let online = {};
let ocupados = {};
let mercadoDark = [];
let nextDadoId = 100;

function gerarIp() { return `192.168.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*254)+1}`; }
function atualizarHud(s) { if (online[s.id]) s.emit('hud', bancoDados[online[s.id]]); }

function verificarNivel(p, s) {
    while (p.xp >= p.nivel * 100) {
        p.xp -= p.nivel * 100;
        p.nivel++;
        s.emit('msg', { texto: `[LEVEL UP!] Você alcançou o Nível ${p.nivel}!`, cor: '#d580ff' });
    }
}

function verificarRastro(p, s) {
    if (p.rastreamento >= 100) {
        const multa = Math.floor(p.dinheiro * 0.5);
        p.dinheiro -= multa;
        p.rastreamento = 0;
        p.ip = gerarIp();
        s.emit('msg', { texto: `[POLÍCIA] IP rastreado! Multa de $${multa} e novo IP atribuído: ${p.ip}`, cor: '#ff2a4b' });
    }
}
io.on('connection', (socket) => {
    socket.emit('msg', { texto: '=== DARKNET SHELL CONECTADO ===', cor: '#00f3ff' });
    socket.emit('msg', { texto: 'Digite: login SeuNome SuaSenha', cor: '#00ff41' });

    socket.on('comando', (raw) => {
        const partes = raw.trim().split(' ');
        const acao = partes[0].toLowerCase();
        const nick = online[socket.id];

        if (acao === 'login') {
            const nome = (partes[1] || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 15);
            const senha = (partes[2] || '').trim();
            if (!nome || !senha) return socket.emit('msg', { texto: 'Use: login SeuNome SuaSenha', cor: '#ff2a4b' });

            if (!bancoDados[nome]) {
                bancoDados[nome] = {
                    nome, senha, ip: gerarIp(), dinheiro: 100, xp: 0, nivel: 1,
                    cpu: 1, firewall: 1, vpn: 0, rastreamento: 0, contratoAtual: null, inventario: []
                };
                salvarBanco();
                socket.emit('msg', { texto: `[+] Nova identidade criada na DarkNet: ${nome}`, cor: '#00ff41' });
            } else {
                if (!bancoDados[nome].senha) bancoDados[nome].senha = senha;
                if (bancoDados[nome].senha !== senha) return socket.emit('msg', { texto: '[ERRO] Senha incorreta!', cor: '#ff2a4b' });
                if (!bancoDados[nome].inventario) bancoDados[nome].inventario = [];
                if (bancoDados[nome].vpn === undefined) bancoDados[nome].vpn = 0;
                bancoDados[nome].ip = gerarIp();
                salvarBanco();
                socket.emit('msg', { texto: `[+] Acesso autorizado. Bem-vindo de volta, ${nome}.`, cor: '#00ff41' });
            }
            online[socket.id] = nome;
            atualizarHud(socket);
            io.emit('msg', { texto: `[DARKNET] ${nome} conectou-se (${bancoDados[nome].ip}).`, cor: '#00bfff' });
            return;
        }

        if (!nick) return socket.emit('msg', { texto: 'Acesso negado. Use: login SeuNome SuaSenha', cor: '#ff2a4b' });
        const p = bancoDados[nick];

        if (acao === 'help') {
            socket.emit('msg', { texto: '--- COMANDOS GHOST ---', cor: '#00f3ff' });
            socket.emit('msg', 'scan | hack [IP] | minerar | contrato | limpar | proxy');
            socket.emit('msg', 'loja | comprar [cpu/firewall/vpn] | top | pix [nick] [valor]');
            socket.emit('msg', { texto: '--- MERCADO NEGRO (DADOS) ---', cor: '#d580ff' });
            socket.emit('msg', 'chat [msg] | dados | vender [ID] [preco] | mercado | comprar_dados [ID]');
        } else if (acao === 'chat') {
            const txt = partes.slice(1).join(' ');
            if (txt) io.emit('msg', { texto: `[DARK-CHAT] ${p.nome}: ${txt}`, cor: '#ffd700' });
        } else if (acao === 'dados') {
            if (!p.inventario.length) return socket.emit('msg', { texto: 'Você não possui pacotes de dados roubados.', cor: '#888' });
            socket.emit('msg', { texto: '--- SEUS DADOS ROUBADOS ---', cor: '#d580ff' });
            p.inventario.forEach(d => socket.emit('msg', `ID: #${d.id} | ${d.nome} (Vítima: ${d.vitima}) | Valor base: $${d.valor}`));
            socket.emit('msg', { texto: 'Use: vender [ID] [preco] para anunciar no Chat Dark.', cor: '#00f3ff' });
        } else if (acao === 'vender') {
            const id = parseInt((partes[1] || '').replace('#', ''));
            const preco = parseInt(partes[2]);
            const idx = p.inventario.findIndex(d => d.id === id);
            if (idx === -1 || isNaN(preco) || preco <= 0) return socket.emit('msg', { texto: 'Use: vender [ID] [preco] (verifique seus IDs em "dados").', cor: '#ff2a4b' });
            const item = p.inventario.splice(idx, 1)[0];
            item.vendedor = p.nome;
            item.preco = preco;
            mercadoDark.push(item);
            salvarBanco();
            io.emit('msg', { texto: `[MERCADO DARK] ${p.nome} anunciou: #${item.id} ${item.nome} (${item.vitima}) por $${preco}! Digite: comprar_dados ${item.id}`, cor: '#ff00ff' });
        } else if (acao === 'mercado') {
            if (!mercadoDark.length) return socket.emit('msg', { texto: 'Nenhum pacote de dados à venda no momento.', cor: '#888' });
            socket.emit('msg', { texto: '--- OFERTAS NA DARK WEB ---', cor: '#ff00ff' });
            mercadoDark.forEach(m => socket.emit('msg', `ID: #${m.id} | ${m.nome} (${m.vitima}) | Preço: $${m.preco} | Vendedor: ${m.vendedor}`));
        } else if (acao === 'comprar_dados') {
            const id = parseInt((partes[1] || '').replace('#', ''));
            const idx = mercadoDark.findIndex(m => m.id === id);
            if (idx === -1) return socket.emit('msg', { texto: 'Oferta não encontrada.', cor: '#ff2a4b' });
            const oferta = mercadoDark[idx];
            if (oferta.vendedor === p.nome) return socket.emit('msg', { texto: 'Você não pode comprar seus próprios dados.', cor: '#ff2a4b' });
            if (p.dinheiro < oferta.preco) return socket.emit('msg', { texto: 'Saldo insuficiente.', cor: '#ff2a4b' });

            mercadoDark.splice(idx, 1);
            p.dinheiro -= oferta.preco;
            if (bancoDados[oferta.vendedor]) bancoDados[oferta.vendedor].dinheiro += oferta.preco;

            const lucroRevenda = Math.floor(oferta.valor * 1.4);
            const xpGanho = Math.floor(oferta.valor * 0.25) + 30;
            p.dinheiro += lucroRevenda;
            p.xp += xpGanho;
            verificarNivel(p, socket);
            salvarBanco();
            atualizarHud(socket);

            Object.entries(online).forEach(([sId, n]) => {
                if (n === oferta.vendedor) {
                    const vendSock = io.sockets.sockets.get(sId);
                    if (vendSock) {
                        vendSock.emit('msg', { texto: `[VENDA CONCLUÍDA] ${p.nome} comprou seu dado #${oferta.id} por $${oferta.preco}!`, cor: '#00ff41' });
                        atualizarHud(vendSock);
                    }
                }
            });
            socket.emit('msg', { texto: `[SUCESSO] Dado #${oferta.id} descriptografado e revendido por $${lucroRevenda} (+${xpGanho} XP)!`, cor: '#00f3ff' });
        } else if (acao === 'top') {
            const ranking = Object.values(bancoDados).sort((a, b) => b.nivel - a.nivel || b.dinheiro - a.dinheiro).slice(0, 5);
            socket.emit('msg', { texto: '--- TOP 5 HACKERS ---', cor: '#ffd700' });
            ranking.forEach((r, i) => socket.emit('msg', `#${i+1} ${r.nome} | Nv.${r.nivel} | $${r.dinheiro}`));
        } else if (acao === 'pix') {
            const dest = partes[1];
            const val = parseInt(partes[2]);
            if (!bancoDados[dest] || isNaN(val) || val <= 0 || p.dinheiro < val) return socket.emit('msg', { texto: 'Use: pix [nick] [valor] (verifique saldo e nome).', cor: '#ff2a4b' });
            p.dinheiro -= val;
            bancoDados[dest].dinheiro += val;
            salvarBanco(); atualizarHud(socket);
            socket.emit('msg', { texto: `[+] Transferido $${val} para ${dest}.`, cor: '#00ff41' });
        } else if (acao === 'loja') {
            socket.emit('msg', { texto: `--- DARK MARKET ---`, cor: '#ffd700' });
            socket.emit('msg', `cpu ($${p.cpu * 150}) - Aumenta ataque e mineração (Atual: Nv.${p.cpu})`);
            socket.emit('msg', `firewall ($${p.firewall * 150}) - Reduz rastro e defende invasões (Atual: Nv.${p.firewall})`);
            socket.emit('msg', `vpn ($${(p.vpn + 1) * 200}) - Oculta IP e dificulta hack de jogadores (Atual: Nv.${p.vpn})`);
        } else if (acao === 'comprar') {
            const item = (partes[1] || '').toLowerCase();
            if (item === 'cpu' && p.dinheiro >= p.cpu * 150) {
                p.dinheiro -= p.cpu * 150; p.cpu++;
                salvarBanco(); atualizarHud(socket);
                socket.emit('msg', `[+] CPU atualizada para Nv.${p.cpu}!`);
            } else if (item === 'firewall' && p.dinheiro >= p.firewall * 150) {
                p.dinheiro -= p.firewall * 150; p.firewall++;
                salvarBanco(); atualizarHud(socket);
                socket.emit('msg', `[+] Firewall atualizado para Nv.${p.firewall}!`);
            } else if (item === 'vpn' && p.dinheiro >= (p.vpn + 1) * 200) {
                p.dinheiro -= (p.vpn + 1) * 200; p.vpn++;
                salvarBanco(); atualizarHud(socket);
                socket.emit('msg', `[+] VPN atualizada para Nv.${p.vpn}!`);
            } else { socket.emit('msg', { texto: 'Saldo insuficiente ou item inválido (cpu/firewall/vpn).', cor: '#ff2a4b' }); }
        }
        else if (acao === 'scan') {
            socket.emit('msg', { texto: '--- HACKERS ONLINE ---', cor: '#00f3ff' });
            Object.entries(online).forEach(([id, n]) => {
                const j = bancoDados[n];
                if (j) socket.emit('msg', `IP: ${j.ip} | ${j.nome}${id === socket.id ? ' (VOCÊ)' : ''} | Def: Nv.${j.firewall + (j.vpn || 0)}`);
            });
            socket.emit('msg', { texto: '--- SERVIDORES ALVO ---', cor: '#00f3ff' });
            bots.forEach(b => socket.emit('msg', `IP: ${b.ip} | ${b.nome} | Def: Nv.${b.def} | ~$${b.recompensa}`));
        } else if (acao === 'contrato') {
            if (!p.contratoAtual) {
                const elegiveis = bots.filter(b => b.def <= p.cpu + 1);
                const lista = elegiveis.length ? elegiveis : [bots[0]];
                const esc = lista[Math.floor(Math.random() * lista.length)];
                p.contratoAtual = { ip: esc.ip, nome: esc.nome, bonus: Math.floor(esc.recompensa * 0.8) };
                salvarBanco();
            }
            socket.emit('msg', { texto: `[CONTRATO] Invadir ${p.contratoAtual.nome} (${p.contratoAtual.ip}) -> Bônus: +$${p.contratoAtual.bonus}`, cor: '#d580ff' });
        } else if (acao === 'proxy') {
            if (p.dinheiro < 120) return socket.emit('msg', { texto: 'Precisa de $120.', cor: '#ff2a4b' });
            p.dinheiro -= 120; p.rastreamento = 0; p.ip = gerarIp();
            salvarBanco(); atualizarHud(socket);
            socket.emit('msg', `[+] Novo IP: ${p.ip} | Rastro: 0%`);
        } else if (acao === 'minerar') {
            if (ocupados[socket.id]) return socket.emit('msg', { texto: 'Aguarde a tarefa atual terminar!', cor: '#ff2a4b' });
            ocupados[socket.id] = true;
            socket.emit('acao_progresso', { texto: 'Minerando blocos...', tempo: 1800 });
            setTimeout(() => {
                delete ocupados[socket.id];
                const ganho = 40 * p.cpu;
                p.dinheiro += ganho;
                salvarBanco(); atualizarHud(socket);
                socket.emit('msg', `[+] Mineração concluída: +$${ganho}`);
            }, 1800);
        } else if (acao === 'limpar') {
            if (ocupados[socket.id]) return socket.emit('msg', { texto: 'Aguarde a tarefa atual terminar!', cor: '#ff2a4b' });
            ocupados[socket.id] = true;
            socket.emit('acao_progresso', { texto: 'Apagando logs...', tempo: 1200 });
            setTimeout(() => {
                delete ocupados[socket.id];
                p.rastreamento = Math.max(0, p.rastreamento - 35);
                salvarBanco(); atualizarHud(socket);
                socket.emit('msg', `[+] Rastreamento reduzido para ${p.rastreamento}%`);
            }, 1200);
        } else if (acao === 'hack') {
            if (ocupados[socket.id]) return socket.emit('msg', { texto: 'Já existe uma invasão em andamento!', cor: '#ff2a4b' });
            const targetIp = partes[1];
            const bot = bots.find(b => b.ip === targetIp);
            const pEntry = Object.entries(online).find(([id, n]) => bancoDados[n] && bancoDados[n].ip === targetIp);
            if (!bot && !pEntry) return socket.emit('msg', { texto: 'IP não encontrado. Use "scan".', cor: '#ff2a4b' });
            if (targetIp === p.ip) return socket.emit('msg', { texto: 'Não pode atacar seu próprio IP.', cor: '#ff2a4b' });

            ocupados[socket.id] = true;
            socket.emit('acao_progresso', { texto: `Executando exploit em ${targetIp}...`, tempo: 2200 });
            setTimeout(() => {
                delete ocupados[socket.id];
                if (bot) {
                    if (p.cpu >= bot.def) {
                        let ganho = bot.recompensa;
                        p.xp += bot.xp;
                        p.rastreamento += Math.max(8, (bot.def * 22) - (p.firewall * 5));
                        socket.emit('msg', `[SUCESSO] Invadiu ${bot.nome}! +$${ganho}`);

                        if (Math.random() < 0.65) {
                            const novoDado = { id: nextDadoId++, nome: bot.dado, vitima: bot.nome, valor: Math.floor(bot.recompensa * 0.7) };
                            p.inventario.push(novoDado);
                            socket.emit('msg', { texto: `[EXTRACAO] Você roubou "${novoDado.nome}" (ID #${novoDado.id})! Digite "dados" para ver ou vender.`, cor: '#ff00ff' });
                        }

                        if (p.contratoAtual && p.contratoAtual.ip === bot.ip) {
                            ganho += p.contratoAtual.bonus;
                            socket.emit('msg', { texto: `[CONTRATO] Bônus extra +$${p.contratoAtual.bonus}!`, cor: '#d580ff' });
                            p.contratoAtual = null;
                        }
                        p.dinheiro += ganho;
                        verificarNivel(p, socket); verificarRastro(p, socket);
                    } else {
                        p.rastreamento += 20;
                        socket.emit('msg', { texto: `[FALHA] Firewall Nv.${bot.def} bloqueou seu ataque.`, cor: '#ff2a4b' });
                        verificarRastro(p, socket);
                    }
                } else {
                    const [alvoId, alvoNick] = pEntry;
                    const alvo = bancoDados[alvoNick];
                    const defesaTotal = alvo.firewall + (alvo.vpn || 0);
                    if (p.cpu > defesaTotal) {
                        const roubado = Math.floor(alvo.dinheiro * 0.25);
                        alvo.dinheiro -= roubado;
                        p.dinheiro += roubado;
                        p.xp += 60;
                        p.rastreamento += 25;

                        const dadoPlayer = { id: nextDadoId++, nome: `Dump_Memoria_${alvo.nome}`, vitima: alvo.nome, valor: Math.max(100, roubado) };
                        p.inventario.push(dadoPlayer);

                        socket.emit('msg', { texto: `[PVP SUCESSO] Invadiu ${alvo.nome}! Roubou $${roubado} e extraiu Dados #${dadoPlayer.id}!`, cor: '#00ff41' });
                        const alvoSock = io.sockets.sockets.get(alvoId);
                        if (alvoSock) {
                            alvoSock.emit('msg', { texto: `[ALERTA] ${p.nome} (${p.ip}) invadiu seu sistema e roubou $${roubado} + seus dados!`, cor: '#ff2a4b' });
                            atualizarHud(alvoSock);
                        }
                        verificarNivel(p, socket); verificarRastro(p, socket);
                    } else {
                        p.rastreamento += 25;
                        socket.emit('msg', { texto: `[PVP FALHA] Defesa Nv.${defesaTotal} de ${alvo.nome} bloqueou você.`, cor: '#ff2a4b' });
                        verificarRastro(p, socket);
                    }
                }
                salvarBanco(); atualizarHud(socket);
            }, 2200);
        }
    });

    socket.on('disconnect', () => {
        const nick = online[socket.id];
        delete ocupados[socket.id];
        if (nick) {
            delete online[socket.id];
            io.emit('msg', { texto: `[DARKNET] ${nick} desconectou-se.`, cor: '#666' });
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Servidor GHOST rodando na porta ${PORT}`));
