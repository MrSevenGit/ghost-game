const fs = require("fs");
let html = fs.readFileSync("public/index.html", "utf8");

// 1. Notificacao do Chat
const chatListener = `function salvarMuralClan(){const m=document.getElementById("inp-mural-clan")?.value.trim();if(m){rapido("clan_mural "+m);setTimeout(()=>socket.emit("comando","clan_painel"),300);}}
function pagarMembroCofre(){const d=document.getElementById("sel-cofre-membro")?.value;const v=document.getElementById("inp-cofre-val")?.value;if(d&&v>0){rapido("cofre_pagar "+d+" "+v);setTimeout(()=>socket.emit("comando","clan_painel"),350);}}
function enviarChatClan(){const i=document.getElementById("inp-cc-msg");if(!i)return;const m=i.value.trim();if(m){rapido("cc "+m);i.value="";}}
var clanChatNaoLidas = 0;
socket.on("clan_chat_nova", ({ chatHistorico }) => {
    if (ultimoDadosClan && ultimoDadosClan.clan) ultimoDadosClan.clan.chatHistorico = chatHistorico;
    const aberto = document.getElementById("modal-clan")?.style.display === "block";
    if (aberto && clanAbaAtual === "chat") {
        clanChatNaoLidas = 0;
        renderPainelOneState(ultimoDadosClan);
        const box = document.getElementById("clan-chat-box");
        if (box) box.scrollTop = box.scrollHeight;
    } else {
        clanChatNaoLidas++;
        vibrar(20);
        const lbl = document.querySelector('.btn-nav[onclick*="abrirClan"] .lbl');
        if (lbl) lbl.innerHTML = 'CLÃ <span style="background:#ff3b5c;color:#fff;padding:0 4px;border-radius:8px;font-size:9px;">' + clanChatNaoLidas + '</span>';
        if (aberto) renderPainelOneState(ultimoDadosClan);
    }
});
`;
html = html.replace("var clanAbaAtual =", chatListener + "\nvar clanAbaAtual =");
html = html.replace(
  'function mudarAbaClan(aba) {\n    vibrar(8); clanAbaAtual = aba;',
  'function mudarAbaClan(aba) {\n    vibrar(8); clanAbaAtual = aba; if (aba === "chat") { clanChatNaoLidas = 0; const lbl = document.querySelector(\'.btn-nav[onclick*="abrirClan"] .lbl\'); if (lbl) lbl.textContent = "CLÃ"; }'
);

// 2. Atualizar Abas Gestao, Cofre e Chat
const idxGestao = html.indexOf('} else if (clanAbaAtual === "gestao") {');
const idxSidebar = html.indexOf('<div class="os-wrap">', idxGestao);

const abasHtml = `} else if (clanAbaAtual === "chat") {
        const msgs = Array.isArray(c.chatHistorico) ? c.chatHistorico : [];
        const listaMsgs = msgs.length
            ? msgs.map(m => '<div style="margin-bottom:6px;padding:6px 8px;border-radius:6px;background:' + (m.autor===dados.meuNick?'#102836':'#0c151e') + ';border-left:3px solid ' + (m.autor===dados.meuNick?'#38f2ff':'#2dff75') + ';"><div style="display:flex;justify-content:space-between;font-size:10px;color:#8fb899;"><b>' + m.autor + '</b><span>' + m.hora + '</span></div><div style="font-size:12px;color:#fff;margin-top:2px;word-break:break-word;">' + m.texto + '</div></div>').join("")
            : '<div style="text-align:center;color:#778;padding:24px;font-size:11px;">Nenhuma mensagem no chat ainda.</div>';
        conteudoAba = '<div style="font-size:12px;font-weight:800;color:#38f2ff;margin-bottom:6px;">💬 CHAT DA GANGUE</div><div id="clan-chat-box" style="height:175px;overflow-y:auto;background:#05090d;border:1px solid rgba(56,242,255,0.25);border-radius:8px;padding:8px;margin-bottom:8px;">' + listaMsgs + '</div><div style="display:flex;gap:6px;"><input id="inp-cc-msg" placeholder="Mensagem..." style="flex:1;background:#05090d;border:1px solid #2dff75;color:#fff;padding:9px;border-radius:6px;font-size:12px;" onkeydown="if(event.keyCode===13)enviarChatClan()"><button class="btn-cmd" style="padding:9px 14px;border-color:#2dff75;color:#2dff75;" onclick="enviarChatClan()">ENVIAR</button></div>';
    } else if (clanAbaAtual === "gestao") {
        conteudoAba = '<div style="font-size:12px;font-weight:800;color:#ffe033;margin-bottom:8px;">⚙️ GESTÃO DA GANGUE</div><div style="background:#0d1822;border-radius:8px;padding:9px;margin-bottom:10px;"><div style="font-size:11px;color:#8fb899;margin-bottom:5px;">📌 Mural: <b style="color:#fff;">' + c.mural + '</b></div><div style="display:flex;gap:6px;"><input id="inp-mural-clan" maxlength="90" placeholder="Editar recado..." style="flex:1;background:#05090d;border:1px solid #38f2ff;color:#fff;padding:8px;border-radius:6px;font-size:12px;"><button class="btn-buy" onclick="salvarMuralClan()">SALVAR</button></div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;"><button class="btn-cmd" style="border-color:#38f2ff;color:#38f2ff;" onclick="mudarAbaClan(\'membros\')">👥 Cargos</button><button class="btn-cmd" style="border-color:#ff4766;color:#ff4766;" onclick="rapido(\'sair_clan\');fecharModais();">🚪 Sair</button></div>';
    } else if (clanAbaAtual === "cofre") {
        const custoUp = c.nivel * 5000, minhaCarteira = playerAtual ? (playerAtual.dinheiro || 0) : 0;
        const opts = c.membros.map(m => '<option value="' + m.nome + '">' + m.nome + ' (' + m.cargo + ')</option>').join("");
        const repasse = isChefe ? '<div style="background:#0d1822;border:1px solid rgba(255,216,59,0.28);border-radius:8px;padding:9px;margin-top:9px;"><div style="font-size:11px;font-weight:800;color:#ffe033;margin-bottom:6px;">💸 PAGAR MEMBRO DO COFRE</div><div style="display:flex;gap:6px;"><select id="sel-cofre-membro" style="flex:1;background:#05090d;border:1px solid #ffe033;color:#fff;padding:8px;border-radius:6px;font-size:11px;">' + opts + '</select><input id="inp-cofre-val" type="number" placeholder="GC" style="width:30%;background:#05090d;border:1px solid #ffe033;color:#fff;padding:8px;border-radius:6px;font-size:11px;"><button class="btn-buy" onclick="pagarMembroCofre()">PAGAR</button></div></div>' : '';
        conteudoAba = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:9px;"><div style="background:#0d1822;border:1px solid rgba(45,255,117,0.3);border-radius:8px;padding:8px;"><div style="font-size:10px;color:#8fb899;">🏦 COFRE DA GANGUE</div><div style="font-size:15px;font-weight:800;color:#2dff75;">' + c.cofre + ' GC</div></div><div style="background:#0d1822;border:1px solid rgba(255,216,59,0.3);border-radius:8px;padding:8px;"><div style="font-size:10px;color:#8fb899;">👛 SUA CARTEIRA</div><div style="font-size:15px;font-weight:800;color:#ffe033;">' + minhaCarteira + ' GC</div></div></div><div style="font-size:11px;font-weight:800;color:#2dff75;margin-bottom:5px;">📥 DEPOSITAR NO COFRE:</div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px;"><button class="btn-cmd" style="border-color:#2dff75;color:#2dff75;font-size:11px;" onclick="rapido(\'doar_clan 1000\');setTimeout(()=>socket.emit(\'comando\',\'clan_painel\'),350);">+1.000</button><button class="btn-cmd" style="border-color:#2dff75;color:#2dff75;font-size:11px;" onclick="rapido(\'doar_clan 5000\');setTimeout(()=>socket.emit(\'comando\',\'clan_painel\'),350);">+5.000</button><button class="btn-cmd" style="border-color:#ffe033;color:#ffe033;font-size:11px;" onclick="rapido(\'doar_clan 25000\');setTimeout(()=>socket.emit(\'comando\',\'clan_painel\'),350);">+25.000</button></div><button class="btn-cmd" style="width:100%;background:#0d2a38;border-color:#38f2ff;color:#38f2ff;" onclick="rapido(\'upar_clan\');setTimeout(()=>socket.emit(\'comando\',\'clan_painel\'),350);">⬆️ Evoluir (' + custoUp + ' GC do Cofre)</button>' + repasse;
    } else {
        const rankRows = (dados.listaClans || []).map((rc, idx) => '<tr><td style="font-weight:800;color:' + (idx===0?'#ffe033':'#888') + ';">#' + (idx+1) + '</td><td><span class="os-hero-tag">[' + rc.tag + ']</span><b>' + rc.nome + '</b></td><td>Nv.' + rc.nivel + '</td><td style="color:#2dff75;font-weight:800;">' + rc.cofre + ' GC</td><td>' + rc.qtdMembros + '/45</td></tr>').join("");
        conteudoAba = '<div style="font-size:12px;font-weight:800;color:#ffe033;margin-bottom:6px;">🏆 PLACAR MUNDIAL</div><table class="os-table"><thead><tr><th>POS</th><th>ORGANIZAÇÃO</th><th>NV</th><th>COFRE</th><th>MEMBROS</th></tr></thead><tbody>' + rankRows + '</tbody></table>';
    }
    mc.innerHTML = '<div class="os-hero"><div class="os-hero-title"><span class="os-hero-tag">[' + c.tag + ']</span>' + c.nome + '</div><div class="os-hero-pills"><span class="os-pill" style="color:#38f2ff;">⚡ Nv.' + c.nivel + ' (+' + (c.nivel*10) + '%)</span><span class="os-pill" style="color:#2dff75;">🏦 Cofre: ' + c.cofre + ' GC</span><span class="os-pill">👥 ' + c.membros.length + '/45</span></div></div>';
`;

html = html.slice(0, idxGestao) + abasHtml + html.slice(idxSidebar);
html = html.replace(
  '<button class="os-tab ${clanAbaAtual===\'gestao\'?\'active\':\'\'}" onclick="mudarAbaClan(\'gestao\')"><span class="ico">⚙️</span>GESTÃO</button>',
  '<button class="os-tab ${clanAbaAtual===\'chat\'?\'active\':\'\'}" onclick="mudarAbaClan(\'chat\')"><span class="ico">💬</span>CHAT${clanChatNaoLidas>0?\' 🔴\':\'\'}</button><button class="os-tab ${clanAbaAtual===\'gestao\'?\'active\':\'\'}" onclick="mudarAbaClan(\'gestao\')"><span class="ico">⚙️</span>GESTÃO</button>'
);

const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)];
scripts.forEach((s, i) => { new Function(s[1]); console.log("Script " + i + " OK"); });
fs.writeFileSync("public/index.html", html, "utf8");
console.log("SUCESSO TOTAL!");
