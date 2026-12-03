# Cyberbox2077

Um RPG Incremental e de Combate Tático ASCII com temática Cyberpunk, construído com 100% Vanilla JS (ES Modules nativos), sem dependências, frameworks ou ferramentas de build. Você é um Fantasma fragmentado em uma rede controlada por Mega-Corporações. Recupere suas memórias, quebre a vigilância e enfrente a Singularidade.

## 🌃 O Jogo
CyberBox 2077 mistura mecânicas de jogos incrementais (geração passiva de Bytes e RAM) com combate tático em grid ASCII, gerenciamento de recursos e uma narrativa existencialista inspirada em *Neuromancer*, *Cyberpunk 2077*, *Ghost in the Shell*, *Matrix* e outras histórias de temática cyberpunk.

### ⚡ Features Principais
- **Zero Dependencies (ES Modules):** 100% Vanilla HTML5, CSS3 e JavaScript modularizado. Todo o universo roda nativamente no navegador sem build tools.
- **Combate Tático ASCII:** Lute contra corporações, inteligências artificiais corrompidas e Chefões de distritos com mecânicas únicas (como a Singularidade de Babel e seu ICE adaptativo).
- **Vigilance Breaker:** Um minigame de sincronização de frequência para invadir torres do governo (inspirado em *Watch Dogs*).
- **Mundo Vivo:** Fóruns na Dark Web (BBS), flutuações de mercado, invasões da MaxTac ativadas por um sistema de "Heat" e eventos aleatórios como a parasita *I.Actopus*.
- **Economia & Progressão:** Contrate mercenários, instale Cyberwares, expanda seu Esconderijo e sobreviva para alcançar o Protocolo de Renascimento (Prestige).
- **Progresso Offline & Save Portátil (v1.1):** O Cr4ck3rB0T continua minerando em standby (sem gerar Heat) e você pode exportar/importar seu save em Base64 para alternar entre PC e celular.
- **Pronto para Mobile (v1.1):** Layout responsivo com barra de status fixa, grid ASCII adaptável e D-Pad virtual para combate touch.

## 🚀 Como Jogar
Por ser uma aplicação web estática, não há instalação.
1. Acesse o jogo diretamente pelo navegador (Desktop ou Mobile): https://ferreiraecarlos.github.io/Cyberbox2077/
2. Para rodar localmente, clone ou baixe o repositório e suba um servidor HTTP simples na pasta do projeto (necessário para o carregamento de ES Modules):
   ```bash
   python3 -m http.server 8000

🛠️ Stack Tecnológico
DOM & UI: HTML5, CSS3 responsivo (base.css e mobile.css) e manipulação direta via Vanilla JS.

Arquitetura: ES Modules nativos (index.html, css/ e js/).

Game Loop: Utiliza requestAnimationFrame para o ciclo principal e setInterval para os subsistemas atmosféricos.

Estado e Persistência: Gerenciamento de estado customizado persistido via Window.localStorage, com cálculo de progresso offline e exportação/importação UTF-8 em Base64.


observação: construido 97% com I.A, uma brincadeira/jogo para aprender a usar I.A e testar meus conhecimentos.
Se você quiser contribuir com um café ou sugestões☕ -> Chave Pix aleatória: 54e28237-2c98-477a-88c7-a71589b0ee4f
