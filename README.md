# learn-kubernetes

Explicador visual do Kubernetes, no formato de cena isométrica passo a passo: cada lição mostra um sistema funcionando, o que muda em cada passo e por que muda.

Base de conteúdo: documentação oficial do Kubernetes **v1.37.4** (última versão estável).

## Como rodar

Sem build, sem instalação:

```bash
open prototype/index.html
open "prototype/index.html?lesson=request-path"
```

Ou sirva a pasta, se preferir:

```bash
python3 -m http.server 8765 --directory prototype
```

Controles: `←`/`→` navega, `Espaço` pausa o tráfego, `R` repete a cena, `#step-7` abre um passo direto.

## Validar o conteúdo

```bash
node prototype/check.mjs prototype/lesson*.js
```

O validador checa o schema da lição: ids únicos, capítulos válidos, entidades visíveis, links com pontas visíveis, fluxos sobre links desenhados, métricas numéricas e objetivos dentro do intervalo. Roda em CI a cada push.

## Documentação

- [Arquitetura](docs/architecture.md): camadas, motor de cena, orçamentos e decisões.
- [Modelo de conteúdo](docs/content-model.md): schema da lição, invariantes e regras de autoria.
- [Roadmap](docs/roadmap.md): 14 partes, milestones e critério de pronto.

## Escopo

Protótipo de formato, não produto final. Duas lições prontas:

- **A vida de um Pod**: 10 passos, do `kubectl apply` à substituição do Pod que falhou.
- **O caminho de uma requisição**: 12 passos, do nome do Service ao DNAT no nó, com Service, EndpointSlice, CoreDNS e kube-proxy.
- **Onde o dado mora**: 11 passos, do emptyDir ao mount do CSI, com PVC, StorageClass, PV, modos de acesso e reclaim policy.
