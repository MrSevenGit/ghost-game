import json
import re
import sys
from pathlib import Path

if len(sys.argv) != 3:
    raise SystemExit(
        "Uso: python scripts/atualizar-manifesto-apk.py VERSAO CODIGO"
    )

versao = sys.argv[1]
codigo = sys.argv[2]

if not re.fullmatch(r"[0-9]+\.[0-9]+", versao):
    raise SystemExit("ERRO: VERSAO INVALIDA")

if not codigo.isdigit() or int(codigo) < 1:
    raise SystemExit("ERRO: CODIGO INVALIDO")

arquivo = Path("public/ghost-apk-version.json")

dados = json.loads(arquivo.read_text())

codigo_atual = int(dados.get("versionCode", 0))

if int(codigo) <= codigo_atual:
    raise SystemExit(
        "ERRO: NOVA VERSAO DEVE SER SUPERIOR A ATUAL"
    )

dados["versionCode"] = int(codigo)
dados["versionName"] = versao
dados["available"] = True
dados["apkUrl"] = (
    "https://github.com/MrSevenGit/ghost-game/"
    "releases/download/apk-v"
    + versao
    + "/GHOST-Network.apk"
)
dados["message"] = "Nova atualizacao oficial disponivel."

arquivo.write_text(
    json.dumps(dados, indent=2, ensure_ascii=False) + "\n"
)

print("MANIFESTO PREPARADO:", versao)
