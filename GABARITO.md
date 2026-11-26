# Gabarito — CTF Igarassu (v2)

Comandos, estratégias e soluções dos **10 desafios**. Todos os comandos abaixo
foram executados e validados contra os arquivos atuais.

## Como usar

Os comandos com arquivos assumem:

```bash
cd /home/p0ulofer/testes/CTFd/ctf-igarassu-arquivos/arquivos
```

O ZIP do desafio 9 **não é mais anexo**: é baixado clicando no cofre na sala 3D
em `http://localhost:8000/cofre`. Uma cópia local está em
`CTFd/plugins/cofre_game/files/09_cofre.zip`.

CTFd: `http://localhost:8000` · admin: `admin` / `Igarassu#2026`.

## Visão geral

| # | Nome | Categoria | Pontos | Estratégia resumida | Flag |
|---|------|-----------|--------|---------------------|------|
| 1 | Bem-vindo | Aquecimento | 10 | Enviar a flag do enunciado | `CTFIGA{bem_vindo_ao_ctf}` |
| 2 | Mensagem Secreta | Cripto | 50 | Base64 ×2 + reversão | `CTFIGA{duas_camadas_e_inversao}` |
| 3 | Bilhete Antigo | Cripto | 75 | César; descartar a flag falsa (shift 3) | `CTFIGA{cesar_com_deslocamento_dezenove}` |
| 4 | Senha Vazada | Cripto | 100 | Comparar SHA-256 com a wordlist | `CTFIGA{Caatinga@2026}` |
| 5 | Imagem Suspeita | Forense | 100 | LSB do canal azul | `CTFIGA{azul_esconde_segredos}` |
| 6 | Foto do Campus | Forense | 100 | Concatenar metadados PNG e decodificar Base64 | `CTFIGA{metadados_em_pedacos}` |
| 7 | Invasão no Servidor | Forense | 150 | Sala 3D → conectar USB → baixar log → filtrar login root externo (`Acepted`) | `CTFIGA{198.51.100.201}` |
| 8 | Intranet Esquecida | Web | 100 | Sala 3D → baixar código fonte → juntar 4 pedaços Base64 | `CTFIGA{fonte_escondida_em_tudo}` |
| 9 | Cofre Trancado | Cracking | 150 | Sala 3D → 5 pistas → senha do ZIP | `CTFIGA{zip_com_senha_media}` |
| 10 | Cinco Camadas | Cripto | 175 | Base64 → hex → XOR → ROT13 → inversão | `CTFIGA{cinco_camadas_de_ofuscacao}` |

---

## 1 — Bem-vindo

A própria descrição entrega a flag. Basta enviá-la no CTFd.

```
CTFIGA{bem_vindo_ao_ctf}
```

---

## 2 — Mensagem Secreta

Duas camadas de Base64 e o resultado vem invertido.

```bash
base64 -d 02_mensagem_secreta.txt | base64 -d | rev
# CTFIGA{duas_camadas_e_inversao}
```

---

## 3 — Bilhete Antigo

Há dois bilhetes: um é falso (César com deslocamento 3). O verdadeiro usa
deslocamento 19.

```bash
python3 - <<'PY'
lines = [l.strip() for l in open('03_bilhete_antigo.txt') if l.strip()]
for s in lines:
    if '{' not in s:
        continue
    for k in range(1, 26):
        out = ''.join(
            chr((ord(c)-65-k)%26+65) if 'A' <= c <= 'Z'
            else chr((ord(c)-97-k)%26+97) if 'a' <= c <= 'z'
            else c for c in s
        )
        if out.startswith('CTFIGA{'):
            print('shift', k, '->', out)
PY
# shift 19 -> CTFIGA{cesar_com_deslocamento_dezenove}
# shift 3  -> CTFIGA{flag_falsa_continue_tentando}  (falsa)
```

---

## 4 — Senha Vazada

O arquivo traz apenas o SHA-256 da senha. Testar cada palavra da wordlist.

```bash
HASH=$(grep -Eo '^[0-9a-f]{64}$' 04_hash.txt)
while read -r p; do
  if [ "$(printf '%s' "$p" | sha256sum | cut -d' ' -f1)" = "$HASH" ]; then
    echo "Senha: $p"
    break
  fi
done < 04_wordlist.txt
# Senha: Caatinga@2026
# Flag: CTFIGA{Caatinga@2026}
```

---

## 5 — Imagem Suspeita

Esteganografia LSB no canal azul de todos os pixels; os bytes até o `\x00`
formam a mensagem.

```bash
python3 - <<'PY'
from PIL import Image
img = Image.open('05_imagem_suspeita.png').convert('RGB')
bits = ''.join(str(px[2] & 1) for px in img.getdata())
data = bytes(int(bits[i:i+8], 2) for i in range(0, len(bits)-7, 8))
print(data.split(b'\x00')[0])
PY
# b'CTF:CTFIGA{azul_esconde_segredos}'
```

---

## 6 — Foto do Campus

A flag está dividida entre os campos `Software`, `Description` e `Comment` do
PNG; basta concatená-los e decodificar Base64.

```bash
python3 - <<'PY'
from PIL import Image
import base64
info = Image.open('06_foto_campus.png').info
combined = info['Software'] + info['Description'] + info['Comment']
print(base64.b64decode(combined).decode())
PY
# CTFIGA{metadados_em_pedacos}
```

---

## 7 — Invasão no Servidor

O desafio agora é a sala 3D em `/servidor` (link na descrição). Pegue o USB com
o mouse e arraste até a porta do rack principal; depois arraste a outra ponta
do cabo até a porta do notebook. Na tela do notebook, clique em **Baixar logs**
para obter `07_auth.log`. O log **não é mais anexo**.

Procurar sessões `root` vindas de fora da rede interna `10.*`. **A linha do
invasor está com erro de digitação: `Acepted` (sem o segundo `c`)**, então um
`grep` ingênuo por `Accepted` não a encontra.

```bash
grep -E 'Acepted|Accepted password' 07_auth.log | grep 'for root' | grep -v ' from 10\.'
# ... Acepted password for root from 198.51.100.201 ...
# CTFIGA{198.51.100.201}
```

Atenção aos decoys: `203.0.113.45` tem 355 falhas mas nunca entra como root;
também existem um `Accepted publickey for root` e um `Accepted password for
admin` externos.

---

## 8 — Intranet Esquecida

O desafio agora é uma sala 3D em primeira pessoa em `/intranet` (link na
descrição). Há um PC retrô sobre a mesa; aproxime-se e, no navegador da tela,
abra o menu **Arquivo → Baixar código fonte**. O papel “CÓDIGO FONTE” sobre a
mesa só lembra que é preciso baixar o código fonte; ele não baixa nada.
O HTML **não é mais anexo**.

Quatro fragmentos Base64 estão espalhados no HTML baixado: `data-a`, `const b`,
comentário `/* ... */` e o último comentário `<!-- ... -->`.

```bash
python3 - <<'PY'
import re, base64
html = open('08_pagina_intranet.html').read()
a = re.search(r'data-a="([A-Za-z0-9+/=]+)"', html).group(1)
b = re.search(r'const b = "([A-Za-z0-9+/=]+)"', html).group(1)
c = re.search(r'/\* ([A-Za-z0-9+/=]+) \*/', html).group(1)
d = re.findall(r'<!--\s*([A-Za-z0-9+/=]+)\s*-->', html)[-1]
print(base64.b64decode(a + b + c + d).decode())
PY
# CTFIGA{fonte_escondida_em_tudo}
```

---

## 9 — Cofre Trancado

O desafio é o jogo 3D em `/cofre` (link na descrição). O ZIP não é anexo:
clique no cofre dentro da sala para baixá-lo.

**Estratégia:** girar a câmera (arraste), aproximar (roda) e coletar as 5 pistas
espalhadas pelas paredes e sobre a pilha de caixas. A dica completa só aparece
com as 5 pistas e informa:

1. O dono adora animais.
2. A senha usa o nome do animal favorito.
3. O dono não revela qual é o animal (o quadro mostra apenas uma pegada).
4. O ano é **2026**.
5. O separador é **#**.

O nome do animal **não** é revelado nas pistas; precisa ser descoberto.
Senha: `lobo#2026` (minúscula).

```bash
# ZIP baixado pelo jogo (ou a cópia local do plugin)
unzip -P 'lobo#2026' -p 09_cofre.zip flag.txt
# CTFIGA{zip_com_senha_media}
```

Se quiser confirmar por força bruta com a wordlist antiga (que permanece nos
arquivos locais, mas não é mais anexo do desafio):

```bash
python3 - <<'PY'
import zipfile
z = zipfile.ZipFile('09_cofre.zip')
for p in open('09_wordlist.txt'):
    p = p.strip()
    try:
        with z.open('flag.txt', pwd=p.encode()) as f:
            print('Senha:', p)
            print(f.read().decode())
            break
    except Exception:
        continue
PY
```

Notas de implementação (organização):

- Plugin: `CTFd/plugins/cofre_game/` (rotas `/cofre` e `/cofre/download`).
- Three.js vendido em `assets/three.min.js` (funciona sem internet).
- Progresso salvo em `localStorage` (`cofre_papers_v1`).
- Após alterar o plugin, reiniciar o container `ctfd` (bind mount é somente-leitura).

---

## 10 — Cinco Camadas

Base64 → hex → XOR com `IGARASSU` → ROT13 → inversão da string.

```bash
python3 - <<'PY'
import base64, codecs
raw = base64.b64decode(open('10_cinco_camadas.txt').read().strip()).decode()
data = bytes.fromhex(raw)
key = b'IGARASSU'
xor = bytes(b ^ key[i % len(key)] for i, b in enumerate(data))
print(codecs.encode(xor.decode(), 'rot_13')[::-1])
PY
# CTFIGA{cinco_camadas_de_ofuscacao}
```

---

## Conferência rápida das flags no CTFd

```bash
TOKEN=$(cat /tmp/opencode/cofre_token.txt)
for id in $(seq 1 10); do
  curl -sS -H "Authorization: Token $TOKEN" -H 'Content-Type: application/json' \
    "http://localhost:8000/api/v1/flags?challenge_id=$id" \
  | python3 -c "import sys,json; print([f['content'] for f in json.load(sys.stdin)['data']])"
done
```
