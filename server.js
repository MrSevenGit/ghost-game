const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const { criarControladorAdmin } = require('./admin-controller-v10');

const adminV10 = criarControladorAdmin(
    process.env.ADMIN_V10_HASH || ""
);

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    next();
});
app.get("/ping", (req, res) => res.status(200).send("OK"));
app.use(express.json());
app.use(express.static('public', { etag: false, lastModified: false }));

app.get("/api/stats", (req, res) => {
    res.json({
        online: Object.keys(online).length,
        contas: Object.keys(bancoDados).length,
        clas: Object.keys(clans).length
    });
});

const MP_TOKEN = process.env.MP_ACCESS_TOKEN || "";
const pedidosPendentes = {};

const duelosPvp = {};

function finalizarDueloPvp(dueloId) {
    const d = duelosPvp[dueloId];
    if (!d || d.finalizado) return;
    d.finalizado = true;
    clearTimeout(d.timer);
    delete duelosPvp[dueloId];

    const atk = bancoDados[d.atacante];
    if (!atk) return;

    if (d.isBot && d.bot) {
        const bot = d.bot;
        if (d.acertosAtk < 2) {
            atk.rastreamento = Math.min(100, (atk.rastreamento || 0) + 18);
            salvarBanco();
            if (sAtk) { sAtk.emit("msg", { texto: `[INVASÃO FALHOU] Apenas ${d.acertosAtk}/4 nós quebrados em ${bot.nome}. Rastro +18%!`, cor: "#ff3b5c" }); atualizarHud(sAtk); }
            return;
        }
        if (d.contraAtaqueBot && !d.contraAtaqueDisparado) {
            d.contraAtaqueDisparado = true; d.finalizado = false; duelosPvp[dueloId] = d;
            d.timer = setTimeout(() => finalizarDueloPvp(dueloId), 8500);
            if (sAtk) {
                sAtk.emit("msg", { texto: `⚠️ [CONTRA-ATAQUE ICE] ${bot.nome} iniciou retaliação! BLOQUEIE AS PORTAS!`, cor: "#ff3b5c" });
                sAtk.emit("abrir_minigame_pvp", { tipo: "defesa", dueloId, oponente: "ICE_" + bot.nome, tempo: 10, nivel: bot.def });
            }
            return;
        }
        const multCrit = d.acertosAtk >= 4 ? 1.3 : 1.0;
        const multDef = (d.contraAtaqueDisparado && !d.defBloqueou) ? 0.7 : 1.0;
        const bonusRam = 1 + ((atk.ram || 0) * 0.15);
        const multOc = (atk.overclockAte && atk.overclockAte > Date.now()) ? 2 : 1;
        const multVip = (atk.vipAte && atk.vipAte > Date.now()) ? 1.25 : 1;
        let ganho = Math.floor(bot.recompensa * getBonusClan(atk) * bonusRam * multOc * multVip * multCrit * multDef);
        const xpGanho = Math.floor(bot.xp * (1 + ((atk.monitor || 0) * 0.15)) * multCrit);
        atk.xp = (atk.xp || 0) + xpGanho;
        if (d.contraAtaqueDisparado && !d.defBloqueou) {
            atk.rastreamento = Math.min(100, (atk.rastreamento || 0) + 25);
            if (sAtk) sAtk.emit("msg", { texto: `[ICE RASTREOU] Falhou na defesa contra ${bot.nome}! Rastro +25% e saque reduzido.`, cor: "#ff3b5c" });
        } else {
            atk.rastreamento = Math.min(100, (atk.rastreamento || 0) + Math.max(5, (bot.def * 15) - ((atk.firewall || 1) * 5)));
            if (d.contraAtaqueDisparado && d.defBloqueou && sAtk) sAtk.emit("msg", { texto: `[DEFESA PERFEITA] Contra-ataque de ${bot.nome} bloqueado!`, cor: "#1aff5c" });
        }
        const tagCrit = d.acertosAtk >= 4 ? " [CRÍTICO +30%]" : "";
        if (sAtk) { sAtk.emit("msg", { texto: `[SUCESSO${tagCrit}] Invadiu ${bot.nome}! +${ganho} GC | +${xpGanho} XP`, cor: "#1aff5c" }); sAtk.emit("bot_hackeado_ok", { ip: bot.ip, nome: bot.nome }); }
        // Pool de dados aleatorios conforme ferramentas instaladas (max 4 diferentes por alvo)
        const poolTipos = [];
        if ((atk.stealer || 0) > 0 || (atk.autoroot || 0) > 0) {
            poolTipos.push(
                { tipo: "LOGIN_SENHA", nome: `Credenciais_Root_${bot.nome}.txt`, mult: 0.55 },
                { tipo: "DADOS_PESSOAIS", nome: `CPF_RG_Leak_${bot.nome}.csv`, mult: 0.65 },
                { tipo: "TOKEN_2FA", nome: `Sessao_OAuth2FA_${bot.nome}.tok`, mult: 0.7 }
            );
        }
        if ((atk.sniffer || 0) > 0 || (atk.autoroot || 0) > 0) {
            poolTipos.push(
                { tipo: "DADOS_BANCARIOS", nome: `Conta_SWIFT_PIX_${bot.nome}.bnk`, mult: 0.9 },
                { tipo: "CHAVE_SSH", nome: `PrivateKey_RSA4096_${bot.nome}.pem`, mult: 0.85 },
                { tipo: "CONTRATO_SIGILOSO", nome: `Dossie_Corporativo_${bot.nome}.pdf`, mult: 0.95 }
            );
        }
        if ((atk.drainer || 0) > 0 || (atk.autoroot || 0) > 0) {
            poolTipos.push({ tipo: "CARTEIRA_CRIPTO", nome: `Wallet_Seed_gBTC_${bot.nome}.wlt`, mult: 1.1 });
        }
        if (poolTipos.length < 2) {
      poolTipos.push({ tipo: "DADOS PESSOAIS", nome: `Dump_Users_${bot.nome}.csv`, mult: 0.65 });
      poolTipos.push({ tipo: "LOGIN & SENHA", nome: `Credenciais_${bot.nome}.txt`, mult: 0.55 });
    }
    if (poolTipos.length === 0) {
            poolTipos.push({ tipo: "LOG_BASICO", nome: bot.dado, mult: 0.45 });
        }
        // Embaralha e sorteia entre 1 e 4 dados unicos
        for (let i = poolTipos.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [poolTipos[i], poolTipos[j]] = [poolTipos[j], poolTipos[i]];
        }
        const qtdDados = Math.min(4, poolTipos.length, (atk.autoroot > 0 ? 4 : Math.max(1, Math.min(3, Math.floor(Math.random() * 3) + (d.acertosAtk >= 4 ? 2 : 1)))));
        const sorteados = poolTipos.slice(0, qtdDados);
        if (!atk.inventario) atk.inventario = [];
        sorteados.forEach(itemDado => {
            if (itemDado.tipo === "CARTEIRA_CRIPTO") {
                const btcGanho = Number(((0.015 + Math.random() * 0.045) * (bot.def || 1) * multCrit).toFixed(4));
                atk.gbtc = Number(((atk.gbtc || 0) + btcGanho).toFixed(4));
                if (!Array.isArray(atk.carteirasCripto)) atk.carteirasCripto = [];
                atk.carteirasCripto.unshift({ alvo: bot.nome, qtd: btcGanho, hora: new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}) });
                if (atk.carteirasCripto.length > 20) atk.carteirasCripto.pop();
                if (sAtk) sAtk.emit("msg", { texto: `[₿ CRIPTO DRENADO] +${btcGanho} gBTC de ${bot.nome}! Veja na aba Cripto do Ghost Bank.`, cor: "#ffe033" });
            } else {
                const novoDado = { id: nextDadoId++, nome: itemDado.nome, vitima: bot.nome, valor: Math.max(40, Math.floor(bot.recompensa * itemDado.mult * multCrit)) };
                atk.inventario.push(novoDado);
                if (sAtk) sAtk.emit("msg", { texto: `[EXTRAÇÃO] ${itemDado.tipo}: "${novoDado.nome}" (#${novoDado.id})`, cor: "#ff55ff" });
            }
        });
        // Suite Valiosa Auto-Root 3-em-1: alem dos 4 dados, implanta botnet automaticamente e corta rastro pela metade
        if (false && (atk.autoroot || 0) > 0) {
            atk.rastreamento = Math.max(0, (atk.rastreamento || 0) - 10);
            if ((atk.botnet || 0) > 0) {
                if (!Array.isArray(atk.botsMinerando)) atk.botsMinerando = [];
                if (!atk.botsMinerando.some(b => b.ip === bot.ip) && atk.botsMinerando.length < atk.botnet * 3) {
                    atk.botsMinerando.push({ ip: bot.ip, nome: bot.nome, def: bot.def || 1, criadoEm: Date.now() });
                    if (sAtk) sAtk.emit("msg", { texto: `[AUTO-ROOT 3-EM-1] Bot de mineração implantado automaticamente em ${bot.nome}!`, cor: "#1aff5c" });
                }
            }
        }
        if (atk.contratoAtual && atk.contratoAtual.ip === bot.ip) {
            ganho += atk.contratoAtual.bonus;
            if (sAtk) sAtk.emit("msg", { texto: `[CONTRATO CONCLUÍDO] Bônus +${atk.contratoAtual.bonus} GC!`, cor: "#e099ff" });
            atk.contratoAtual = null;
        }
        atk.dinheiro = (atk.dinheiro || 0) + ganho;
        salvarBanco();
        if (sAtk) { verificarNivel(atk, sAtk); verificarRastro(atk, sAtk); atualizarHud(sAtk); }
        return;
    }
    const def = bancoDados[d.defensor];
    if (!def) return;

    const sAtk = io.sockets.sockets.get(Object.keys(online).find(id => online[id] === atk.nome));
    const sDef = io.sockets.sockets.get(Object.keys(online).find(id => online[id] === def.nome));

    if (d.defBloqueou) {
        def.xp = (def.xp || 0) + 15;
        salvarBanco();
        if (sAtk) sAtk.emit("msg", { texto: `[FIREWALL ATIVO] ${def.nome} isolou as portas a tempo e BLOQUEOU seu ataque!`, cor: "#ff3b5c" });
        if (sDef) { sDef.emit("msg", { texto: `[DEFESA PERFEITA] Você bloqueou a invasão de ${atk.nome} (+15 XP)!`, cor: "#1aff5c" }); atualizarHud(sDef); }
        return;
    }

    if (d.acertosAtk < 2) {
        atk.rastreamento = Math.min(100, (atk.rastreamento || 0) + 10);
        salvarBanco();
        if (sAtk) { sAtk.emit("msg", { texto: `[INVASÃO FALHOU] Você acertou apenas ${d.acertosAtk}/4 nós de criptografia!`, cor: "#ff3b5c" }); atualizarHud(sAtk); }
        return;
    }

    const multCrit = d.acertosAtk >= 4 ? 1.3 : 1.0;
    const pctRoubo = Math.min(0.45, 0.25 * multCrit);
    const roubo = Math.max(10, Math.floor((def.dinheiro || 0) * pctRoubo));
    def.dinheiro = Math.max(0, (def.dinheiro || 0) - roubo);
    
    atk.dinheiro = (atk.dinheiro || 0) + roubo;
    atk.xp = (atk.xp || 0) + (d.acertosAtk >= 4 ? 35 : 20);
    atk.rastreamento = Math.min(100, (atk.rastreamento || 0) + 15);
    def.pvpCooldownAte = Date.now() + (2 * 60 * 1000);

    const dump = { id: Math.floor(1000 + Math.random() * 9000), nome: `Dump_${def.nome}.dat`, valor: Math.max(80, Math.floor(roubo * 0.4)) };
    if (!atk.inventario) atk.inventario = [];
    atk.inventario.push(dump);

    regExtrato(atk, "IN", roubo, `Invasão PvP em ${def.nome} (${d.acertosAtk}/4 nós)`);
    regExtrato(def, "OUT", roubo, `Invadido por ${atk.nome}`);
    notificarJogador(def.nome, `[ALERTA INVASÃO] ${atk.nome} rompeu seu firewall e roubou ${roubo} GC!`, "#ff3b5c");
    salvarBanco();

    if (sAtk) {
        const tagCrit = d.acertosAtk >= 4 ? " [CRÍTICO +30%]" : "";
        sAtk.emit("msg", { texto: `[PVP SUCESSO${tagCrit}] Você invadiu ${def.nome}, roubou ${roubo} GC e baixou ${dump.nome} na pasta Downloads!`, cor: "#1aff5c" });
        atualizarHud(sAtk);
    }
    if (sDef) atualizarHud(sDef);
}



async function verificarPagamentosMpJogador(nickAlvo) {
    try {
        if (!nickAlvo || !MP_TOKEN) return 0;
        const k = Object.keys(bancoDados).find(x => x.toLowerCase() === String(nickAlvo).toLowerCase());
        const jogador = k ? bancoDados[k] : null;
        if (!jogador) return 0;
        if (!Array.isArray(jogador.pagamentosEntregues)) jogador.pagamentosEntregues = [];

        const searchUrl = ["https://api." + "mercadopago.com", "v1", "payments", "search?sort=date_created&criteria=desc&limit=40"].join("/");
        const resp = await fetch(searchUrl, { headers: { "Authorization": `Bearer ${MP_TOKEN}` } });
        const data = await resp.json();
        const lista = Array.isArray(data.results) ? data.results : [];
        let entregues = 0;

        for (const info of lista) {
            if (info.status !== "approved") continue;
            const payId = String(info.id);
            if (jogador.pagamentosEntregues.includes(payId)) continue;

            const metaNick = (info.metadata && info.metadata.nick) ? String(info.metadata.nick) : "";
            const desc = String(info.description || "");
            const bateNick = (metaNick && metaNick.toLowerCase() === jogador.nome.toLowerCase()) || desc.toLowerCase().includes(`(${jogador.nome.toLowerCase()})`);
            if (!bateNick) continue;

            let prodId = (info.metadata && info.metadata.produto_id) ? String(info.metadata.produto_id) : "";
            if (!prodId) {
                const val = Number(info.transaction_amount || 0);
                if (val === 14.9) prodId = "vip30";
                else if (val === 0.99) prodId = "1k";
                else if (val === 4.9) prodId = "5k";
                else if (val === 12.9) prodId = "15k";
                else if (val === 19.9) prodId = "25k";
                else if (val === 44.9) prodId = "65k";
                else if (val === 89.9) prodId = "150k";
                else if (val === 149.9) prodId = "300k";
            }
            if (prodId) {
                jogador.pagamentosEntregues.push(payId);
                pedidosPendentes[payId] = { nick: jogador.nome, produtoId: prodId, entregue: true };
                entregarProdutoVip(jogador.nome, prodId);
                entregues++;
            }
        }
        if (entregues > 0) salvarBanco();
        return entregues;
    } catch (e) {
        console.error("Erro verificarPagamentosMpJogador:", e.message);
        return 0;
    }
}

function entregarProdutoVip(nick, produtoId) {
    const k = Object.keys(bancoDados).find(x => x.toLowerCase() === (nick || "").toLowerCase());
    if (!k) return;
    const alvo = bancoDados[k];
    if (produtoId === "vip30") {
        const base = (alvo.vipAte && alvo.vipAte > Date.now()) ? alvo.vipAte : Date.now();
        alvo.vipAte = base + (30 * 24 * 60 * 60 * 1000);
        alvo.temas = ["matrix", "blood", "cyber", "gold"];
        notificarJogador(alvo.nome, "[GHOST PRIME] Pagamento aprovado! VIP (30 dias) e Temas ATIVADOS!", "#ffe033");
    } else {
        const mapGC = { "1k": 1000, "5k": 5000, "15k": 15000, "25k": 25000, "65k": 65000, "150k": 150000, "300k": 300000 };
        const gc = mapGC[produtoId] || 0;
        if (gc > 0) {
            alvo.dinheiro += gc;
            if (produtoId === "15k") alvo.escudoAte = Date.now() + (30 * 60 * 1000);
            if (produtoId === "25k") alvo.overclockAte = Date.now() + (12 * 60 * 1000);
            if (produtoId === "65k") alvo.trojans = (alvo.trojans || 0) + 3;
            if (produtoId === "150k") { alvo.trojans = (alvo.trojans || 0) + 5; alvo.overclockAte = Date.now() + (30 * 60 * 1000); }
            if (produtoId === "300k") { alvo.trojans = (alvo.trojans || 0) + 10; alvo.escudoAte = Date.now() + (60 * 60 * 1000); }
            regExtrato(alvo, "IN", gc, `Compra Loja VIP (${produtoId.toUpperCase()})`);
            notificarJogador(alvo.nome, `[LOJA VIP] Pagamento confirmado! +${gc} GC creditados na conta!`, "#ffe033");
        }
    }
    salvarBanco();
    const sId = Object.keys(online).find(id => online[id] === alvo.nome);
    if (sId) {
        const s = io.sockets.sockets.get(sId);
        if (s) atualizarHud(s);
    }
}


app.post("/api/cartao/criar", async (req, res) => {
    try {
        if (!MP_TOKEN) return res.status(400).json({ erro: "Token MP_ACCESS_TOKEN não configurado no Render." });
        const { nick, produtoId } = req.body;
        const catalogo = {
            vip30: { titulo: "GHOST PRIME VIP 30 Dias", preco: 14.90 },
            "1k":  { titulo: "Pacote Starter 1.000 GC", preco: 0.99 },
            "5k":  { titulo: "Pacote Script Kiddie 5.000 GC", preco: 4.90 },
            "15k": { titulo: "Pacote Black Hat 15.000 GC", preco: 12.90 },
            "25k": { titulo: "Pacote Fundador 25.000 GC", preco: 19.90 },
            "65k": { titulo: "Pacote Sindicato 65.000 GC", preco: 44.90 },
            "150k":{ titulo: "Pacote Império DarkNet 150.000 GC", preco: 89.90 },
            "300k":{ titulo: "Pacote Soberano Global 300.000 GC", preco: 149.90 }
        };
        const item = catalogo[produtoId];
        if (!nick || !item) return res.status(400).json({ erro: "Produto ou jogador inválido." });

        const baseUrl = ["https:/", "ghost-game-of1u.on" + "render.com"].join("/");
        const prefUrl = ["https:/", "api." + "mercadopago.com", "checkout", "preferences"].join("/");
        const body = {
            items: [{
                id: produtoId,
                title: `GHOST Network - ${item.titulo} (${nick})`,
                quantity: 1,
                currency_id: "BRL",
                unit_price: Number(item.preco)
            }],
            metadata: { nick, produto_id: produtoId },
            external_reference: `${nick}|${produtoId}|${Date.now()}`,
            notification_url: `${baseUrl}/webhook/mercadopago`,
            back_urls: { success: baseUrl, failure: baseUrl, pending: baseUrl },
            auto_return: "approved",
            payment_methods: {
                excluded_payment_types: [{ id: "ticket" }],
                installments: 12
            }
        };

        const resp = await fetch(prefUrl, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${MP_TOKEN}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        });
        const data = await resp.json();
        if (!resp.ok || !data.init_point) {
            return res.status(400).json({ erro: data.message || "Falha ao gerar checkout de cartão." });
        }
        return res.json({ init_point: data.init_point });
    } catch (e) {
        return res.status(500).json({ erro: e.message });
    }
});

app.post("/api/pix/criar", async (req, res) => {
    try {
        if (!MP_TOKEN) return res.status(400).json({ erro: "Token MP_ACCESS_TOKEN não configurado no Render." });
        const { nick, produtoId } = req.body;
        const catalogo = {
            vip30:  { titulo: "GHOST PRIME VIP 30 Dias", preco: 14.90 },
            "1k":   { titulo: "Pacote Starter 1.000 GC", preco: 0.99 },
            "5k":   { titulo: "Pacote Script Kiddie 5.000 GC", preco: 4.90 },
            "15k":  { titulo: "Pacote Black Hat 15.000 GC", preco: 12.90 },
            "25k":  { titulo: "Pacote Fundador 25.000 GC", preco: 19.90 },
            "65k":  { titulo: "Pacote Sindicato 65.000 GC", preco: 44.90 },
            "150k": { titulo: "Pacote Império DarkNet 150.000 GC", preco: 89.90 },
            "300k": { titulo: "Pacote Soberano Global 300.000 GC", preco: 149.90 }
        };
        const item = catalogo[produtoId];
        if (!nick || !item) return res.status(400).json({ erro: "Produto ou jogador inválido." });

        const apiUrl = ["https:/", "api.mercadopago.com", "v1", "payments"].join("/");
        const hookUrl = req.protocol + "://" + req.get("host") + "/webhook/mercadopago";

        const resp = await fetch(apiUrl, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${MP_TOKEN}`,
                "Content-Type": "application/json",
                "X-Idempotency-Key": `${nick}-${produtoId}-${Date.now()}`
            },
            body: JSON.stringify({
                transaction_amount: item.preco,
                description: `${item.titulo} (${nick})`,
                payment_method_id: "pix", metadata: { nick, produto_id: produtoId },
                notification_url: hookUrl,
                payer: { email: `player_${nick.toLowerCase().replace(/[^a-z0-9]/g, "")}@ghostnetwork.com` }
            })
        });
        const data = await resp.json();
        if (!data.id || !data.point_of_interaction) {
            console.error("Erro Mercado Pago:", JSON.stringify(data));
            const motivo = data.message || (data.cause && data.cause[0] && data.cause[0].description) || "Verifique se você tem uma chave PIX ativa na sua conta Mercado Pago.";
            return res.status(500).json({ erro: motivo });
        }

        pedidosPendentes[String(data.id)] = { nick, produtoId, entregue: false };
        const tx = data.point_of_interaction.transaction_data;
        res.json({ paymentId: data.id, qrBase64: tx.qr_code_base64, copiaCola: tx.qr_code });
    } catch (e) {
        console.error("Excecao PIX:", e);
        res.status(500).json({ erro: "Falha de comunicação com Mercado Pago: " + e.message });
    }
});


app.get("/api/pix/status/:id", async (req, res) => {
    try {
        const payId = String(req.params.id || "");
        if (!payId || !MP_TOKEN) return res.json({ status: "pending" });
        const apiUrl = ["https://api." + "mercadopago.com", "v1", "payments", payId].join("/");
        const resp = await fetch(apiUrl, { headers: { "Authorization": `Bearer ${MP_TOKEN}` } });
        const info = await resp.json();
        if (info.status === "approved") {
            const nick = (info.metadata && info.metadata.nick) || (pedidosPendentes[payId] && pedidosPendentes[payId].nick) || "";
            if (nick) await verificarPagamentosMpJogador(nick);
            return res.json({ status: "approved" });
        }
        return res.json({ status: info.status || "pending" });
    } catch (e) {
        return res.json({ status: "pending" });
    }
});

app.get("/api/pix/resgatar/:nick", async (req, res) => {
    try {
        const nick = String(req.params.nick || "").trim();
        if (!nick || !MP_TOKEN) return res.json({ entregues: 0 });
        const searchUrl = ["https://api." + "mercadopago.com", "v1", "payments", "search?status=approved&sort=date_created&criteria=desc&limit=30"].join("/");
        const resp = await fetch(searchUrl, { headers: { "Authorization": `Bearer ${MP_TOKEN}` } });
        const data = await resp.json();
        const lista = Array.isArray(data.results) ? data.results : [];
        let entregues = 0;
        for (const info of lista) {
            const payId = String(info.id);
            const metaNick = info.metadata && info.metadata.nick;
            const metaProd = info.metadata && info.metadata.produto_id;
            if (metaNick && metaNick.toLowerCase() === nick.toLowerCase() && metaProd) {
                if (!pedidosPendentes[payId] || !pedidosPendentes[payId].entregue) {
                    pedidosPendentes[payId] = { nick: metaNick, produtoId: metaProd, entregue: true };
                    entregarProdutoVip(metaNick, metaProd);
                    entregues++;
                }
            }
        }
        return res.json({ entregues });
    } catch (e) {
        return res.json({ entregues: 0, erro: e.message });
    }
});

app.post("/webhook/mercadopago", async (req, res) => {
    res.sendStatus(200);
    try {
        const payId = String((req.body && req.body.data && req.body.data.id) || req.query["data.id"] || "");
        if (!payId || !MP_TOKEN) return;
        const apiUrl = ["https:/", "api.mercadopago.com", "v1", "payments", payId].join("/");
        const resp = await fetch(apiUrl, {
            headers: { "Authorization": `Bearer ${MP_TOKEN}` }
        });
        const info = await resp.json();
        if (info.status === "approved" && pedidosPendentes[payId] && !pedidosPendentes[payId].entregue) {
            pedidosPendentes[payId].entregue = true;
            const { nick, produtoId } = pedidosPendentes[payId];
            entregarProdutoVip(nick, produtoId);
        }
    } catch (e) {}
});

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    throw new Error("MONGO_URI não configurada!");
}
mongoose.connect(MONGO_URI).then(() => console.log('MongoDB Atlas conectado!')).catch(err => console.error('Erro Mongo:', err));

const EstadoSchema = new mongoose.Schema({
    _id: String,
    bancoDados: { type: Object, default: {} },
    clans: { type: Object, default: {} }
}, { minimize: false });
const Estado = mongoose.model('Estado', EstadoSchema);

const CUSTO_CRIAR_CLAN = 50000;
let modoManutencao = false;
let bancoDados = {};
let clans = {};

async function carregarBanco() {
    try {
        let doc = await Estado.findById('global');
        if (!doc) doc = await Estado.create({ _id: 'global', bancoDados: {}, clans: {} });
        bancoDados = doc.bancoDados || {};
        clans = doc.clans || {};
        let maxId = 1;
        if (bancoDados['dom']) bancoDados['dom'].id = 1;
        Object.values(bancoDados).forEach(u => {
            if (!u.id) { maxId++; u.id = maxId; }
            else if (u.id > maxId) maxId = u.id;
        });
        console.log('Dados carregados da nuvem!');
    } catch (e) { console.error(e); }
}

let salvando = false;
async function salvarBanco() {
    if (salvando) return;
    salvando = true;
    try {
        await Estado.findByIdAndUpdate('global', { bancoDados, clans }, { upsert: true });
    } catch (e) { console.error(e); }
    salvando = false;
}


setInterval(() => {
    Object.values(bancoDados).forEach(p => {
        if (!p || !(p.botnet > 0) || !Array.isArray(p.botsMinerando) || p.botsMinerando.length === 0) return;
        const multOc = (p.overclockAte && p.overclockAte > Date.now()) ? 2 : 1;
        const multVip = (p.vipAte && p.vipAte > Date.now()) ? 1.25 : 1;
        const ganhoCiclo = p.botsMinerando.reduce((acc, b) => acc + Math.floor((10 + (b.def || 1) * 8) * (1 + (p.botnet - 1) * 0.2) * multOc * multVip), 0);
        p.cofreBotnet = (p.cofreBotnet || 0) + ganhoCiclo;
    });
}, 45000);

const botsCache = {};
function gerarBotsInfinitos(cpuNivel = 1) {
  const orgs = ["NexaBank", "AegisGov", "KronoCrypto", "UmbrellaCorp", "DarkRelay", "OrbitalSat", "VortexTel", "CyberMed", "TitanCloud", "OmniSec", "SpectreNet", "HeliosEnergy", "ZeroDayLab", "AtlasDefense"];
  const tipos = ["Mainframe", "Gateway", "SwiftNode", "Vault", "SubServer", "CoreDB", "ProxyCluster", "ColdWallet", "AuthBridge", "DataCenter"];
  const dados = ["Chaves_AES256", "Seed_Phrases", "Dados_Faturamento", "Chaves_PIX_Corp", "Senhas_Root", "Contratos_Sigilosos", "Tokens_OAuth", "Logs_Bancarios", "Blueprint_ZeroDay", "Carteira_ColdBTC"];
  const lista = [];
  for (let i = 0; i < 6; i++) {
    const minDef = Math.max(1, cpuNivel - 1), maxDef = cpuNivel + 2;
    const def = Math.floor(Math.random() * (maxDef - minDef + 1)) + minDef;
    const org = orgs[Math.floor(Math.random() * orgs.length)];
    const tipo = tipos[Math.floor(Math.random() * tipos.length)];
    const tag = Math.floor(100 + Math.random() * 899);
    const ip = `${Math.floor(11 + Math.random() * 210)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(2 + Math.random() * 250)}`;
    const recompensa = Math.floor((45 + Math.random() * 35) * Math.pow(def, 1.32));
    const xp = Math.floor(20 + def * 38 + Math.random() * 25);
    const dadoBase = dados[Math.floor(Math.random() * dados.length)];
    const bot = { ip, nome: `${org}_${tipo}_${tag}`, def, recompensa, xp, dado: `${dadoBase}_${tag}.dat` };
    botsCache[ip] = bot;
    lista.push(bot);
  }
  const ips = Object.keys(botsCache);
  if (ips.length > 200) ips.slice(0, ips.length - 200).forEach(k => delete botsCache[k]);
  return lista;
}
let bots = gerarBotsInfinitos(1);

let online = {}, ocupados = {}, mercadoDark = [], nextDadoId = 100;

function regExtrato(p, tipo, valor, desc) {
    if (!p.extrato) p.extrato = [];
    const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    p.extrato.unshift({ hora, tipo, valor, desc });
    if (p.extrato.length > 25) p.extrato.pop();
}
function notificarJogador(nickAlvo, texto, cor = "#ffe033") {
    const alvo = bancoDados[nickAlvo];
    if (!alvo) return;
    if (!alvo.notifs) alvo.notifs = [];
    const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    alvo.notifs.unshift({ texto: `[${hora}] ${texto}`, cor, lida: false });
    if (alvo.notifs.length > 25) alvo.notifs.pop();
    Object.entries(online).forEach(([sId, n]) => {
        if (n === nickAlvo) {
            const s = io.sockets.sockets.get(sId);
            if (s) { s.emit("msg", { texto, cor }); atualizarHud(s); }
        }
    });
}
function gerarIp() { return `192.168.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*254)+1}`; }
function buscarJogador(termo) {
  if (!termo) return null;
  const limpo = String(termo).trim();
  const numStr = limpo.startsWith("#") ? limpo.slice(1) : limpo;
  if (/^\d+$/.test(numStr)) {
    const idNum = parseInt(numStr, 10);
    const porId = Object.values(bancoDados).find(u => u.id === idNum);
    if (porId) return porId;
  }
  return Object.values(bancoDados).find(u => u.nome && u.nome.toLowerCase() === limpo.toLowerCase()) || null;
}

function getBonusClan(p) { return p.clan && clans[p.clan] ? 1 + (clans[p.clan].nivel * 0.10) : 1; }

function regHistClan(c, txt) {
    if (!c.historico) c.historico = [];
    const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    c.historico.unshift(`[${hora}] ${txt}`);
    if (c.historico.length > 20) c.historico.pop();
}
function getCargoClan(c, nome) {
    if (!c) return null;
    if (c.lider === nome) return "chefe";
    if ((c.subchefes || []).includes(nome)) return "subchefe";
    if ((c.gerentes || []).includes(nome)) return "gerente";
    if ((c.veteranos || []).includes(nome)) return "veterano";
    if ((c.membrosOficiais || []).includes(nome)) return "membro";
    return "novato";
}
function atualizarHud(s) {
    if (!online[s.id]) return;
    const p = bancoDados[online[s.id]];
    let cargo = null;
    let clanData = null;
    if (p.clan && clans[p.clan]) {
        const c = clans[p.clan];
        cargo = getCargoClan(c, p.nome);
        const onSet = new Set(Object.values(online));
        clanData = {
            tag: c.tag, nome: c.nome, lider: c.lider, nivel: c.nivel, cofre: c.cofre,
            rep: c.rep || 0, mural: c.mural || "", pendentes: c.pendentes || [],
            historico: (c.historico || []).slice(0, 12),
            chatLog: (c.chatLog || []).slice(-30),
            listaMembros: c.membros.map(m => {
                const u = bancoDados[m] || {};
                const doado = (c.doacoes && c.doacoes[m]) ? c.doacoes[m] : 0;
                return { id: u.id || 0, nome: m, nivel: u.nivel || 1, cargo: getCargoClan(c, m), online: onSet.has(m), doado };
            })
        };
    }
    const naoLidas = (p.notifs || []).filter(n => !n.lida).length; const isVip = !!(p.vipAte && p.vipAte > Date.now());
    s.emit('hud', { ...p, cargoClan: cargo, clanData, xpProx: p.nivel * 100, naoLidas, isVip });
}

function verificarNivel(p, s) {
    while (p.xp >= p.nivel * 100) {
        p.xp -= p.nivel * 100; p.nivel++;
        s.emit('msg', { texto: `[LEVEL UP!] Nível ${p.nivel}!`, cor: '#e099ff' });
    }
}

function verificarRastro(p, s) {
    if (p.rastreamento >= 100) {
        const multa = Math.floor(p.dinheiro * 0.5);
        p.dinheiro -= multa; p.rastreamento = 0; p.ip = gerarIp();
        s.emit('msg', { texto: `[POLÍCIA] IP rastreado! Multa de ${multa} GC e novo IP: ${p.ip}`, cor: '#ff3b5c' });
    }
}
io.on('connection', (socket) => {

    // PAINEL SUPREMO V10 - AUTENTICACAO ADMINISTRATIVA
    socket.on('admin_v10_login', async (senha, resposta) => {
        let resultado;

        try {
            resultado = await adminV10.autenticar(
                socket, online, bancoDados, senha
            );
        } catch (erro) {
            console.error('[ADMIN V10] Falha na autenticacao');
            resultado = { ok: false, erro: 'ERRO_INTERNO' };
        }

        if (typeof resposta === 'function') {
            resposta(resultado);
        }
    });

    // PAINEL SUPREMO V10 - LISTA DE JOGADORES (SOMENTE LEITURA)
    socket.on('admin_v10_jogadores', (resposta) => {
        if (typeof resposta !== 'function') return;

        if (!adminV10.autorizado(socket, online, bancoDados)) {
            return resposta({ ok: false, erro: 'ACESSO_NEGADO' });
        }

        const conectados = new Set(Object.values(online));

        const jogadores = Object.values(bancoDados)
            .filter(p => p && typeof p.nome === 'string')
            .map(p => ({
                nome: p.nome,
                id: p.id ?? null,
                online: conectados.has(p.nome),
                banido: p.banido === true
            }))
            .sort((a, b) => a.nome.localeCompare(b.nome));

        resposta({
            ok: true,
            total: jogadores.length,
            jogadores
        });
    });

    // PAINEL SUPREMO V10 - KICK ADMINISTRATIVO
    socket.on('admin_v10_kick', (nomeAlvo, resposta) => {
        if (typeof resposta !== 'function') return;

        if (!adminV10.autorizado(socket, online, bancoDados)) {
            return resposta({ ok: false, erro: 'ACESSO_NEGADO' });
        }

        if (typeof nomeAlvo !== 'string') {
            return resposta({ ok: false, erro: 'ALVO_INVALIDO' });
        }

        const nome = nomeAlvo.trim();

        if (!nome || nome.toLowerCase() === 'dom') {
            return resposta({ ok: false, erro: 'ALVO_PROTEGIDO' });
        }

        const alvo = bancoDados[nome];

        if (!alvo) {
            return resposta({ ok: false, erro: 'JOGADOR_NAO_ENCONTRADO' });
        }

        const sid = Object.keys(online)
            .find(id => online[id] === nome);

        if (!sid) {
            return resposta({ ok: false, erro: 'JOGADOR_OFFLINE' });
        }

        const conexao = io.sockets.sockets.get(sid);

        if (!conexao) {
            return resposta({ ok: false, erro: 'CONEXAO_NAO_ENCONTRADA' });
        }

        resposta({ ok: true, jogador: nome });

        conexao.emit('msg', {
            texto: '[ADMIN] Voce foi desconectado pela administracao.',
            cor: '#ff3b5c'
        });

        conexao.disconnect(true);
    });

    // Persistencia especifica do estado de banimento.
    async function salvarBanimentoAdminV10(nome, banido) {
        const campo = 'bancoDados.' + nome + '.banido';

        const resultado = await Estado.updateOne(
            { _id: 'global' },
            { $set: { [campo]: banido } }
        );

        if (resultado.matchedCount !== 1 ||
            resultado.acknowledged !== true) {
            throw new Error('GRAVACAO_NAO_CONFIRMADA');
        }
    }

    // PAINEL SUPREMO V10 - BANIR E DESBANIR
    socket.on('admin_v10_banir', async (nomeAlvo, resposta) => {
        if (typeof resposta !== 'function') return;

        if (!adminV10.autorizado(socket, online, bancoDados)) {
            return resposta({ ok: false, erro: 'ACESSO_NEGADO' });
        }

        if (typeof nomeAlvo !== 'string') {
            return resposta({ ok: false, erro: 'ALVO_INVALIDO' });
        }

        const nome = nomeAlvo.trim();

        if (!nome || nome.toLowerCase() === 'dom') {
            return resposta({ ok: false, erro: 'ALVO_PROTEGIDO' });
        }

        const alvo = bancoDados[nome];

        if (!alvo) {
            return resposta({ ok: false, erro: 'JOGADOR_NAO_ENCONTRADO' });
        }

        if (alvo.banido === true) {
            return resposta({ ok: false, erro: 'JA_BANIDO' });
        }

        try {
            await salvarBanimentoAdminV10(nome, true);
            alvo.banido = true;
        } catch (erro) {
            console.error('[ADMIN V10] Erro ao salvar banimento:', erro);
            return resposta({ ok: false, erro: 'ERRO_AO_SALVAR' });
        }

        const sid = Object.keys(online)
            .find(id => online[id] === nome);

        resposta({ ok: true, jogador: nome, banido: true });

        if (sid) {
            const conexao = io.sockets.sockets.get(sid);
            if (conexao) {
                conexao.emit('msg', {
                    texto: '[BANIDO] Sua conta foi bloqueada pela Administracao.',
                    cor: '#ff3b5c'
                });
                conexao.disconnect(true);
            }
        }
    });

    socket.on('admin_v10_desbanir', async (nomeAlvo, resposta) => {
        if (typeof resposta !== 'function') return;

        if (!adminV10.autorizado(socket, online, bancoDados)) {
            return resposta({ ok: false, erro: 'ACESSO_NEGADO' });
        }

        if (typeof nomeAlvo !== 'string') {
            return resposta({ ok: false, erro: 'ALVO_INVALIDO' });
        }

        const nome = nomeAlvo.trim();

        if (!nome || nome.toLowerCase() === 'dom') {
            return resposta({ ok: false, erro: 'ALVO_PROTEGIDO' });
        }

        const alvo = bancoDados[nome];

        if (!alvo) {
            return resposta({ ok: false, erro: 'JOGADOR_NAO_ENCONTRADO' });
        }

        if (alvo.banido !== true) {
            return resposta({ ok: false, erro: 'NAO_ESTA_BANIDO' });
        }

        try {
            await salvarBanimentoAdminV10(nome, false);
            alvo.banido = false;
        } catch (erro) {
            console.error('[ADMIN V10] Erro ao salvar banimento:', erro);
            return resposta({ ok: false, erro: 'ERRO_AO_SALVAR' });
        }

        resposta({ ok: true, jogador: nome, banido: false });
    });

    // PAINEL SUPREMO V10 - SUSPENSAO TEMPORARIA
    socket.on('admin_v10_suspender', async (dados, resposta) => {
        if (typeof resposta !== 'function') return;

        if (!adminV10.autorizado(socket, online, bancoDados)) {
            return resposta({ ok: false, erro: 'ACESSO_NEGADO' });
        }

        const nome = typeof dados?.nome === 'string'
            ? dados.nome.trim()
            : '';

        const minutos = Number(dados?.minutos);

        if (!nome || nome.toLowerCase() === 'dom') {
            return resposta({ ok: false, erro: 'ALVO_PROTEGIDO' });
        }

        if (!Number.isInteger(minutos) ||
            minutos < 1 || minutos > 10080) {
            return resposta({ ok: false, erro: 'DURACAO_INVALIDA' });
        }

        const alvo = bancoDados[nome];

        if (!alvo) {
            return resposta({ ok: false, erro: 'JOGADOR_NAO_ENCONTRADO' });
        }

        const ate = Date.now() + minutos * 60000;

        try {
            const resultado = await Estado.updateOne(
                { _id: 'global' },
                { $set: { ['bancoDados.' + nome + '.suspensoAte']: ate } }
            );

            if (!resultado.acknowledged ||
                resultado.matchedCount !== 1) {
                throw new Error('GRAVACAO_NAO_CONFIRMADA');
            }

            alvo.suspensoAte = ate;

        } catch (erro) {
            console.error('[ADMIN V10] Erro ao suspender:', erro);
            return resposta({ ok: false, erro: 'ERRO_AO_SALVAR' });
        }

        const sid = Object.keys(online)
            .find(id => online[id] === nome);

        resposta({
            ok: true,
            jogador: nome,
            suspensoAte: ate
        });

        if (sid) {
            const conexao = io.sockets.sockets.get(sid);

            if (conexao) {
                conexao.emit('msg', {
                    texto: '[SUSPENSO] Sua conta foi suspensa temporariamente.',
                    cor: '#ffb347'
                });

                conexao.disconnect(true);
            }
        }
    });

    // PAINEL SUPREMO V10 - CONSULTA FINANCEIRA
    socket.on('admin_v10_consultar_gc', (nomeAlvo, resposta) => {
        if (typeof resposta !== 'function') return;

        if (!adminV10.autorizado(socket, online, bancoDados)) {
            return resposta({
                ok: false,
                erro: 'ACESSO_NEGADO'
            });
        }

        if (typeof nomeAlvo !== 'string') {
            return resposta({
                ok: false,
                erro: 'ALVO_INVALIDO'
            });
        }

        const nome = nomeAlvo.trim();
        const alvo = bancoDados[nome];

        if (!alvo) {
            return resposta({
                ok: false,
                erro: 'JOGADOR_NAO_ENCONTRADO'
            });
        }

        const saldo = Number(alvo.dinheiro ?? 0);
        const cofre = Number(alvo.bancoCofre ?? 0);

        if (!Number.isSafeInteger(saldo) ||
            !Number.isSafeInteger(cofre) ||
            saldo < 0 || cofre < 0) {
            return resposta({
                ok: false,
                erro: 'SALDO_INVALIDO'
            });
        }

        resposta({
            ok: true,
            jogador: {
                nome: alvo.nome,
                id: alvo.id,
                saldo,
                cofre
            }
        });
    });

    // PAINEL SUPREMO V10 - ADICIONAR GHOSTCOINS
    socket.on('admin_v10_adicionar_gc', async (dados, resposta) => {
        if (typeof resposta !== 'function') return;

        if (!adminV10.autorizado(socket, online, bancoDados)) {
            return resposta({ ok: false, erro: 'ACESSO_NEGADO' });
        }

        const nome = typeof dados?.nome === 'string'
            ? dados.nome.trim()
            : '';

        const valor = dados?.valor;

        if (!/^[a-zA-Z0-9_-]{1,15}$/.test(nome)) {
            return resposta({ ok: false, erro: 'ALVO_INVALIDO' });
        }

        if (!Number.isSafeInteger(valor) ||
            valor < 1) {
            return resposta({ ok: false, erro: 'VALOR_INVALIDO' });
        }

        const alvo = bancoDados[nome];

        if (!alvo) {
            return resposta({
                ok: false,
                erro: 'JOGADOR_NAO_ENCONTRADO'
            });
        }

        const saldoAtual = Number(alvo.dinheiro ?? 0);
        const novoSaldo = saldoAtual + valor;

        if (!Number.isSafeInteger(saldoAtual) ||
            saldoAtual < 0 ||
            !Number.isSafeInteger(novoSaldo)) {
            return resposta({
                ok: false,
                erro: 'SALDO_INVALIDO'
            });
        }

        const hora = new Date().toLocaleTimeString(
            'pt-BR',
            { hour: '2-digit', minute: '2-digit' }
        );

        const registro = {
            hora,
            tipo: 'IN',
            valor,
            desc: 'Credito administrativo GHOST NET V10'
        };

        try {
            const resultado = await Estado.updateOne(
                {
                    _id: 'global',
                    ['bancoDados.' + nome + '.dinheiro']: saldoAtual
                },
                {
                    $inc: {
                        ['bancoDados.' + nome + '.dinheiro']: valor
                    },
                    $push: {
                        ['bancoDados.' + nome + '.extrato']: {
                            $each: [registro],
                            $position: 0,
                            $slice: 25
                        }
                    }
                }
            );

            if (!resultado.acknowledged ||
                resultado.matchedCount !== 1) {
                return resposta({
                    ok: false,
                    erro: 'SALDO_ALTERADO_OU_GRAVACAO_NAO_CONFIRMADA'
                });
            }

            alvo.dinheiro = novoSaldo;

            if (!Array.isArray(alvo.extrato)) {
                alvo.extrato = [];
            }

            alvo.extrato.unshift(registro);
            alvo.extrato = alvo.extrato.slice(0, 25);

        } catch (erro) {
            console.error(
                '[ADMIN V10] Falha ao adicionar GC:',
                erro
            );

            return resposta({
                ok: false,
                erro: 'ERRO_AO_SALVAR'
            });
        }

        Object.entries(online).forEach(([sid, jogador]) => {
            if (jogador !== nome) return;

            const conexao = io.sockets.sockets.get(sid);

            if (conexao) atualizarHud(conexao);
        });

        console.log(
            '[ADMIN V10] Credito de GC:',
            nome,
            valor
        );

        resposta({
            ok: true,
            jogador: nome,
            valor,
            saldoAnterior: saldoAtual,
            novoSaldo
        });
    });

    // PAINEL SUPREMO V10 - RETIRAR GHOSTCOINS
    socket.on('admin_v10_retirar_gc', async (dados, resposta) => {
        if (typeof resposta !== 'function') return;

        if (!adminV10.autorizado(socket, online, bancoDados)) {
            return resposta({ ok: false, erro: 'ACESSO_NEGADO' });
        }

        const nome = typeof dados?.nome === 'string'
            ? dados.nome.trim()
            : '';

        const valor = dados?.valor;

        if (!/^[a-zA-Z0-9_-]{1,15}$/.test(nome)) {
            return resposta({ ok: false, erro: 'ALVO_INVALIDO' });
        }

        if (!Number.isSafeInteger(valor) || valor < 1) {
            return resposta({ ok: false, erro: 'VALOR_INVALIDO' });
        }

        const alvo = bancoDados[nome];

        if (!alvo) {
            return resposta({
                ok: false,
                erro: 'JOGADOR_NAO_ENCONTRADO'
            });
        }

        const saldoAtual = Number(alvo.dinheiro ?? 0);

        if (!Number.isSafeInteger(saldoAtual) ||
            saldoAtual < valor) {
            return resposta({
                ok: false,
                erro: 'SALDO_INSUFICIENTE'
            });
        }

        const novoSaldo = saldoAtual - valor;

        const registro = {
            hora: new Date().toLocaleTimeString(
                'pt-BR',
                { hour: '2-digit', minute: '2-digit' }
            ),
            tipo: 'OUT',
            valor,
            desc: 'Debito administrativo GHOST NET V10'
        };

        try {
            const resultado = await Estado.updateOne(
                {
                    _id: 'global',
                    ['bancoDados.' + nome + '.dinheiro']: saldoAtual
                },
                {
                    $inc: {
                        ['bancoDados.' + nome + '.dinheiro']: -valor
                    },
                    $push: {
                        ['bancoDados.' + nome + '.extrato']: {
                            $each: [registro],
                            $position: 0,
                            $slice: 25
                        }
                    }
                }
            );

            if (!resultado.acknowledged ||
                resultado.matchedCount !== 1) {
                return resposta({
                    ok: false,
                    erro: 'SALDO_ALTERADO_OU_GRAVACAO_NAO_CONFIRMADA'
                });
            }

            alvo.dinheiro = novoSaldo;

            if (!Array.isArray(alvo.extrato)) {
                alvo.extrato = [];
            }

            alvo.extrato.unshift(registro);
            alvo.extrato = alvo.extrato.slice(0, 25);

        } catch (erro) {
            console.error(
                '[ADMIN V10] Falha ao retirar GC:',
                erro
            );

            return resposta({
                ok: false,
                erro: 'ERRO_AO_SALVAR'
            });
        }

        Object.entries(online).forEach(([sid, jogador]) => {
            if (jogador !== nome) return;

            const conexao = io.sockets.sockets.get(sid);

            if (conexao) atualizarHud(conexao);
        });

        console.log(
            '[ADMIN V10] Debito de GC:',
            nome,
            valor
        );

        resposta({
            ok: true,
            jogador: nome,
            valor,
            saldoAnterior: saldoAtual,
            novoSaldo
        });
    });

    socket.on('admin_v10_logout', () => {
        adminV10.sair(socket);
        socket.emit('admin_v10_sessao', { ok: false });
    });

    // PAINEL SUPREMO V10 - ESTATISTICAS
    socket.on('admin_v10_status', (resposta) => {
        if (typeof resposta !== 'function') return;

        if (!adminV10.autorizado(socket, online, bancoDados)) {
            return resposta({
                ok: false,
                erro: 'ACESSO_NEGADO'
            });
        }

        resposta({
            ok: true,
            dados: {
                online: Object.keys(online).length,
                contas: Object.keys(bancoDados).length,
                clas: Object.keys(clans).length,
                ramMB: Math.round(
                    process.memoryUsage().rss / 1024 / 1024
                )
            }
        });
    });

    socket.emit('versao', 'v5.3'); 
    socket.emit('msg', { texto: 'Digite: login SeuNome SuaSenha', cor: '#1aff5c' });

    
    socket.on("pvp_iniciar_minigame", (alvoIp) => {
        const nick = online[socket.id];
        const p = nick ? bancoDados[nick] : null;
        if (!p || !alvoIp) return;
        const alvo = Object.values(bancoDados).find(u => u.ip === alvoIp || u.nome.toLowerCase() === alvoIp.toLowerCase());
        if (!alvo || alvo.nome === p.nome) return socket.emit("msg", { texto: "Alvo inválido para invasão PvP.", cor: "#ff3b5c" });
        if (p.clan && p.clan === alvo.clan) return socket.emit("msg", { texto: "Não é permitido atacar membros do mesmo clã!", cor: "#ffe033" });
        if (alvo.escudoAte && alvo.escudoAte > Date.now()) return socket.emit("msg", { texto: `[BLOQUEADO] ${alvo.nome} está com Escudo Fantasma ativo!`, cor: "#e099ff" });
        if (alvo.pvpCooldownAte && alvo.pvpCooldownAte > Date.now()) {
            const seg = Math.ceil((alvo.pvpCooldownAte - Date.now()) / 1000);
            return socket.emit("msg", { texto: `[FIREWALL EM ALERTA] ${alvo.nome} sofreu invasão recente. Aguarde ${seg}s!`, cor: "#ffe033" });
        }
        const atkForca = (p.cpu || 1) + (p.bruteforce || 0);
        const defForca = (alvo.firewall || 1) + (alvo.vpn || 0);
        if (atkForca < defForca) {
            return socket.emit("msg", { texto: `[DEFESA SUPERIOR] Firewall Nv.${defForca} de ${alvo.nome} é maior que seu Ataque Nv.${atkForca}. Evolua sua CPU ou BruteForce!`, cor: "#ff3b5c" });
        }

        const dueloId = "duel_" + Date.now() + "_" + Math.floor(Math.random() * 999);
        const defSocketId = Object.keys(online).find(id => online[id] === alvo.nome);
        const defOnline = !!defSocketId;

        duelosPvp[dueloId] = {
            atacante: p.nome, defensor: alvo.nome,
            acertosAtk: 0, atkPronto: false, defBloqueou: false, finalizado: false,
            timer: setTimeout(() => finalizarDueloPvp(dueloId), defOnline ? 10500 : 11000)
        };

        socket.emit("abrir_minigame_pvp", { tipo: "ataque", dueloId, oponente: alvo.nome, tempo: 10 });
        if (defOnline) {
            const sDef = io.sockets.sockets.get(defSocketId);
            if (sDef) sDef.emit("abrir_minigame_pvp", { tipo: "defesa", dueloId, oponente: p.nome, tempo: 10, nivel: atkForca });
        }
    });

    socket.on("pvp_resultado_minigame", ({ dueloId, tipo, acertos, bloqueou }) => {
        const d = duelosPvp[dueloId];
        if (!d || d.finalizado) return;
        if (tipo === "ataque") {
            d.acertosAtk = Number(acertos) || 0;
            d.atkPronto = true;
            const defOnline = !!Object.keys(online).find(id => online[id] === d.defensor);
            if (!defOnline || d.defBloqueou) finalizarDueloPvp(dueloId);
        } else if (tipo === "defesa") {
            if (bloqueou) {
                d.defBloqueou = true;
                finalizarDueloPvp(dueloId);
            } else if (d.atkPronto) {
                finalizarDueloPvp(dueloId);
            }
        }
    });

    
    socket.on("auth_banco", (pinDigitado) => {
        const nick = online[socket.id];
        const p = nick ? bancoDados[nick] : null;
        if (!p) return;
        const pin = String(pinDigitado || "").replace(/\D/g, "");
        if (!p.pinBanco) {
            if (pin.length < 4 || pin.length > 6) {
                return socket.emit("auth_banco_ok", false);
            }
            p.pinBanco = pin;
            if (typeof salvarDados === "function") salvarDados();
            socket.emit("status", p);
            return socket.emit("auth_banco_ok", true);
        }
        if (pin === String(p.pinBanco)) {
            socket.emit("auth_banco_ok", true);
        } else {
            socket.emit("auth_banco_ok", false);
        }
    });

    socket.on('comando', (raw) => {
        const partes = raw.trim().split(' ');
        const acao = partes[0].toLowerCase();
        const nick = online[socket.id];

        if (acao === 'login') {
            // Invalida a autorizacao administrativa anterior.
            if (socket.data) {
                delete socket.data.adminAutorizadoAte;
            }

      const nickTentativa = (partes[1] || "").trim().toLowerCase();
      if (modoManutencao && nickTentativa !== 'dom') {
        return socket.emit("msg", { texto: "🚧 [MANUTENÇÃO] O servidor está em manutenção pela Administração. Tente novamente em instantes!", cor: "#ffe033" });
      }
            const nome = (partes[1] || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 15);
            const senha = (partes[2] || '').trim();
            if (!nome || !senha) return socket.emit('msg', { texto: 'Use: login SeuNome SuaSenha', cor: '#ff3b5c' });

            // PAINEL SUPREMO V10 - BLOQUEIO DE CONTAS BANIDAS
            if (bancoDados[nome] && bancoDados[nome].banido === true) {
                return socket.emit('msg', {
                    texto: '[ACESSO BLOQUEADO] Conta banida pela Administracao.',
                    cor: '#ff3b5c'
                });
            }

            // PAINEL SUPREMO V10 - SUSPENSAO TEMPORARIA
            if (bancoDados[nome]) {
                const ate = Number(bancoDados[nome].suspensoAte || 0);

                if (Number.isFinite(ate) && ate > Date.now()) {
                    const minutos = Math.ceil((ate - Date.now()) / 60000);

                    return socket.emit('msg', {
                        texto: '[SUSPENSO] Acesso bloqueado por mais ' +
                               minutos + ' minuto(s).',
                        cor: '#ffb347'
                    });
                }
            }

            if (!bancoDados[nome]) {
                bancoDados[nome] = {
                    id: Object.keys(bancoDados).length + 1, id: Object.keys(bancoDados).length + 1, nome, senha, ip: gerarIp(), dinheiro: 100, xp: 0, nivel: 1,
                    cpu: 1, firewall: 1, vpn: 0, rastreamento: 0, contratoAtual: null, inventario: [], clan: null
                };
                salvarBanco();
                socket.emit('msg', { texto: `[+] Conta criada na nuvem: ${nome} (100 GC)`, cor: '#1aff5c' });
            } else {
                if (bancoDados[nome].senha !== senha) return socket.emit('msg', { texto: '[ERRO] Senha incorreta!', cor: '#ff3b5c' });
                if (!bancoDados[nome].inventario) bancoDados[nome].inventario = [];
                if (bancoDados[nome].vpn === undefined) bancoDados[nome].vpn = 0;
                if (bancoDados[nome].rig === undefined) bancoDados[nome].rig = 0;
                if (bancoDados[nome].bruteforce === undefined) bancoDados[nome].bruteforce = 0;
                if (bancoDados[nome].cleaner === undefined) bancoDados[nome].cleaner = 0;
                if (bancoDados[nome].decrypt === undefined) bancoDados[nome].decrypt = 0;
                if (bancoDados[nome].ssd === undefined) bancoDados[nome].ssd = 0;
                if (bancoDados[nome].monitor === undefined) bancoDados[nome].monitor = 0;
                if (bancoDados[nome].ram === undefined) bancoDados[nome].ram = 0;
                if (bancoDados[nome].bancoCofre === undefined) bancoDados[nome].bancoCofre = 0;
                if (!bancoDados[nome].extrato) bancoDados[nome].extrato = [];
                if (bancoDados[nome].clan && !clans[bancoDados[nome].clan]) bancoDados[nome].clan = null;
                bancoDados[nome].ip = gerarIp();
                salvarBanco();
                const pLog = bancoDados[nome];
                if (!pLog.temas) pLog.temas = ["matrix"];
                const isVipAtivo = pLog.vipAte && pLog.vipAte > Date.now();
                let msgVip = "";
                if (isVipAtivo) {
                    const hoje = new Date().toISOString().slice(0, 10);
                    if (pLog.vipDaily !== hoje) {
                        pLog.vipDaily = hoje; pLog.dinheiro += 1500;
                        regExtrato(pLog, "IN", 1500, "Daily Drop GHOST PRIME (VIP)");
                        msgVip = " | [VIP DAILY] +1.500 GC creditados!";
                        salvarBanco();
                    }
                }
                socket.emit('msg', { texto: `[+] Bem-vindo de volta, ${nome}!${msgVip}`, cor: isVipAtivo ? '#ffe033' : '#1aff5c' }); const nl = (bancoDados[nome].notifs || []).filter(n => !n.lida).length; if (nl > 0) socket.emit('msg', { texto: `[NOTIFICAÇÕES] Você tem ${nl} aviso(s) novo(s)! Toque no sino 🔔 acima.`, cor: '#ffe033' });
            }
            online[socket.id] = nome;
            atualizarHud(socket); verificarPagamentosMpJogador(nome);
            const tag = bancoDados[nome].clan ? `[${bancoDados[nome].clan}] ` : '';
            io.emit('msg', { texto: `[DARKNET] ${tag}${nome} conectou-se (${bancoDados[nome].ip}).`, cor: '#29f6ff' }); if (bancoDados[nome].clan && clans[bancoDados[nome].clan] && clans[bancoDados[nome].clan].mural) socket.emit('msg', { texto: `[MURAL DO CLÃ ${bancoDados[nome].clan}]: ${clans[bancoDados[nome].clan].mural}`, cor: '#ffe033' });
            return;
        }

        if (!nick) return socket.emit('msg', { texto: 'Use: login SeuNome SuaSenha', cor: '#ff3b5c' });
        const p = bancoDados[nick];

        if (acao === 'top') {
            const lista = Object.values(bancoDados)
                .map(u => ({ id: u.id || 0, nome: u.nome, clan: u.clan || "", nivel: u.nivel || 1, totalGC: (u.dinheiro || 0) + (u.bancoCofre || 0) }))
                .sort((a, b) => b.nivel - a.nivel || b.totalGC - a.totalGC)
                .slice(0, 10);
            return socket.emit('abrir_ranking', { aba: 'hackers', lista });
        } else if (acao === 'top_clans') {
            const lista = Object.values(clans)
                .map(c => ({ tag: c.tag, nome: c.nome, nivel: c.nivel || 1, rep: c.rep || 0, membros: (c.membros || []).length, cofre: c.cofre || 0 }))
                .sort((a, b) => b.rep - a.rep || b.nivel - a.nivel || b.cofre - a.cofre)
                .slice(0, 10);
            return socket.emit('abrir_ranking', { aba: 'clans', lista });
        } else if (acao === "notifs") {
      const lista = (p.notifs || []).map((n, idx) => {
        if (!n.id) n.id = "em_" + Date.now() + "_" + idx + "_" + Math.random().toString(36).slice(2, 6);
        return n;
      });
      p.notifs = lista;
      salvarBanco();
      return socket.emit("abrir_emails", lista);
    } else if (acao === "email_ler") {
      const id = partes[1];
      const item = (p.notifs || []).find(n => n.id === id);
      if (item && !item.lida) {
        item.lida = true;
        salvarBanco();
        atualizarHud(socket);
      }
      return socket.emit("abrir_emails", p.notifs || []);
    } else if (acao === "email_apagar") {
      const id = partes[1];
      p.notifs = (p.notifs || []).filter(n => n.id !== id);
      salvarBanco();
      atualizarHud(socket);
      return socket.emit("abrir_emails", p.notifs);
    } else if (acao === 'limpar_notifs') {
            p.notifs = []; salvarBanco(); atualizarHud(socket);
            return socket.emit('msg', { texto: 'Notificações apagadas.', cor: '#888' });
        } else if (acao === 'pm') {
            const dest = partes[1], txt = partes.slice(2).join(' ');
            if (!dest || !txt) return socket.emit('msg', { texto: '[TUTORIAL CHAT PRIVADO] Digite: pm NickDoJogador SuaMensagem (Funciona mesmo se ele estiver offline!)', cor: '#ff66cc' });
            const alvoKey = Object.keys(bancoDados).find(k => k.toLowerCase() === dest.toLowerCase());
            if (!alvoKey) return socket.emit('msg', { texto: 'Jogador não encontrado no servidor.', cor: '#ff3b5c' });
            notificarJogador(alvoKey, `[PRIVADO de ${p.nome}]: ${txt} [PM:${p.nome}]`, '#ff66cc');
            salvarBanco();
            return socket.emit('msg', { texto: `[PRIVADO enviado para ${alvoKey}]: ${txt}`, cor: '#ff66cc' });
        } else if (acao === 'bonus_criador') { if (p.id !== 1) return socket.emit('msg', { texto: '[ERRO] Acesso restrito ao Jogador ID #1!', cor: '#ff3b5c' }); p.dinheiro += 5000; salvarBanco(); atualizarHud(socket); return socket.emit('msg', { texto: '[FUNDADOR #1] +5.000 Ghost Coins creditados!', cor: '#ffe033' }); } else if (acao === 'resetar') {
            p.dinheiro = 100; p.xp = 0; p.nivel = 1; p.cpu = 1; p.firewall = 1; p.vpn = 0;
            p.rastreamento = 0; p.contratoAtual = null; p.inventario = [];
            salvarBanco(); atualizarHud(socket);
            return socket.emit('msg', { texto: '[SISTEMA] Conta resetada para o início (100 GC)!', cor: '#ff3b5c' });
        } else if (acao === 'help') {
            socket.emit('msg', 'scan | hack [IP] | minerar | contrato | limpar | proxy | loja | comprar [cpu/firewall/vpn] | top | pix [nick] [GC]');
            socket.emit('msg', 'chat [msg] | dados | vender [ID] [GC] | mercado | comprar_dados [ID]');
            socket.emit('msg', `clan | criar_clan [TAG] [Nome] (${CUSTO_CRIAR_CLAN} GC) | entrar_clan [TAG] | doar_clan [GC] | upar_clan | cc [msg]`);
        } else if (acao === 'clan_painel') {
            const listaClans = Object.values(clans).map(c => ({
                tag: c.tag,
                nome: c.nome,
                nivel: c.nivel || 1,
                cofre: c.cofre || 0,
                lider: c.lider,
                qtdMembros: (c.membros || []).length
            })).sort((a, b) => (b.nivel - a.nivel) || (b.cofre - a.cofre));

            if (!p.clan || !clans[p.clan]) {
                return socket.emit('dados_clan_painel', { semClan: true, listaClans, custoCriar: CUSTO_CRIAR_CLAN });
            }
            const c = clans[p.clan];
            const membrosDetalhe = (c.membros || []).map(nickM => {
                const u = bancoDados[nickM] || { nome: nickM, nivel: 1, xp: 0 };
                const isOnline = Object.values(online).includes(nickM);
                let cargo = "Soldado";
                if (c.lider === nickM) cargo = "Chefe";
                else if ((c.subchefes || []).includes(nickM)) cargo = "Subchefe";
                else if ((c.gerentes || []).includes(nickM)) cargo = "Encarregado";
                return {
                    nome: nickM,
                    online: isOnline,
                    nivel: u.nivel || 1,
                    cargo,
                    honra: (c.honra && c.honra[nickM]) ? c.honra[nickM] : (u.xp || 0),
                    atividade: isOnline ? "Online agora" : "Offline"
                };
            });
            return socket.emit('dados_clan_painel', {
                semClan: false,
                meuNick: p.nome,
                clan: {
                    tag: c.tag,
                    nome: c.nome,
                    nivel: c.nivel || 1,
                    cofre: c.cofre || 0,
                    lider: c.lider,
                    mural: c.mural || "Bem-vindo à organização!",
                    chatHistorico: Array.isArray(c.chatHistorico) ? c.chatHistorico : [],
                    membros: membrosDetalhe
                },
                listaClans
            });
        } else if (acao === 'clan_mural') {
            if (!p.clan || !clans[p.clan]) return;
            const c = clans[p.clan];
            if (c.lider !== p.nome && !(c.subchefes || []).includes(p.nome)) {
                return socket.emit('msg', { texto: 'Apenas Chefe ou Subchefe podem editar o mural!', cor: '#ff3b5c' });
            }
            const novoMural = partes.slice(1).join(" ").trim().slice(0, 90);
            if (!novoMural) return;
            c.mural = novoMural;
            salvarBanco();
            socket.emit('msg', { texto: `[CLÃ] Mural atualizado: "${novoMural}"`, cor: '#1aff5c' });
        } else if (acao === 'clan_cargo') {
            if (!p.clan || !clans[p.clan]) return;
            const c = clans[p.clan];
            if (c.lider !== p.nome) return socket.emit('msg', { texto: 'Apenas o Chefe do Clã pode alterar patentes!', cor: '#ff3b5c' });
            const alvoM = partes[1];
            const novoCargo = partes[2];
            if (!alvoM || alvoM === p.nome || !(c.membros || []).includes(alvoM)) return;
            c.subchefes = (c.subchefes || []).filter(x => x !== alvoM);
            c.gerentes = (c.gerentes || []).filter(x => x !== alvoM);
            if (novoCargo === "lider") { c.lider = alvoM; salvarBanco(); return socket.emit("msg", { texto: `[CLÃ] Liderança transferida para ${alvoM}!`, cor: "#ffe033" }); }
            if (novoCargo === "subchefe") c.subchefes.push(alvoM);
            else if (novoCargo === "encarregado") c.gerentes.push(alvoM);
            else if (novoCargo === "expulsar") {
                c.membros = c.membros.filter(x => x !== alvoM);
                if (bancoDados[alvoM]) bancoDados[alvoM].clan = null;
                salvarBanco();
                socket.emit('msg', { texto: `[CLÃ] ${alvoM} foi removido da organização.`, cor: '#ff3b5c' });
                return;
            }
            salvarBanco();
            socket.emit('msg', { texto: `[CLÃ] Patente de ${alvoM} atualizada para ${novoCargo.toUpperCase()}!`, cor: '#1aff5c' });
        } else if (acao === 'criar_clan') {
            if (p.clan) return socket.emit('msg', { texto: 'Você já pertence a um clã.', cor: '#ff3b5c' });
            const tag = (partes[1] || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
            const nomeClan = partes.slice(2).join(' ').slice(0, 20);
            if (!tag || !nomeClan) return socket.emit('msg', { texto: 'Use: criar_clan [TAG até 4 letras] [Nome]', cor: '#ff3b5c' });
            if (clans[tag]) return socket.emit('msg', { texto: 'TAG já existe!', cor: '#ff3b5c' });
            if (p.dinheiro < CUSTO_CRIAR_CLAN) return socket.emit('msg', { texto: `Precisa de ${CUSTO_CRIAR_CLAN} GC.`, cor: '#ff3b5c' });

            p.dinheiro -= CUSTO_CRIAR_CLAN; p.clan = tag;
            clans[tag] = { tag, nome: nomeClan, lider: p.nome, gerentes: [], nivel: 1, cofre: 0, membros: [p.nome] };
            salvarBanco(); atualizarHud(socket);
            io.emit('msg', { texto: `[NOVO CLÃ] ${p.nome} fundou [${tag}] ${nomeClan}!`, cor: '#ffe033' });
        } else if (acao === 'clan') {
            if (!p.clan) {
                const lista = Object.values(clans);
                socket.emit('msg', { texto: `--- CLÃS DISPONÍVEIS (Criar: ${CUSTO_CRIAR_CLAN} GC) ---`, cor: '#ffe033' });
                if (!lista.length) socket.emit('msg', 'Nenhum clã fundado. Use: criar_clan [TAG] [Nome]');
                else lista.forEach(c => socket.emit('msg', `[CLÃ-TAG:${c.tag}] ${c.nome} | Nv.${c.nivel} | Membros: ${c.membros.length} | Líder: ${c.lider}`));
            } else {
                const c = clans[p.clan];
                const gers = (c.gerentes || []).length ? c.gerentes.join(', ') : 'Nenhum';
                socket.emit('msg', { texto: `=== CLÃ [${c.tag}] ${c.nome} ===`, cor: '#ffe033' }); if (c.mural) socket.emit('msg', { texto: `[MURAL]: ${c.mural}`, cor: '#29f6ff' });
                if (c.mural) socket.emit('msg', { texto: `[MURAL]: ${c.mural}`, cor: '#29f6ff' }); socket.emit('msg', `Líder: ${c.lider} | Gerentes: ${gers} | Reputação: ${c.rep || 0}`);
                socket.emit('msg', `Nível: Nv.${c.nivel} (+${c.nivel * 10}% GC) | Cofre: ${c.cofre} GC (Up: ${c.nivel * 1500} GC)`);
                socket.emit('msg', `Membros (${c.membros.length}): ${c.membros.join(', ')}`);
            }
        }
        else if (acao === 'entrar_clan') {
            if (p.clan) return socket.emit('msg', { texto: 'Você já pertence a um clã.', cor: '#ff3b5c' });
            const tag = (partes[1] || '').toUpperCase();
            const c = clans[tag];
            if (!c) return socket.emit('msg', { texto: 'Clã não encontrado.', cor: '#ff3b5c' });
            if (!c.pendentes) c.pendentes = [];
            if (c.pendentes.includes(p.nome)) return socket.emit('msg', { texto: 'Solicitação já enviada. Aguarde aprovação do Líder ou Gerente!', cor: '#ffe033' });
            c.pendentes.push(p.nome);
            socket.emit('msg', { texto: `[SOLICITAÇÃO ENVIADA] Pedido enviado para [${tag}] ${c.nome}. Aguarde aprovação!`, cor: '#29f6ff' });
            const chefes = [c.lider, ...(c.gerentes || [])];
            chefes.forEach(chefe => notificarJogador(chefe, `[RECRUTAMENTO ${tag}] ${p.nome} (Nv.${p.nivel}) pediu para entrar! [ACEITAR:${p.nome}] [RECUSAR:${p.nome}]`, '#ffe033'));
            salvarBanco();
        } else if (acao === 'pedidos_clan') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const c = clans[p.clan];
            if (!["chefe", "subchefe", "gerente"].includes(getCargoClan(c, p.nome))) return socket.emit('msg', { texto: 'Sem permissão.', cor: '#ff3b5c' });
            const pend = c.pendentes || [];
            if (!pend.length) return socket.emit('msg', { texto: 'Nenhuma solicitação pendente.', cor: '#888' });
            socket.emit('msg', { texto: `--- PENDENTES [${c.tag}] ---`, cor: '#ffe033' });
            pend.forEach(cand => socket.emit('msg', `Candidato: ${cand} [ACEITAR:${cand}] [RECUSAR:${cand}]`));
        } else if (acao === 'aceitar_clan') {
            if (!p.clan) return;
            const c = clans[p.clan];
            if (!["chefe", "subchefe", "gerente"].includes(getCargoClan(c, p.nome))) return socket.emit('msg', { texto: 'Sem permissão.', cor: '#ff3b5c' });
            const cand = partes[1];
            if (!cand || !(c.pendentes || []).includes(cand)) return socket.emit('msg', { texto: 'Pedido não encontrado.', cor: '#ff3b5c' });
            c.pendentes = c.pendentes.filter(x => x !== cand);
            if (!bancoDados[cand] || bancoDados[cand].clan) return socket.emit('msg', { texto: 'Jogador indisponível.', cor: '#ff3b5c' });
            bancoDados[cand].clan = c.tag;
            if (!c.membros.includes(cand)) c.membros.push(cand);
            notificarJogador(cand, `[GANGUE] Seu pedido foi APROVADO! Você agora faz parte de [${c.tag}] ${c.nome}!`, '#1aff5c');
            salvarBanco();
            atualizarHud(socket); io.emit('msg', { texto: `[GANGUE] ${cand} ingressou como NOVATO em [${c.tag}] ${c.nome}!`, cor: '#1aff5c' });
        } else if (acao === 'recusar_clan') {
            if (!p.clan) return;
            const c = clans[p.clan];
            if (!["chefe", "subchefe", "gerente"].includes(getCargoClan(c, p.nome))) return;
            const cand = partes[1];
            c.pendentes = (c.pendentes || []).filter(x => x !== cand);
            notificarJogador(cand, `[GANGUE] Sua solicitação para [${c.tag}] foi recusada.`, '#ff3b5c');
            salvarBanco();
            socket.emit('msg', { texto: `Pedido de ${cand} recusado.`, cor: '#ff3b5c' });
        } else if (acao === 'membros_clan') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const c = clans[p.clan];
            const isLider = c.lider === p.nome, isGer = (c.gerentes || []).includes(p.nome);
            const onSet = new Set(Object.values(online));
            socket.emit('msg', { texto: `=== MEMBROS DE [${c.tag}] ${c.nome} (Total: ${c.membros.length}) ===`, cor: '#ffe033' });
            c.membros.forEach(m => {
                const st = onSet.has(m) ? "[ONLINE]" : "[OFFLINE]";
                const cargo = getCargoClan(c, m).toUpperCase();
                let btns = "";
                if (m !== c.lider && m !== p.nome) {
                    if (isLider) btns += ` [CARGO:${m}]`;
                    if (isLider || isGer) btns += ` [EXPULSAR:${m}]`;
                }
                socket.emit('msg', `${st} ${m} (${cargo})${btns}`);
            });
        } else if (acao === 'sacar_clan') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const c = clans[p.clan];
            const isLider = ["chefe", "subchefe"].includes(getCargoClan(c, p.nome)), isGer = getCargoClan(c, p.nome) === "gerente";
            if (!isLider && !isGer) return socket.emit('msg', { texto: 'Apenas Líder ou Gerente pode sacar do cofre.', cor: '#ff3b5c' });
            const val = parseInt(partes[1]);
            if (isNaN(val) || val <= 0) return socket.emit('msg', { texto: `Use: sacar_clan [GC] (Cofre: ${c.cofre} GC | Limite Gerente: 5.000 GC/dia)`, cor: '#ffe033' });
            if (c.cofre < val) return socket.emit('msg', { texto: `Cofre insuficiente! Saldo: ${c.cofre} GC.`, cor: '#ff3b5c' });
            if (isGer) {
                const hoje = new Date().toISOString().slice(0, 10);
                if (!c.saquesGer) c.saquesGer = {};
                const usado = (c.saquesGer[p.nome] && c.saquesGer[p.nome].data === hoje) ? c.saquesGer[p.nome].total : 0;
                if (usado + val > 5000) return socket.emit('msg', { texto: `[LIMITE DIÁRIO] Gerente pode retirar no máximo 5.000 GC/dia (Restante hoje: ${5000 - usado} GC).`, cor: '#ff3b5c' });
                c.saquesGer[p.nome] = { data: hoje, total: usado + val };
            }
            c.cofre -= val; p.dinheiro += val; regHistClan(c, `-${val} GC sacado por ${p.nome} (${isGer ? "GERENTE" : "CHEFE"})`); if (isGer) notificarJogador(c.lider, `[ALERTA COFRE ${c.tag}] O Gerente ${p.nome} sacou ${val} GC do cofre!`, "#ff3b5c"); salvarBanco(); atualizarHud(socket);
            socket.emit('msg', { texto: `[COFRE] Sacou ${val} GC do cofre de [${c.tag}]! (Cofre restante: ${c.cofre} GC)`, cor: '#1aff5c' });
        } else if (acao === 'doar_membro') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const c = clans[p.clan];
            const isLider = c.lider === p.nome, isGer = (c.gerentes || []).includes(p.nome);
            if (!isLider && !isGer) return socket.emit('msg', { texto: 'Apenas Líder ou Gerente envia GC do cofre.', cor: '#ff3b5c' });
            const alvo = partes[1], val = parseInt(partes[2]);
            if (!alvo || isNaN(val) || val <= 0) return socket.emit('msg', { texto: `Use: doar_membro NickDoMembro GC (Cofre: ${c.cofre} GC)`, cor: '#ffe033' });
            if (!c.membros.includes(alvo) || !bancoDados[alvo]) return socket.emit('msg', { texto: 'Este jogador não é membro do seu clã.', cor: '#ff3b5c' });
            if (c.cofre < val) return socket.emit('msg', { texto: `Cofre insuficiente (${c.cofre} GC).`, cor: '#ff3b5c' });
            if (isGer) {
                const hoje = new Date().toISOString().slice(0, 10);
                if (!c.saquesGer) c.saquesGer = {};
                const usado = (c.saquesGer[p.nome] && c.saquesGer[p.nome].data === hoje) ? c.saquesGer[p.nome].total : 0;
                if (usado + val > 5000) return socket.emit('msg', { texto: `[LIMITE DIÁRIO] Gerente só pode movimentar 5.000 GC/dia do cofre (Restante: ${5000 - usado} GC).`, cor: '#ff3b5c' });
                c.saquesGer[p.nome] = { data: hoje, total: usado + val };
            }
            c.cofre -= val; bancoDados[alvo].dinheiro += val; regHistClan(c, `-${val} GC enviado p/ ${alvo} por ${p.nome}`); if (isGer) notificarJogador(c.lider, `[ALERTA COFRE ${c.tag}] O Gerente ${p.nome} transferiu ${val} GC do cofre para ${alvo}!`, "#ffe033");
            notificarJogador(alvo, `[COFRE ${c.tag}] ${p.nome} enviou ${val} GC do cofre do clã para você!`, '#1aff5c');
            salvarBanco();
            socket.emit('msg', { texto: `[+] Enviado ${val} GC do cofre para o membro ${alvo}!`, cor: '#1aff5c' });
        } else if (acao === 'mural_clan') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const c = clans[p.clan];
            if (!["chefe", "subchefe", "gerente"].includes(getCargoClan(c, p.nome))) return socket.emit('msg', { texto: 'Apenas Líder ou Gerente edita o mural.', cor: '#ff3b5c' });
            const txt = partes.slice(1).join(' ').slice(0, 80);
            if (!txt) return socket.emit('msg', { texto: 'Use: mural_clan Texto do aviso para os membros', cor: '#ff3b5c' });
            c.mural = txt; salvarBanco();
            socket.emit('msg', { texto: `[MURAL DO CLÃ FIXADO]: "${c.mural}"`, cor: '#ffe033' });
        } else if (acao === 'top_clans') {
            const lista = Object.values(clans).sort((a, b) => (b.rep || 0) - (a.rep || 0) || b.nivel - a.nivel);
            socket.emit('msg', { texto: '--- RANKING DE GANGUES / CLÃS ---', cor: '#ffe033' });
            if (!lista.length) socket.emit('msg', 'Nenhuma gangue criada ainda.');
            else lista.forEach((c, i) => socket.emit('msg', `#${i+1} [${c.tag}] ${c.nome} | Nv.${c.nivel} | Rep: ${c.rep || 0} | Membros: ${c.membros.length}`));
        } else if (acao === 'atacar_clan') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const c = clans[p.clan];
            if (!["chefe", "subchefe", "gerente"].includes(getCargoClan(c, p.nome))) return socket.emit('msg', { texto: 'Apenas Líder ou Gerente inicia guerra.', cor: '#ff3b5c' });
            const alvoTag = (partes[1] || '').toUpperCase();
            const rival = clans[alvoTag];
            if (!rival || alvoTag === c.tag) return socket.emit('msg', { texto: 'Gangue rival inválida.', cor: '#ff3b5c' });
            if (c.cofre < 500) return socket.emit('msg', { texto: 'Cofre precisa de 500 GC para ataque DDoS!', cor: '#ff3b5c' });
            c.cofre -= 500;
            const atk = (c.nivel * 10) + (c.membros.length * 5) + Math.floor(Math.random() * 20);
            const def = (rival.nivel * 10) + (rival.membros.length * 5) + Math.floor(Math.random() * 20);
            if (atk > def) {
                const saque = Math.floor(rival.cofre * 0.25);
                rival.cofre -= saque; c.cofre += saque; c.rep = (c.rep || 0) + 50;
                io.emit('msg', { texto: `[GUERRA] [${c.tag}] invadiu [${rival.tag}] e saqueou ${saque} GC (+50 Rep)!`, cor: '#ff3b5c' });
            } else {
                rival.rep = (rival.rep || 0) + 25;
                io.emit('msg', { texto: `[GUERRA] [${rival.tag}] repeliu o ataque de [${c.tag}]!`, cor: '#29f6ff' });
            }
            salvarBanco();
        } else if (acao === 'doar_clan') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const val = parseInt(partes[1]);
            if (isNaN(val) || val <= 0 || p.dinheiro < val) return socket.emit('msg', { texto: 'Use: doar_clan [GC]', cor: '#ff3b5c' });
            p.dinheiro -= val; clans[p.clan].cofre += val; if (!clans[p.clan].doacoes) clans[p.clan].doacoes = {}; clans[p.clan].doacoes[p.nome] = (clans[p.clan].doacoes[p.nome] || 0) + val; regHistClan(clans[p.clan], `+${val} GC doado por ${p.nome}`);
            salvarBanco(); atualizarHud(socket);
            socket.emit('msg', { texto: `[+] Doou ${val} GC para [${p.clan}]! Cofre: ${clans[p.clan].cofre} GC`, cor: '#ffe033' });
            } else if (acao === 'sacar_clan') {
      if (!p.clan || !clans[p.clan]) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
      const c = clans[p.clan];
      if (!["chefe", "subchefe"].includes(getCargoClan(c, p.nome))) {
        return socket.emit('msg', { texto: 'Apenas Chefe ou Subchefe pode sacar.', cor: '#ff3b5c' });
      }
      const val = parseInt(partes[1]);
      if (isNaN(val) || val <= 0) return socket.emit('msg', { texto: 'Digite um valor válido.', cor: '#ff3b5c' });
      if ((c.cofre || 0) < val) return socket.emit('msg', { texto: 'Saldo insuficiente no cofre.', cor: '#ff3b5c' });
      c.cofre -= val;
      p.dinheiro = (p.dinheiro || 0) + val;
      regHistClan(c, `💸 ${p.nome} sacou ${val} GC do cofre`);
      salvarBanco();
      atualizarHud(socket);
      return socket.emit('msg', { texto: `💸 Sacou ${val} GC do cofre da gangue!`, cor: '#2dff75' });

    } else if (acao === 'transferir_clan') {
      if (!p.clan || !clans[p.clan]) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
      const c = clans[p.clan];
      if (!["chefe", "subchefe"].includes(getCargoClan(c, p.nome))) {
        return socket.emit('msg', { texto: 'Apenas Chefe ou Subchefe pode transferir.', cor: '#ff3b5c' });
      }
      const destNick = partes[1];
      const val = parseInt(partes[2]);
      if (!destNick || isNaN(val) || val <= 0) return socket.emit('msg', { texto: 'Informe Nick e Valor.', cor: '#ff3b5c' });
      if ((c.cofre || 0) < val) return socket.emit('msg', { texto: `Cofre não possui ${val} GC.`, cor: '#ff3b5c' });
      const alvoKey = Object.keys(bancoDados).find(k => k.toLowerCase() === destNick.toLowerCase());
      if (!alvoKey) return socket.emit('msg', { texto: `Jogador "${destNick}" não encontrado.`, cor: '#ff3b5c' });
      const alvo = bancoDados[alvoKey];
      c.cofre -= val;
      alvo.dinheiro = (alvo.dinheiro || 0) + val;
      if (!Array.isArray(alvo.notifs)) alvo.notifs = [];
      alvo.notifs.push({
        id: "em_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        remetente: `COFRE [${c.tag}] ${c.nome}`,
        assunto: `💰 Transferência Recebida: +${val} GC`,
        texto: `A organização [${c.tag}] ${c.nome} (por ${p.nome}) transferiu ${val} GC do cofre da gangue para sua conta.`,
        cor: "#2dff75",
        lida: false,
        hora: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
      });
      regHistClan(c, `🏦 ${p.nome} transferiu ${val} GC para ${alvo.nome}`);
      salvarBanco();
      atualizarHud(socket);
      return socket.emit('msg', { texto: `🏦 Transferido ${val} GC do cofre para ${alvo.nome}!`, cor: '#2dff75' });

    } else if (acao === 'upar_clan') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const c = clans[p.clan];
            if (!["chefe", "subchefe", "gerente"].includes(getCargoClan(c, p.nome))) return socket.emit('msg', { texto: 'Apenas Líder ou Gerente pode evoluir.', cor: '#ff3b5c' });
            const custo = c.nivel * 1500;
            if (c.cofre < custo) return socket.emit('msg', { texto: `Cofre precisa de ${custo} GC.`, cor: '#ff3b5c' });
            c.cofre -= custo; c.nivel++; salvarBanco();
            io.emit('msg', { texto: `[CLÃ UP] [${c.tag}] ${c.nome} subiu para Nv.${c.nivel}!`, cor: '#ffe033' });
                } else if (acao === 'cargo_clan' || acao === 'promover_clan') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const c = clans[p.clan];
            const meuCargo = getCargoClan(c, p.nome);
            if (!["chefe", "subchefe", "gerente"].includes(meuCargo)) return socket.emit('msg', { texto: 'Sem permissão para alterar cargos.', cor: '#ff3b5c' });
            const alvo = partes[1], novoCargo = (partes[2] || "").toLowerCase();
            if (!alvo || !c.membros.includes(alvo) || alvo === c.lider || alvo === p.nome) return socket.emit('msg', { texto: 'Membro inválido.', cor: '#ff3b5c' });
            if (!["novato", "membro", "veterano", "gerente", "subchefe"].includes(novoCargo)) return socket.emit('msg', { texto: 'Cargo inválido.', cor: '#ff3b5c' });
            if (meuCargo !== "chefe" && ["gerente", "subchefe"].includes(novoCargo)) return socket.emit('msg', { texto: 'Apenas o CHEFE pode nomear Sub-Chefes ou Gerentes.', cor: '#ff3b5c' });

            c.subchefes = (c.subchefes || []).filter(x => x !== alvo);
            c.gerentes = (c.gerentes || []).filter(x => x !== alvo);
            c.veteranos = (c.veteranos || []).filter(x => x !== alvo);
            c.membrosOficiais = (c.membrosOficiais || []).filter(x => x !== alvo);
            if (novoCargo === "subchefe") c.subchefes.push(alvo);
            else if (novoCargo === "gerente") c.gerentes.push(alvo);
            else if (novoCargo === "veterano") c.veteranos.push(alvo);
            else if (novoCargo === "membro") c.membrosOficiais.push(alvo);

            notificarJogador(alvo, `[HIERARQUIA ${c.tag}] Seu cargo foi alterado para ${novoCargo.toUpperCase()} por ${p.nome}!`, '#ffe033');
            salvarBanco(); atualizarHud(socket);
            socket.emit('msg', { texto: `[+] ${alvo} agora é ${novoCargo.toUpperCase()} em [${c.tag}]!`, cor: '#1aff5c' });
        } else if (acao === 'expulsar_clan') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const c = clans[p.clan];
            if (!["chefe", "subchefe", "gerente"].includes(getCargoClan(c, p.nome))) return socket.emit('msg', { texto: 'Apenas Líder ou Gerente pode expulsar.', cor: '#ff3b5c' });
            const alvo = partes[1];
            if (!c.membros.includes(alvo) || alvo === c.lider || alvo === p.nome) return socket.emit('msg', { texto: 'Não pode expulsar este jogador.', cor: '#ff3b5c' });
            c.membros = c.membros.filter(m => m !== alvo);
            c.gerentes = (c.gerentes || []).filter(g => g !== alvo);
            if (bancoDados[alvo]) bancoDados[alvo].clan = null;
            salvarBanco();
            socket.emit('msg', { texto: `${alvo} foi expulso do clã.`, cor: '#ff3b5c' });
        } else if (acao === 'cc') {
            if (!p.clan || !clans[p.clan]) return socket.emit('msg', { texto: 'Você não está em um clã!', cor: '#ff3b5c' });
            const textoChat = partes.slice(1).join(" ").trim().slice(0, 140);
            if (!textoChat) return;
            const c = clans[p.clan];
            if (!Array.isArray(c.chatHistorico)) c.chatHistorico = [];
            const msgObj = {
                autor: p.nome,
                texto: textoChat,
                hora: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
            };
            c.chatHistorico.push(msgObj);
            if (c.chatHistorico.length > 40) c.chatHistorico.shift();
            salvarBanco();
            (c.membros || []).forEach(nickM => {
                const sid = Object.keys(online).find(id => online[id] === nickM);
                if (sid) {
                    const sm = io.sockets.sockets.get(sid);
                    if (sm) {
                        sm.emit('clan_chat_nova', { tag: c.tag, msg: msgObj, chatHistorico: c.chatHistorico });
                        if (nickM !== p.nome) {
                            sm.emit('msg', { texto: `💬 [CHAT ${c.tag}] ${p.nome}: ${textoChat}`, cor: '#38f2ff' });
                        }
                    }
                }
            });
            return;
        } else if (acao === 'cofre_pagar') {
            if (!p.clan || !clans[p.clan]) return;
            const c = clans[p.clan];
            if (c.lider !== p.nome && !(c.subchefes || []).includes(p.nome)) {
                return socket.emit('msg', { texto: 'Apenas Chefe ou Subchefe podem pagar membros pelo Cofre!', cor: '#ff3b5c' });
            }
            const destino = partes[1];
            const valor = Math.floor(Number(partes[2]) || 0);
            if (!destino || valor <= 0 || !(c.membros || []).includes(destino) || !bancoDados[destino]) {
                return socket.emit('msg', { texto: 'Membro ou valor inválido!', cor: '#ff3b5c' });
            }
            if ((c.cofre || 0) < valor) {
                return socket.emit('msg', { texto: `Saldo insuficiente no Cofre da Gangue (${c.cofre || 0} GC)!`, cor: '#ff3b5c' });
            }
            c.cofre -= valor;
            bancoDados[destino].dinheiro = (bancoDados[destino].dinheiro || 0) + valor;
            salvarBanco();
            socket.emit('msg', { texto: `[COFRE] Transferido ${valor} GC do Cofre da Gangue para ${destino}!`, cor: '#1aff5c' });
            const sidDest = Object.keys(online).find(id => online[id] === destino);
            if (sidDest) {
                const sd = io.sockets.sockets.get(sidDest);
                if (sd) { sd.emit('msg', { texto: `💰 [COFRE ${c.tag}] Você recebeu +${valor} GC do Cofre da Gangue!`, cor: '#ffe033' }); atualizarHud(sd); }
            }
            return;
        } else if (acao === 'cc_antigo_ignorar') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const txt = partes.slice(1).join(' ').slice(0, 140);
            if (!txt) return;
            const c = clans[p.clan];
            if (!c.chatLog) c.chatLog = [];
            const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
            const msgObj = { autor: p.nome, cargo: getCargoClan(c, p.nome), texto: txt, hora };
            c.chatLog.push(msgObj);
            if (c.chatLog.length > 40) c.chatLog.shift();
            salvarBanco();
            Object.entries(online).forEach(([sId, n]) => {
                if (bancoDados[n] && bancoDados[n].clan === p.clan) {
                    const mSock = io.sockets.sockets.get(sId);
                    if (mSock) {
                        mSock.emit('clan_chat', msgObj);
                    }
                }
            });
        } else if (acao === 'sair_clan') {
            if (!p.clan) return socket.emit('msg', { texto: 'Você não tem clã.', cor: '#ff3b5c' });
            const tag = p.clan, c = clans[tag];
            c.membros = c.membros.filter(m => m !== p.nome);
            c.gerentes = (c.gerentes || []).filter(g => g !== p.nome);
            p.clan = null;
            if (c.membros.length === 0) delete clans[tag];
            else if (c.lider === p.nome) c.lider = c.membros[0];
            salvarBanco(); atualizarHud(socket);
            socket.emit('msg', { texto: `Saiu do clã [${tag}].`, cor: '#ff3b5c' });
        } else if (acao.startsWith('admin_')) {
      if (!adminV10.autorizado(socket, online, bancoDados)) {
          return socket.emit('msg', {
              texto: '[ADMIN V10] Desbloqueie o Painel Supremo para continuar.',
              cor: '#ff3b5c'
          });
      }
      const ehDono = (p.nome && p.nome.toLowerCase() === 'dom') || p.id === 1;
      if (!ehDono) return socket.emit("msg", { texto: "[ACESSO NEGADO] Comando exclusivo do Administrador.", cor: "#ff3b5c" });

      if (acao === 'admin_gc') {
        const alvo = buscarJogador(partes[1]);
        const val = parseInt(partes[2]);
        if (!alvo || isNaN(val)) return socket.emit("msg", { texto: "Uso: admin_gc <nick> <valor>", cor: "#ffe033" });
        alvo.dinheiro = Math.max(0, (alvo.dinheiro || 0) + val);
        salvarBanco();
        const sid = Object.keys(online).find(id => online[id] === alvo.nome);
        if (sid && io.sockets.sockets.get(sid)) atualizarHud(io.sockets.sockets.get(sid));
        return socket.emit("msg", { texto: `[ADMIN] ${val >= 0 ? '+' : ''}${val} GC aplicados em ${alvo.nome} (Saldo: ${alvo.dinheiro} GC).`, cor: "#1aff5c" });
      }
      if (acao === 'admin_nivel') {
        const alvo = buscarJogador(partes[1]);
        const nv = parseInt(partes[2]);
        if (!alvo || isNaN(nv) || nv < 1) return socket.emit("msg", { texto: "Uso: admin_nivel <nick> <nivel>", cor: "#ffe033" });
        alvo.nivel = nv;
        salvarBanco();
        const sid = Object.keys(online).find(id => online[id] === alvo.nome);
        if (sid && io.sockets.sockets.get(sid)) atualizarHud(io.sockets.sockets.get(sid));
        return socket.emit("msg", { texto: `[ADMIN] Nível de ${alvo.nome} alterado para Nv.${nv}.`, cor: "#1aff5c" });
      }
      if (acao === 'admin_vip') {
        const alvo = buscarJogador(partes[1]);
        const dias = parseInt(partes[2]) || 30;
        if (!alvo) return socket.emit("msg", { texto: "Uso: admin_vip <nick> <dias>", cor: "#ffe033" });
        alvo.vipAte = Math.max(Date.now(), alvo.vipAte || 0) + (dias * 86400000);
        salvarBanco();
        const sid = Object.keys(online).find(id => online[id] === alvo.nome);
        if (sid && io.sockets.sockets.get(sid)) atualizarHud(io.sockets.sockets.get(sid));
        return socket.emit("msg", { texto: `[ADMIN] +${dias} dias de VIP ativados para ${alvo.nome}!`, cor: "#ffe033" });
      }
      if (acao === 'admin_zerar') {
        p.rastreamento = 0; p.pvpCooldownAte = 0;
        salvarBanco(); atualizarHud(socket);
        return socket.emit("msg", { texto: "[ADMIN] Rastreamento zerado (0%) e cooldowns limpos!", cor: "#29f6ff" });
      }
      if (acao === 'admin_anuncio') {
        const txt = partes.slice(1).join(" ").trim();
        if (!txt) return socket.emit("msg", { texto: "Uso: admin_anuncio <mensagem>", cor: "#ffe033" });
        io.emit("msg", { texto: `📢 [ADMINISTRAÇÃO]: ${txt}`, cor: "#ffe033" });
        return;
      }
      if (acao === 'admin_ban' || acao === 'admin_desban') {
        const alvo = buscarJogador(partes[1]);
        if (!alvo || alvo.nome.toLowerCase() === 'dom') return socket.emit("msg", { texto: "Jogador inválido.", cor: "#ff3b5c" });
        alvo.banido = (acao === 'admin_ban');
        salvarBanco();
        const sid = Object.keys(online).find(id => online[id] === alvo.nome);
        if (alvo.banido && sid && io.sockets.sockets.get(sid)) {
          io.sockets.sockets.get(sid).emit("msg", { texto: "[BANIDO] Sua conta foi suspensa pela Administração.", cor: "#ff3b5c" });
          io.sockets.sockets.get(sid).disconnect(true);
        }
        return socket.emit("msg", { texto: `[ADMIN] ${alvo.nome} foi ${alvo.banido ? 'BANIDO' : 'DESBANIDO'}.`, cor: "#ff3b5c" });
      }
      if (acao === 'admin_hardware') {
        const alvo = buscarJogador(partes[1]);
        const nv = Math.max(1, parseInt(partes[2]) || 10);
        if (!alvo) return socket.emit("msg", { texto: "Uso: admin_hardware <nick> <nivel>", cor: "#ffe033" });
        alvo.cpu = nv; alvo.firewall = nv; alvo.vpn = nv; alvo.bruteforce = nv; alvo.ram = nv; alvo.gpu = nv;
        salvarBanco();
        const sid = Object.keys(online).find(id => online[id] === alvo.nome);
        if (sid && io.sockets.sockets.get(sid)) atualizarHud(io.sockets.sockets.get(sid));
        return socket.emit("msg", { texto: `[ADMIN] Todos os hardwares de ${alvo.nome} definidos para Nv.${nv}!`, cor: "#1aff5c" });
      }
      if (acao === 'admin_botnet') {
        const alvo = buscarJogador(partes[1]);
        const qtd = Math.max(0, parseInt(partes[2]) || 10);
        if (!alvo) return socket.emit("msg", { texto: "Uso: admin_botnet <nick> <qtd>", cor: "#ffe033" });
        alvo.botnet = (alvo.botnet || 0) + qtd;
        salvarBanco();
        const sid = Object.keys(online).find(id => online[id] === alvo.nome);
        if (sid && io.sockets.sockets.get(sid)) atualizarHud(io.sockets.sockets.get(sid));
        return socket.emit("msg", { texto: `[ADMIN] +${qtd} Mineradores Botnet adicionados para ${alvo.nome}!`, cor: "#1aff5c" });
      }
      if (acao === 'admin_clan_gc') {
        const tag = (partes[1] || "").toUpperCase();
        const val = parseInt(partes[2]);
        if (!clans[tag] || isNaN(val)) return socket.emit("msg", { texto: "Uso: admin_clan_gc <TAG> <valor>", cor: "#ffe033" });
        clans[tag].cofre = Math.max(0, (clans[tag].cofre || 0) + val);
        salvarBanco();
        return socket.emit("msg", { texto: `[ADMIN] Cofre de [${tag}] atualizado: ${clans[tag].cofre} GC.`, cor: "#ffe033" });
      }
      if (acao === 'admin_inspecionar') {
        const alvo = buscarJogador(partes[1]);
        if (!alvo) return socket.emit("msg", { texto: "Jogador não encontrado.", cor: "#ff3b5c" });
        return socket.emit("msg", { texto: `[INFO ${alvo.nome}] Nv.${alvo.nivel||1} | Carteira: ${alvo.dinheiro||0} GC | Cofre: ${alvo.bancoCofre||0} GC | CPU/FW: ${alvo.cpu||1}/${alvo.firewall||1} | Clã: ${alvo.clan||'Nenhum'} | Gmail: ${alvo.gmail||'Não vinculado'}`, cor: "#29f6ff" });
      }
      if (acao === 'admin_resetar') {
        const alvo = buscarJogador(partes[1]);
        if (!alvo || alvo.nome.toLowerCase() === 'dom') return socket.emit("msg", { texto: "Conta inválida.", cor: "#ff3b5c" });
        alvo.dinheiro = 100; alvo.bancoCofre = 0; alvo.nivel = 1; alvo.xp = 0;
        alvo.cpu = 1; alvo.firewall = 1; alvo.vpn = 0; alvo.bruteforce = 0; alvo.botnet = 0;
        salvarBanco();
        return socket.emit("msg", { texto: `[ADMIN] Conta ${alvo.nome} resetada para o nível inicial.`, cor: "#ff3b5c" });
      }
      if (acao === 'admin_listar_ids') {
        const lista = Object.values(bancoDados)
          .sort((a, b) => (a.id || 9999) - (b.id || 9999))
          .slice(0, 30)
          .map(u => `#${u.id || '?'} ${u.nome} (Nv.${u.nivel || 1})`)
          .join(" | ");
        return socket.emit("msg", { texto: `[CONTAS POR ID]: ${lista || 'Nenhuma'}`, cor: "#ffe033" });
      }
      if (acao === 'admin_godmode') {
        p.rastreamento = 0; p.pvpCooldownAte = 0;
        p.escudoAte = Date.now() + (30 * 86400000);
        p.stealer = Math.max(p.stealer || 0, 20); p.sniffer = Math.max(p.sniffer || 0, 20);
        p.drainer = Math.max(p.drainer || 0, 20); p.autoroot = Math.max(p.autoroot || 0, 20);
        p.bruteforce = Math.max(p.bruteforce || 0, 20); p.cleaner = Math.max(p.cleaner || 0, 20);
        p.decrypt = Math.max(p.decrypt || 0, 20); p.botnet = Math.max(p.botnet || 0, 10); p.rig = Math.max(p.rig || 0, 10);
        salvarBanco(); atualizarHud(socket);
        return socket.emit("msg", { texto: "⚡ [GODMODE ATIVO] Escudo 30d + Rastro 0% + Todos Softwares Nv.20+!", cor: "#ffe033" });
      }
      if (acao === 'admin_cripto') {
        const alvo = buscarJogador(partes[1]);
        const qtd = parseFloat(partes[2]);
        if (!alvo || isNaN(qtd)) return socket.emit("msg", { texto: "Uso: admin_cripto <ID ou nick> <qtd>", cor: "#ffe033" });
        alvo.cripto = Math.max(0, Number(((alvo.cripto || 0) + qtd).toFixed(4)));
        salvarBanco();
        const sid = Object.keys(online).find(id => online[id] === alvo.nome);
        if (sid && io.sockets.sockets.get(sid)) atualizarHud(io.sockets.sockets.get(sid));
        return socket.emit("msg", { texto: `₿ [ADMIN] Carteira Cripto de #${alvo.id} ${alvo.nome}: ${alvo.cripto} BTCG.`, cor: "#ffe033" });
      }
      if (acao === 'admin_softwares') {
        const alvo = buscarJogador(partes[1]);
        const nv = Math.max(1, parseInt(partes[2]) || 15);
        if (!alvo) return socket.emit("msg", { texto: "Uso: admin_softwares <ID ou nick> <nivel>", cor: "#ffe033" });
        alvo.stealer = nv; alvo.sniffer = nv; alvo.drainer = nv; alvo.autoroot = nv;
        alvo.bruteforce = nv; alvo.cleaner = nv; alvo.decrypt = nv;
        salvarBanco();
        const sid = Object.keys(online).find(id => online[id] === alvo.nome);
        if (sid && io.sockets.sockets.get(sid)) atualizarHud(io.sockets.sockets.get(sid));
        return socket.emit("msg", { texto: `[ADMIN] Todos os softwares de #${alvo.id} ${alvo.nome} definidos para Nv.${nv}!`, cor: "#1aff5c" });
      }
      if (acao === 'admin_escudo') {
        const alvo = buscarJogador(partes[1]);
        const hrs = parseInt(partes[2]);
        if (!alvo || isNaN(hrs)) return socket.emit("msg", { texto: "Uso: admin_escudo <ID ou nick> <horas (0=remover)>", cor: "#ffe033" });
        alvo.escudoAte = hrs <= 0 ? 0 : Math.max(Date.now(), alvo.escudoAte || 0) + (hrs * 3600000);
        salvarBanco();
        const sid = Object.keys(online).find(id => online[id] === alvo.nome);
        if (sid && io.sockets.sockets.get(sid)) atualizarHud(io.sockets.sockets.get(sid));
        return socket.emit("msg", { texto: hrs <= 0 ? `[ADMIN] Escudo removido de #${alvo.id} ${alvo.nome}.` : `[ADMIN] +${hrs}h de Escudo ativados para #${alvo.id} ${alvo.nome}!`, cor: "#29f6ff" });
      }
      if (acao === 'admin_xp') {
        const alvo = buscarJogador(partes[1]);
        const xpAdd = parseInt(partes[2]);
        if (!alvo || isNaN(xpAdd) || xpAdd <= 0) return socket.emit("msg", { texto: "Uso: admin_xp <ID ou nick> <xp>", cor: "#ffe033" });
        alvo.xp = (alvo.xp || 0) + xpAdd;
        while (alvo.xp >= (alvo.nivel || 1) * 100) {
          alvo.xp -= (alvo.nivel || 1) * 100;
          alvo.nivel = (alvo.nivel || 1) + 1;
        }
        salvarBanco();
        const sid = Object.keys(online).find(id => online[id] === alvo.nome);
        if (sid && io.sockets.sockets.get(sid)) atualizarHud(io.sockets.sockets.get(sid));
        return socket.emit("msg", { texto: `[ADMIN] +${xpAdd} XP aplicados em #${alvo.id} ${alvo.nome} (Agora Nv.${alvo.nivel}).`, cor: "#1aff5c" });
      }
      if (acao === 'admin_deletar_cla') {
        const tag = (partes[1] || "").toUpperCase();
        if (!clans[tag]) return socket.emit("msg", { texto: "Clã não encontrado.", cor: "#ff3b5c" });
        Object.values(bancoDados).forEach(u => { if (u.clan === tag) { u.clan = null; u.cargoClan = null; } });
        delete clans[tag];
        salvarBanco();
        return socket.emit("msg", { texto: `[ADMIN] Clã [${tag}] dissolvido e membros liberados.`, cor: "#ff3b5c" });
      }
      if (acao === 'admin_teleport_ip') {
        const alvo = buscarJogador(partes[1]);
        if (!alvo) return socket.emit("msg", { texto: "Jogador não encontrado.", cor: "#ff3b5c" });
        return socket.emit("msg", { texto: `[RASTREIO ADMIN] #${alvo.id} ${alvo.nome} | IP Atual: ${alvo.ip || 'Desconhecido'} | FW: Nv.${alvo.firewall || 1} | Carteira: ${alvo.dinheiro || 0} GC`, cor: "#29f6ff" });
      }
      if (acao === 'admin_mute') {
        const alvo = buscarJogador(partes[1]);
        const mins = parseInt(partes[2]);
        if (!alvo || isNaN(mins)) return socket.emit("msg", { texto: "Uso: admin_mute <ID ou nick> <minutos (0=desmutar)>", cor: "#ffe033" });
        alvo.mutadoAte = mins <= 0 ? 0 : Date.now() + (mins * 60000);
        salvarBanco();
        const sid = Object.keys(online).find(id => online[id] === alvo.nome);
        if (sid && io.sockets.sockets.get(sid)) {
          io.sockets.sockets.get(sid).emit("msg", { texto: mins <= 0 ? "🔊 [ADMIN] Seu chat foi desbloqueado!" : `🔇 [ADMIN] Você foi silenciado no chat por ${mins} minutos.`, cor: "#ff3b5c" });
        }
        return socket.emit("msg", { texto: mins <= 0 ? `🔊 [ADMIN] #${alvo.id} ${alvo.nome} desmutado.` : `🔇 [ADMIN] #${alvo.id} ${alvo.nome} mutado por ${mins} min.`, cor: "#ffe033" });
      }
      if (acao === 'admin_manutencao') {
        const estado = (partes[1] || "").toLowerCase();
        if (estado === "on") modoManutencao = true;
        else if (estado === "off") modoManutencao = false;
        else modoManutencao = !modoManutencao;
        io.emit("msg", { texto: modoManutencao ? "🚧 [MANUTENÇÃO ATIVADA] Novos logins bloqueados pelo Administrador." : "✅ [MANUTENÇÃO ENCERRADA] Servidor liberado para todos!", cor: "#ffe033" });
        return;
      }
      if (acao === 'admin_status') {
        const mb = Math.round(process.memoryUsage().rss / 1024 / 1024);
        return socket.emit("msg", { texto: `[SERVIDOR] Online: ${Object.keys(online).length} | Contas: ${Object.keys(bancoDados).length} | Clãs: ${Object.keys(clans).length} | RAM: ${mb}MB`, cor: "#29f6ff" });
      }
    } else if (acao === 'vincular_gmail') {
      const email = (partes[1] || "").trim().toLowerCase();
      if (!email || !/^[a-z0-9._%+-]+@gmail\.com$/.test(email)) {
        return socket.emit("msg", { texto: "[ERRO] Digite um endereço @gmail.com válido!", cor: "#ff3b5c" });
      }
      if (p.gmail) {
        return socket.emit("msg", { texto: `[GMAIL] Sua conta já está vinculada a ${p.gmail}.`, cor: "#ffe033" });
      }
      const jaUsado = Object.values(bancoDados).some(u => u.gmail && u.gmail.toLowerCase() === email);
      if (jaUsado) {
        return socket.emit("msg", { texto: "[ERRO] Este Gmail já está vinculado a outra conta!", cor: "#ff3b5c" });
      }
      p.gmail = email;
      let premio = 0;
      if (!p.premioGmailRecebido) {
        premio = 5000;
        p.dinheiro = (p.dinheiro || 0) + premio;
        p.premioGmailRecebido = true;
      }
      salvarBanco();
      atualizarHud(socket);
      socket.emit("gmail_vinculado_ok", { gmail: email, premio });
      socket.emit("msg", { texto: `[SEGURANÇA] Gmail ${email} vinculado com sucesso! +${premio} GC de prêmio!`, cor: "#1aff5c" });
    } else if (acao === 'recuperar_gmail') {
      const email = (partes[1] || "").trim().toLowerCase();
      const conta = Object.values(bancoDados).find(u => u.gmail && u.gmail.toLowerCase() === email);
      if (!conta) {
        return socket.emit("recuperacao_resultado", { ok: false, msg: "Nenhuma conta encontrada com esse Gmail." });
      }
      return socket.emit("recuperacao_resultado", { ok: true, usuario: conta.nome, msg: `Conta encontrada! Usuário: ${conta.nome}` });
    } else if (acao === 'chat') {
      if (p.mutadoAte && p.mutadoAte > Date.now()) {
        const minRest = Math.ceil((p.mutadoAte - Date.now()) / 60000);
        return socket.emit("msg", { texto: `🔇 [SILENCIADO] Você está mutado no chat por mais ${minRest} min.`, cor: "#ff3b5c" });
      }
            const txt = partes.slice(1).join(' ');
            const tag = p.clan ? `[${p.clan}] ` : '';
            if (txt) io.emit('msg', { texto: `[DARK-CHAT] ${tag}${p.nome}: ${txt}`, cor: '#ffe033' });
        } else if (acao === 'dados') {
            if (!p.inventario.length) return socket.emit('msg', { texto: 'Sem pacotes de dados roubados.', cor: '#888' });
            socket.emit('msg', { texto: '--- SEUS DADOS (Toque no #ID para vender) ---', cor: '#e099ff' });
            p.inventario.forEach(d => socket.emit('msg', `ID: #${d.id} | ${d.nome} (${d.vitima}) | Base: ${d.valor} GC`));
        } else if (acao === 'vender') {
            const id = parseInt((partes[1] || '').replace('#', '')), preco = parseInt(partes[2]);
            const idx = p.inventario.findIndex(d => d.id === id);
            if (idx === -1 || isNaN(preco) || preco <= 0) return socket.emit('msg', { texto: 'Use: vender [ID] [GC]', cor: '#ff3b5c' });
            const item = p.inventario.splice(idx, 1)[0];
            item.vendedor = p.nome; item.preco = preco;
            mercadoDark.push(item); salvarBanco();
            io.emit('msg', { texto: `[MERCADO DARK] ${p.nome} vende #${item.id} ${item.nome} (${item.vitima}) por ${preco} GC -> comprar_dados ${item.id}`, cor: '#ff55ff' });
        } else if (acao === 'mercado') {
            if (!mercadoDark.length) return socket.emit('msg', { texto: 'Mercado vazio no momento.', cor: '#888' });
            socket.emit('msg', { texto: '--- MERCADO DARK (Toque para comprar) ---', cor: '#ff55ff' });
            mercadoDark.forEach(m => socket.emit('msg', `#${m.id} ${m.nome} (${m.vitima}) | ${m.preco} GC | Vendedor: ${m.vendedor} -> comprar_dados ${m.id}`));
        }
        else if (acao === 'comprar_dados') {
            const id = parseInt((partes[1] || '').replace('#', ''));
            const idx = mercadoDark.findIndex(m => m.id === id);
            if (idx === -1) return socket.emit('msg', { texto: 'Oferta não encontrada.', cor: '#ff3b5c' });
            const oferta = mercadoDark[idx];
            if (oferta.vendedor === p.nome) return socket.emit('msg', { texto: 'Não pode comprar seu próprio dado.', cor: '#ff3b5c' });
            if (p.dinheiro < oferta.preco) return socket.emit('msg', { texto: 'GC insuficiente.', cor: '#ff3b5c' });

            mercadoDark.splice(idx, 1); p.dinheiro -= oferta.preco;
            if (bancoDados[oferta.vendedor]) bancoDados[oferta.vendedor].dinheiro += oferta.preco;

            const multDec = 1.4 + ((p.decrypt || 0) * 0.25); const lucro = Math.floor(oferta.valor * multDec), xp = Math.floor(oferta.valor * 0.25) + 30;
            p.dinheiro += lucro; p.xp += xp;
            verificarNivel(p, socket); salvarBanco(); atualizarHud(socket);

            Object.entries(online).forEach(([sId, n]) => {
                if (n === oferta.vendedor) {
                    const vendSock = io.sockets.sockets.get(sId);
                    if (vendSock) {
                        vendSock.emit('msg', { texto: `[VENDA] ${p.nome} comprou #${oferta.id} por ${oferta.preco} GC!`, cor: '#1aff5c' });
                        atualizarHud(vendSock);
                    }
                }
            });
            socket.emit('msg', { texto: `[SUCESSO] Dado #${oferta.id} revendido por ${lucro} GC (+${xp} XP)!`, cor: '#29f6ff' });
        } else if (acao === 'top') {
            const ranking = Object.values(bancoDados).sort((a, b) => b.nivel - a.nivel || b.dinheiro - a.dinheiro).slice(0, 5);
            socket.emit('msg', { texto: '--- TOP 5 HACKERS ---', cor: '#ffe033' });
            ranking.forEach((r, i) => socket.emit('msg', `#${i+1} ${r.clan ? '['+r.clan+'] ' : ''}${r.nome} | Nv.${r.nivel} | ${r.dinheiro} GC`));
                } else if (acao === 'dar_vip') {
            if (p.id !== 1) return;
            const alvoNick = partes[1], dias = parseInt(partes[2]) || 30;
            const k = Object.keys(bancoDados).find(x => x.toLowerCase() === (alvoNick || "").toLowerCase());
            if (!k) return socket.emit('msg', { texto: 'Jogador não encontrado.', cor: '#ff3b5c' });
            const alvo = bancoDados[k];
            const base = (alvo.vipAte && alvo.vipAte > Date.now()) ? alvo.vipAte : Date.now();
            alvo.vipAte = base + (dias * 24 * 60 * 60 * 1000);
            alvo.temas = ["matrix", "blood", "cyber", "gold"];
            notificarJogador(alvo.nome, `[GHOST PRIME] Seu status VIP (${dias} dias) e todos os Temas foram ATIVADOS!`, '#ffe033');
            salvarBanco();
            socket.emit('msg', { texto: `[ADMIN] VIP de ${dias} dias ativado para ${alvo.nome}!`, cor: '#1aff5c' });
        } else if (acao === 'dar_pacote') {
            if (p.id !== 1) return;
            const alvoNick = partes[1], cod = (partes[2] || "").toLowerCase();
            const k = Object.keys(bancoDados).find(x => x.toLowerCase() === (alvoNick || "").toLowerCase());
            const pacotes = { "1k": 1000, "5k": 5000, "15k": 15000, "25k": 25000, "65k": 65000, "150k": 150000, "300k": 300000 };
            if (!k || !pacotes[cod]) return socket.emit('msg', { texto: 'Use: dar_pacote Nick [5k/15k/25k/65k]', cor: '#ff3b5c' });
            const alvo = bancoDados[k];
            alvo.dinheiro += pacotes[cod];
            if (cod === "15k") alvo.escudoAte = Date.now() + (30 * 60 * 1000);
            if (cod === "25k") alvo.overclockAte = Date.now() + (12 * 60 * 1000);
            if (cod === "65k") alvo.trojans = (alvo.trojans || 0) + 3;
            regExtrato(alvo, "IN", pacotes[cod], `Pacote VIP Loja (${cod.toUpperCase()})`);
            notificarJogador(alvo.nome, `[LOJA VIP] Seu pacote de +${pacotes[cod]} GC foi creditado com sucesso!`, '#ffe033');
            salvarBanco();
            socket.emit('msg', { texto: `[ADMIN] Pacote ${cod.toUpperCase()} entregue para ${alvo.nome}!`, cor: '#1aff5c' });
        } else if (acao === 'tema') {
            const t = (partes[1] || "matrix").toLowerCase();
            const permitidos = p.temas || ["matrix"];
            const isVip = p.vipAte && p.vipAte > Date.now();
            if (!isVip && !permitidos.includes(t)) return socket.emit('msg', { texto: 'Tema exclusivo GHOST PRIME! Assine na 💎 Loja VIP.', cor: '#ffe033' });
            p.temaAtual = t; salvarBanco();
            socket.emit('aplicar_tema', t);
            socket.emit('msg', { texto: `[SISTEMA] Tema visual alterado para: ${t.toUpperCase()}`, cor: '#29f6ff' });
        } else if (acao === 'trojan') {
            if (!p.trojans || p.trojans <= 0) return socket.emit('msg', { texto: 'Você não possui Vírus Trojan. Compre na 🛒 Loja Tech (Aba Tático).', cor: '#ff3b5c' });
            const alvoNick = partes[1];
            if (!alvoNick) return socket.emit('msg', { texto: 'Use: trojan NickDoJogador', cor: '#ff3b5c' });
            const k = Object.keys(bancoDados).find(x => x.toLowerCase() === alvoNick.toLowerCase());
            const alvo = k ? bancoDados[k] : null;
            if (!alvo || alvo.nome === p.nome) return socket.emit('msg', { texto: 'Alvo inválido.', cor: '#ff3b5c' });
            if (p.clan && p.clan === alvo.clan) return socket.emit('msg', { texto: 'Não pode infectar aliado do mesmo clã!', cor: '#ffe033' });
            if (alvo.escudoAte && alvo.escudoAte > Date.now()) return socket.emit('msg', { texto: '[BLOQUEADO] Escudo Fantasma do alvo bloqueou o Trojan!', cor: '#e099ff' });
            p.trojans--;
            const roubo = Math.min(1000, Math.floor(alvo.dinheiro * 0.30));
            alvo.dinheiro -= roubo; p.dinheiro += roubo; p.rastreamento += 15;
            regExtrato(p, "IN", roubo, `Ataque Vírus Trojan em ${alvo.nome}`);
            regExtrato(alvo, "OUT", roubo, `Infectado por Vírus Trojan de ${p.nome}`);
            notificarJogador(alvo.nome, `[VÍRUS TROJAN] ${p.nome} infectou seu sistema remotamente e drenou ${roubo} GC!`, '#ff3b5c');
            salvarBanco(); atualizarHud(socket);
            socket.emit('msg', { texto: `[TROJAN EXECUTADO] Sistema de ${alvo.nome} infectado! Drenado +${roubo} GC (Restam ${p.trojans} trojans).`, cor: '#ff3b5c' });
        } else if (acao === 'depositar_banco') {
            const val = parseInt(partes[1]);
            if (isNaN(val) || val <= 0 || p.dinheiro < val) return socket.emit('msg', { texto: 'Saldo insuficiente na carteira para depositar.', cor: '#ff3b5c' });
            p.dinheiro -= val; p.bancoCofre = (p.bancoCofre || 0) + val;
            regExtrato(p, "IN", val, "Depósito no Cofre Bancário");
            salvarBanco(); atualizarHud(socket);
            socket.emit('msg', { texto: `[GHOST BANK] Depositado ${val} GC no Cofre Protegido!`, cor: '#1aff5c' });
        } else if (acao === 'sacar_banco') {
            const val = parseInt(partes[1]);
            if (isNaN(val) || val <= 0 || (p.bancoCofre || 0) < val) return socket.emit('msg', { texto: 'Saldo insuficiente no Cofre Bancário.', cor: '#ff3b5c' });
            p.bancoCofre -= val; p.dinheiro += val;
            regExtrato(p, "OUT", val, "Saque do Cofre Bancário");
            salvarBanco(); atualizarHud(socket);
            socket.emit('msg', { texto: `[GHOST BANK] Sacado ${val} GC para a carteira!`, cor: '#ffe033' });
        } else if (acao === 'pix') {
            const rawDest = (partes[1] || "").trim();
            const val = parseInt(partes[2]);
            if (!rawDest || isNaN(val)) return socket.emit('msg', { texto: 'Abra o 🏦 GHOST BANK no menu ☰ para transferir.', cor: '#29f6ff' });
            let alvoObj = buscarJogador(rawDest);
            if (!alvoObj || alvoObj.nome === p.nome || val <= 0 || p.dinheiro < val) return socket.emit('msg', { texto: 'Destinatário inválido ou saldo insuficiente na carteira.', cor: '#ff3b5c' });
            p.dinheiro -= val; alvoObj.dinheiro += val;
            regExtrato(p, "OUT", val, `Transferência enviada para ${alvoObj.nome} (#${alvoObj.id})`);
            regExtrato(alvoObj, "IN", val, `Transferência recebida de ${p.nome} (#${p.id})`);
            notificarJogador(alvoObj.nome, `[GHOST BANK] Você recebeu +${val} GC de ${p.nome} (#${p.id})!`, '#1aff5c');
            salvarBanco(); atualizarHud(socket);
            socket.emit('msg', { texto: `[GHOST BANK] Transferido ${val} GC para ${alvoObj.nome} (#${alvoObj.id})!`, cor: '#1aff5c' });
} else if (acao === 'loja') {
            socket.emit('msg', { texto: '=== HARDWARE ===', cor: '#ffe033' });
            socket.emit('msg', `CPU Nv.${p.cpu} (${p.cpu * 150} GC) [BUY:cpu] | Firewall Nv.${p.firewall} (${p.firewall * 150} GC) [BUY:firewall]`);
            socket.emit('msg', `VPN Nv.${p.vpn} (${(p.vpn + 1) * 200} GC) [BUY:vpn] | Mining Rig Nv.${p.rig || 0} (${((p.rig || 0) + 1) * 300} GC) [BUY:rig]`);
            socket.emit('msg', { texto: '=== SOFTWARES & EXPLOITS ===', cor: '#29f6ff' });
            socket.emit('msg', `BruteForce.exe Nv.${p.bruteforce || 0} (${((p.bruteforce || 0) + 1) * 400} GC) [BUY:bruteforce]`);
            socket.emit('msg', `LogCleaner Pro Nv.${p.cleaner || 0} (${((p.cleaner || 0) + 1) * 250} GC) [BUY:cleaner]`);
            socket.emit('msg', `CryptoDecryptor Nv.${p.decrypt || 0} (${((p.decrypt || 0) + 1) * 350} GC) [BUY:decrypt]`);
            socket.emit('msg', { texto: '=== UTILITÁRIOS TÁTICOS ===', cor: '#e099ff' });
            socket.emit('msg', `Escudo Fantasma 30min (350 GC) [BUY:escudo] | Proxy Tor (120 GC) [BUY:proxy]`);
        } else if (acao === 'comprar') {
            const item = (partes[1] || '').toLowerCase();
            const precos = {
                cpu: p.cpu * 220,
                firewall: p.firewall * 220,
                vpn: (p.vpn + 1) * 280,
                rig: ((p.rig || 0) + 1) * 450,
                bruteforce: ((p.bruteforce || 0) + 1) * 600,
                botnet: ((p.botnet || 0) + 1) * 10000,
                stealer: ((p.stealer || 0) + 1) * 1500,
                sniffer: ((p.sniffer || 0) + 1) * 3000,
                drainer: ((p.drainer || 0) + 1) * 5000,
                autoroot: ((p.autoroot || 0) + 1) * 40000,
                cleaner: ((p.cleaner || 0) + 1) * 450,
                decrypt: ((p.decrypt || 0) + 1) * 550,
                ssd: ((p.ssd || 0) + 1) * 420,
                monitor: ((p.monitor || 0) + 1) * 380,
                ram: ((p.ram || 0) + 1) * 480,
                escudo: 600,
                proxy: 150,
                overclock: 500,
                radar: 400,
                trojan: 750
            };
            if (!precos[item]) return socket.emit('msg', { texto: 'Item inválido. Abra a Loja no menu ☰.', cor: '#ff3b5c' });
            if (p.dinheiro < precos[item]) return socket.emit('msg', { texto: `Ghost Coins insuficientes! Custa ${precos[item]} GC.`, cor: '#ff3b5c' });

            p.dinheiro -= precos[item];
            if (item === 'cpu') { p.cpu++; socket.emit('msg', { texto: `[HARDWARE] CPU atualizada para Nv.${p.cpu}!`, cor: '#1aff5c' }); }
            else if (item === 'firewall') { p.firewall++; socket.emit('msg', { texto: `[HARDWARE] Firewall atualizado para Nv.${p.firewall}!`, cor: '#1aff5c' }); }
            else if (item === 'vpn') { p.vpn++; socket.emit('msg', { texto: `[HARDWARE] Placa VPN atualizada para Nv.${p.vpn}!`, cor: '#1aff5c' }); }
            else if (item === 'rig') { p.rig = (p.rig || 0) + 1; socket.emit('msg', { texto: `[HARDWARE] Mining Rig Nv.${p.rig} instalado (+${p.rig * 35} GC por mineração)!`, cor: '#ffe033' }); }
            else if (item === 'bruteforce') { p.bruteforce = (p.bruteforce || 0) + 1; socket.emit('msg', { texto: `[SOFTWARE] BruteForce.exe Nv.${p.bruteforce} (+${p.bruteforce} Poder de Ataque)!`, cor: '#29f6ff' }); }
            else if (item === 'stealer') { p.stealer = (p.stealer || 0) + 1; socket.emit('msg', { texto: `[SOFTWARE] InfoStealer Nv.${p.stealer} instalado! Agora você extrai Logins, Senhas, Dados Pessoais e Tokens 2FA.`, cor: '#29f6ff' }); }
            else if (item === 'sniffer') { p.sniffer = (p.sniffer || 0) + 1; socket.emit('msg', { texto: `[SOFTWARE] BankSniffer Nv.${p.sniffer} instalado! Agora você intercepta Dados Bancários, Chaves SSH e Contratos.`, cor: '#29f6ff' }); }
            else if (item === 'drainer') { p.drainer = (p.drainer || 0) + 1; socket.emit('msg', { texto: `[SOFTWARE] CryptoDrainer Nv.${p.drainer} instalado! Agora você drena Carteiras de Cripto (gBTC) dos alvos!`, cor: '#ffe033' }); }
            else if (item === 'autoroot') { p.autoroot = (p.autoroot || 0) + 1; socket.emit('msg', { texto: `[SUITE ELITE] Ghost Auto-Root 3-em-1 Nv.${p.autoroot} instalado! Extrai 4 dados + implanta Botnet + limpa 50% do rastro automaticamente!`, cor: '#e099ff' }); }
            else if (item === 'botnet') { p.botnet = (p.botnet || 0) + 1; socket.emit('msg', { texto: `[SOFTWARE] Minerador Botnet Nv.${p.botnet} instalado! Limite: ${p.botnet * 3} bots escravos. Botão MINERAR desbloqueado!`, cor: '#1aff5c' }); }
            else if (item === 'cleaner') { p.cleaner = (p.cleaner || 0) + 1; socket.emit('msg', { texto: `[SOFTWARE] LogCleaner Pro Nv.${p.cleaner} instalado!`, cor: '#29f6ff' }); }
            else if (item === 'decrypt') { p.decrypt = (p.decrypt || 0) + 1; socket.emit('msg', { texto: `[SOFTWARE] CryptoDecryptor Nv.${p.decrypt} (+${p.decrypt * 25}% lucro revenda)!`, cor: '#29f6ff' }); }
            else if (item === 'ssd') { p.ssd = (p.ssd || 0) + 1; socket.emit('msg', { texto: `[PERIFÉRICO] SSD NVMe Nv.${p.ssd} instalado (Tarefas mais rápidas)!`, cor: '#1aff5c' }); }
            else if (item === 'monitor') { p.monitor = (p.monitor || 0) + 1; socket.emit('msg', { texto: `[PERIFÉRICO] Monitor Ultrawide Nv.${p.monitor} (+${p.monitor * 15}% XP)!`, cor: '#1aff5c' }); }
            else if (item === 'ram') { p.ram = (p.ram || 0) + 1; socket.emit('msg', { texto: `[HARDWARE] Memória RAM Nv.${p.ram} (+${p.ram * 15}% lucro em invasões)!`, cor: '#1aff5c' }); }
            else if (item === 'escudo') { p.escudoAte = Date.now() + (30 * 60 * 1000); socket.emit('msg', { texto: `[TÁTICO] Escudo Fantasma ativado por 30 minutos!`, cor: '#e099ff' }); }
            else if (item === 'proxy') { p.rastreamento = 0; p.ip = gerarIp(); socket.emit('msg', { texto: `[TÁTICO] Novo IP: ${p.ip} | Rastro zerado!`, cor: '#e099ff' }); }
            else if (item === 'overclock') { p.overclockAte = Date.now() + (12 * 60 * 1000); socket.emit('msg', { texto: `[OVERCLOCK] Ganhos em dobro (2x GC) ativados por 15 minutos!`, cor: '#ffe033' }); }
            else if (item === 'radar') {
                socket.emit('msg', { texto: `=== 🛰 RADAR IP GLOBAL (ALVOS ONLINE) ===`, cor: '#29f6ff' });
                Object.entries(online).forEach(([id, n]) => {
                    const u = bancoDados[n];
                    if (u && u.nome !== p.nome) {
                        const prot = (u.escudoAte && u.escudoAte > Date.now()) ? " [ESCUDO ATIVO]" : "";
                        socket.emit('msg', `#${u.id} ${u.nome} | IP: ${u.ip} | Carteira: ${u.dinheiro} GC | Def: ${u.firewall + (u.vpn||0)}${prot}`);
                    }
                });
            }
            else if (item === 'trojan') { p.trojans = (p.trojans || 0) + 1; socket.emit('msg', { texto: `[ARSENAL] +1 Vírus Trojan adquirido (Total: ${p.trojans})! Use: trojan NickDoAlvo`, cor: '#ff3b5c' }); }
            salvarBanco(); atualizarHud(socket);
} else if (acao === 'scan') {
            socket.emit('msg', { texto: '--- HACKERS ONLINE (Toque no IP) ---', cor: '#29f6ff' });
            Object.entries(online).forEach(([id, n]) => {
                const j = bancoDados[n];
                if (j) socket.emit('msg', `IP: ${j.ip} | ${j.clan ? '['+j.clan+'] ' : ''}${j.nome}${id === socket.id ? ' (VOCÊ)' : ''} | Def: Nv.${j.firewall + (j.vpn || 0)}`);
            });
            bots = gerarBotsInfinitos(p.cpu || 1);
            socket.emit('msg', { texto: '--- REDE VARRIDA: NOVOS ALVOS (Toque no IP) ---', cor: '#29f6ff' });
            bots.forEach(b => socket.emit('msg', `IP: ${b.ip} | ${b.nome} | Def: Nv.${b.def} | ~${b.recompensa} GC`));
        }
        else if (acao === 'contrato') {
            if (!p.contratoAtual) {
                const poolContrato = gerarBotsInfinitos(p.cpu || 1);
                const elegiveis = poolContrato.filter(b => b.def <= (p.cpu || 1) + 1);
                const lista = elegiveis.length ? elegiveis : [poolContrato[0]];
                const esc = lista[Math.floor(Math.random() * lista.length)];
                p.contratoAtual = { ip: esc.ip, nome: esc.nome, bonus: Math.floor(esc.recompensa * 0.8) };
                salvarBanco();
            }
            socket.emit('msg', { texto: `[CONTRATO] Invadir ${p.contratoAtual.nome} ${p.contratoAtual.ip} -> +${p.contratoAtual.bonus} GC`, cor: '#e099ff' });
        } else if (acao === 'proxy') {
            if (p.dinheiro < 120) return socket.emit('msg', { texto: 'Precisa de 120 GC.', cor: '#ff3b5c' });
            p.dinheiro -= 120; p.rastreamento = 0; p.ip = gerarIp();
            salvarBanco(); atualizarHud(socket);
            socket.emit('msg', `[+] Novo IP: ${p.ip} | Rastro: 0%`);
        } else if (acao === 'suite_3em1') {
            if (!(p.autoroot > 0)) return socket.emit('msg', { texto: '[BLOQUEADO] Compre a Suite Auto-Root 3-em-1 (40.000 GC) na Loja Tech!', cor: '#ff3b5c' });
            const ipAlvo = partes[1];
            const nomeAlvo = partes.slice(2).join(" ") || ipAlvo;
            if (!ipAlvo) return;
            const botRef = botsCache[ipAlvo] || { ip: ipAlvo, nome: nomeAlvo, def: 2, recompensa: 300 };
            if (!Array.isArray(p.inventario)) p.inventario = [];
            if (p.inventario.some(x => x.vitima === nomeAlvo && x.viaSuite)) {
                return socket.emit('msg', { texto: `[AVISO] A Suite 3-em-1 já extraiu todos os pacotes de ${nomeAlvo}!`, cor: '#ffe033' });
            }

            socket.emit('msg', { texto: `⚡ [SUITE 3-EM-1 | ETAPA 1/3] Varrendo e extraindo até 4 dados aleatórios de ${nomeAlvo}...`, cor: '#29f6ff' });
            setTimeout(() => {
                const tipos = [
                    { tag: "LOGIN & SENHA", arq: `Login_Senha_${nomeAlvo}.txt`, mult: 0.7 },
                    { tag: "DADOS PESSOAIS", arq: `Dados_Pessoais_CPF_${nomeAlvo}.csv`, mult: 0.8 },
                    { tag: "DADOS BANCÁRIOS", arq: `Dados_Bancarios_PIX_${nomeAlvo}.bnk`, mult: 1.05 },
                    { tag: "CARTEIRA CRIPTO", arq: `Wallet_gBTC_${nomeAlvo}.wlt`, mult: 1.2 },
                    { tag: "TOKEN 2FA", arq: `Token_Sessao2FA_${nomeAlvo}.tok`, mult: 0.85 },
                    { tag: "CHAVE PRIVADA", arq: `Chave_Privada_SSH_${nomeAlvo}.pem`, mult: 0.95 }
                ];
                for (let i = tipos.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [tipos[i], tipos[j]] = [tipos[j], tipos[i]];
                }
                const escolhidos = tipos.slice(0, 4);
                escolhidos.forEach(t => {
                    if (t.tag === "CARTEIRA CRIPTO") {
                        const btc = Number(((0.03 + Math.random() * 0.06) * (botRef.def || 1)).toFixed(4));
                        p.gbtc = Number(((p.gbtc || 0) + btc).toFixed(4));
                        if (!Array.isArray(p.carteirasCripto)) p.carteirasCripto = [];
                        p.carteirasCripto.unshift({ alvo: nomeAlvo, qtd: btc, hora: new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}) });
                    }
                    p.inventario.push({
                        id: nextDadoId++,
                        nome: `[${t.tag}] ${t.arq}`,
                        vitima: nomeAlvo,
                        valor: Math.max(90, Math.floor((botRef.recompensa || 250) * t.mult)),
                        viaSuite: true
                    });
                });
                socket.emit('msg', { texto: `📥 [SUITE 3-EM-1 | ETAPA 2/3] Download concluído! 4 pacotes salvos na pasta Downloads do Meu PC.`, cor: '#ff55ff' });
            }, 900);

            setTimeout(() => {
                p.rastreamento = Math.max(0, (p.rastreamento || 0) - 15);
                let msgBot = "Limpeza de rastros concluída (-15%).";
                if ((p.botnet || 0) > 0) {
                    if (!Array.isArray(p.botsMinerando)) p.botsMinerando = [];
                    if (!p.botsMinerando.some(b => b.ip === ipAlvo) && p.botsMinerando.length < p.botnet * 3) {
                        p.botsMinerando.push({ ip: ipAlvo, nome: nomeAlvo, def: botRef.def || 1, criadoEm: Date.now() });
                        msgBot = `Minerador Botnet implantado (${p.botsMinerando.length}/${p.botnet * 3}) + rastro limpo!`;
                    }
                }
                salvarBanco(); atualizarHud(socket);
                socket.emit('msg', { texto: `✅ [SUITE 3-EM-1 | ETAPA 3/3] Concluído! ${msgBot}`, cor: '#1aff5c' });
            }, 1800);
        } else if (acao === 'implantar_bot') {
            if (!(p.botnet > 0)) return socket.emit('msg', { texto: '[BLOQUEADO] Compre o Minerador Botnet na Loja Tech primeiro!', cor: '#ff3b5c' });
            const ipVitima = partes[1];
            const nomeVitima = partes.slice(2).join(" ") || ipVitima;
            if (!ipVitima) return;
            if (!Array.isArray(p.botsMinerando)) p.botsMinerando = [];
            if (p.botsMinerando.some(b => b.ip === ipVitima)) return socket.emit('msg', { texto: '[AVISO] Este servidor já está minerando para sua Botnet!', cor: '#ffe033' });
            const maxBots = p.botnet * 3;
            if (p.botsMinerando.length >= maxBots) return socket.emit('msg', { texto: `[LIMITE] Sua Botnet Nv.${p.botnet} suporta no máximo ${maxBots} bots! Evolua na Loja Tech.`, cor: '#ff3b5c' });
            const botRef = botsCache[ipVitima] || { def: 1 };
            p.botsMinerando.push({ ip: ipVitima, nome: nomeVitima, def: botRef.def || 1, criadoEm: Date.now() });
            salvarBanco(); atualizarHud(socket);
            return socket.emit('msg', { texto: `[BOTNET ATIVA] Minerador implantado em ${nomeVitima} (${p.botsMinerando.length}/${maxBots} ativos)! Minerando GC automaticamente.`, cor: '#1aff5c' });
        } else if (acao === 'minerar') {
            if (!(p.botnet > 0)) return socket.emit('msg', { texto: '[FERRAMENTA BLOQUEADA] Compre o "Minerador Botnet" na Loja Tech (aba Software)!', cor: '#ff3b5c' });
            if (!Array.isArray(p.botsMinerando) || p.botsMinerando.length === 0) return socket.emit('msg', { texto: '[SEM BOTS ATIVOS] Dê SCAN, invada um Bot e clique em IMPLANTAR BOT DE MINERAÇÃO!', cor: '#ffe033' });
            if (ocupados[socket.id]) return socket.emit('msg', { texto: 'Aguarde a tarefa atual!', cor: '#ff3b5c' });
            ocupados[socket.id] = true;
            const tMin = Math.max(600, 1800 - ((p.ssd || 0) * 180)); socket.emit('acao_progresso', { texto: 'Minerando GC...', tempo: tMin });
            setTimeout(() => {
                delete ocupados[socket.id];
                const multOc = (p.overclockAte && p.overclockAte > Date.now()) ? 2 : 1;
                const multVip = (p.vipAte && p.vipAte > Date.now()) ? 1.25 : 1;
                const acumulado = p.cofreBotnet || 0; p.cofreBotnet = 0; const ganhoBots = p.botsMinerando.reduce((a, b) => a + (14 + (b.def || 1) * 10), 0); const ganho = acumulado + Math.floor((ganhoBots + ((p.rig || 0) * 35)) * (1 + (p.botnet - 1) * 0.25) * getBonusClan(p) * multOc * multVip);
                p.dinheiro += ganho; salvarBanco(); atualizarHud(socket);
                socket.emit('msg', `[+] Minerado: +${ganho} GC`);
            }, tMin);
        } else if (acao === 'vender_cripto') {
            const saldoBtc = Number(p.gbtc || 0);
            if (saldoBtc <= 0) return socket.emit('msg', { texto: '[CRIPTO] Você não possui gBTC para converter.', cor: '#ff3b5c' });
            const cotacao = Number(partes[1]) || 8500;
            const totalGc = Math.max(10, Math.floor(saldoBtc * cotacao));
            p.gbtc = 0;
            p.dinheiro = (p.dinheiro || 0) + totalGc;
            salvarBanco(); atualizarHud(socket);
            return socket.emit('msg', { texto: `[₿ CRIPTO LIQUIDADO] Converteu ${saldoBtc} gBTC por +${totalGc} GC!`, cor: '#ffe033' });
        } else if (acao === 'limpar') {
            if (!(p.cleaner > 0)) return socket.emit('msg', { texto: '[FERRAMENTA BLOQUEADA] Compre o "LogCleaner Pro" na Loja Tech (aba Software) para limpar rastros!', cor: '#ff3b5c' });
            if (ocupados[socket.id]) return socket.emit('msg', { texto: 'Aguarde a tarefa atual!', cor: '#ff3b5c' });
            ocupados[socket.id] = true;
            const tLim = Math.max(400, 1200 - ((p.ssd || 0) * 120)); socket.emit('acao_progresso', { texto: 'Limpando logs...', tempo: tLim });
            setTimeout(() => {
                delete ocupados[socket.id];
                const reducao = 35 + ((p.cleaner || 0) * 15); p.rastreamento = Math.max(0, p.rastreamento - reducao);
                salvarBanco(); atualizarHud(socket);
                socket.emit('msg', `[+] Rastro: ${p.rastreamento}%`);
            }, tLim);
        } else if (acao === 'hack') {
            const targetIp = partes[1];
            if (!targetIp) return socket.emit('msg', { texto: 'Use: hack <IP>', cor: '#ff3b5c' });
            if (targetIp === p.ip) return socket.emit('msg', { texto: 'Não pode atacar seu próprio IP.', cor: '#ff3b5c' });
            const bot = (Array.isArray(bots) ? bots.find(b => b.ip === targetIp) : null) || (Array.isArray(p.radarAlvos) ? p.radarAlvos.find(b => b.ip === targetIp) : null);
            const alvoPlayer = Object.values(bancoDados).find(u => u.ip === targetIp || u.nome.toLowerCase() === targetIp.toLowerCase());
            if (!bot && !alvoPlayer) return socket.emit('msg', { texto: 'IP não encontrado. Rode "scan" para novos alvos.', cor: '#ff3b5c' });
            if (alvoPlayer) {
                if (p.clan && p.clan === alvoPlayer.clan) return socket.emit('msg', { texto: 'Não é permitido atacar membros do mesmo clã!', cor: '#ffe033' });
                if (alvoPlayer.escudoAte && alvoPlayer.escudoAte > Date.now()) return socket.emit('msg', { texto: `[BLOQUEADO] ${alvoPlayer.nome} está com Escudo Fantasma!`, cor: '#e099ff' });
                if (alvoPlayer.pvpCooldownAte && alvoPlayer.pvpCooldownAte > Date.now()) return socket.emit('msg', { texto: `[FIREWALL EM ALERTA] Aguarde ${Math.ceil((alvoPlayer.pvpCooldownAte - Date.now()) / 1000)}s!`, cor: '#ffe033' });
                const atkForca = (p.cpu || 1) + (p.bruteforce || 0), defForca = (alvoPlayer.firewall || 1) + (alvoPlayer.vpn || 0);
                if (atkForca < defForca) return socket.emit('msg', { texto: `[DEFESA SUPERIOR] Firewall Nv.${defForca} > seu Ataque Nv.${atkForca}.`, cor: '#ff3b5c' });
                const dueloId = "duel_" + Date.now() + "_" + Math.floor(Math.random() * 999);
                const defSocketId = Object.keys(online).find(id => online[id] === alvoPlayer.nome);
                const defOnline = !!defSocketId;
                duelosPvp[dueloId] = { atacante: p.nome, defensor: alvoPlayer.nome, acertosAtk: 0, atkPronto: false, defBloqueou: false, finalizado: false, timer: setTimeout(() => finalizarDueloPvp(dueloId), defOnline ? 10500 : 11000) };
                socket.emit("abrir_minigame_pvp", { tipo: "ataque", dueloId, oponente: alvoPlayer.nome, tempo: 12, nivel: defForca });
                if (defOnline) { const sDef = io.sockets.sockets.get(defSocketId); if (sDef) sDef.emit("abrir_minigame_pvp", { tipo: "defesa", dueloId, oponente: p.nome, tempo: 8 }); }
                return;
            }
            const atkTotal = (p.cpu || 1) + (p.bruteforce || 0);
            if (atkTotal < bot.def) {
                p.rastreamento = Math.min(100, (p.rastreamento || 0) + 15);
                salvarBanco(); atualizarHud(socket);
                return socket.emit('msg', { texto: `[FALHA] Firewall Nv.${bot.def} de ${bot.nome} bloqueou seu Ataque Nv.${atkTotal}.`, cor: '#ff3b5c' });
            }
            const dueloId = "bot_" + Date.now() + "_" + Math.floor(Math.random() * 999);
            const temContraAtaque = bot.def >= 2 && Math.random() < 0.55;
            duelosPvp[dueloId] = { isBot: true, bot, atacante: p.nome, defensor: bot.nome, acertosAtk: 0, atkPronto: false, defBloqueou: false, contraAtaqueBot: temContraAtaque, contraAtaqueDisparado: false, finalizado: false, timer: setTimeout(() => finalizarDueloPvp(dueloId), 11000) };
            socket.emit("abrir_minigame_pvp", { tipo: "ataque", dueloId, oponente: bot.nome, tempo: 12, nivel: bot.def });
        }
    });

    socket.on('disconnect', () => {
        // Encerra a sessao administrativa na desconexao.
        adminV10.sair(socket);
        const nick = online[socket.id];
        delete ocupados[socket.id];
        if (nick) {
            delete online[socket.id];
            io.emit('msg', { texto: `[DARKNET] ${nick} desconectou-se.`, cor: '#666' });
        }
    });
});

const PORT = process.env.PORT || 3000;
carregarBanco().then(() => {
    server.listen(PORT, () => console.log(`Servidor GHOST Cloud rodando na porta ${PORT}`));
});
