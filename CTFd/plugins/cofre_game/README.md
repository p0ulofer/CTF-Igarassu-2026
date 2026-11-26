# Cofre Trancado — jogo 3D

Plugin do CTFd que substitui os anexos do desafio 9 por uma sala 3D.

## Rotas

- `/cofre` (ou `/cofre/`): sala 3D com o cofre, caixas e 5 pistas.
- `/cofre/download`: download de `09_cofre.zip` (usado pelo clique no cofre).
- `/cofre/assets/*`: Three.js, CSS e lógica do jogo.

## Como funciona

- O cofre fica no centro da sala; clicar nele baixa o ZIP.
- As 5 pistas ficam espalhadas pelas paredes e sobre uma pilha de caixas.
- O progresso é salvo em `localStorage` (`cofre_papers_v1`).
- Ao coletar as 5 pistas, aparece a dica completa: há um animal (o nome não é
  revelado), o ano é 2026 e o separador é `#`.
- A senha do ZIP é `lobo#2026` (minúscula) e a flag `CTFIGA{zip_com_senha_media}`.

## Observações

- O plugin é carregado automaticamente pelo CTFd (SAFE_MODE desligado).
- Como o projeto usa bind mount somente-leitura, é necessário reiniciar o
  container `ctfd` após alterar arquivos deste plugin.
- O Three.js está vendido localmente (`assets/three.min.js`) para funcionar
  sem internet.
