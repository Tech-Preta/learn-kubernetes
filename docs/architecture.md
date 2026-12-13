# Arquitetura

## Objetivo

Ensinar como o Kubernetes funciona mostrando o sistema se movendo, não descrevendo o sistema. Cada lição é uma cena isométrica com passos numerados; o texto explica o que acabou de mudar na cena.

## Fora de escopo

- Backend, conta de usuário, progresso sincronizado.
- Simulador real de cluster. A cena é didática, não um emulador.
- Framework de UI. O protótipo é DOM e SVG puros.

## Camadas

```mermaid
flowchart LR
  A["Lição (dados)<br/>lesson.js"] --> B["Motor de cena<br/>projeção + SVG"]
  B --> C["Shell da lição<br/>texto, métricas, objetivos"]
  C --> D["Navegação<br/>hash, teclado, tema"]
```

Três camadas, uma direção: **conteúdo → cena → interface**. O motor não conhece Kubernetes; a lição não conhece SVG. Trocar o conteúdo não exige tocar no motor, e melhorar o desenho não exige tocar no texto.

### 1. Conteúdo (`prototype/lesson.js`)

Cada lição é um objeto JSON registrado em `window.LESSONS`, indexado por id. Contém metadados, o **mundo** (todas as entidades e links que a lição pode usar), os **passos** e os **objetivos**. O schema está em [content-model.md](content-model.md). A página escolhe a lição por `?lesson=<id>` e cai na primeira quando o parâmetro falta.

O mundo é declarado uma vez e reutilizado: cada passo só escolhe o que está visível. Isso evita repetir coordenadas em 10 passos e mantém a cena geometricamente consistente.

### 2. Motor de cena (`prototype/app.js`)

- **Projeção isométrica**: `x' = CX + (x − y)·S·cos30`, `y' = CY + (x + y)·S·0,5 − z·S`, com `S = 34 px` e centro em `(450, 300)`. Coordenadas do mundo são pequenas (`−7..7`), a tela é derivada.
- **Cinco primitivos**: `node` (caixa), `pod` (caixa pequena com LED), `db` (cilindro), `ring` (anel, para Service), `user` (ficha, para a pessoa ou o cliente). Cada primitivo é uma função que desenha polígonos/elipses em SVG.
- **Links**: bezier quadrática entre âncoras, com `style` (`solid`/`dashed`), rótulo e `bend` opcional para desviar de obstáculos.
- **Fluxos**: um `<circle>` por fluxo, posicionado com `getPointAtLength` a cada frame. `rate` controla a velocidade, `offset` espalha as partículas. Um único `requestAnimationFrame` move todos os fluxos de todos os passos.
- **Continuidade**: cada entidade e cada link tem um `<g>` guardado num mapa por id. O render não limpa o SVG: atualiza o `transform` de quem fica, desenha quem entra e apaga com fade quem sai. A posição anima por transição CSS de `transform`, então o leitor não perde a referência espacial entre passos.
- **Enquadramento (câmera)**: um `<g id="camera">` envolve grade, links, entidades e fluxos. Sem `scene.view`, o motor calcula o retângulo de quem está visível, aplica padding e reserva a faixa do cartão, e centraliza com escala entre `0.65` e `1.5`. Com `scene.view = {x, y, z?, zoom}`, o passo fixa o centro e o zoom, útil quando a cena é maior que a grade ou quando dois passos devem manter o mesmo enquadramento.
- **Render por passo**: atualiza entidades e links existentes, cria os novos, remove os que saíram. Custo proporcional à cena, sem diffing e sem framework.

### 3. Interface

- **Navegação**: `←`/`→`, botões, pontos clicáveis e `#step-N` (link direto e recarregável).
- **Tema**: variáveis CSS em `:root` e `[data-theme="dark"]`, escolha salva em `localStorage`, padrão vindo de `prefers-color-scheme`.
- **Movimento**: `prefers-reduced-motion` inicia a cena pausada em vez de remover a animação. O usuário decide se quer ver o tráfego. As transições de posição e de opacidade também caem para troca instantânea pela mesma media query.
- **Acessibilidade**: cada passo carrega `scene.alt`, um parágrafo que descreve a cena para leitor de tela; os pontos são botões com `aria-label` e `aria-current`; o botão de pausa usa `aria-pressed`.
- **Segurança**: o texto entra no DOM via `innerHTML`, portanto o conteúdo é tratado como confiável e versionado no repositório. Conteúdo de terceiros exigiria sanitização antes de entrar.

## Decisões

| Decisão | Motivo | Quando rever |
|---|---|---|
| Sem framework, DOM + SVG puros | O protótipo inteiro tem ~39 KB sem minificar e abre por `file://`. Framework só acrescentaria etapa de build. | Se a navegação entre lições e a busca exigirem estado compartilhado complexo. |
| Conteúdo como dado, não JSX | Permite validar, traduzir e gerar páginas sem executar a cena. | Se o conteúdo precisar de componentes interativos por passo. |
| Mundo único por lição, visibilidade por passo | Evita 10 cópias de coordenadas e mantém a cena estável entre passos. | Se uma lição precisar de dois cenários com geometrias incompatíveis: aí viram duas lições. |
| Primitivos fixos, não biblioteca de formas | Cinco formas cobrem as 14 partes planejadas. | Quando surgir um conceito sem forma (ex.: CRD genérico), adicionar um primitivo, não um sistema. |
| Hash routing | Funciona em hospedagem estática, sem servidor de rotas. | Se SEO por lição for requisito: gerar HTML por lição no build. |
| Validador em Node sem dependências | Roda em CI com `node` e nada mais. | Se o schema crescer a ponto de precisar de JSON Schema formal. |

## Orçamentos

| Item | Limite | Hoje |
|---|---|---|
| Peso da página (HTML + motor + 83 lições + dicionários) | 1280 KB sem minificar | ~836 KB |
| Requisições por página | 20 (HTML, CSS inline, 19 JS) | 20 |
| Dependências de runtime | 0 | 0 |
| Dependências de desenvolvimento | 1 (`node`, já no runner) | 0 |

Sem build significa sem `npm install`, sem lockfile e sem cache de dependências no CI. Se o projeto adotar Vite depois, esse é o momento de revisar os orçamentos, não antes.

## Publicação

O protótipo é estático e pode ser servido por qualquer host de arquivos. O caminho previsto: `prototype/` publicado como preview e, quando houver mais de uma lição, um índice estático gerado a partir dos arquivos de conteúdo.

## Riscos conhecidos

- **Custo é conteúdo, não código.** 60 lições × ~12 passos ≈ 700 passos para escrever, revisar e citar. O motor já está no limite útil de simplicidade; o gargalo é editorial.
- **Isométrico não escala para tudo.** Redes com muitos nós e YAML longo precisam de outro enquadramento. Por isso a parte 01 vai testar o formato antes de comprometer as 14 partes.
- **Fonte da verdade é a documentação oficial.** Toda afirmação de comportamento precisa de link para `kubernetes.io/docs` na versão v1.37.4. Sem isso, o texto vira opinião.