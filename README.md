# ![](https://github.com/CTFd/CTFd/blob/master/CTFd/themes/core/static/img/logo.png?raw=true)

![CTFd MySQL CI](https://github.com/CTFd/CTFd/workflows/CTFd%20MySQL%20CI/badge.svg?branch=master)
![Linting](https://github.com/CTFd/CTFd/workflows/Linting/badge.svg?branch=master)
[![Documentation Status](https://api.netlify.com/api/v1/badges/6d10883a-77bb-45c1-a003-22ce1284190e/deploy-status)](https://docs.ctfd.io)

## What is CTFd?

CTFd is a Capture The Flag framework focusing on ease of use and customizability. It comes with everything you need to run a CTF and it's easy to customize with plugins and themes.

![CTFd is a CTF in a can.](https://github.com/CTFd/CTFd/blob/master/CTFd/themes/core/static/img/scoreboard.png?raw=true)

## Features

- Create your own challenges, categories, hints, and flags from the Admin Interface
  - Dynamic Scoring Challenges
  - Unlockable challenge support
  - Challenge plugin architecture to create your own custom challenges
  - Static & Regex based flags
    - Custom flag plugins
  - Unlockable hints
  - File uploads to the server or an Amazon S3-compatible backend
  - Limit challenge attempts & hide challenges
  - Automatic bruteforce protection
- Individual and Team based competitions
  - Have users play on their own or form teams to play together
- Scoreboard with automatic tie resolution
  - Hide Scores from the public
  - Freeze Scores at a specific time
- Scoregraphs comparing the top 10 teams and team progress graphs
- Markdown content management system
- SMTP + Mailgun email support
  - Email confirmation support
  - Forgot password support
- Automatic competition starting and ending
- Team management, hiding, and banning
- Customize everything using the [plugin](https://docs.ctfd.io/docs/plugins/overview) and [theme](https://docs.ctfd.io/docs/themes/overview) interfaces
- Importing and Exporting of CTF data for archival
- And a lot more...

## Install

The easiest way to get started is to use a [Hosted CTFd instance](https://ctfd.io/pricing/).

For self-hosted installations, check out the [CTFd docs](https://docs.ctfd.io/) for [deployment options](https://docs.ctfd.io/docs/deployment/installation) and the [Getting Started](https://docs.ctfd.io/tutorials/getting-started/) guide.

Below is a summary of a few options for self-hosting CTFd:

### Docker

You can use Docker Compose with the following command from the source repository:

`docker compose up`

To use the auto-generated Docker images directly:

`docker run -p 8000:8000 -it ctfd/ctfd`

### Development

1. Install [uv](https://docs.astral.sh/uv/getting-started/installation/) and run `uv sync` to create a virtualenv with the dependencies installed.
   - You can also install into an existing environment with `pip install -r requirements.txt`, which is generated from `uv.lock`.
2. Modify [CTFd/config.ini](https://github.com/CTFd/CTFd/blob/master/CTFd/config.ini) to your liking.
3. Use `uv run serve.py` or `uv run flask run` in a terminal to drop into debug mode.

## Live Demo

https://demo.ctfd.io/

## Support

If you prefer commercial support or have a special project, feel free to [contact us](https://ctfd.io/contact/).

## Managed Hosting

Looking to use CTFd but don't want to deal with managing infrastructure? Check out [the CTFd website](https://ctfd.io/) for managed CTFd deployments.

## Credits

- Logo by [Laura Barbera](http://www.laurabb.com/)
- Theme by [Christopher Thompson](https://github.com/breadchris)
- Notification Sound by [Terrence Martin](https://soundcloud.com/tj-martin-composer)

---

# CTF Igarassu — personalização sobre o CTFd

Esta é uma instalação do CTFd adaptada para o **CTF Igarassu**. O conteúdo
acima é do CTFd original; a partir daqui está a documentação do que foi feito
no nosso CTF.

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
