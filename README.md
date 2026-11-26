# CTF Igarassu 2026

Este repositório contém a instalação do CTFd adaptada para o **CTF Igarassu
2026**: enunciados, flags, arquivos de apoio, jogos 3D e documentação.

## O que foi feito

- **10 desafios** nas categorias Aquecimento, Cripto, Forense, Web e Cracking,
  com enunciados, flags e dicas revisados.
- **3 desafios deixaram de ser "arquivo anexo"** e viraram jogos/salas 3D,
  com Three.js servido localmente (sem dependência de CDN).
- **Gabarito completo** com comandos, estratégias e flags: [GABARITO.md](GABARITO.md).
- **Arquivos de apoio** (originais, versões anteriores e cópias dos arquivos
  servidos pelos jogos): `ctf-igarassu-arquivos/`.
- Os fluxos dos três jogos foram validados no navegador (navegação, rotas,
  downloads e persistência), além da conferência das flags e anexos pela API.

## Jogos 3D (plugins)

| Desafio | Rota | Plugin | Dinâmica |
|---------|------|--------|----------|
| 7 — Invasão no Servidor | `/servidor` | `CTFd/plugins/servidor_game/` | Arrastar o USB até a porta do rack e a outra ponta até o notebook; clicar em **Baixar logs** na tela |
| 8 — Intranet Esquecida | `/intranet` | `CTFd/plugins/intranet_game/` | Sala em primeira pessoa; no PC retrô, menu **Arquivo → Baixar código fonte** |
| 9 — Cofre Trancado | `/cofre` | `CTFd/plugins/cofre_game/` | Coletar 5 pistas pela sala e clicar no cofre para baixar o ZIP |

Cada plugin registra uma rota própria, fornece o arquivo do desafio por um
endpoint de download e inclui um README com detalhes. O progresso do cofre é
salvo em `localStorage`. Após alterar qualquer plugin, reiniciar o container
`ctfd`: o repositório é montado somente-leitura em `/opt/CTFd`.

## Desafios

| # | Nome | Categoria | Pontos | Ideia |
|---|------|-----------|--------|-------|
| 1 | Bem-vindo | Aquecimento | 10 | Flag no próprio enunciado |
| 2 | Mensagem Secreta | Cripto | 50 | Base64 ×2 e inversão |
| 3 | Bilhete Antigo | Cripto | 75 | César; descartar a flag falsa |
| 4 | Senha Vazada | Cripto | 100 | SHA-256 contra wordlist |
| 5 | Imagem Suspeita | Forense | 100 | Esteganografia LSB no canal azul |
| 6 | Foto do Campus | Forense | 100 | Metadados PNG em pedaços |
| 7 | Invasão no Servidor | Forense | 150 | Sala 3D → USB → log → login externo com `Acepted` |
| 8 | Intranet Esquecida | Web | 100 | Sala 3D → código fonte → fragmentos Base64 |
| 9 | Cofre Trancado | Cracking | 150 | Sala 3D → 5 pistas → senha do ZIP |
| 10 | Cinco Camadas | Cripto | 175 | Base64 → hex → XOR → ROT13 → inversão |

Os pontos dos desafios 7, 9 e 10 são os valores iniciais (são desafios dinâmicos).
Comandos, estratégias e flags de cada um estão em [GABARITO.md](GABARITO.md).

## Como executar

```bash
docker compose up -d
```

- CTFd: `http://localhost:8000`
- Admin: `admin` / `Igarassu#2026`
- Serviços: `ctfd`, `db` (MariaDB), `cache` (Redis), `nginx` e `permissions`.
- Banco, uploads e logs ficam em `.data/` (não versionar).

## Publicando no GitHub

Não é **obrigatório** fazer fork para publicar este CTF. Fork é apenas uma
cópia no GitHub que mantém o vínculo com o repositório original; ele é
necessário se você quiser contribuir algo de volta ao CTFd via pull request.
Para publicar apenas o seu CTF, crie um repositório novo e aponte um remote
para ele:

```bash
git remote add meu-ctf https://github.com/<usuario>/<repositorio>.git
git push -u meu-ctf HEAD:main
```

Se preferir manter o histórico e o link com o projeto original, faça o fork
no GitHub e use `git remote add upstream https://github.com/CTFd/CTFd.git`.

Antes de publicar, atenção:

- [GABARITO.md](GABARITO.md) contém **todas as flags** — não coloque em um
  repositório público ao qual os participantes tenham acesso.
- O `.gitignore` do CTFd ignora `CTFd/plugins/*` e `*.log`. Para versionar os
  jogos e o log do desafio 7, force a inclusão:

  ```bash
  git add -f CTFd/plugins/cofre_game CTFd/plugins/intranet_game CTFd/plugins/servidor_game
  git add -f CTFd/plugins/servidor_game/files/07_auth.log
  ```

- `cloudflared.deb` é um binário grande usado para o túnel; provavelmente não
  deve entrar no commit.
- `.data/` (banco de dados, uploads e logs) já é ignorado e não deve ser
  versionado — os desafios e as flags ficam no banco, não nesta pasta.

---

## Créditos

O CTF Igarassu 2026 é construído sobre o **[CTFd](https://github.com/CTFd/CTFd)**,
um framework de Capture The Flag focado em simplicidade e personalização, com
suporte a desafios, dicas, flags, placares, plugins e temas.

- Código original: https://github.com/CTFd/CTFd
- Documentação: https://docs.ctfd.io/
- Guia de instalação: https://docs.ctfd.io/docs/deployment/installation
- Demo oficial: https://demo.ctfd.io/

![CTFd is a CTF in a can.](https://github.com/CTFd/CTFd/blob/master/CTFd/themes/core/static/img/scoreboard.png?raw=true)

Créditos do projeto original:

- Logo por [Laura Barbera](http://www.laurabb.com/)
- Tema por [Christopher Thompson](https://github.com/breadchris)
- Som de notificação por [Terrence Martin](https://soundcloud.com/tj-martin-composer)
