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

Controles: `←`/`→` navega, `Espaço` pausa o tráfego, `R` repete a cena, `#step-7` abre um passo direto, `⌘K`/`Ctrl+K` busca lição e passo. O botão **Lições** no topo abre o menu lateral com as 83 lições (`Esc` fecha). O botão **Ouvir** lê o passo em voz alta com a voz do navegador (escondido se o navegador não tiver síntese de voz).

Idioma: `?lang=en` ou o seletor PT/EN no topo. A escolha persiste e não recarrega a página; o hash continua valendo.

Acessibilidade: `Tab` percorre tudo, o primeiro foco é o link de pular conteúdo, cada passo é anunciado por uma região viva curta e a cena tem `title`/`desc`. Contraste, alvos de toque e o que ficou aberto estão em [docs/accessibility.md](docs/accessibility.md).

## Docker

```bash
docker compose up -d --build          # http://localhost:8080
HOST_PORT=9080 docker compose up -d   # outra porta
```

Imagem: `nataliagranato/learn-kubernetes`. O CI publica `latest` na `main` e a tag com os 5 primeiros caracteres do commit (além de SemVer em tags `v*`), depois atualiza a tag em `docker-compose.yml` com um commit direto na `main`. Secrets necessários no repositório: `DOCKERHUB_USERNAME` e `DOCKERHUB_TOKEN`; `AUTO_PR_TOKEN` é opcional para que o push dispare os workflows seguintes.

## Validar o conteúdo

```bash
node prototype/check.mjs prototype/lesson*.js
```

O validador checa o schema da lição: ids únicos, capítulos válidos, entidades visíveis, links com pontas visíveis, fluxos sobre links desenhados, métricas numéricas e objetivos dentro do intervalo. Também confere os dicionários: mesmas chaves em cada idioma, rótulo de métrica e de capítulo para todo uso, e tradução apontando passo existente. Roda em CI a cada push.

## Documentação

- [Arquitetura](docs/architecture.md): camadas, motor de cena, orçamentos e decisões.
- [Modelo de conteúdo](docs/content-model.md): schema da lição, invariantes e regras de autoria.
- [Acessibilidade](docs/accessibility.md): auditoria, correções e o que fica aberto.
- [Roadmap](docs/roadmap.md): 14 partes, milestones e critério de pronto.

## Escopo

Protótipo de formato, não produto final. Oitenta e três lições prontas, em quatorze partes:

**Parte 01, O problema**

- **Um servidor, um deploy manual**: 9 passos, do `ssh` ao laço de controle.
- **O que quebra quando são dez**: 9 passos, da frota divergente à lista de endereços que envelhece.
- **Estado desejado**: 8 passos, do comando que não sobrevive à aplicação idempotente.
- **O que o Kubernetes não faz**: 8 passos, o limite do contrato: build, código, dado, logs, política e custo.

**Parte 02, Control plane**

- **O API server**: 9 passos, os portões que um pedido atravessa: autenticação, autorização, admissão, schema e watch.
- **etcd**: 7 passos, o dono do estado, o quórum e o snapshot como seguro.
- **O scheduler**: 8 passos, filtro, pontuação, vínculo e preempção.
- **O controller manager**: 8 passos, laços que comparam desejado e observado, cadeia de donos e eleição de líder.
- **O cloud controller manager**: 7 passos, a fronteira com o provedor: nó inicializado, rotas e balanceador.
- **Quando o control plane cai**: 8 passos, o que continua, o que para e como o cluster volta.

**Parte 03, O nó**

- **O nó**: 8 passos, do registro ao cordon: capacidade, alocável, endereço, rótulos e NotReady.
- **O kubelet**: 7 passos, o agente do nó: watch, volumes, runtime, sondas, relatório e autonomia.
- **O runtime**: 7 passos, o contrato CRI: pull, sandbox, cgroups, troca de runtime e queda.
- **kube-proxy**: 7 passos, o IP virtual do Service virando regra no kernel, com DNAT e endpoints.
- **O ciclo de vida do nó**: 7 passos, condições, Lease, taint de NoExecute, pressão e despejo.

**Parte 04, Modelo de objetos**

- **Um objeto é uma intenção**: 8 passos, as cinco partes, spec contra status, nomes, labels, schema e campos imutáveis.
- **apiVersion**: 7 passos, grupo e versão, descoberta, alpha/beta/estável, conversão e depreciação.
- **Labels e seletores**: 8 passos, igualdade, conjunto, seletor de campo e o rótulo errado que derruba o tráfego.
- **Namespaces**: 7 passos, escopo de nome, DNS entre namespaces, quota e o que namespace não é.
- **Donos e finalizers**: 7 passos, ownerReferences, cascata, Terminating preso e objetos órfãos.
- **Apply**: 8 passos, create contra apply, gerentes de campo, conflito, force e prune.

**Parte 05, Pods**

- **Anatomia de um Pod**: 7 passos, rede compartilhada, contêiner de pausa, volumes e ciclo único.
- **Init, sidecar e efêmero**: 7 passos, ordem, paralelismo, depuração e como escolher.
- **Sondas**: 7 passos, vivacidade, prontidão, startup e a sonda que derruba tudo.
- **Requests, limits e QoS**: 7 passos, reserva contra teto, três classes, OOMKilled e throttling.
- **Interrupções e orçamento**: 7 passos, involuntária contra voluntária, PDB e drain travado.

**Parte 06, Workloads**

- **Deployment**: 7 passos, ReplicaSet por versão, maxSurge, rollback e rollout travado.
- **ReplicaSet**: 7 passos, contagem por seletor, adoção, reposição e por que não usar direto.
- **StatefulSet**: 7 passos, nome estável, DNS por réplica, ordem e volume próprio.
- **DaemonSet**: 7 passos, um por nó, toleration, nó novo e o nó que fica sem agente.
- **Job e CronJob**: 8 passos, conclusão, paralelismo, backoffLimit e idempotência.
- **HPA**: 7 passos, métrica, a conta, estabilização, request e efeito sanfona.

**Parte 07, Rede**

- **A rede plana**: 7 passos, os três requisitos, CNI, IP por Pod, rotas e Pod sem plugin.
- **Service**: 8 passos, ClusterIP virtual, endpoints, NodePort/LoadBalancer, headless e Service sem endpoint.
- **EndpointSlice**: 7 passos, fatias, o rótulo do Service, condições por endereço e consumidores.
- **kube-proxy**: 7 passos, DNAT, iptables contra IPVS, janela de atraso e ordem de diagnóstico.
- **DNS do cluster**: 7 passos, nome completo, search, encaminhamento externo e falha de resolução.
- **Ingress e Gateway API**: 7 passos, host e caminho, TLS, controller ausente e separação de papéis.
- **NetworkPolicy**: 7 passos, padrão aberto, seletor, união de políticas e o que ela não controla.

**Parte 08, Armazenamento**

- **Volumes**: 7 passos, disco do contêiner, emptyDir, hostPath e volume não é backup.
- **PV e PVC**: 8 passos, oferta e pedido, binding, modos de acesso, reclaim policy e expansão.
- **StorageClass**: 7 passos, o molde, provisioner, WaitForFirstConsumer e classe padrão.
- **CSI**: 7 passos, a interface, controller e node, attach e mount, driver fora do ar.
- **Provisionamento dinâmico**: 7 passos, a ordem dos eventos, nome derivado, pendências e retenção.
- **Snapshots**: 7 passos, a foto, a classe, restauração, dependências e o que falta para ser backup.

**Parte 09, Configuração e Secrets**

- **ConfigMap**: 7 passos, configuração fora da imagem, consumo, atualização e chave ausente.
- **Secret**: 8 passos, base64 não é cifra, RBAC, volume contra ambiente, criptografia em repouso e rotação.
- **Ambiente contra volume**: 6 passos, o que é fixado, sincronização, recarga e hash no template.
- **Criptografia em repouso**: 7 passos, etcd em texto, EncryptionConfiguration, ordem dos provedores e regravação.
- **KMS**: 7 passos, plugin, cifra de envelope, indisponibilidade, cache e backup dependente da chave.

**Parte 10, Scheduling e recursos**

- **Onde o Pod pode ir**: 7 passos, nodeSelector, afinidade obrigatória e preferida, anti-afinidade e FailedScheduling.
- **Taints**: 7 passos, chave/valor/efeito, os três efeitos, toleration não escolhe, nó ocioso e tolerationSeconds.
- **Espalhar, não empilhar**: 7 passos, maxSkew, domínio por zona ou nó, DoNotSchedule e combinação com afinidade.
- **Prioridade e preempção**: 7 passos, fila, preempção, o despejado que volta, classes de sistema e inflação de prioridade.
- **Pressão de nó e despejo**: 7 passos, condições, ordem por QoS, evento Evicted, reserva de sistema.
- **DRA**: 7 passos, o limite do request inteiro, ResourceClaim, driver, compartilhamento e claim não alocado.
- **O Pod que não agenda**: 7 passos, Pending, três famílias de causa, leitura do evento e o que não é scheduler.

**Parte 11, Segurança**

- **Autenticação**: 7 passos, a porta de entrada, certificado, token e OIDC, anônimo e o que sobra depois.
- **RBAC**: 8 passos, regra com três eixos, binding, escopo, 403, menor privilégio e cluster-admin no app.
- **ServiceAccount**: 7 passos, identidade do Pod, conta default, token projetado, chamada à API e automount desligado.
- **Admissão**: 7 passos, a ordem da cadeia, mutar contra validar, plugins nativos, webhook fora do ar.
- **Pod Security**: 7 passos, os três níveis, baseline, restricted, enforce/audit/warn e migração gradual.
- **securityContext**: 7 passos, usuário, filesystem somente leitura, capabilities, privileged e seccomp.
- **A imagem que você roda**: 7 passos, tag mutável, digest, assinatura na admissão, scan e ImagePullBackOff.

**Parte 12, Extensibilidade**

- **CRD**: 7 passos, tipo novo, definição, schema, escopo e o objeto que não faz nada.
- **O laço que faz o tipo funcionar**: 7 passos, reconciliação, nível contra evento, idempotência, fila com backoff.
- **Webhooks de admissão**: 7 passos, regras, patch, TLS com caBundle, failurePolicy e seletores.
- **API aggregation**: 6 passos, quando o CRD não basta, APIService, endpoint único, custo e grupo fora do ar.
- **Operator**: 7 passos, CRD mais controlador, conhecimento de domínio, recursos filhos, status, Helm contra operator e risco de cluster-admin.

**Parte 13, Confiabilidade e upgrades**

- **O que se conserta sozinho**: 7 passos, recriar, reagendar, reiniciar, sonda e o que a recuperação não cobre.
- **Rollout**: 7 passos, maxSurge e maxUnavailable, readiness como freio, pausa, rollout travado e rollback.
- **Versões diferentes no mesmo cluster**: 6 passos, janela suportada, ordem do upgrade, API removida e downgrade.
- **Backup do etcd**: 7 passos, snapshot consistente, cópia externa, quórum, restore e teste de restauração.
- **Métrica, log e evento**: 7 passos, a pergunta de cada sinal, cardinalidade, retenção de evento e alerta em sintoma.
- **Recuperação de desastre**: 7 passos, RTO e RPO, inventário, ordem do restore, volume perdido e ensaio.
- **Manutenção sem derrubar**: 7 passos, cordon, drain, orçamento de interrupção, PDB que trava e saída graciosa.

**Parte 14, Sistemas inteiros**

- **A vida de um apply**: 8 passos, arquivo, portões do API server, etcd, controlador, scheduler, kubelet e o retorno antes da readiness.
- **O que quebra, camada por camada**: 7 passos, DNS, endpoints, readiness, imagem, recurso e o sintoma que engana.
- **Investigar na ordem certa**: 7 passos, get, describe, evento, log e exec, do barato ao caro.
- **O scorecard de um sistema**: 8 passos, workload, rede, dado, acesso, operação e o limite da própria nota.

A parte 14 está traduzida para inglês. As demais lições exibem o original em pt-BR e avisam isso na interface; a tradução entra aos poucos em `prototype/text-en.js`, sem tocar na cena.

**Arquétipos de cena**

- **A vida de um Pod**: 10 passos, do `kubectl apply` à substituição do Pod que falhou.
- **O caminho de uma requisição**: 12 passos, do nome do Service ao DNAT no nó, com Service, EndpointSlice, CoreDNS e kube-proxy.
- **Onde o dado mora**: 11 passos, do emptyDir ao mount do CSI, com PVC, StorageClass, PV, modos de acesso e reclaim policy.
