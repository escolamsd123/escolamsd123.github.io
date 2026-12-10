PÁGINA DO PROFESSOR PADOVA
==========================

COMO ABRIR
----------
Dê duplo clique no arquivo "index.html".
Não precisa instalar nada nem ter internet.

ESTRUTURA
---------
Portfolio/
  index.html        -> textos, seções e depoimentos
  css/style.css     -> cores, fontes e layout
  js/main.js        -> chuva Matrix, animações, contadores e PadovaBot

BOT PADOVABOT
-------------
A seção "Bot" tem um chat com avatar em pixel art.
As respostas usam a API gratuita e sem chave do Pollinations
(https://text.pollinations.ai). Se a API falhar, o bot responde
com um banco de respostas local sobre programação, hardware,
redes e estudos.
O bot deixa claro no site que é um assistente virtual inspirado
no professor, não o professor de verdade.

O QUE EDITAR (procure os comentários "EDITE AQUI" no index.html)
-----------------------------------------------------------------
1) Sobre o professor: parágrafos e lista de destaques.
2) Números: anos ensinando, alunos inspirados, dedicação.
3) Áreas/Matérias: os quatro cards (título e descrição).
4) Depoimentos: troque pelas frases reais dos alunos.
5) Contato: coloque o e-mail verdadeiro do professor.
6) Título da aba: tag <title> no topo do index.html.
7) Bot: o prompt do PadovaBot fica em js/main.js (SYSTEM_PROMPT).

DICA
----
Mantenha os três arquivos juntos na mesma pasta, senão o estilo
e a chuva param de aparecer.

PUBLICAR DE GRAÇA (GitHub Pages)
--------------------------------
1) Crie uma conta no github.com
2) Crie um repositório chamado  seuusuario.github.io
3) Envie os arquivos (index.html, css/, js/) pra esse repositório
4) Em alguns minutos o site fica em: https://seuusuario.github.io

Feito com HTML, CSS e JavaScript. Sem frameworks. :)
