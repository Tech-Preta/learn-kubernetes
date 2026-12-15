# Acessibilidade

A cena é SVG animado, então o risco maior não é a cor: é excluir quem usa leitor de tela ou teclado. Esta auditoria cobriu as três frentes do item M3 do roadmap.

## Como foi auditado

- **axe-core 4.10.2** com as regras `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` e `best-practice`, nos dois temas, com a busca aberta e em 320, 768 e 1280 px.
- **Teclado**: percurso só com `Tab`, `Shift+Tab`, setas, `Espaço`, `↵` e `esc`, sem mouse.
- **Leitor de tela**: verificação sobre a árvore de acessibilidade do navegador, que é a entrada do leitor, mais o anúncio da região viva. Não há NVDA, VoiceOver nem Orca instalados nesta máquina; o passe com leitor real segue como item aberto.

Resultado atual: **zero violações** nas três larguras e nos dois temas.

## O que foi encontrado e corrigido

| Achado | Correção |
| --- | --- |
| `aria-live` na lição inteira: cada troca de passo reanunciava corpo, métricas e objetivos | região viva curta, `#announcer`, com `Passo N de M: título`; a cena continua descrita pelo `alt` |
| PT/EN ativo com branco sobre `--rust`: **2,63:1** | fundo `--accent-ink` e texto `--sheet`: **6,2:1** |
| `--rust` como texto (lição atual, aviso de tradução): **3,3:1** | token `--accent-ink` (`#b24d24` no claro, `#e08a5f` no escuro): **4,7:1** |
| `✓` de objetivo concluído em `--green2`: **1,6:1** | token `--green-ink`: **5,6:1** |
| Anel de foco em `--rust` sobre o papel: **2,9:1** | `--accent-ink`: **4,5:1** |
| Borda dos pontos de navegação em `--line2`: **1,7:1** | `--muted`: **4,9:1** |
| Pontos de passo com 9 px e botões com ~31 px | 24 px de alvo, 44 px em ponteiro grosso ou até 600 px |
| Atalhos globais roubavam `Espaço` e setas de um controle focado | atalho ignorado quando o foco está em `button`, `a`, `summary`, `input` ou editável |
| 83 links de lição antes do conteúdo | movidos para o menu lateral **Lições** (diálogo modal com `inert` no fundo, foco no item atual, `Esc` devolve o foco ao botão); o link `Pular para o conteúdo` segue levando ao `h1` |
| Busca aberta deixava o fundo navegável pelo `Tab` | `inert` no conteúdo, resultado anunciado por `role="status"`, foco devolvido ao botão Buscar |
| Coluna com mínimo de 320 px estourava em 320 px | `minmax(0, 420px)`; sem rolagem horizontal nas três larguras |

## O que o leitor de tela recebe

Lição inteira em ordem, sem repetir a cena: região nomeada pelo `h1`, corpo em parágrafos, o que mudou, métricas com rótulo traduzido, objetivos com estado, descrição do diagrama e fontes com URL visível. Ao trocar de passo, só o anúncio curto:

```
Passo 4 de 7: O evento tem prazo
```

A cena é `role="img"` com `<title>` e `<desc>` atualizados a cada passo, e a descrição também aparece em texto no `<details>`, para quem prefere ler em vez de ouvir.

## Leitura em voz alta

O botão **Ouvir** ao lado do capítulo lê o passo com a voz do navegador (`speechSynthesis`, sem dependência): posição, título, corpo, o que mudou, métricas e a descrição da cena. Trocar de passo ou de idioma para a fala, o botão vira **Parar** enquanto fala, com `aria-pressed`, e some se o navegador não tiver síntese de voz.

## O que fica aberto

- Passe com NVDA ou VoiceOver em máquina real, com gravação do percurso.
- Auditar a tradução em inglês com o mesmo roteiro depois que as 83 lições estiverem traduzidas.
