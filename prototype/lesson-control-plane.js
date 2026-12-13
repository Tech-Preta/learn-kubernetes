window.LESSONS = Object.assign(window.LESSONS || {}, {
  "api-server": {
    "id": "api-server",
    "title": "O API server: a porta de entrada",
    "summary": "Quem fala com o cluster fala com o API server. Esta lição mostra os portões que um pedido atravessa antes de virar estado.",
    "minutes": 11,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["requests", "watches", "objects"],
    "legend": [
      { "id": "client", "label": "Cliente", "color": "var(--sand)" },
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "store", "label": "etcd", "color": "var(--violet2)" },
      { "id": "webhook", "label": "Webhook", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Por que todo caminho passa pelo API server", "step": 1 },
      { "text": "O que a autenticação decide", "step": 2 },
      { "text": "O que a admissão mutante muda", "step": 4 },
      { "text": "Por que o watch substitui o polling", "step": 7 },
      { "text": "O que acontece quando a porta é única", "step": 8 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 5, "label": "você", "tone": "sand" },
      "api": { "type": "node", "x": -2, "y": -2, "label": "API server", "tone": "violet" },
      "etcd": { "type": "db", "x": 2, "y": -5, "label": "etcd", "tone": "violet" },
      "webhook": { "type": "node", "x": 4, "y": 1, "label": "webhook", "tone": "sand" },
      "kubelet": { "type": "node", "x": -6, "y": -2, "label": "kubelet", "tone": "sand" },
      "ctrl": { "type": "node", "x": 2, "y": 2, "label": "controlador", "tone": "violet" }
    },
    "links": {
      "user-api": { "from": "user", "to": "api", "label": "kubectl", "style": "solid" },
      "api-etcd": { "from": "api", "to": "etcd", "label": "grava", "style": "solid" },
      "api-webhook": { "from": "api", "to": "webhook", "label": "chama", "style": "dashed" },
      "kubelet-api": { "from": "kubelet", "to": "api", "label": "watch", "style": "dashed" },
      "ctrl-api": { "from": "ctrl", "to": "api", "label": "watch", "style": "dashed" }
    },
    "steps": [
      {
        "id": "porta",
        "short": "porta",
        "chapter": "setup",
        "title": "A porta de entrada",
        "body": [
          "Todo cliente do cluster fala com o mesmo processo: kubectl, kubelet, controladores e até os próprios componentes do control plane.",
          "O API server é essa porta. Ele autentica, autoriza, valida e só então grava. Nada vira estado sem passar por aqui."
        ],
        "changes": ["+ kubectl enviando um objeto"],
        "sources": [
          { "label": "API server", "url": "https://kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/" },
          { "label": "Arquitetura", "url": "https://kubernetes.io/docs/concepts/architecture/" }
        ],
        "metrics": { "requests": 1, "watches": 0, "objects": 0 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [{ "link": "user-api", "kind": "request", "rate": 0.5 }],
          "alt": "Uma pessoa envia um objeto ao API server, que fica entre todos os clientes e o estado do cluster."
        }
      },
      {
        "id": "authn",
        "short": "authn",
        "chapter": "technique",
        "title": "Primeiro portão: quem está chamando",
        "body": [
          "O API server aceita certificado de cliente, token de conta de serviço e outros métodos de autenticação.",
          "Sem identidade não há segunda pergunta. Um pedido anônimo só passa se o cluster estiver configurado para permitir, o que não é o padrão."
        ],
        "changes": ["+ identidade verificada"],
        "sources": [
          { "label": "Autenticação", "url": "https://kubernetes.io/docs/reference/access-authn-authz/authentication/" }
        ],
        "metrics": { "requests": 2, "watches": 0, "objects": 0 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "pulse": ["api"],
          "alt": "O API server verifica a identidade de quem chama antes de olhar o conteúdo."
        }
      },
      {
        "id": "authz",
        "short": "authz",
        "chapter": "technique",
        "title": "Segundo portão: o que pode fazer",
        "body": [
          "Ter identidade não é ter permissão. O RBAC compara quem chamou, o verbo (get, list, create, delete) e o recurso.",
          "Um controlador pode listar Pods, mas não criar. Um usuário pode ler Secrets de um namespace e de nenhum outro. A permissão é por combinação de verbo e recurso."
        ],
        "changes": ["+ RBAC aplicado"],
        "sources": [
          { "label": "Autorização", "url": "https://kubernetes.io/docs/reference/access-authn-authz/authorization/" }
        ],
        "metrics": { "requests": 3, "watches": 0, "objects": 0 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "alt": "O API server compara o pedido com as permissões de quem chamou."
        }
      },
      {
        "id": "mutating",
        "short": "mutating",
        "chapter": "technique",
        "title": "Admissão que muda o objeto",
        "body": [
          "Antes de gravar, o objeto passa por webhooks mutantes. Eles podem acrescentar campos: um sidecar, limites de recurso, um rótulo padrão.",
          "É por isso que o YAML que você enviou e o objeto gravado podem ser diferentes. O que vale é o objeto depois da admissão."
        ],
        "changes": ["+ objeto alterado na admissão"],
        "sources": [
          { "label": "Controladores de admissão", "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" }
        ],
        "metrics": { "requests": 4, "watches": 0, "objects": 0 },
        "scene": {
          "visible": ["api", "webhook"],
          "links": ["api-webhook"],
          "flows": [{ "link": "api-webhook", "kind": "write", "rate": 0.45 }],
          "pulse": ["webhook"],
          "alt": "O API server consulta o webhook, que devolve o objeto modificado."
        }
      },
      {
        "id": "validating",
        "short": "validating",
        "chapter": "technique",
        "title": "Admissão que recusa",
        "body": [
          "Os webhooks validantes não mudam nada: aprovam ou recusam. A política pode ser um webhook ou uma ValidatingAdmissionPolicy declarada no próprio cluster.",
          "Recusa volta como erro para quem chamou. O objeto não chega ao etcd."
        ],
        "changes": ["+ política validante no caminho"],
        "sources": [
          { "label": "ValidatingAdmissionPolicy", "url": "https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" }
        ],
        "metrics": { "requests": 5, "watches": 0, "objects": 0 },
        "scene": {
          "visible": ["api", "webhook"],
          "links": ["api-webhook"],
          "flows": [],
          "alt": "O webhook validante aprova ou recusa; ele não altera o objeto."
        }
      },
      {
        "id": "schema",
        "short": "schema",
        "chapter": "technique",
        "title": "Validação de schema",
        "body": [
          "Depois da admissão, o API server valida o objeto contra o schema do tipo: campos desconhecidos e valores fora do formato são recusados.",
          "Só depois de todas as portas é que o objeto é gravado no etcd e passa a existir para o cluster."
        ],
        "changes": ["+ objeto gravado no etcd"],
        "sources": [
          { "label": "API server", "url": "https://kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/" }
        ],
        "metrics": { "requests": 6, "watches": 1, "objects": 1 },
        "scene": {
          "visible": ["api", "etcd"],
          "links": ["api-etcd"],
          "flows": [{ "link": "api-etcd", "kind": "write", "rate": 0.5 }],
          "alt": "O objeto aprovado é gravado no etcd e um evento de watch avisa os observadores."
        }
      },
      {
        "id": "watch",
        "short": "watch",
        "chapter": "technique",
        "title": "O cluster escuta em vez de perguntar",
        "body": [
          "Quem precisa saber de mudanças abre um watch: uma conexão que entrega cada evento assim que acontece.",
          "Sem watch, cada componente teria de perguntar de tempo em tempo. Com watch, o API server empurra; é por isso que o cluster reage em segundos."
        ],
        "changes": ["+ watches abertos"],
        "sources": [
          { "label": "Conceitos de API", "url": "https://kubernetes.io/docs/reference/using-api/api-concepts/" }
        ],
        "metrics": { "requests": 6, "watches": 3, "objects": 1 },
        "scene": {
          "visible": ["kubelet", "ctrl", "api"],
          "links": ["kubelet-api", "ctrl-api"],
          "flows": [
            { "link": "kubelet-api", "kind": "request", "rate": 0.4 },
            { "link": "ctrl-api", "kind": "request", "rate": 0.35 }
          ],
          "alt": "O kubelet e o controlador mantêm watches abertos no API server e recebem eventos."
        }
      },
      {
        "id": "unico",
        "short": "unico",
        "chapter": "tradeoff",
        "title": "A porta única",
        "body": [
          "Todo leitor e todo escritor passa por um processo. Isso simplifica a segurança: um lugar para autenticar, autorizar e auditar.",
          "O preço é o gargalo. Se o API server sai, o cluster continua rodando o que já está em execução, mas ninguém consegue ler nem gravar estado."
        ],
        "changes": ["! ponto único de decisão"],
        "sources": [
          { "label": "Comunicação com o control plane", "url": "https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/" }
        ],
        "metrics": { "requests": 6, "watches": 3, "objects": 1 },
        "scene": {
          "visible": ["user", "api", "etcd"],
          "links": ["user-api", "api-etcd"],
          "flows": [],
          "alt": "Todos os caminhos convergem no API server, que é a única rota até o etcd."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O API server é a única porta para o estado do cluster: autentica, autoriza, admite, valida e grava.",
          "Os componentes internos também são clientes. O kubelet e os controladores usam a mesma API, com as mesmas regras, que qualquer usuário."
        ],
        "changes": ["+ porta única entendida"],
        "sources": [
          { "label": "API server", "url": "https://kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/" }
        ],
        "metrics": { "requests": 6, "watches": 3, "objects": 1 },
        "scene": {
          "visible": ["user", "api", "etcd"],
          "links": ["user-api", "api-etcd"],
          "flows": [],
          "alt": "A cena final: clientes de um lado, o API server no meio e o etcd guardando o estado."
        }
      }
    ]
  },

  "etcd": {
    "id": "etcd",
    "title": "etcd: a fonte da verdade",
    "summary": "Onde o estado do cluster mora, o que acontece sem quórum e por que o backup é o seguro de vida do cluster.",
    "minutes": 10,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["keys", "members", "writes"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "store", "label": "etcd", "color": "var(--violet2)" },
      { "id": "lost", "label": "Membro fora", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Por que o etcd é o único dono do estado", "step": 1 },
      { "text": "O que é quórum e quando ele falta", "step": 3 },
      { "text": "O que o cluster faz sem quórum", "step": 4 },
      { "text": "Por que o snapshot é o seguro", "step": 5 }
    ],
    "world": {
      "api": { "type": "node", "x": -5, "y": -3, "label": "API server", "tone": "violet" },
      "e1": { "type": "db", "x": -1, "y": -6, "label": "etcd 1", "tone": "violet" },
      "e2": { "type": "db", "x": 2, "y": -5, "label": "etcd 2", "tone": "violet" },
      "e3": { "type": "db", "x": 5, "y": -4, "label": "etcd 3", "tone": "violet" },
      "backup": { "type": "db", "x": 3, "y": 3, "label": "snapshot", "tone": "rust" }
    },
    "links": {
      "api-e1": { "from": "api", "to": "e1", "label": "grava", "style": "solid" },
      "api-e2": { "from": "api", "to": "e2", "label": "grava", "style": "solid" },
      "api-e3": { "from": "api", "to": "e3", "label": "grava", "style": "solid" },
      "e1-backup": { "from": "e1", "to": "backup", "label": "snapshot", "style": "dashed" }
    },
    "steps": [
      {
        "id": "registro",
        "short": "registro",
        "chapter": "setup",
        "title": "Um registro, uma verdade",
        "body": [
          "Todo objeto do cluster: Pod, Deployment, Secret, ConfigMap, mora no etcd. O API server é o único que escreve nele.",
          "Se o etcd responde, o cluster sabe o que deve existir. Se o etcd para, o cluster para de aceitar mudanças."
        ],
        "changes": ["+ estado do cluster no etcd"],
        "sources": [
          { "label": "Arquitetura", "url": "https://kubernetes.io/docs/concepts/architecture/" }
        ],
        "metrics": { "keys": 1, "members": 3, "writes": 0 },
        "scene": {
          "visible": ["api", "e1", "e2", "e3"],
          "links": ["api-e1", "api-e2", "api-e3"],
          "flows": [],
          "alt": "O API server grava nos três membros do etcd."
        }
      },
      {
        "id": "raft",
        "short": "raft",
        "chapter": "technique",
        "title": "Raft em uma frase",
        "body": [
          "O etcd replica cada escrita nos membros e só confirma quando a maioria concorda.",
          "Com três membros, a maioria é dois. Com cinco, três. É por isso que um número ímpar de membros rende mais: cada voto extra custa latência."
        ],
        "changes": ["+ escrita replicada na maioria"],
        "sources": [
          { "label": "Configure e upgrade do etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "keys": 2, "members": 3, "writes": 1 },
        "scene": {
          "visible": ["api", "e1", "e2", "e3"],
          "links": ["api-e1", "api-e2", "api-e3"],
          "flows": [{ "link": "api-e1", "kind": "write", "rate": 0.5 }],
          "alt": "A escrita sai do API server e é replicada nos três membros do etcd."
        }
      },
      {
        "id": "quorum",
        "short": "quorum",
        "chapter": "problem",
        "title": "Sem maioria, sem escrita",
        "body": [
          "Dois dos três membros fora: sobra um, e um não é maioria. O etcd recusa escrita e leitura.",
          "O cluster não perde o dado: ele perde a capacidade de mudar. O que já está em execução continua rodando."
        ],
        "changes": ["! dois membros fora"],
        "sources": [
          { "label": "Configure e upgrade do etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "keys": 2, "members": 1, "writes": 0 },
        "scene": {
          "visible": ["api", "e1", "e2", "e3"],
          "links": ["api-e1", "api-e2", "api-e3"],
          "flows": [],
          "status": { "e2": "crashed", "e3": "crashed" },
          "alt": "Dois membros do etcd estão fora e o terceiro não consegue formar maioria sozinho."
        }
      },
      {
        "id": "apiserver-fora",
        "short": "apiserver-fora",
        "chapter": "problem",
        "title": "E o cluster enquanto isso",
        "body": [
          "Sem etcd, o API server não responde: todo estado passa por ele. kubectl falha, controladores falham, agendamento para.",
          "O que não para é o que já está em execução. Os nós continuam rodando os contêineres que receberam; eles só não recebem ordens novas."
        ],
        "changes": ["! API server sem resposta"],
        "sources": [
          { "label": "Comunicação com o control plane", "url": "https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/" }
        ],
        "metrics": { "keys": 2, "members": 1, "writes": 0 },
        "scene": {
          "visible": ["api", "e1", "e2", "e3"],
          "links": ["api-e1", "api-e2", "api-e3"],
          "flows": [],
          "status": { "api": "crashed", "e2": "crashed", "e3": "crashed" },
          "alt": "O API server e dois membros do etcd estão fora. O cluster não aceita mudanças."
        }
      },
      {
        "id": "snapshot",
        "short": "snapshot",
        "chapter": "solution",
        "title": "O snapshot é o seguro",
        "body": [
          "O etcd copia o estado todo em um arquivo: <code>etcdctl snapshot save</code>. Restaurar é abrir esse arquivo em um cluster novo e apontar o API server para ele.",
          "O snapshot não substitui o backup dos dados da aplicação. Ele devolve o cluster, não o conteúdo dos volumes."
        ],
        "changes": ["+ snapshot do etcd"],
        "sources": [
          { "label": "Backup do cluster", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "keys": 2, "members": 3, "writes": 1 },
        "scene": {
          "visible": ["api", "e1", "e2", "e3", "backup"],
          "links": ["api-e1", "api-e2", "api-e3", "e1-backup"],
          "flows": [{ "link": "e1-backup", "kind": "write", "rate": 0.4 }],
          "alt": "O API server grava nos três membros e um snapshot é copiado para fora."
        }
      },
      {
        "id": "restore",
        "short": "restore",
        "chapter": "technique",
        "title": "Restaurar é recriar a verdade",
        "body": [
          "A restauração não volta no tempo sozinha: ela reconstrói o etcd a partir do snapshot e o cluster volta a aceitar mudanças.",
          "Tudo o que aconteceu depois do snapshot se perde. Por isso o backup precisa ser frequente e guardado fora dos nós do cluster."
        ],
        "changes": ["+ cluster restaurado do snapshot"],
        "sources": [
          { "label": "Backup do cluster", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "keys": 2, "members": 3, "writes": 1 },
        "scene": {
          "visible": ["api", "e1", "e2", "e3", "backup"],
          "links": ["api-e1", "api-e2", "api-e3", "e1-backup"],
          "flows": [],
          "alt": "O snapshot volta para os três membros e o cluster volta a aceitar escritas."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O etcd é o único dono do estado: o API server escreve nele e os laços leem pela API.",
          "Quórum decide se o cluster aceita mudanças. O snapshot é o seguro, e ele precisa existir antes do desastre."
        ],
        "changes": ["+ fonte da verdade entendida"],
        "sources": [
          { "label": "Arquitetura", "url": "https://kubernetes.io/docs/concepts/architecture/" }
        ],
        "metrics": { "keys": 2, "members": 3, "writes": 1 },
        "scene": {
          "visible": ["api", "e1", "e2", "e3", "backup"],
          "links": ["api-e1", "api-e2", "api-e3", "e1-backup"],
          "flows": [],
          "alt": "A cena final: o API server, os três membros do etcd e o snapshot guardado fora."
        }
      }
    ]
  },

  "kube-scheduler": {
    "id": "kube-scheduler",
    "title": "O scheduler: filtro, pontuação, vínculo",
    "summary": "Como um Pod sai da fila e ganha um nó: primeiro quem pode, depois quem é melhor.",
    "minutes": 10,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["pending", "candidates", "binds"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "sched", "label": "Scheduler", "color": "var(--violet2)" },
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que o filtro elimina", "step": 2 },
      { "text": "Como a pontuação escolhe", "step": 3 },
      { "text": "O que o vínculo faz", "step": 4 },
      { "text": "O que acontece sem candidato", "step": 5 }
    ],
    "world": {
      "api": { "type": "node", "x": -4, "y": -4, "label": "API server", "tone": "violet" },
      "sched": { "type": "node", "x": 0, "y": -2, "label": "scheduler", "tone": "violet" },
      "n1": { "type": "node", "x": -3, "y": 3, "label": "nó 1", "tone": "sand" },
      "n2": { "type": "node", "x": 1, "y": 3, "label": "nó 2", "tone": "sand" },
      "n3": { "type": "node", "x": 5, "y": 3, "label": "nó 3", "tone": "sand" },
      "p1": { "type": "pod", "x": -3, "y": 3, "z": 0.85, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 1, "y": 3, "z": 0.85, "label": "", "tone": "green" },
      "p3": { "type": "pod", "x": 5, "y": 3, "z": 0.85, "label": "", "tone": "green" },
      "q": { "type": "pod", "x": -7, "y": 2, "label": "Pending", "tone": "green" }
    },
    "links": {
      "api-sched": { "from": "api", "to": "sched", "label": "watch", "style": "dashed" },
      "api-q": { "from": "api", "to": "q", "label": "fila", "style": "dashed" },
      "sched-n1": { "from": "sched", "to": "n1", "label": "filtra", "style": "dashed" },
      "sched-n2": { "from": "sched", "to": "n2", "label": "filtra", "style": "dashed" },
      "sched-n3": { "from": "sched", "to": "n3", "label": "filtra", "style": "dashed" },
      "sched-q": { "from": "sched", "to": "q", "label": "espera", "style": "dashed" },
      "n1-p1": { "from": "n1", "to": "p1", "label": "vincula", "style": "solid" },
      "n2-p2": { "from": "n2", "to": "p2", "label": "vincula", "style": "solid" },
      "n3-p3": { "from": "n3", "to": "p3", "label": "vincula", "style": "solid" }
    },
    "steps": [
      {
        "id": "fila",
        "short": "fila",
        "chapter": "setup",
        "title": "Um Pod na fila",
        "body": [
          "Um Pod novo entra no etcd sem nó. O campo <code>nodeName</code> está vazio, e é isso que o scheduler observa.",
          "Enquanto não há vínculo, o Pod fica Pending. Ele não roda em lugar nenhum."
        ],
        "changes": ["+ Pod sem nó na fila"],
        "sources": [
          { "label": "Ciclo do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }
        ],
        "metrics": { "pending": 1, "candidates": 0, "binds": 0 },
        "scene": {
          "visible": ["api", "sched", "q"],
          "links": ["api-sched", "api-q"],
          "flows": [],
          "alt": "O Pod novo espera na fila e o scheduler observa o API server."
        }
      },
      {
        "id": "filtro",
        "short": "filtro",
        "chapter": "technique",
        "title": "Filtro: quem pode",
        "body": [
          "O scheduler elimina os nós que não servem: sem CPU ou memória livre, portas em conflito, taint que o Pod não tolera, volumes que o nó não monta.",
          "O que sobra é a lista de candidatos. Se a lista for vazia, o Pod fica Pending e o evento explica o porquê."
        ],
        "changes": ["+ lista de candidatos"],
        "sources": [
          { "label": "Atribuir Pod a nó", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" }
        ],
        "metrics": { "pending": 1, "candidates": 2, "binds": 0 },
        "scene": {
          "visible": ["api", "sched", "n1", "n2", "n3"],
          "links": ["api-sched", "sched-n1", "sched-n2", "sched-n3"],
          "flows": [],
          "status": { "n3": "crashed" },
          "alt": "Dois nós passam no filtro e um é eliminado por falta de recursos."
        }
      },
      {
        "id": "pontuacao",
        "short": "pontuacao",
        "chapter": "technique",
        "title": "Pontuação: quem é melhor",
        "body": [
          "Entre os candidatos, cada nó recebe notas: espalhamento pela topologia, afinidade declarada, imagem já presente, equilíbrio de carga.",
          "A maior nota vence. É por isso que dois Pods iguais nem sempre caem no mesmo nó: a pontuação muda com o estado atual."
        ],
        "changes": ["+ nota por nó"],
        "sources": [
          { "label": "Atribuir Pod a nó", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" }
        ],
        "metrics": { "pending": 1, "candidates": 2, "binds": 0 },
        "scene": {
          "visible": ["sched", "n1", "n2"],
          "links": ["sched-n1", "sched-n2"],
          "flows": [],
          "alt": "O scheduler compara as notas dos candidatos e escolhe o melhor."
        }
      },
      {
        "id": "vinculo",
        "short": "vinculo",
        "chapter": "technique",
        "title": "O vínculo",
        "body": [
          "Escolhido o nó, o scheduler grava o vínculo: o campo <code>nodeName</code> do Pod passa a apontar para ele.",
          "O kubelet do nó vê o Pod na watch, baixa a imagem e inicia os contêineres. O scheduler não executa nada: ele decide e registra."
        ],
        "changes": ["+ nodeName preenchido"],
        "sources": [
          { "label": "Ciclo do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }
        ],
        "metrics": { "pending": 0, "candidates": 2, "binds": 1 },
        "scene": {
          "visible": ["sched", "n1", "n2", "p1"],
          "links": ["sched-n1", "n1-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "O Pod agora tem nó: o vínculo foi gravado e o kubelet assume."
        }
      },
      {
        "id": "sem-candidato",
        "short": "sem-candidato",
        "chapter": "problem",
        "title": "Sem candidato",
        "body": [
          "Pode acontecer de nenhum nó passar no filtro: pedido grande demais, taint sem toleração, portas em conflito.",
          "O Pod fica Pending com um evento que diz a razão. O scheduler não força: ele espera um nó que sirva."
        ],
        "changes": ["! Pod Pending sem nó"],
        "sources": [
          { "label": "Atribuir Pod a nó", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" }
        ],
        "metrics": { "pending": 1, "candidates": 0, "binds": 1 },
        "scene": {
          "visible": ["sched", "q"],
          "links": ["sched-q"],
          "flows": [],
          "alt": "O Pod continua na fila, sem candidato que passe no filtro."
        }
      },
      {
        "id": "preempcao",
        "short": "preempcao",
        "chapter": "technique",
        "title": "Preempção",
        "body": [
          "Um Pod de prioridade alta pode entrar removendo Pods de prioridade menor: é a preempção.",
          "O scheduler escolhe as vítimas, respeita as cotas e recria o que removeu em outro lugar. Sem prioridade declarada, todos valem o mesmo."
        ],
        "changes": ["+ prioridade no cálculo"],
        "sources": [
          { "label": "Prioridade e preempção", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" }
        ],
        "metrics": { "pending": 0, "candidates": 2, "binds": 2 },
        "scene": {
          "visible": ["sched", "n1", "n2", "p1", "p2"],
          "links": ["sched-n1", "sched-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Dois Pods em nós diferentes, cada um com sua prioridade."
        }
      },
      {
        "id": "esparramar",
        "short": "esparramar",
        "chapter": "insight",
        "title": "Espalhar ou juntar",
        "body": [
          "Restrições de topologia espalham réplicas por zonas e nós: uma queda de zona não derruba o serviço inteiro.",
          "Juntar demais é arriscado; espalhar demais desperdiça. O spread é você quem declara, e o scheduler cumpre."
        ],
        "changes": ["+ réplica por zona"],
        "sources": [
          { "label": "Restrições de topologia", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/" }
        ],
        "metrics": { "pending": 0, "candidates": 2, "binds": 3 },
        "scene": {
          "visible": ["sched", "n1", "n2", "n3", "p1", "p2", "p3"],
          "links": ["sched-n1", "sched-n2", "sched-n3", "n1-p1", "n2-p2", "n3-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "Três Pods espalhados, um por nó, cada um com seu vínculo gravado."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O scheduler observa a fila, filtra os nós, pontua os candidatos e grava o vínculo.",
          "Ele não inicia contêiner: quem executa é o kubelet do nó escolhido, e é isso que a parte 03 mostra."
        ],
        "changes": ["+ papel do scheduler entendido"],
        "sources": [
          { "label": "Scheduler", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" }
        ],
        "metrics": { "pending": 0, "candidates": 2, "binds": 3 },
        "scene": {
          "visible": ["sched", "n1", "n2", "n3", "p1", "p2", "p3"],
          "links": ["sched-n1", "sched-n2", "sched-n3", "n1-p1", "n2-p2", "n3-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "A cena final: três Pods vinculados, um por nó."
        }
      }
    ]
  },

  "kube-controller-manager": {
    "id": "kube-controller-manager",
    "title": "O controller manager: laços que corrigem",
    "summary": "Um processo com dezenas de laços. Cada um compara o que existe com o que foi pedido e age só na diferença.",
    "minutes": 11,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["objects", "replicas", "loops"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "cm", "label": "Controller manager", "color": "var(--violet2)" },
      { "id": "obj", "label": "Objeto", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que é um laço de controle", "step": 2 },
      { "text": "Como o Deployment chega aos Pods", "step": 3 },
      { "text": "Por que só um réplica age por vez", "step": 6 },
      { "text": "O que para quando o processo cai", "step": 7 }
    ],
    "world": {
      "api": { "type": "node", "x": -6, "y": -4, "label": "API server", "tone": "violet" },
      "cm": { "type": "node", "x": -1, "y": -2, "label": "controller manager", "tone": "violet" },
      "dep": { "type": "node", "x": 4, "y": -5, "label": "Deployment", "tone": "sand" },
      "rs": { "type": "node", "x": 4, "y": -1, "label": "ReplicaSet", "tone": "sand" },
      "p1": { "type": "pod", "x": 2, "y": 3, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 5, "y": 3, "label": "", "tone": "green" },
      "lease": { "type": "db", "x": -5, "y": 3, "label": "lease", "tone": "rust" }
    },
    "links": {
      "api-cm": { "from": "api", "to": "cm", "label": "watch", "style": "dashed" },
      "api-dep": { "from": "api", "to": "dep", "label": "lê", "style": "dashed" },
      "cm-rs": { "from": "cm", "to": "rs", "label": "cria", "style": "solid" },
      "rs-p1": { "from": "rs", "to": "p1", "label": "dono", "style": "solid" },
      "rs-p2": { "from": "rs", "to": "p2", "label": "dono", "style": "solid" },
      "cm-lease": { "from": "cm", "to": "lease", "label": "renova", "style": "dashed" }
    },
    "steps": [
      {
        "id": "processo",
        "short": "processo",
        "chapter": "setup",
        "title": "Um processo, muitos laços",
        "body": [
          "O <code>kube-controller-manager</code> roda dezenas de controladores no mesmo processo: Deployment, ReplicaSet, Job, nó, endpoints, service account.",
          "Cada um é um laço independente que observa o API server e age sobre um tipo de objeto."
        ],
        "changes": ["+ controller manager observando a API"],
        "sources": [
          { "label": "kube-controller-manager", "url": "https://kubernetes.io/docs/reference/command-line-tools-reference/kube-controller-manager/" },
          { "label": "Arquitetura", "url": "https://kubernetes.io/docs/concepts/architecture/" }
        ],
        "metrics": { "objects": 0, "replicas": 0, "loops": 1 },
        "scene": {
          "visible": ["api", "cm"],
          "links": ["api-cm"],
          "flows": [],
          "alt": "O controller manager mantém um watch no API server."
        }
      },
      {
        "id": "laco",
        "short": "laco",
        "chapter": "technique",
        "title": "Observar, comparar, agir",
        "body": [
          "Um laço de controle tem três partes: o estado desejado (o que o objeto pede), o estado observado (o que existe) e a ação que reduz a diferença.",
          "Ninguém manda o controlador criar nada. Ele só é avisado de que algo mudou e decide sozinho o que fazer."
        ],
        "changes": ["+ diferença entre desejado e observado"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "objects": 1, "replicas": 0, "loops": 1 },
        "scene": {
          "visible": ["api", "cm", "dep"],
          "links": ["api-cm", "api-dep"],
          "flows": [],
          "alt": "O controlador lê o objeto desejado e compara com o que existe."
        }
      },
      {
        "id": "cadeia",
        "short": "cadeia",
        "chapter": "technique",
        "title": "A cadeia de donos",
        "body": [
          "Você declara um Deployment com três réplicas. O controlador do Deployment não cria Pods: ele cria um ReplicaSet.",
          "O controlador do ReplicaSet é quem cria os Pods e anota em cada um quem é o dono. Cada nível cuida do seu."
        ],
        "changes": ["+ Deployment cria ReplicaSet", "+ ReplicaSet cria Pods"],
        "sources": [
          { "label": "Donos e dependentes", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/" },
          { "label": "ReplicaSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/" }
        ],
        "metrics": { "objects": 3, "replicas": 2, "loops": 2 },
        "scene": {
          "visible": ["api", "cm", "dep", "rs", "p1", "p2"],
          "links": ["api-cm", "api-dep", "cm-rs", "rs-p1", "rs-p2"],
          "flows": [{ "link": "cm-rs", "kind": "write", "rate": 0.4 }],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O Deployment é o dono do ReplicaSet, que é dono dos Pods."
        }
      },
      {
        "id": "assuntos",
        "short": "assuntos",
        "chapter": "technique",
        "title": "Um controlador por assunto",
        "body": [
          "Cada controlador cuida de uma coisa: o do nó marca nós que pararam de responder, o de endpoints preenche os EndpointSlices, o de Job cria Pods até completar.",
          "É por isso que o processo tem tantos laços: um assunto por laço, cada um com sua regra."
        ],
        "changes": ["+ um laço por assunto"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "objects": 4, "replicas": 2, "loops": 4 },
        "scene": {
          "visible": ["api", "cm", "dep", "rs"],
          "links": ["api-cm", "api-dep", "cm-rs"],
          "flows": [],
          "alt": "Vários laços no mesmo processo, cada um observando um tipo de objeto."
        }
      },
      {
        "id": "idempotente",
        "short": "idempotente",
        "chapter": "insight",
        "title": "Reconciliar é repetir sem estragar",
        "body": [
          "O laço roda de novo e de novo. Se não há diferença, ele não faz nada; se há, ele corrige.",
          "É isso que faz o cluster se recuperar sozinho: apagar um Pod é só criar a diferença que o controlador vai fechar."
        ],
        "changes": ["+ correção contínua"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "objects": 3, "replicas": 3, "loops": 2 },
        "scene": {
          "visible": ["api", "cm", "dep", "rs", "p1", "p2"],
          "links": ["api-cm", "api-dep", "cm-rs", "rs-p1", "rs-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O controlador recria o Pod que faltou para voltar ao número pedido."
        }
      },
      {
        "id": "lider",
        "short": "lider",
        "chapter": "technique",
        "title": "Só um líder age",
        "body": [
          "Com três control planes, cada um roda um controller manager. Todos observam, mas só o líder age: os outros ficam em espera.",
          "A eleição usa um objeto Lease no próprio cluster, renovado de tempos em tempos. Se o líder para de renovar, outro assume."
        ],
        "changes": ["+ eleição de líder por Lease"],
        "sources": [
          { "label": "Leases", "url": "https://kubernetes.io/docs/concepts/architecture/leases/" }
        ],
        "metrics": { "objects": 3, "replicas": 3, "loops": 3 },
        "scene": {
          "visible": ["cm", "lease", "api"],
          "links": ["cm-lease", "api-cm"],
          "flows": [{ "link": "cm-lease", "kind": "write", "rate": 0.35 }],
          "alt": "O controller manager renova o Lease que o mantém como líder."
        }
      },
      {
        "id": "cai",
        "short": "cai",
        "chapter": "problem",
        "title": "Quando o processo cai",
        "body": [
          "Sem controller manager, nada é reconciliado: Pods que morrem não voltam, Deployments novos não geram ReplicaSet, nós mortos não são marcados.",
          "O que já está em execução continua. O cluster para de se corrigir, e é por isso que ele precisa de réplicas do control plane."
        ],
        "changes": ["! controller manager fora"],
        "sources": [
          { "label": "Arquitetura", "url": "https://kubernetes.io/docs/concepts/architecture/" }
        ],
        "metrics": { "objects": 3, "replicas": 2, "loops": 0 },
        "scene": {
          "visible": ["api", "cm", "dep", "rs", "p1"],
          "links": ["api-cm", "api-dep", "cm-rs", "rs-p1"],
          "flows": [],
          "status": { "cm": "crashed", "p1": "ready" },
          "alt": "O controller manager está fora e nada mais corrige a diferença."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O controller manager é um conjunto de laços: cada um compara desejado e observado e age só na diferença.",
          "A cadeia de donos liga Deployment, ReplicaSet e Pods. O líder é eleito por Lease, para que dois controladores não briguem."
        ],
        "changes": ["+ laços entendidos"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "objects": 3, "replicas": 3, "loops": 2 },
        "scene": {
          "visible": ["api", "cm", "dep", "rs", "p1", "p2"],
          "links": ["api-cm", "api-dep", "cm-rs", "rs-p1", "rs-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "A cena final: o controller manager mantendo o estado desejado."
        }
      }
    ]
  },

  "cloud-controller-manager": {
    "id": "cloud-controller-manager",
    "title": "O cloud controller manager: a fronteira",
    "summary": "O que o cluster pede ao provedor: inicializar nós, programar rotas e criar balanceadores. E o que acontece sem ele.",
    "minutes": 9,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["nodes", "routes", "loadBalancers"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "ccm", "label": "Cloud controller", "color": "var(--violet2)" },
      { "id": "cloud", "label": "Provedor", "color": "var(--sand)" },
      { "id": "lb", "label": "Balanceador", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Por que o cluster fala com o provedor", "step": 1 },
      { "text": "O que o controlador de nó faz", "step": 2 },
      { "text": "Como um Service vira balanceador", "step": 4 },
      { "text": "O que falta sem cloud controller", "step": 5 }
    ],
    "world": {
      "api": { "type": "node", "x": -6, "y": -3, "label": "API server", "tone": "violet" },
      "ccm": { "type": "node", "x": -1, "y": -1, "label": "cloud controller", "tone": "violet" },
      "cloud": { "type": "node", "x": 4, "y": -5, "label": "provedor", "tone": "sand" },
      "n1": { "type": "node", "x": -4, "y": 3, "label": "nó 1", "tone": "sand" },
      "n2": { "type": "node", "x": 0, "y": 3, "label": "nó 2", "tone": "sand" },
      "lb": { "type": "node", "x": 5, "y": 2, "label": "balanceador", "tone": "rust" },
      "p1": { "type": "pod", "x": -4, "y": 3, "z": 0.85, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 0, "y": 3, "z": 0.85, "label": "", "tone": "green" }
    },
    "links": {
      "api-ccm": { "from": "api", "to": "ccm", "label": "watch", "style": "dashed" },
      "ccm-cloud": { "from": "ccm", "to": "cloud", "label": "chama API", "style": "solid" },
      "ccm-n1": { "from": "ccm", "to": "n1", "label": "inicializa", "style": "dashed" },
      "ccm-n2": { "from": "ccm", "to": "n2", "label": "inicializa", "style": "dashed" },
      "ccm-lb": { "from": "ccm", "to": "lb", "label": "cria", "style": "solid" },
      "lb-n1": { "from": "lb", "to": "n1", "label": "encaminha", "style": "solid" },
      "lb-n2": { "from": "lb", "to": "n2", "label": "encaminha", "style": "solid" },
      "n1-p1": { "from": "n1", "to": "p1", "label": "", "style": "dashed" },
      "n2-p2": { "from": "n2", "to": "p2", "label": "", "style": "dashed" }
    },
    "steps": [
      {
        "id": "fronteira",
        "short": "fronteira",
        "chapter": "setup",
        "title": "A fronteira do provedor",
        "body": [
          "Um cluster em nuvem precisa de coisas que o Kubernetes não sabe fazer sozinho: etiquetar uma máquina que acabou de nascer, criar um balanceador, programar rotas.",
          "O <code>cloud-controller-manager</code> é essa fronteira: ele fala com a API do provedor e transforma objetos do cluster em recursos reais."
        ],
        "changes": ["+ cloud controller conectado ao provedor"],
        "sources": [
          { "label": "Cloud controller manager", "url": "https://kubernetes.io/docs/concepts/architecture/cloud-controller/" }
        ],
        "metrics": { "nodes": 0, "routes": 0, "loadBalancers": 0 },
        "scene": {
          "visible": ["api", "ccm", "cloud"],
          "links": ["api-ccm", "ccm-cloud"],
          "flows": [{ "link": "ccm-cloud", "kind": "request", "rate": 0.4 }],
          "alt": "O cloud controller fica entre o API server e a API do provedor."
        }
      },
      {
        "id": "no",
        "short": "no",
        "chapter": "technique",
        "title": "Quem inicializa o nó",
        "body": [
          "Quando uma máquina entra no cluster, o controlador de nó conversa com o provedor e descobre a região, a zona e o tipo dela.",
          "Ele também remove a marca de não inicializado. Sem isso, o nó fica com uma restrição que impede Pods comuns de serem agendados nele."
        ],
        "changes": ["+ nó inicializado pelo provedor"],
        "sources": [
          { "label": "Cloud controller manager", "url": "https://kubernetes.io/docs/concepts/architecture/cloud-controller/" },
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "nodes": 2, "routes": 0, "loadBalancers": 0 },
        "scene": {
          "visible": ["api", "ccm", "n1", "n2"],
          "links": ["api-ccm", "ccm-n1", "ccm-n2"],
          "flows": [],
          "status": { "n1": "ready", "n2": "ready" },
          "alt": "O cloud controller inicializa os dois nós e retira a restrição de não inicializado."
        }
      },
      {
        "id": "rotas",
        "short": "rotas",
        "chapter": "technique",
        "title": "Rotas entre nós",
        "body": [
          "Cada nó recebe uma faixa de endereços de Pod. Em muitas nuvens, essa faixa só é alcançável se o provedor souber a rota.",
          "O controlador de rotas cria essas rotas na rede do provedor. Sem elas, um Pod de um nó não fala com o Pod de outro."
        ],
        "changes": ["+ rotas de Pod no provedor"],
        "sources": [
          { "label": "Cloud controller manager", "url": "https://kubernetes.io/docs/concepts/architecture/cloud-controller/" }
        ],
        "metrics": { "nodes": 2, "routes": 2, "loadBalancers": 0 },
        "scene": {
          "visible": ["ccm", "cloud", "n1", "n2", "p1", "p2"],
          "links": ["ccm-cloud", "ccm-n1", "ccm-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "alt": "O cloud controller pede ao provedor as rotas para as faixas de Pod de cada nó."
        }
      },
      {
        "id": "balanceador",
        "short": "balanceador",
        "chapter": "technique",
        "title": "Um Service vira balanceador",
        "body": [
          "Um Service do tipo LoadBalancer não cria nada na nuvem sozinho: o controlador de serviço lê o objeto e pede o balanceador ao provedor.",
          "O endereço externo que aparece no <code>kubectl get svc</code> veio dessa chamada. O balanceador aponta para os nós, e o cluster encaminha ao Pod."
        ],
        "changes": ["+ balanceador criado no provedor"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "nodes": 2, "routes": 2, "loadBalancers": 1 },
        "scene": {
          "visible": ["ccm", "cloud", "lb", "n1", "n2"],
          "links": ["ccm-cloud", "ccm-lb", "lb-n1", "lb-n2"],
          "flows": [{ "link": "ccm-lb", "kind": "write", "rate": 0.45 }],
          "alt": "O controlador de serviço pede o balanceador ao provedor, e ele encaminha para os nós."
        }
      },
      {
        "id": "sem-ccm",
        "short": "sem-ccm",
        "chapter": "problem",
        "title": "Sem cloud controller",
        "body": [
          "Sem ele, um Service LoadBalancer fica Pending para sempre: ninguém pede o balanceador ao provedor.",
          "E nós novos podem ficar marcados como não inicializados, sem etiquetas de zona. O cluster funciona, mas não conhece a nuvem em que vive."
        ],
        "changes": ["! balanceador Pending"],
        "sources": [
          { "label": "Componentes", "url": "https://kubernetes.io/docs/concepts/overview/components/" }
        ],
        "metrics": { "nodes": 2, "routes": 0, "loadBalancers": 0 },
        "scene": {
          "visible": ["api", "ccm", "lb", "n1"],
          "links": ["api-ccm", "ccm-lb", "lb-n1"],
          "flows": [],
          "status": { "ccm": "crashed", "lb": "new" },
          "alt": "O cloud controller está fora e o balanceador nunca é criado no provedor."
        }
      },
      {
        "id": "sem-provedor",
        "short": "sem-provedor",
        "chapter": "insight",
        "title": "Cluster sem provedor",
        "body": [
          "Em máquina própria ou bare metal não existe API de nuvem para chamar. O cloud controller não roda, e o nó se inicializa pelo kubelet.",
          "Nesse caso, balanceador e rotas vêm de outro lugar: um controlador de rede, um MetalLB, um BGP. O contrato é o mesmo, quem cumpre muda."
        ],
        "changes": ["! provedor não existe"],
        "sources": [
          { "label": "Cloud controller manager", "url": "https://kubernetes.io/docs/concepts/architecture/cloud-controller/" }
        ],
        "metrics": { "nodes": 2, "routes": 2, "loadBalancers": 1 },
        "scene": {
          "visible": ["api", "n1", "n2", "lb", "p1", "p2"],
          "links": ["lb-n1", "lb-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "alt": "Sem provedor, o balanceador e as rotas vêm de outro controlador, mas continuam apontando para os nós."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O cloud controller manager traduz objetos do cluster em recursos do provedor: nó inicializado, rota, balanceador.",
          "Ele é opcional por desenho. Onde não há provedor, outro controlador assume o mesmo papel."
        ],
        "changes": ["+ fronteira entendida"],
        "sources": [
          { "label": "Cloud controller manager", "url": "https://kubernetes.io/docs/concepts/architecture/cloud-controller/" }
        ],
        "metrics": { "nodes": 2, "routes": 2, "loadBalancers": 1 },
        "scene": {
          "visible": ["api", "ccm", "cloud", "n1", "n2", "lb"],
          "links": ["api-ccm", "ccm-cloud", "ccm-lb", "lb-n1", "lb-n2"],
          "flows": [],
          "alt": "A cena final: o cloud controller no meio, o provedor de um lado e os nós do outro."
        }
      }
    ]
  },

  "control-plane-cai": {
    "id": "control-plane-cai",
    "title": "Quando o control plane cai",
    "summary": "O que continua, o que para e por que o cluster volta sozinho quando a porta reabre.",
    "minutes": 9,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["apis", "members", "traffic"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "etcd", "label": "etcd", "color": "var(--violet2)" }
    ],
    "goals": [
      { "text": "O que continua sem o control plane", "step": 2 },
      { "text": "O que para junto", "step": 4 },
      { "text": "O que o quórum decide", "step": 5 },
      { "text": "Como o cluster volta", "step": 6 }
    ],
    "world": {
      "api": { "type": "node", "x": -4, "y": -5, "label": "API server", "tone": "violet" },
      "etcd": { "type": "db", "x": 1, "y": -6, "label": "etcd", "tone": "violet" },
      "n1": { "type": "node", "x": -5, "y": 3, "label": "nó 1", "tone": "sand" },
      "n2": { "type": "node", "x": 0, "y": 3, "label": "nó 2", "tone": "sand" },
      "p1": { "type": "pod", "x": -5, "y": 3, "z": 0.85, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 0, "y": 3, "z": 0.85, "label": "", "tone": "green" }
    },
    "links": {
      "api-etcd": { "from": "api", "to": "etcd", "label": "grava", "style": "solid" },
      "api-n1": { "from": "api", "to": "n1", "label": "kubelet", "style": "dashed" },
      "api-n2": { "from": "api", "to": "n2", "label": "kubelet", "style": "dashed" },
      "n1-p1": { "from": "n1", "to": "p1", "label": "", "style": "dashed" },
      "n2-p2": { "from": "n2", "to": "p2", "label": "", "style": "dashed" }
    },
    "steps": [
      {
        "id": "tudo-verde",
        "short": "tudo-verde",
        "chapter": "setup",
        "title": "Tudo verde",
        "body": [
          "Dois nós, dois Pods, um control plane com API server e etcd. O cluster está saudável e o tráfego flui.",
          "Esta é a cena que vai quebrar: o API server sai e o cluster precisa decidir o que fazer sem ele."
        ],
        "changes": ["+ cluster saudável"],
        "sources": [
          { "label": "Arquitetura", "url": "https://kubernetes.io/docs/concepts/architecture/" }
        ],
        "metrics": { "apis": 1, "members": 3, "traffic": 1 },
        "scene": {
          "visible": ["api", "etcd", "n1", "n2", "p1", "p2"],
          "links": ["api-etcd", "api-n1", "api-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O cluster saudável: API server, etcd, dois nós e dois Pods."
        }
      },
      {
        "id": "api-sai",
        "short": "api-sai",
        "chapter": "problem",
        "title": "O API server sai",
        "body": [
          "kubectl falha, dashboards ficam cegos, controladores perdem o watch.",
          "Mas os Pods continuam rodando: cada kubelet mantém os contêineres que já tem, e as regras de rede já programadas continuam valendo."
        ],
        "changes": ["! API server fora"],
        "sources": [
          { "label": "Comunicação com o control plane", "url": "https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/" }
        ],
        "metrics": { "apis": 0, "members": 3, "traffic": 1 },
        "scene": {
          "visible": ["api", "etcd", "n1", "n2", "p1", "p2"],
          "links": ["api-etcd", "api-n1", "api-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "status": { "api": "crashed", "p1": "ready", "p2": "ready" },
          "alt": "O API server está fora, mas os nós e os Pods continuam."
        }
      },
      {
        "id": "kubelet-segue",
        "short": "kubelet-segue",
        "chapter": "technique",
        "title": "O nó não espera ordens",
        "body": [
          "O kubelet é autônomo: ele mantém os contêineres do nó e reinicia o que morre, mesmo sem falar com o control plane.",
          "Quem depende do control plane é o que precisa decidir: agendar, criar, reagendar. Executar já não depende."
        ],
        "changes": ["+ kubelet mantém os Pods"],
        "sources": [
          { "label": "Comunicação com o control plane", "url": "https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/" }
        ],
        "metrics": { "apis": 0, "members": 3, "traffic": 1 },
        "scene": {
          "visible": ["n1", "n2", "p1", "p2"],
          "links": ["n1-p1", "n2-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Os dois nós seguem rodando seus Pods sem o control plane."
        }
      },
      {
        "id": "o-que-para",
        "short": "o-que-para",
        "chapter": "problem",
        "title": "O que para junto",
        "body": [
          "Nada novo é criado, nada é reagendado, nada é atualizado. Se um Pod morre agora, o controlador não consegue recriá-lo.",
          "O cluster vira um sistema em piloto automático: executa o que já sabe, não aceita ordens novas."
        ],
        "changes": ["! sem criação, sem reagendamento"],
        "sources": [
          { "label": "Comunicação com o control plane", "url": "https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/" }
        ],
        "metrics": { "apis": 0, "members": 3, "traffic": 1 },
        "scene": {
          "visible": ["api", "etcd", "n1", "n2", "p1", "p2"],
          "links": ["api-etcd", "api-n1", "api-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "status": { "api": "crashed", "p1": "ready", "p2": "ready" },
          "alt": "O cluster congela: o que já está em execução continua, mas nada muda."
        }
      },
      {
        "id": "quorum",
        "short": "quorum",
        "chapter": "technique",
        "title": "O quórum decide",
        "body": [
          "O etcd precisa de maioria para aceitar escrita. Com três membros, dois; com cinco, três.",
          "Se a maioria existe, o cluster volta a aceitar mudanças assim que o API server retorna. Se não existe, nem o API server salva: só restaurar de um snapshot."
        ],
        "changes": ["+ quórum entendido"],
        "sources": [
          { "label": "etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "apis": 1, "members": 3, "traffic": 1 },
        "scene": {
          "visible": ["api", "etcd", "n1", "n2", "p1", "p2"],
          "links": ["api-etcd", "api-n1", "api-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O API server volta e o etcd recupera o quórum."
        }
      },
      {
        "id": "volta",
        "short": "volta",
        "chapter": "solution",
        "title": "Como o cluster volta",
        "body": [
          "Com o API server de volta, cada controlador retoma o watch e compara de novo desejado e observado.",
          "O que mudou durante a queda vira diferença, e a diferença vira correção. Ninguém precisou apertar um botão."
        ],
        "changes": ["+ reconciliação retomada"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "apis": 1, "members": 3, "traffic": 1 },
        "scene": {
          "visible": ["api", "etcd", "n1", "n2", "p1", "p2"],
          "links": ["api-etcd", "api-n1", "api-n2", "n1-p1", "n2-p2"],
          "flows": [{ "link": "api-n1", "kind": "request", "rate": 0.4 }],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Os controladores voltam a reconciliar e o cluster retorna ao estado desejado."
        }
      },
      {
        "id": "preparar",
        "short": "preparar",
        "chapter": "insight",
        "title": "Preparar para a queda",
        "body": [
          "O que protege contra a queda não é torcer: é ter mais de um API server, etcd com quórum em zonas diferentes e snapshot guardado fora.",
          "E saber o que esperar: durante a queda, o serviço continua; o que você perde é a capacidade de mudar."
        ],
        "changes": ["+ control plane replicado"],
        "sources": [
          { "label": "Alta disponibilidade", "url": "https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" }
        ],
        "metrics": { "apis": 3, "members": 3, "traffic": 1 },
        "scene": {
          "visible": ["api", "etcd", "n1", "n2", "p1", "p2"],
          "links": ["api-etcd", "api-n1", "api-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Três API servers atrás de um balanceador, o etcd com quórum e os nós seguindo."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Sem control plane, o cluster congela: executa o que já sabe, não aceita ordens novas.",
          "Com o API server de volta, os controladores reagem aos eventos e o cluster volta ao estado desejado."
        ],
        "changes": ["+ papel do control plane entendido"],
        "sources": [
          { "label": "Arquitetura", "url": "https://kubernetes.io/docs/concepts/architecture/" }
        ],
        "metrics": { "apis": 1, "members": 3, "traffic": 1 },
        "scene": {
          "visible": ["api", "etcd", "n1", "n2", "p1", "p2"],
          "links": ["api-etcd", "api-n1", "api-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "A cena final: o cluster de volta ao estado desejado."
        }
      }
    ]
  }
});
