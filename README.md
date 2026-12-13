# 🐾 Pokétina

Jogo de captura de criaturinhas feito pela minha irmã. Explore a floresta,
lance orbes, complete a coleção e construa a sua base!

## Como jogar

- 🧭 **Explorar** gasta 1 orbe e pode revelar uma criatura
- 🔮 **Lançar orbe** tenta capturar a criatura encontrada
- 📒 **Tinadex** mostra todas as criaturas descobertas
- 🏰 **Base** permite construir prédios com cristais:
  - ⛺ Abrigo: +1 orbe por exploração
  - 💎 Fonte de Cristais: +1 cristal por segundo
  - 🏟️ Arena: +8% de chance de captura
  - 🛡️ Escudo da Base: cada escudo bloqueia metade do roubo de cristais
  - 🗼 Torre de Vigia: +15% de chance de criaturas raras
  - ⛩️ Santuário: dobra o poder da base

O progresso é salvo automaticamente no navegador.

## 😈 Cuidado com os vilões!

A cada 10 explorações, um vilão ataca a base. Só um exército de guardiões
forte (poder da base) consegue vencê-los:

| Vilão | Poder | Recompensa |
|---|---|---|
| 🐀 Ratinho Ladrão | 12 | 40 💎 |
| 🧙‍♀️ Bruxa do Cipoal | 35 | 80 💎 |
| 😈 Rei das Sombras | 70 | 150 💎 |

Se você perder a batalha, o vilão rouba 25% dos seus cristais — e, se você
já tiver guardiões, ainda **sequestra uma criatura** da sua coleção! Na
próxima invasão ele volta para a revanche: vença para resgatar seu guardião
(a criatura aparece marcada como "😈 Sequestrado!" na aba Tinadex).
O Rei das Sombras volta a atacar mesmo depois de derrotado...

## Como rodar

```bash
npm install
npm run dev
```

Depois abra o endereço que aparecer no terminal (geralmente `http://localhost:5173`).

## ☀️ Orbes diários

A cada novo dia, os orbes **resetam para 10** — volte todo dia pra explorar!
Se o jogo ficar aberto virando a meia-noite, ele recarrega sozinho.

## ✨ Evoluções

Cada pokétina tem até **2 evoluções**! Capture **3 iguais** e o botão
**"✨ Evoluir (usa 2)"** aparece no cartão dela na Tinadex:

- 1ª evolução: o poder multiplica **×2,5**
- 2ª evolução: o poder multiplica **×6**

Exemplo: Flamiguito (3) → Flamigato (8) → Flamitano (18)

O poder das evoluções conta para o **Poder da Base** — a melhor forma de
enfrentar vilões cada vez mais fortes!

## 💻 No computador

### Navegador

O mesmo endereço funciona no PC: em telas grandes o jogo mostra os três
painéis lado a lado (Mundo | Tinadex | Base) e você pode usar a **barra de
espaço** para explorar, lançar orbes e batalhar.

### Programa para Windows (.exe)

Também dá para baixar um programa com janela própria:

1. Abra a aba **Actions** do repositório
2. Clique no workflow **Build Windows** mais recente
3. Baixe o artefato **Poketina-Windows** (arquivo `Poketina-x.x.x.exe`)
4. Dê dois cliques no arquivo — não precisa instalar nada

Para gerar o `.exe` localmente: `npm run build:exe`.

## 🎵 Música

O jogo tem uma musiquinha chiptune que toca em loop. Toque no botão 🔊 no
canto superior para ligar (os navegadores só permitem som depois de um
toque na tela). Ela é gerada direto pelo navegador com Web Audio API —
sem arquivos de áudio.

## Tecnologias

- React + TypeScript
- Vite
- Tailwind CSS v4
- Framer Motion
- Web Audio API (música chiptune)
- Electron (versão para Windows)
