# Roadmap

## Estado atual

Oitenta e três lições prontas, o motor de cena com transições e o validador. As partes 01 a 14 estão concluídas.

| # | Parte | Lições | Docs de origem | Estado |
|---|---|---|---|---|
| 01 | O problema | 4 | Overview, Components | 4 de 4 |
| 02 | Control plane | 6 | Cluster Architecture, etcd, kube-scheduler, kube-controller-manager | 6 de 6 |
| 03 | O nó | 5 | Nodes, kubelet, CRI, kube-proxy, node lifecycle | 5 de 5 |
| 04 | Modelo de objetos | 6 | Objects, API, labels/selectors, namespaces, owners, server-side apply | 6 de 6 |
| 05 | Pods | 6 | Pods, lifecycle, init/sidecar/ephemeral, probes, QoS, disruptions | 6 de 6 |
| 06 | Workloads | 6 | Deployment, ReplicaSet, StatefulSet, DaemonSet, Job/CronJob, HPA | 6 de 6 |
| 07 | Rede | 7 | CNI, Service, EndpointSlice, kube-proxy, CoreDNS, Ingress/Gateway API, NetworkPolicy | 7 de 7 |
| 08 | Armazenamento | 6 | Volumes, PV/PVC, StorageClass, CSI, provisionamento dinâmico, snapshots | 6 de 6 |
| 09 | Configuração e Secrets | 5 | ConfigMap, Secret, env/volumes, encryption at rest, KMS | 5 de 5 |
| 10 | Scheduling e recursos | 7 | requests/limits, affinity, taints/tolerations, topology spread, priority, eviction, DRA | 7 de 7 |
| 11 | Segurança | 7 | AuthN, RBAC, ServiceAccounts, admission, PSS, securityContext, supply chain (NetworkPolicy na parte 07) | 7 de 7 |
| 12 | Extensibilidade | 5 | CRDs, controllers, admission webhooks, aggregation, Operator pattern | 5 de 5 |
| 13 | Confiabilidade e upgrades | 7 | self-healing, rollout, version skew, backup de etcd, observabilidade, recuperação de desastre, manutenção (PDB na parte 05, multi-zona na parte 10) | 7 de 7 |
| 14 | Sistemas inteiros | 4 | "A vida de um apply", "O que quebra, camada por camada", "Investigar na ordem certa", scorecard (a vida de uma requisição e a vida de um Pod são as lições de arquétipo, na parte 07 e na parte 05) | 4 de 4 |

Total: 14 partes, 83 lições.

## Milestones

### M0 — Formato provado (este PR)

- [x] Motor de cena com projeção, links, fluxos e cartão.
- [x] Uma lição completa: "A vida de um Pod", 10 passos.
- [x] Schema documentado e validado em CI.
- [x] Arquitetura e roadmap escritos.

Critério: a lição abre por `file://`, roda no navegador e passa no validador.

### M1 — Formato testado em três arquétipos

- [x] Segundo arquétipo: rede (cliente → Service → EndpointSlice → Pod), 12 passos.
- [x] Terceiro arquétipo: armazenamento (Pod → PVC → PV → CSI), 11 passos.
- [x] Transições entre passos, não só redesenho.
- [x] Citação de doc oficial por passo, visível no rodapé.

Critério: se o formato aguenta rede e volume sem código novo de cena, ele serve para as 14 partes. Se não aguentar, o schema muda agora, com 1 lição para corrigir.

Concluído. Rede e volume não pediram primitivo novo; o único código novo foi continuidade e câmera, que são do motor, não da lição.

### M2 — Primeiras quatro partes

- [x] Parte 01: O problema (4 lições).
- [x] Parte 02: Control plane (6 lições).
- [x] Parte 03: O nó (5 lições).
- [x] Parte 05: Pods completo (6 lições).
- [x] Parte 06: Workloads (6 lições).
- [x] Parte 07: Rede (7 lições).
- [x] Parte 08: Armazenamento (6 lições).
- [x] Parte 09: Configuração e Secrets (5 lições).
- [x] Parte 10: Scheduling e recursos (7 lições).
- [x] Parte 11: Segurança (7 lições).
- [x] Parte 12: Extensibilidade (5 lições).
- [x] Parte 13: Confiabilidade e upgrades (7 lições).
- [x] Parte 14: Sistemas inteiros (4 lições).
- [x] Índice navegável entre lições.
- [x] Busca `⌘K` sobre títulos de lição e passos.

Critério: 83 lições publicadas, todas com fonte e `alt`, e nenhuma afirmação sem link.

### M3 — Produto

- [x] Mecanismo de tradução pt-BR/en: texto separado da cena, seletor persistido, `<html lang>` e fallback visível.
- [ ] Traduzir as 83 lições para inglês (30 de 612 passos prontos, parte 14).
- [x] Leitura em voz alta por passo: voz do navegador, sem dependência.
- [x] Auditoria de acessibilidade (teclado, contraste, leitor de tela) — ver [`docs/accessibility.md`](accessibility.md).
- [ ] Publicação contínua com preview por PR.

## Critério de pronto de uma lição

Uma lição só é considerada pronta quando:

1. passos têm uma ideia cada e a cena mostra o que o texto afirma;
2. todo comportamento citado tem link para `kubernetes.io/docs` na versão da lição;
3. `node prototype/check.mjs` passa;
4. `scene.alt` descreve a cena sem depender da imagem;
5. foi aberta no navegador em tema claro e escuro, em tela larga e estreita;
6. o tempo estimado em `minutes` foi conferido lendo em voz alta.

## Prioridade

Conteúdo antes de infraestrutura. As 14 partes são o produto; busca, i18n e TTS são conforto. A ordem segue o que o leitor precisa para entender um Pod em produção: o problema, o control plane, o nó, os objetos, o Pod. Rede e armazenamento vêm depois porque exigem o formato de cena já provado.

## Fontes

- Versão estável: <https://kubernetes.io/releases/>
- Conceitos: <https://kubernetes.io/docs/concepts/>
- Tarefas: <https://kubernetes.io/docs/tasks/>
- Referência de API: <https://kubernetes.io/docs/reference/>