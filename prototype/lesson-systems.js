window.LESSONS = Object.assign(window.LESSONS || {}, {
  "apply-lifecycle": {
    "id": "apply-lifecycle",
    "title": "A vida de um apply",
    "summary": "Do arquivo no disco ao processo rodando: quem valida, quem grava, quem percebe e em que ponto o comando já retornou.",
    "minutes": 9,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["applies", "stages", "ready"],
    "legend": [
      { "id": "cli", "label": "kubectl", "color": "var(--sand)" },
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "etcd", "label": "etcd", "color": "var(--sand2)" },
      { "id": "kubelet", "label": "kubelet", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Os portões antes da gravação", "step": 2 },
      { "text": "Quem percebe a mudança", "step": 4 },
      { "text": "Onde o Pod vira processo", "step": 6 },
      { "text": "Por que o comando retorna antes", "step": 7 }
    ],
    "world": {
      "cli": { "type": "user", "x": -8, "y": 2, "label": "kubectl", "tone": "sand" },
      "api": { "type": "node", "x": -3, "y": -3, "label": "API server", "tone": "violet" },
      "etcd": { "type": "db", "x": 2, "y": -4, "label": "etcd", "tone": "sand2" },
      "ctrl": { "type": "ring", "x": 0, "y": 2, "label": "controladores", "tone": "sand" },
      "sched": { "type": "ring", "x": 4, "y": 1, "label": "scheduler", "tone": "violet" },
      "kubelet": { "type": "node", "x": 7, "y": 4, "label": "kubelet", "tone": "green" }
    },
    "links": {
      "cli-api": { "from": "cli", "to": "api", "label": "envia", "style": "solid" },
      "api-etcd": { "from": "api", "to": "etcd", "label": "grava", "style": "solid" },
      "api-ctrl": { "from": "api", "to": "ctrl", "label": "watch", "style": "dashed" },
      "api-sched": { "from": "api", "to": "sched", "label": "watch", "style": "dashed" },
      "api-kubelet": { "from": "api", "to": "kubelet", "label": "watch", "style": "dashed" },
      "kubelet-api": { "from": "kubelet", "to": "api", "label": "status", "style": "solid" }
    },
    "steps": [
      {
        "id": "arquivo",
        "short": "arquivo",
        "chapter": "setup",
        "title": "Tudo começa no arquivo",
        "body": [
          "O YAML no disco não fala com ninguém. Ele descreve o estado desejado de um objeto: kind, nome, spec.",
          "<code>kubectl apply</code> resolve o tipo pelo discovery, lê o objeto atual e calcula o que precisa mudar."
        ],
        "changes": ["+ intenção declarada"],
        "sources": [
          { "label": "Conceitos de API", "url": "https://kubernetes.io/docs/reference/using-api/api-concepts/" }
        ],
        "metrics": { "applies": 1, "stages": 0, "ready": 0 },
        "scene": {
          "visible": ["cli", "api"],
          "links": ["cli-api"],
          "flows": [],
          "alt": "O kubectl lê o arquivo e conversa com o API server."
        }
      },
      {
        "id": "portoes",
        "short": "portoes",
        "chapter": "technique",
        "title": "Os portões antes de gravar",
        "body": [
          "Autenticação diz quem é. Autorização diz se pode. Admissão mutante altera o objeto, o schema valida os campos, admissão validadora aprova ou recusa.",
          "Nada é gravado antes de todos passarem. Erro de RBAC aparece aqui, não no Pod."
        ],
        "changes": ["+ requisição autorizada"],
        "sources": [
          { "label": "A API do Kubernetes", "url": "https://kubernetes.io/docs/concepts/overview/kubernetes-api/" }
        ],
        "metrics": { "applies": 1, "stages": 1, "ready": 0 },
        "scene": {
          "visible": ["cli", "api"],
          "links": ["cli-api"],
          "flows": [],
          "status": { "api": "ready" },
          "alt": "O pedido atravessa autenticação, autorização e admissão."
        }
      },
      {
        "id": "gravado",
        "short": "gravado",
        "chapter": "technique",
        "title": "Gravado, com número de versão",
        "body": [
          "O API server escreve no etcd e devolve o objeto com <code>resourceVersion</code> novo. A partir daí a mudança é visível para todo mundo que observa.",
          "Se a gravação falhar, o comando retorna erro e nada mudou. Gravação é o ponto sem volta do apply."
        ],
        "changes": ["+ objeto persistido"],
        "sources": [
          { "label": "Conceitos de API", "url": "https://kubernetes.io/docs/reference/using-api/api-concepts/" }
        ],
        "metrics": { "applies": 1, "stages": 2, "ready": 0 },
        "scene": {
          "visible": ["api", "etcd"],
          "links": ["api-etcd"],
          "flows": [{ "link": "api-etcd", "kind": "write", "rate": 0.4 }],
          "status": { "etcd": "ready" },
          "alt": "O objeto é gravado no etcd com uma versão nova."
        }
      },
      {
        "id": "controlador",
        "short": "controlador",
        "chapter": "technique",
        "title": "O controlador percebe",
        "body": [
          "O controlador mantém um watch no API server. Ao ver o Deployment novo, ele cria o ReplicaSet, que cria os Pods — objetos novos, cada um gravado do mesmo jeito.",
          "Ninguém chamou o controlador: ele estava olhando. É por isso que a arquitetura aguenta componente reiniciar."
        ],
        "changes": ["+ Pods criados"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "applies": 1, "stages": 3, "ready": 0 },
        "scene": {
          "visible": ["api", "ctrl"],
          "links": ["api-ctrl"],
          "flows": [],
          "status": { "ctrl": "ready" },
          "alt": "O controlador observa o API server e cria os objetos filhos."
        }
      },
      {
        "id": "agendamento",
        "short": "agendamento",
        "chapter": "technique",
        "title": "O scheduler escolhe o nó",
        "body": [
          "O Pod nasce sem <code>nodeName</code>. O scheduler filtra os nós que cabem, pontua os que sobram e grava o vínculo no objeto.",
          "Sem nó compatível, o Pod fica Pending. O apply deu certo; o agendamento é que não."
        ],
        "changes": ["+ Pod vinculado a um nó"],
        "sources": [
          { "label": "kube-scheduler", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" }
        ],
        "metrics": { "applies": 1, "stages": 4, "ready": 0 },
        "scene": {
          "visible": ["api", "sched"],
          "links": ["api-sched"],
          "flows": [],
          "status": { "sched": "ready" },
          "alt": "O scheduler grava o nome do nó no Pod."
        }
      },
      {
        "id": "kubelet",
        "short": "kubelet",
        "chapter": "technique",
        "title": "O kubelet transforma em processo",
        "body": [
          "O kubelet do nó vê o Pod atribuído a ele, puxa a imagem, cria o sandbox, monta volumes e inicia o contêiner.",
          "Só aqui existe processo rodando. Antes disso havia apenas objetos no etcd."
        ],
        "changes": ["+ contêiner rodando"],
        "sources": [
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "applies": 1, "stages": 5, "ready": 1 },
        "scene": {
          "visible": ["api", "kubelet"],
          "links": ["api-kubelet"],
          "flows": [{ "link": "api-kubelet", "kind": "request", "rate": 0.4 }],
          "status": { "kubelet": "ready" },
          "alt": "O kubelet vê o Pod e inicia o contêiner no nó."
        }
      },
      {
        "id": "retorno",
        "short": "retorno",
        "chapter": "problem",
        "title": "O comando já voltou",
        "body": [
          "O apply termina quando o objeto é gravado, não quando o Pod fica pronto. O status volta pelo kubelet em outra escrita.",
          "Quem espera é <code>kubectl rollout status</code> ou uma sonda de readiness. Confundir os dois é achar que deploy é instantâneo."
        ],
        "changes": ["! apply não espera readiness"],
        "sources": [
          { "label": "Ciclo de vida do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }
        ],
        "metrics": { "applies": 1, "stages": 6, "ready": 0 },
        "scene": {
          "visible": ["cli", "api", "kubelet"],
          "links": ["cli-api", "api-kubelet", "kubelet-api"],
          "flows": [{ "link": "kubelet-api", "kind": "write", "rate": 0.3 }],
          "status": { "cli": "new", "kubelet": "ready" },
          "alt": "O status volta do kubelet depois que o comando já retornou."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Arquivo, portões, etcd, controlador, scheduler, kubelet, status. Cada etapa grava objeto ou reporta estado, e todas passam pelo API server.",
          "O apply confirma a gravação. A disponibilidade é outro processo, com outro comando e outro tempo."
        ],
        "changes": ["+ apply entendido"],
        "sources": [
          { "label": "A API do Kubernetes", "url": "https://kubernetes.io/docs/concepts/overview/kubernetes-api/" }
        ],
        "metrics": { "applies": 1, "stages": 6, "ready": 1 },
        "scene": {
          "visible": ["cli", "api", "etcd", "ctrl", "sched", "kubelet"],
          "links": ["cli-api", "api-etcd", "api-ctrl", "api-sched", "api-kubelet", "kubelet-api"],
          "flows": [],
          "status": { "kubelet": "ready", "etcd": "ready" },
          "alt": "A cena final: todas as etapas do apply, do arquivo ao processo."
        }
      }
    ]
  },

  "failure-modes": {
    "id": "failure-modes",
    "title": "O que quebra, camada por camada",
    "summary": "O mesmo 503 na tela pode vir de seis lugares diferentes. O sintoma não diz a camada; a camada diz onde olhar.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["layers", "symptoms", "ready"],
    "legend": [
      { "id": "user", "label": "Cliente", "color": "var(--sand)" },
      { "id": "svc", "label": "Service", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Por que o sintoma engana", "step": 1 },
      { "text": "Falha antes do Pod", "step": 2 },
      { "text": "Falha no meio do caminho", "step": 3 },
      { "text": "Falha que impede o start", "step": 5 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 2, "label": "cliente", "tone": "sand" },
      "svc": { "type": "node", "x": -1, "y": -3, "label": "Service", "tone": "violet" },
      "pod": { "type": "pod", "x": 4, "y": -1, "label": "app", "tone": "green" },
      "node": { "type": "node", "x": 3, "y": 4, "label": "nó", "tone": "sand2" }
    },
    "links": {
      "user-svc": { "from": "user", "to": "svc", "label": "chama", "style": "solid" },
      "svc-pod": { "from": "svc", "to": "pod", "label": "encaminha", "style": "solid" },
      "pod-node": { "from": "pod", "to": "node", "label": "roda", "style": "solid" }
    },
    "steps": [
      {
        "id": "sintoma",
        "short": "sintoma",
        "chapter": "setup",
        "title": "Um erro, seis origens",
        "body": [
          "O cliente vê 503 ou timeout. Pode ser nome que não resolve, Service sem endpoint, Pod fora do balanceamento, imagem que não baixa, recurso que não cabe ou permissão negada na criação.",
          "O sintoma é o mesmo porque a superfície é a mesma. Investigar é descer camada por camada."
        ],
        "changes": ["+ sintoma observado"],
        "sources": [
          { "label": "Depurar Service", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/" }
        ],
        "metrics": { "layers": 6, "symptoms": 1, "ready": 0 },
        "scene": {
          "visible": ["user", "svc"],
          "links": ["user-svc"],
          "flows": [],
          "status": { "user": "crashed" },
          "alt": "O cliente recebe erro sem saber de qual camada vem."
        }
      },
      {
        "id": "dns",
        "short": "dns",
        "chapter": "technique",
        "title": "Antes da rede: o nome",
        "body": [
          "Se o nome não resolve, o erro é <code>no such host</code> e nem pacote sai. O culpado é o CoreDNS, o namespace errado ou o nome do Service.",
          "Teste com um Pod descartável: <code>nslookup</code> do nome completo, com namespace."
        ],
        "changes": ["+ camada de DNS checada"],
        "sources": [
          { "label": "Depurar Service", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/" }
        ],
        "metrics": { "layers": 1, "symptoms": 1, "ready": 0 },
        "scene": {
          "visible": ["user", "svc"],
          "links": ["user-svc"],
          "flows": [],
          "status": { "user": "crashed", "svc": "new" },
          "alt": "O nome do Service não resolve e a chamada nem começa."
        }
      },
      {
        "id": "endpoints",
        "short": "endpoints",
        "chapter": "technique",
        "title": "No meio: Service sem ninguém",
        "body": [
          "Service existe, resolve, mas o seletor não casa com nenhum Pod pronto. O EndpointSlice fica vazio e a conexão é recusada ou fica pendurada.",
          "<code>kubectl get endpointslice</code> mostra a lista real. Se está vazia, o problema é label ou readiness."
        ],
        "changes": ["! lista de endpoints vazia"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "layers": 2, "symptoms": 1, "ready": 0 },
        "scene": {
          "visible": ["svc", "pod"],
          "links": ["svc-pod"],
          "flows": [],
          "status": { "svc": "crashed", "pod": "new" },
          "alt": "O Service não tem Pod pronto para receber a conexão."
        }
      },
      {
        "id": "readiness",
        "short": "readiness",
        "chapter": "technique",
        "title": "Pod de pé, fora do balanceamento",
        "body": [
          "Pod rodando com readiness falhando sai do EndpointSlice sem reiniciar. O processo existe, o tráfego não chega.",
          "É o oposto da liveness: aqui reiniciar não resolve, porque a aplicação está viva e apenas não se declara pronta."
        ],
        "changes": ["! Pod fora do balanceamento"],
        "sources": [
          { "label": "Ciclo de vida do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }
        ],
        "metrics": { "layers": 3, "symptoms": 1, "ready": 0 },
        "scene": {
          "visible": ["pod", "node"],
          "links": ["pod-node"],
          "flows": [],
          "status": { "pod": "new", "node": "ready" },
          "alt": "O Pod roda no nó mas não está pronto para receber tráfego."
        }
      },
      {
        "id": "imagem",
        "short": "imagem",
        "chapter": "technique",
        "title": "Antes do processo: a imagem",
        "body": [
          "Nome errado, tag que não existe ou credencial ausente dão <code>ImagePullBackOff</code>. O contêiner nunca inicia e o evento diz qual referência falhou.",
          "Tag mutável que sumiu do registry é o caso que funciona hoje e quebra no próximo restart."
        ],
        "changes": ["! imagem indisponível"],
        "sources": [
          { "label": "Depurar Pods", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" }
        ],
        "metrics": { "layers": 4, "symptoms": 2, "ready": 0 },
        "scene": {
          "visible": ["pod", "node"],
          "links": ["pod-node"],
          "flows": [],
          "status": { "pod": "crashed", "node": "ready" },
          "alt": "O nó não consegue baixar a imagem e o Pod não inicia."
        }
      },
      {
        "id": "recurso",
        "short": "recurso",
        "chapter": "technique",
        "title": "Nem chegou ao nó: falta espaço",
        "body": [
          "Request maior que qualquer nó, taint sem tolerância ou cota de namespace estourada deixam o Pod Pending. Nenhum nó é escolhido.",
          "O evento do Pod diz exatamente qual filtro falhou: insuficiência, taint ou cota."
        ],
        "changes": ["! Pod pendente"],
        "sources": [
          { "label": "kube-scheduler", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" }
        ],
        "metrics": { "layers": 5, "symptoms": 2, "ready": 0 },
        "scene": {
          "visible": ["pod", "node"],
          "links": ["pod-node"],
          "flows": [],
          "status": { "pod": "new", "node": "crashed" },
          "alt": "O Pod não cabe em nenhum nó e fica pendente."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Nome, endpoints, readiness, imagem, recurso e permissão produzem sintomas parecidos em camadas diferentes. A ordem de investigação é do mais barato ao mais caro.",
          "Pergunte sempre: o objeto existe, está pronto, tem para onde ir e conseguiu iniciar? Quatro perguntas separam seis camadas."
        ],
        "changes": ["+ camadas mapeadas"],
        "sources": [
          { "label": "Depurar aplicação", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/" }
        ],
        "metrics": { "layers": 6, "symptoms": 1, "ready": 1 },
        "scene": {
          "visible": ["user", "svc", "pod", "node"],
          "links": ["user-svc", "svc-pod", "pod-node"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: cliente, Service, Pod e nó, cada um com sua camada de falha."
        }
      }
    ]
  },

  "debug-order": {
    "id": "debug-order",
    "title": "Investigar na ordem certa",
    "summary": "get, describe, evento, log, exec: cinco comandos em ordem de custo crescente, e o que cada um responde.",
    "minutes": 7,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["checks", "events", "logs"],
    "legend": [
      { "id": "user", "label": "Você", "color": "var(--sand)" },
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "A ordem e o motivo dela", "step": 1 },
      { "text": "O que o describe entrega", "step": 3 },
      { "text": "Quando o log não basta", "step": 6 },
      { "text": "O que não se investiga no cluster", "step": 7 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 2, "label": "plantão", "tone": "sand" },
      "api": { "type": "node", "x": -1, "y": -3, "label": "API server", "tone": "violet" },
      "pod": { "type": "pod", "x": 4, "y": -1, "label": "app", "tone": "green" },
      "logs": { "type": "db", "x": 4, "y": 4, "label": "logs do nó", "tone": "sand2" }
    },
    "links": {
      "user-api": { "from": "user", "to": "api", "label": "get", "style": "solid" },
      "api-pod": { "from": "api", "to": "pod", "label": "descreve", "style": "solid" },
      "user-logs": { "from": "user", "to": "logs", "label": "logs", "style": "dashed" }
    },
    "steps": [
      {
        "id": "ordem",
        "short": "ordem",
        "chapter": "setup",
        "title": "Do barato ao caro",
        "body": [
          "Listar, descrever, ler evento, ler log, entrar no contêiner. Cada passo custa mais e responde uma pergunta mais específica.",
          "Começar pelo exec é o erro comum: você entra num processo que talvez nem devesse existir."
        ],
        "changes": ["+ ordem definida"],
        "sources": [
          { "label": "Depurar aplicação", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/" }
        ],
        "metrics": { "checks": 0, "events": 0, "logs": 0 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "alt": "A investigação começa pelo objeto, não pelo processo."
        }
      },
      {
        "id": "get",
        "short": "get",
        "chapter": "technique",
        "title": "O que existe e em que estado",
        "body": [
          "<code>kubectl get</code> responde se o objeto existe, quantas réplicas estão prontas, quantos restarts e há quanto tempo.",
          "Já elimina metade das hipóteses: nada criado, tudo pendente, tudo reiniciando."
        ],
        "changes": ["+ estado listado"],
        "sources": [
          { "label": "Depurar Pods", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" }
        ],
        "metrics": { "checks": 1, "events": 0, "logs": 0 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "status": { "api": "ready" },
          "alt": "O get mostra status, restarts e idade de cada objeto."
        }
      },
      {
        "id": "describe",
        "short": "describe",
        "chapter": "technique",
        "title": "O describe conta a história",
        "body": [
          "Conditions, último estado, motivo da última saída e os eventos do objeto em ordem. É o comando com melhor relação informação por segundo.",
          "<code>kubectl describe pod</code> costuma responder a pergunta antes de qualquer log."
        ],
        "changes": ["+ eventos do objeto lidos"],
        "sources": [
          { "label": "Depurar Pods", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" }
        ],
        "metrics": { "checks": 2, "events": 2, "logs": 0 },
        "scene": {
          "visible": ["user", "api", "pod"],
          "links": ["user-api", "api-pod"],
          "flows": [],
          "status": { "pod": "crashed" },
          "alt": "O describe reúne condições e eventos do Pod."
        }
      },
      {
        "id": "evento",
        "short": "evento",
        "chapter": "technique",
        "title": "O evento tem prazo",
        "body": [
          "Eventos vivem cerca de uma hora por padrão. Depois disso, só existe o que você coletou para fora.",
          "Em incidente longo, o evento que explicava o começo já expirou. Coletar evento não é luxo."
        ],
        "changes": ["! retenção curta"],
        "sources": [
          { "label": "Depurar cluster", "url": "https://kubernetes.io/docs/tasks/debug/debug-cluster/" }
        ],
        "metrics": { "checks": 2, "events": 3, "logs": 0 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "status": { "user": "new" },
          "alt": "O evento some depois de uma hora e leva a pista embora."
        }
      },
      {
        "id": "logs",
        "short": "logs",
        "chapter": "technique",
        "title": "O que o processo disse",
        "body": [
          "<code>kubectl logs</code> lê o stdout guardado no nó. <code>--previous</code> mostra o contêiner que morreu, <code>-c</code> escolhe o contêiner, <code>--tail</code> corta o volume.",
          "Log de Pod removido do nó não existe mais. Se o Pod sumiu, o log foi junto."
        ],
        "changes": ["+ log lido"],
        "sources": [
          { "label": "Depurar Pods", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" }
        ],
        "metrics": { "checks": 3, "events": 2, "logs": 2 },
        "scene": {
          "visible": ["user", "logs"],
          "links": ["user-logs"],
          "flows": [{ "link": "user-logs", "kind": "request", "rate": 0.4 }],
          "status": { "logs": "ready" },
          "alt": "O log vem do arquivo que o kubelet guardou no nó."
        }
      },
      {
        "id": "exec",
        "short": "exec",
        "chapter": "technique",
        "title": "Entrar quando o log não basta",
        "body": [
          "<code>kubectl exec</code> responde o que só se vê de dentro: DNS resolve, porta escuta, arquivo existe, variável chegou.",
          "Pod que não inicia não aceita exec. Aí o caminho é <code>kubectl debug</code>, com contêiner efêmero ao lado."
        ],
        "changes": ["+ processo inspecionado"],
        "sources": [
          { "label": "Depurar Pod em execução", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/" }
        ],
        "metrics": { "checks": 4, "events": 2, "logs": 2 },
        "scene": {
          "visible": ["user", "api", "pod"],
          "links": ["user-api", "api-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O exec entra no contêiner para testar de dentro."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "get diz se existe, describe diz o que aconteceu, evento diz o que o cluster tentou, log diz o que o processo viu, exec testa de dentro.",
          "Nessa ordem, o caro quase nunca é necessário. E evento expira: quem não coleta perde a pista."
        ],
        "changes": ["+ ordem de investigação"],
        "sources": [
          { "label": "Depurar aplicação", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/" }
        ],
        "metrics": { "checks": 4, "events": 2, "logs": 2 },
        "scene": {
          "visible": ["user", "api", "pod", "logs"],
          "links": ["user-api", "api-pod", "user-logs"],
          "flows": [],
          "status": { "pod": "ready", "logs": "ready" },
          "alt": "A cena final: os quatro pontos de consulta da investigação."
        }
      }
    ]
  },

  "scorecard": {
    "id": "scorecard",
    "title": "O scorecard de um sistema",
    "summary": "Seis camadas para conferir antes de dizer que está pronto, e o que a nota não mede.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["checks", "failures", "score"],
    "legend": [
      { "id": "check", "label": "Checklist", "color": "var(--violet)" },
      { "id": "sys", "label": "Sistema", "color": "var(--sand)" },
      { "id": "doc", "label": "Scorecard", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Por que pronto é checklist", "step": 1 },
      { "text": "O que se confere em workload", "step": 2 },
      { "text": "O que só o ensaio prova", "step": 5 },
      { "text": "O limite da nota", "step": 7 }
    ],
    "world": {
      "check": { "type": "ring", "x": 0, "y": -3, "label": "checklist", "tone": "violet" },
      "sys": { "type": "node", "x": 4, "y": 1, "label": "sistema", "tone": "sand" },
      "doc": { "type": "db", "x": -4, "y": 2, "label": "scorecard", "tone": "green" },
      "user": { "type": "user", "x": 0, "y": 5, "label": "revisão", "tone": "sand2" }
    },
    "links": {
      "check-sys": { "from": "check", "to": "sys", "label": "verifica", "style": "solid" },
      "check-doc": { "from": "check", "to": "doc", "label": "registra", "style": "solid" },
      "user-check": { "from": "user", "to": "check", "label": "aplica", "style": "dashed" }
    },
    "steps": [
      {
        "id": "porque",
        "short": "porque",
        "chapter": "setup",
        "title": "Pronto não é opinião",
        "body": [
          "Sem checklist, pronto vira consenso de quem está na sala. Com checklist, é uma lista de itens verificáveis por camada.",
          "O scorecard não mede qualidade de código nem maturidade do time. Ele mede se as decisões operacionais foram tomadas."
        ],
        "changes": ["+ checklist definido"],
        "sources": [
          { "label": "Depurar aplicação", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/" }
        ],
        "metrics": { "checks": 0, "failures": 0, "score": 0 },
        "scene": {
          "visible": ["user", "check"],
          "links": ["user-check"],
          "flows": [],
          "alt": "A revisão começa com uma lista de itens verificáveis."
        }
      },
      {
        "id": "workload",
        "short": "workload",
        "chapter": "technique",
        "title": "Workload",
        "body": [
          "Réplica maior que um, sonda de readiness, limites de recurso, orçamento de interrupção e imagem por digest.",
          "Cada item desses já apareceu em lição própria. O scorecard só cobra que existam no manifesto."
        ],
        "changes": ["+ workload conferido"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "checks": 5, "failures": 0, "score": 20 },
        "scene": {
          "visible": ["check", "sys"],
          "links": ["check-sys"],
          "flows": [],
          "status": { "sys": "ready" },
          "alt": "O checklist confere réplica, sonda, limites, PDB e digest."
        }
      },
      {
        "id": "rede",
        "short": "rede",
        "chapter": "technique",
        "title": "Rede",
        "body": [
          "Service com endpoint real, entrada declarada, política de rede explícita e DNS testado de dentro de um Pod.",
          "Rede sem política é aberta por padrão. Aberta por padrão raramente é decisão consciente."
        ],
        "changes": ["+ rede conferida"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "checks": 9, "failures": 1, "score": 30 },
        "scene": {
          "visible": ["check", "sys"],
          "links": ["check-sys"],
          "flows": [],
          "status": { "sys": "new" },
          "alt": "O checklist confere Service, entrada, política e DNS."
        }
      },
      {
        "id": "dados",
        "short": "dados",
        "chapter": "technique",
        "title": "Dado",
        "body": [
          "PVC com StorageClass certa, política de retenção escolhida, backup fora do cluster e restauração ensaiada.",
          "Backup sem teste de restore é o item que mais reprova. O volume volta; o dado, nem sempre."
        ],
        "changes": ["+ dado conferido"],
        "sources": [
          { "label": "Volumes persistentes", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/" }
        ],
        "metrics": { "checks": 13, "failures": 1, "score": 45 },
        "scene": {
          "visible": ["check", "sys"],
          "links": ["check-sys"],
          "flows": [],
          "status": { "sys": "ready" },
          "alt": "O checklist confere volume, retenção, backup e restore."
        }
      },
      {
        "id": "acesso",
        "short": "acesso",
        "chapter": "technique",
        "title": "Acesso",
        "body": [
          "ServiceAccount por workload, RBAC sem <code>cluster-admin</code>, Secret cifrado em repouso e namespace com nível de segurança definido.",
          "Esses quatro itens são os que transformam um incidente de segurança em incidente contido."
        ],
        "changes": ["+ acesso conferido"],
        "sources": [
          { "label": "RBAC", "url": "https://kubernetes.io/docs/reference/access-authn-authz/rbac/" }
        ],
        "metrics": { "checks": 17, "failures": 2, "score": 55 },
        "scene": {
          "visible": ["check", "sys"],
          "links": ["check-sys"],
          "flows": [],
          "status": { "sys": "new" },
          "alt": "O checklist confere identidade, permissão, cifra e nível de segurança."
        }
      },
      {
        "id": "operacao",
        "short": "operacao",
        "chapter": "technique",
        "title": "Operação",
        "body": [
          "Métrica coletada, alerta em sintoma, log centralizado, runbook de restore e upgrade de versão já ensaiado.",
          "É a camada que ninguém preenche na pressa e a única que importa às três da manhã."
        ],
        "changes": ["+ operação conferida"],
        "sources": [
          { "label": "Observabilidade", "url": "https://kubernetes.io/docs/concepts/cluster-administration/observability/" }
        ],
        "metrics": { "checks": 21, "failures": 2, "score": 70 },
        "scene": {
          "visible": ["check", "sys"],
          "links": ["check-sys"],
          "flows": [],
          "status": { "sys": "ready", "check": "ready" },
          "alt": "O checklist confere métrica, alerta, log, runbook e upgrade."
        }
      },
      {
        "id": "nota",
        "short": "nota",
        "chapter": "insight",
        "title": "O que a nota não cobre",
        "body": [
          "A nota mede o que foi declarado, não o que foi entendido. Manifesto correto com time que não sabe restaurar continua frágil.",
          "Também não cobre dependência externa, custo nem escolha de arquitetura. Scorecard é ponto de partida da conversa, não certificado."
        ],
        "changes": ["+ limite da nota"],
        "sources": [
          { "label": "Depurar cluster", "url": "https://kubernetes.io/docs/tasks/debug/debug-cluster/" }
        ],
        "metrics": { "checks": 21, "failures": 2, "score": 80 },
        "scene": {
          "visible": ["user", "check", "doc"],
          "links": ["user-check", "check-doc"],
          "flows": [{ "link": "check-doc", "kind": "write", "rate": 0.4 }],
          "status": { "doc": "ready" },
          "alt": "A nota é registrada, com o que ficou de fora dela."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Seis camadas: workload, rede, dado, acesso, operação e o limite da própria nota. Cada item é verificável e aponta para uma lição deste curso.",
          "Pronto é o que está escrito e testado, não o que está combinado. O resto é conversa — necessária, mas não é scorecard."
        ],
        "changes": ["+ scorecard aplicado"],
        "sources": [
          { "label": "Observabilidade", "url": "https://kubernetes.io/docs/concepts/cluster-administration/observability/" }
        ],
        "metrics": { "checks": 21, "failures": 1, "score": 90 },
        "scene": {
          "visible": ["user", "check", "sys", "doc"],
          "links": ["user-check", "check-sys", "check-doc"],
          "flows": [],
          "status": { "sys": "ready", "doc": "ready" },
          "alt": "A cena final: checklist, sistema verificado e scorecard registrado."
        }
      }
    ]
  }
});
