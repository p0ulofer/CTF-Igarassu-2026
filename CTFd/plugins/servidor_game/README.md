# Invasão no Servidor — jogo da sala de servidores

Plugin do CTFd que substitui o anexo do desafio 7 por uma sala 3D.

## Rotas

- `/servidor` (ou `/servidor/`): sala com racks, console e notebook.
- `/servidor/download`: download de `07_auth.log`.
- `/servidor/assets/*`: Three.js, CSS e lógica do jogo.

## Dinâmica

1. Arraste para girar a câmera e role para aproximar.
2. Pegue o USB com o mouse e arraste até a porta USB do rack principal.
3. Arraste a outra ponta do cabo até a porta do notebook.
4. Com as duas pontas conectadas, clique em **Baixar logs** na tela do notebook.

O HUD mostra o estado de cada conexão. O log servido contém a linha do invasor
com `Acepted` (sem o segundo `c`).

## Observações

- Three.js vendido localmente (`assets/three.min.js`), sem dependência de rede.
- Após alterar o plugin, reiniciar o container `ctfd` (bind mount somente-leitura).
