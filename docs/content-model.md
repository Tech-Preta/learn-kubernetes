# Modelo de conteúdo

Uma lição é um objeto registrado em `window.LESSONS`, com o `id` como chave. Nada é renderizado antes; o motor lê o objeto e desenha. Isso mantém conteúdo e código separados e permite validar a lição sem abrir o navegador.

## Esqueleto

```js
window.LESSONS = Object.assign(window.LESSONS || {}, {
"life-of-a-pod": {
  "id": "life-of-a-pod",
  title: "A vida de um Pod",
  summary: "Uma frase sobre o que a lição responde.",
  minutes: 12,
  level: "beginner",
  version: "v1.37.4",
  metrics: ["podsReady", "traffic", "restarts"],
  legend: [{ id: "pod", label: "Pod", color: "var(--green)" }],
  goals: [{ text: "Por que o Pod nasce Pending", step: 5 }],
  world: { ... },
  links: { ... },
  steps: [ ... ]
}
});
```

Cada arquivo pode registrar mais de uma lição, desde que cada chave seja o `id` da lição. O validador carrega os arquivos em um contexto isolado e checa todas as lições registradas.

Um arquivo por parte, quando as lições são conceituais e compartilham vocabulário (`lesson-problem.js`, `lesson-control-plane.js`, `lesson-node.js`, `lesson-objects.js`, `lesson-pods.js`, `lesson-workloads.js`, `lesson-networking.js`, `lesson-volumes.js`, `lesson-config.js`, `lesson-scheduling.js`, `lesson-security.js`, `lesson-extension.js`, `lesson-reliability.js`, `lesson-systems.js`), ou um arquivo por arquétipo de cena (`lesson.js`, `lesson-network.js`, `lesson-storage.js`). A ordem de carga em `index.html` define a ordem dos links no topo e a lição que abre sem `?lesson=`.

## Tradução

Texto e cena ficam separados. O arquivo da lição guarda o original em pt-BR; `text-en.js` guarda só o texto em inglês, indexado por `id` da lição e por `id` do passo:

```js
window.LESSON_TEXT = { en: { "apply-lifecycle": {
  title: "...", summary: "...",
  legend: { cli: "kubectl" },      // rótulo da legenda por id de entidade
  labels: { ctrl: "controllers" },  // rótulo desenhado na cena, por id de entidade
  goals: ["...", "...", "...", "..."],  // mesma ordem e tamanho
  steps: { arquivo: {
    title: "...", body: ["..."], changes: ["+ ..."],
    sources: ["API concepts"],  // mesma ordem e tamanho dos sources do original
    alt: "..."
  } }
} } };
```

O motor resolve `LESSON_TEXT[idioma][lição]` e cai no original campo a campo. Lição sem tradução continua legível: a interface avisa que está exibindo o original. `world`, `links` e `scene.visible` nunca são duplicados, então a cena não pode divergir entre idiomas.

Strings de interface, capítulos e rótulos de métrica vivem em `i18n.js`, com o mesmo conjunto de chaves em cada idioma. O validador falha se faltar chave, se a tradução citar passo inexistente ou se `goals`/`sources` tiverem tamanho diferente do original.

Idioma vem de `?lang=`, senão do `localStorage`, senão `pt-BR`. Trocar de idioma não recarrega a página e mantém o passo; o hash `#step-n` continua valendo.

## Campos da lição

| Campo | Tipo | Regra |
|---|---|---|
| `id` | string | slug único, igual à chave no registro |
| `title` | string | nome curto da lição |
| `summary` | string | uma frase, sem promessa que o texto não cumpra |
| `minutes` | número | tempo de leitura estimado, > 0 |
| `level` | `beginner` \| `intermediate` \| `advanced` | nível do público |
| `version` | string | versão do Kubernetes que a lição descreve, ex. `v1.37.4` |
| `metrics` | string[] | pelo menos 3 chaves; todo passo informa todas |
| `legend` | `{id,label,color}[]` | pelo menos 3 itens, cores em variável CSS |
| `goals` | `{text,step}[]` | `step` é 1-based e dentro do total de passos |

## Mundo (`world`)

Cada entidade é declarada uma vez:

```js
"api": { "type": "node", "x": -2, "y": -5, "label": "API server", "tone": "violet" }
```

| Campo | Obrigatório | Regra |
|---|---|---|
| `type` | sim | `node`, `pod`, `db`, `ring` ou `user` |
| `x`, `y` | sim | coordenadas do mundo, ~`−8..8`; o motor projeta para a tela |
| `z` | não | elevação em unidades de mundo (pods sobre um nó usam `0.85`) |
| `label` | não | texto curto; vazio é válido, mas evite rótulo sobreposto |
| `tone` | não | `violet`, `sand`, `green`, `rust`; padrão `sand` |

### Primitivos

| Tipo | Desenho | Usado para |
|---|---|---|
| `node` | caixa isométrica com linhas de topo | API server, scheduler, nó worker |
| `pod` | caixa pequena com LED | Pod em qualquer estado |
| `db` | cilindro | etcd, volume persistente |
| `ring` | anel tracejado | Service, objeto virtual |
| `user` | ficha sobre losango | pessoa, cliente, `kubectl` |

Um `card` não é entidade do mundo: é uma anotação fixa no canto superior direito da cena, com título e até ~6 linhas.

## Links (`links`)

```js
"api-etcd": { "from": "api", "to": "etcd", "label": "write", "style": "solid" }
```

| Campo | Obrigatório | Regra |
|---|---|---|
| `from`, `to` | sim | ids existentes no mundo |
| `label` | não | rótulo curto no meio da curva |
| `style` | não | `solid` ou `dashed`; padrão `solid` |
| `bend` | não | deslocamento do ponto de controle; negativo curva para o outro lado. Use quando a linha cruzar um nó |

Um link só aparece se o passo o listar em `scene.links`, e as duas pontas precisam estar visíveis.

## Passos (`steps`)

```js
{
  "id": "schedule",
  "short": "scheduler",
  "chapter": "technique",
  "title": "O scheduler escolhe o nó",
  "body": ["Parágrafo que explica o que mudou."],
  "changes": ["+ Pod vinculado ao nó 1"],
  "sources": [{ "label": "kube-scheduler", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" }],
  "metrics": { "podsReady": 1, "traffic": 0, "restarts": 0 },
  "scene": {
    "alt": "O scheduler observa a fila e liga o Pod ao nó 1.",
    "visible": ["api", "scheduler", "node1", "q1", "pod1"],
    "links": ["scheduler-api", "scheduler-node1"],
    "flows": [{ "link": "scheduler-api", "kind": "write", "rate": 0.4 }],
    "status": { "pod1": "ok" },
    "pulse": ["q1"],
    "card": { "title": "Decisão", "lines": ["filtra nós", "pontua", "vincula"] }
  }
}
```

| Campo | Regra |
|---|---|
| `id`, `short` | únicos na lição; `short` aparece na trilha de progresso |
| `chapter` | `setup`, `problem`, `technique`, `insight`, `solution`, `tradeoff` ou `recap` |
| `title` | uma ideia por passo, no máximo 60 caracteres |
| `body` | 1 a 3 parágrafos curtos; sem marcadores |
| `changes` | 0 a 4 itens; `+` para o que nasceu, qualquer outro prefixo vira aviso |
| `sources` | >= 1 `{label, url}`; URL em `https://kubernetes.io/`, apontando para a página da versão |
| `metrics` | exatamente as mesmas chaves de `lesson.metrics`, sempre numéricas |
| `scene.alt` | obrigatório; descreve a cena inteira em uma ou duas frases |
| `scene.visible` | >= 1 entidade existente; o motor desenha só o que está aqui |
| `scene.links` | links existentes, com as duas pontas visíveis |
| `scene.flows` | `link` precisa estar em `scene.links`; `rate` em `(0, 1]`; `kind` em `request`, `write`, `bind`, `start`, `ready`, `new` |
| `scene.status` | mapa `entidade → estado`; o motor aplica a classe `st-<estado>` |
| `scene.pulse` | entidades que piscam; use em no máximo 2 por passo |
| `scene.card` | `{title, lines[]}`; no máximo 6 linhas curtas |
| `scene.view` | opcional; `{x, y, z?, zoom}` fixa centro e zoom da câmera em vez do enquadramento automático; `zoom` em `(0.2, 3]` |

## Invariantes verificadas

`prototype/check.mjs` roda em CI e falha o build quando:

- dois passos repetem `id` ou `short`;
- um passo usa capítulo ou primitivo desconhecido;
- `scene.visible` cita entidade que não existe;
- um link aparece sem as duas pontas visíveis;
- um fluxo aponta para link não desenhado, ou tem `rate` fora de `(0, 1]`;
- um passo omite ou inventa chave de métrica, ou usa valor não numérico;
- um objetivo aponta para passo inexistente;
- falta `scene.alt`, `body` vazio, `changes` não é lista;
- `sources` vazio, sem `label` ou com URL fora de `kubernetes.io`.

O validador não julga o texto. Ele impede que a cena quebre; a precisão factual é revisão humana.

## Regras de autoria

1. **Uma ideia por passo.** Se o passo precisa de duas frases começando com "e também", são dois passos.
2. **A cena prova o texto.** O que o parágrafo afirma precisa estar visível: um link, um fluxo, um estado, uma métrica.
3. **Fonte por afirmação.** Todo comportamento descrito tem link para `https://kubernetes.io/docs/...` na versão da lição. Sem fonte, o passo não entra.
4. **Nome oficial.** Use o nome do objeto como a documentação usa (`EndpointSlice`, não "lista de endpoints").
5. **Português claro.** Termo técnico aparece uma vez em inglês, com explicação curta entre parênteses.
6. **Estado final honesto.** Lições de falha terminam mostrando o que o Kubernetes faz e o que ele não faz sozinho.