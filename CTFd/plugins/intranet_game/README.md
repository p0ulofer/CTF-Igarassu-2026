# Intranet Esquecida — jogo 3D em primeira pessoa

Plugin do CTFd que substitui o anexo do desafio 8 por uma sala 3D.

## Rotas

- `/intranet` (ou `/intranet/`): sala escura com o PC retrô sobre a mesa.
- `/intranet/download`: download de `08_pagina_intranet.html`.
- `/intranet/assets/*`: Three.js, CSS e lógica do jogo.

## Como funciona

- Câmera em primeira pessoa: WASD/setas para andar, arraste para olhar,
  roda do mouse para avançar/recuar. A mesa bloqueia o movimento.
- O navegador na tela do PC é desenhado em uma textura 1024×768: barra de
  título, menus, barra de endereço, toolbar e a página da intranet.
- O menu **Arquivo** abre um dropdown; o item **Baixar código fonte** baixa o
  HTML original. Os demais botões são apenas visuais.
- O papel “CÓDIGO FONTE” sobre a mesa apenas dá a dica de que é preciso baixar
  o código fonte; ele **não** baixa nada. O download é feito só pelo navegador.
- Os cliques usam a posição real do mouse sobre a cena (não um crosshair).

## Observações

- Three.js vendido localmente (`assets/three.min.js`), sem dependência de rede.
- Após alterar o plugin, reiniciar o container `ctfd` (bind mount somente-leitura).
- A flag e a senha/zip do desafio 9 não são afetadas.
