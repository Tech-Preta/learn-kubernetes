# Learn Kubernetes

**Learn Kubernetes** e um explicador visual e interativo de Kubernetes. O projeto transforma conceitos, objetos e fluxos de um cluster em cenas isometricas passo a passo, com explicacoes em portugues e suporte parcial a ingles.

O conteudo cobre **83 licoes em 14 partes**, baseadas na documentacao oficial do Kubernetes.

## Visao geral

Cada licao apresenta:

- uma cena SVG isometrica criada a partir de dados;
- passos numerados com texto, objetivos, metricas e fontes;
- navegacao por teclado, hash e menu lateral;
- tema claro e escuro;
- suporte a leitores de tela e sintese de voz;
- persistencia do idioma escolhido no navegador.

O projeto nao usa framework, gerador de sites ou dependencia de runtime. Os arquivos em `prototype/` podem ser abertos diretamente no navegador ou publicados em um host estatico.

## Principais topicos

- Problema, control plane e arquitetura do no
- Objetos, Pods, workloads e scheduling
- Rede, DNS, Services e NetworkPolicy
- Volumes, PV/PVC, StorageClass e CSI
- ConfigMaps, Secrets e criptografia
- RBAC, autenticacao, admissao e Pod Security
- CRDs, controllers, webhooks e operadores
- Rollouts, upgrades, backup e recuperacao de desastres

## Executar localmente

Nao e necessario instalar pacotes.

### Abrir diretamente

```bash
open prototype/index.html
```

No Linux ou Windows, abra `prototype/index.html` pelo navegador ou sirva o diretorio:

```bash
python3 -m http.server 8765 --directory prototype
```

Depois acesse `http://localhost:8765`.

### Usar uma licao ou idioma

```text
http://localhost:8765/?lesson=life-of-a-pod
http://localhost:8765/?lesson=request-path&lang=en
http://localhost:8765/#step-7
```

Exemplos principais:

- `life-of-a-pod` — vida de um Pod;
- `request-path` — caminho de uma requisicao;
- `where-data-lives` — onde o dado fica.

## Executar com Docker

```bash
docker compose up -d
```

A aplicacao ficara disponivel em `http://localhost:28081` por padrao.

Para usar outra porta:

```bash
docker run --rm -p 9080:80 nataliagranato/learn-kubernetes:latest
```

O Dockerfile usa `nginx:stable-alpine` e publica o conteudo estatico da pasta `prototype/`.

## Controles

| Acao | Controle |
|---|---|
| Navegar entre passos | `Seta esquerda` / `Seta direita` |
| Pausar o trafego da cena | `Espaco` |
| Repetir a cena | `R` |
| Abrir uma lição | Botao `Licoes` ou `⌘K` / `Ctrl+K` |
| Abrir um passo direto | `#step-N` na URL |
| Trocar idioma | Seletor `PT` / `EN` |
| Fechar menus | `Esc` |

O idioma pode ser informado por `?lang=pt-BR` ou `?lang=en`. A preferencia fica salva no `localStorage`.

## Estrutura do projeto

```text
.
├── prototype/
│   ├── index.html          # interface estatica
│   ├── app.js              # motor de cena, navegacao e acoes
│   ├── lesson*.js          # dados das licoes
│   ├── i18n.js             # textos da interface
│   ├── text-en.js          # traducoes disponiveis
│   └── check.mjs           # validador de conteudo
├── docs/
│   ├── architecture.md     # arquitetura do projeto
│   ├── content-model.md    # modelo e regras das licoes
│   ├── accessibility.md    # requisitos e auditoria
│   └── roadmap.md          # estado e proximos passos
├── Dockerfile
└── docker-compose.yml
```

O fluxo segue esta separacao:

```text
Dados da lição → Motor isometrico → Interface
```

O motor nao conhece regras especificas das licoes, e cada licao declara entidades, links, fluxos e estados sem executar codigo no navegador.

## Validar o conteudo

O validador pode ser executado com Node.js:

```bash
node prototype/check.mjs prototype/lesson*.js
```

Ele verifica IDs, passos, capitulos, entidades, links, fluxos, metricas, objetivos, traducoes e fontes. As verificacoes sao executadas pelo GitHub Actions a cada push e pull request.

Para verificar a sintaxe dos arquivos JavaScript:

```bash
node --check prototype/app.js
for file in prototype/lesson*.js; do node --check "$file"; done
```

## Adicionar ou traduzir uma licao

Antes de criar uma lição, leia [Modelo de conteúdo](docs/content-model.md). Ele define o schema, os invariantes e as regras de autoria.

As lições ficam em `prototype/lesson*.js`. Os textos da interface e as traducoes em ingles ficam em `prototype/i18n.js` e `prototype/text-en.js`.

Uma lição deve:

1. usar uma ideia clara por passo;
2. mostrar em cena tudo o que o texto afirma;
3. citar fontes em `kubernetes.io` para cada comportamento;
4. incluir descricao alternativa da cena;
5. passar no validador;
6. ser revisada em tema claro e escuro.

## Documentacao

- [Arquitetura](docs/architecture.md)
- [Modelo de conteúdo](docs/content-model.md)
- [Acessibilidade](docs/accessibility.md)
- [Roadmap](docs/roadmap.md)

## Publicacao com Docker

A imagem publicada e `nataliagranato/learn-kubernetes`.

O workflow de Docker publica uma tag `latest` na branch `main`, tags com o hash curto do commit e tags SemVer para releases `v*`. O mesmo workflow atualiza `docker-compose.yml` com a nova tag.

## Contribuir

Contribuicoes de conteudo, revisao tecnica, traducoes e melhorias de acessibilidade sao bem-vindas.

1. Crie uma branch a partir de `main`.
2. Adicione ou revise a lição.
3. Execute o validador.
4. Abra um pull request descrevendo a mudança e as fontes consultadas.
