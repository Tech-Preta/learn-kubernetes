window.LESSONS = Object.assign(window.LESSONS || {}, {
  "crds": {
    "id": "crds",
    "title": "CRD: um tipo novo no cluster",
    "summary": "Como ensinar ao API server um recurso que ele não conhece, o que o schema valida e por que o objeto criado não faz nada sozinho.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["crds", "versions", "objects"],
    "legend": [
      { "id": "user", "label": "Você", "color": "var(--sand)" },
      { "id": "crd", "label": "CRD", "color": "var(--green)" },
      { "id": "api", "label": "API server", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "Quando criar um tipo novo", "step": 1 },
      { "text": "O que a definição declara", "step": 2 },
      { "text": "O que o schema valida", "step": 4 },
      { "text": "Por que o objeto fica inerte", "step": 6 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 2, "label": "você", "tone": "sand" },
      "crd": { "type": "node", "x": -2, "y": -3, "label": "CRD", "tone": "green" },
      "api": { "type": "node", "x": 3, "y": -1, "label": "API server", "tone": "violet" },
      "etcd": { "type": "db", "x": 5, "y": 3, "label": "etcd", "tone": "sand2" }
    },
    "links": {
      "user-crd": { "from": "user", "to": "crd", "label": "declara", "style": "solid" },
      "crd-api": { "from": "crd", "to": "api", "label": "registra", "style": "solid" },
      "user-api": { "from": "user", "to": "api", "label": "cria objeto", "style": "dashed" },
      "api-etcd": { "from": "api", "to": "etcd", "label": "guarda", "style": "solid" }
    },
    "steps": [
      {
        "id": "porque",
        "short": "porque",
        "chapter": "setup",
        "title": "O tipo que não existe",
        "body": [
          "Um time quer declarar <code>kind: Database</code> e deixar o cluster cuidar do resto. Esse tipo não existe no core e não vai existir.",
          "CustomResourceDefinition ensina o API server a aceitar um tipo novo, sem mudar o código dele."
        ],
        "changes": ["+ tipo desejado"],
        "sources": [
          { "label": "Recursos customizados", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/" }
        ],
        "metrics": { "crds": 0, "versions": 0, "objects": 0 },
        "scene": {
          "visible": ["user", "crd"],
          "links": ["user-crd"],
          "flows": [],
          "alt": "O time declara um tipo que o cluster ainda não conhece."
        }
      },
      {
        "id": "definicao",
        "short": "definicao",
        "chapter": "technique",
        "title": "O que a definição declara",
        "body": [
          "Group, versão, kind, escopo e nomes no plural e singular. É o suficiente para o API server tratar o tipo como qualquer outro.",
          "A partir daí existe um endpoint novo: <code>/apis/grupo/versao/plural</code>."
        ],
        "changes": ["+ tipo registrado"],
        "sources": [
          { "label": "Recursos customizados", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/" }
        ],
        "metrics": { "crds": 1, "versions": 1, "objects": 0 },
        "scene": {
          "visible": ["crd", "api"],
          "links": ["crd-api"],
          "flows": [],
          "status": { "crd": "ready" },
          "alt": "A definição registra grupo, versão e kind no API server."
        }
      },
      {
        "id": "objeto",
        "short": "objeto",
        "chapter": "technique",
        "title": "Agora você cria objetos",
        "body": [
          "Com o tipo registrado, criar um objeto é igual a criar um Pod: YAML, <code>kubectl apply</code>, validação de schema, gravação no etcd.",
          "O objeto é real e persiste. O que ele significa ainda não existe."
        ],
        "changes": ["+ primeiro objeto"],
        "sources": [
          { "label": "Definir CRD", "url": "https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" }
        ],
        "metrics": { "crds": 1, "versions": 1, "objects": 1 },
        "scene": {
          "visible": ["user", "api", "etcd"],
          "links": ["user-api", "api-etcd"],
          "flows": [],
          "status": { "etcd": "ready" },
          "alt": "O objeto do tipo novo é gravado como qualquer outro recurso."
        }
      },
      {
        "id": "schema",
        "short": "schema",
        "chapter": "technique",
        "title": "O schema é a validação",
        "body": [
          "O <code>openAPIV3Schema</code> diz quais campos existem e de que tipo. Sem ele, o API server aceita praticamente qualquer coisa dentro do objeto.",
          "Schema estrutural também permite usar server-side apply e detectar conflito de campo."
        ],
        "changes": ["+ validação de campos"],
        "sources": [
          { "label": "Definir CRD", "url": "https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" }
        ],
        "metrics": { "crds": 1, "versions": 1, "objects": 1 },
        "scene": {
          "visible": ["crd", "api"],
          "links": ["crd-api"],
          "flows": [],
          "status": { "crd": "ready", "api": "ready" },
          "alt": "O schema recusa campo com tipo errado antes de gravar."
        }
      },
      {
        "id": "escopo",
        "short": "escopo",
        "chapter": "technique",
        "title": "Namespaced ou global",
        "body": [
          "Escopo <code>Namespaced</code> faz o tipo viver por namespace, com RBAC e quota por namespace. <code>Cluster</code> faz existir uma vez só.",
          "Trocar depois é praticamente impossível: escopo é decisão de projeto."
        ],
        "changes": ["+ escopo definido"],
        "sources": [
          { "label": "Recursos customizados", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/" }
        ],
        "metrics": { "crds": 2, "versions": 2, "objects": 1 },
        "scene": {
          "visible": ["crd", "api", "etcd"],
          "links": ["crd-api", "api-etcd"],
          "flows": [],
          "alt": "O escopo decide se o objeto existe por namespace ou no cluster."
        }
      },
      {
        "id": "inerte",
        "short": "inerte",
        "chapter": "problem",
        "title": "O objeto que não faz nada",
        "body": [
          "Criar o objeto não cria banco, não abre porta e não roda processo. O CRD só guarda dado.",
          "É a confusão mais comum: achar que instalar o CRD é instalar a funcionalidade. Falta o controlador."
        ],
        "changes": ["! objeto sem efeito"],
        "sources": [
          { "label": "Recursos customizados", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/" }
        ],
        "metrics": { "crds": 1, "versions": 1, "objects": 1 },
        "scene": {
          "visible": ["user", "api", "etcd"],
          "links": ["user-api", "api-etcd"],
          "flows": [],
          "status": { "user": "crashed" },
          "alt": "O objeto existe no etcd e nada acontece no mundo real."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "CRD registra um tipo novo no API server, com schema e escopo. Depois dele o objeto é criado e gravado normalmente.",
          "O CRD não executa nada: ele só descreve. Quem transforma intenção em realidade é o controlador."
        ],
        "changes": ["+ CRD entendido"],
        "sources": [
          { "label": "Recursos customizados", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/" }
        ],
        "metrics": { "crds": 1, "versions": 1, "objects": 1 },
        "scene": {
          "visible": ["user", "crd", "api", "etcd"],
          "links": ["user-crd", "crd-api", "user-api", "api-etcd"],
          "flows": [],
          "status": { "etcd": "ready" },
          "alt": "A cena final: a definição, o objeto e a gravação."
        }
      }
    ]
  },

  "controllers": {
    "id": "controllers",
    "title": "O laço que faz o tipo funcionar",
    "summary": "Observar, comparar e agir em ciclo: por que controlador é nível e não evento, e o que acontece quando ele quebra.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["loops", "objects", "reconciles"],
    "legend": [
      { "id": "loop", "label": "Controlador", "color": "var(--violet)" },
      { "id": "desired", "label": "Desejado", "color": "var(--sand)" },
      { "id": "actual", "label": "Real", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O ciclo de reconciliação", "step": 1 },
      { "text": "Por que nível vence evento", "step": 2 },
      { "text": "Por que a ação precisa ser repetível", "step": 3 },
      { "text": "O que acontece quando o laço falha", "step": 6 }
    ],
    "world": {
      "loop": { "type": "ring", "x": 0, "y": -1, "label": "controlador", "tone": "violet" },
      "desired": { "type": "node", "x": -5, "y": 3, "label": "spec", "tone": "sand" },
      "actual": { "type": "node", "x": 5, "y": 3, "label": "status", "tone": "green" },
      "api": { "type": "node", "x": 0, "y": -5, "label": "API server", "tone": "sand2" }
    },
    "links": {
      "loop-desired": { "from": "loop", "to": "desired", "label": "lê", "style": "solid" },
      "loop-actual": { "from": "loop", "to": "actual", "label": "observa", "style": "solid" },
      "loop-api": { "from": "loop", "to": "api", "label": "escreve", "style": "dashed" }
    },
    "steps": [
      {
        "id": "laco",
        "short": "laco",
        "chapter": "setup",
        "title": "Sempre o mesmo ciclo",
        "body": [
          "O controlador lê o estado desejado, observa o estado real e age para reduzir a diferença. Depois começa de novo.",
          "Não existe fim: o laço roda enquanto o processo viver. É o mesmo desenho do Deployment, do Job e de qualquer operador."
        ],
        "changes": ["+ laço iniciado"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "loops": 1, "objects": 1, "reconciles": 0 },
        "scene": {
          "visible": ["loop", "desired", "actual"],
          "links": ["loop-desired", "loop-actual"],
          "flows": [],
          "alt": "O controlador compara o desejado com o real."
        }
      },
      {
        "id": "nivel",
        "short": "nivel",
        "chapter": "technique",
        "title": "Nível, não evento",
        "body": [
          "O controlador não depende de receber cada evento na ordem. Ele lê o estado atual e decide o que fazer agora.",
          "Isso o torna tolerante a evento perdido, reinício e mensagem duplicada. Perder um evento não perde o estado."
        ],
        "changes": ["+ reconciliação por estado"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "loops": 1, "objects": 1, "reconciles": 1 },
        "scene": {
          "visible": ["loop", "desired", "actual", "api"],
          "links": ["loop-desired", "loop-actual", "loop-api"],
          "flows": [{ "link": "loop-api", "kind": "write", "rate": 0.4 }],
          "alt": "O laço lê o estado e escreve a correção."
        }
      },
      {
        "id": "idempotente",
        "short": "idempotente",
        "chapter": "technique",
        "title": "A ação precisa ser repetível",
        "body": [
          "A mesma reconciliação pode rodar duas vezes seguidas. Escrever o estado desejado é seguro; incrementar contador não é.",
          "Criar recurso que já existe deve virar atualização ou nada, nunca erro que trava o laço."
        ],
        "changes": ["+ ação idempotente"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "loops": 1, "objects": 2, "reconciles": 2 },
        "scene": {
          "visible": ["loop", "actual"],
          "links": ["loop-actual"],
          "flows": [],
          "status": { "actual": "ready" },
          "alt": "Repetir a correção leva ao mesmo resultado."
        }
      },
      {
        "id": "fila",
        "short": "fila",
        "chapter": "technique",
        "title": "Fila com limite",
        "body": [
          "O controlador trabalha com uma fila de chaves e um limite de tentativas, com backoff crescente.",
          "Erro não é motivo para parar: é motivo para tentar de novo depois, mais devagar."
        ],
        "changes": ["+ retry com backoff"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "loops": 1, "objects": 2, "reconciles": 3 },
        "scene": {
          "visible": ["loop", "api", "desired"],
          "links": ["loop-api", "loop-desired"],
          "flows": [],
          "status": { "api": "ready" },
          "alt": "A fila limita a taxa de reconciliação."
        }
      },
      {
        "id": "fora",
        "short": "fora",
        "chapter": "technique",
        "title": "Roda como Pod",
        "body": [
          "O controlador de um CRD não mora no control-manager: ele roda como Deployment, com ServiceAccount e RBAC próprios.",
          "É por isso que instalar um operador é instalar manifesto, imagem e permissão, não só o CRD."
        ],
        "changes": ["+ controlador implantado"],
        "sources": [
          { "label": "Extensões", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/" }
        ],
        "metrics": { "loops": 2, "objects": 2, "reconciles": 3 },
        "scene": {
          "visible": ["loop", "api", "desired"],
          "links": ["loop-api", "loop-desired"],
          "flows": [],
          "status": { "loop": "ready" },
          "alt": "O controlador roda como Pod e escreve no API server."
        }
      },
      {
        "id": "quebra",
        "short": "quebra",
        "chapter": "problem",
        "title": "Laço parado ou em fúria",
        "body": [
          "Sem controlador, o objeto customizado fica inerte: ninguém reclama, nada acontece. Com controlador em erro, a fila cresce e a API recebe carga.",
          "O sintoma é sempre o mesmo: o <code>status</code> do objeto não muda. Status parado é a primeira pista."
        ],
        "changes": ["! reconciliação parada"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "loops": 1, "objects": 1, "reconciles": 0 },
        "scene": {
          "visible": ["loop", "api"],
          "links": ["loop-api"],
          "flows": [],
          "status": { "loop": "crashed" },
          "alt": "O controlador caiu e o status do objeto congela."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Controlador é laço: lê o desejado, observa o real e age. Trabalhar por estado o torna resistente a evento perdido.",
          "Ação idempotente, fila com backoff e status atualizado. Sem controlador, o CRD é só um YAML guardado."
        ],
        "changes": ["+ controlador entendido"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "loops": 1, "objects": 2, "reconciles": 1 },
        "scene": {
          "visible": ["loop", "desired", "actual", "api"],
          "links": ["loop-desired", "loop-actual", "loop-api"],
          "flows": [],
          "status": { "loop": "ready", "actual": "ready" },
          "alt": "A cena final: o laço ligando desejado, real e API."
        }
      }
    ]
  },

  "webhooks": {
    "id": "webhooks",
    "title": "Webhooks de admissão",
    "summary": "Como ligar código próprio na criação de qualquer objeto, o que é preciso para o API server confiar nele e o que quebra quando ele cai.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["webhooks", "rules", "rejected"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "mut", "label": "Mutating", "color": "var(--sand)" },
      { "id": "svc", "label": "Service", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Como o webhook é chamado", "step": 2 },
      { "text": "O que ele devolve", "step": 3 },
      { "text": "Por que precisa de TLS", "step": 4 },
      { "text": "O risco de failurePolicy", "step": 5 }
    ],
    "world": {
      "api": { "type": "node", "x": -3, "y": -3, "label": "API server", "tone": "violet" },
      "mut": { "type": "ring", "x": 1, "y": -1, "label": "mutating", "tone": "sand" },
      "val": { "type": "ring", "x": 3, "y": 3, "label": "validating", "tone": "rust" },
      "svc": { "type": "node", "x": 6, "y": -3, "label": "webhook Pod", "tone": "green" }
    },
    "links": {
      "api-mut": { "from": "api", "to": "mut", "label": "chama", "style": "solid" },
      "api-val": { "from": "api", "to": "val", "label": "chama", "style": "solid" },
      "mut-svc": { "from": "mut", "to": "svc", "label": "serve", "style": "solid" },
      "val-svc": { "from": "val", "to": "svc", "label": "serve", "style": "solid" }
    },
    "steps": [
      {
        "id": "diferenca",
        "short": "diferenca",
        "chapter": "setup",
        "title": "Código seu no caminho",
        "body": [
          "Plugin de admissão é compilado no API server. Webhook é um serviço seu, chamado por HTTPS, que decide sobre o objeto.",
          "É a forma de aplicar política específica da empresa sem recompilar nada."
        ],
        "changes": ["+ webhook registrado"],
        "sources": [
          { "label": "Webhooks de admissão", "url": "https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" }
        ],
        "metrics": { "webhooks": 1, "rules": 0, "rejected": 0 },
        "scene": {
          "visible": ["api", "mut"],
          "links": ["api-mut"],
          "flows": [],
          "alt": "O API server chama um serviço externo antes de gravar."
        }
      },
      {
        "id": "config",
        "short": "config",
        "chapter": "technique",
        "title": "A configuração diz quando",
        "body": [
          "A configuração declara <code>rules</code> com operações e recursos, mais <code>failurePolicy</code>, <code>timeoutSeconds</code> e <code>sideEffects</code>.",
          "Só os objetos que casam com as regras são enviados ao webhook. Sem regra, ele não é chamado."
        ],
        "changes": ["+ regras declaradas"],
        "sources": [
          { "label": "Webhooks de admissão", "url": "https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" }
        ],
        "metrics": { "webhooks": 1, "rules": 2, "rejected": 0 },
        "scene": {
          "visible": ["api", "val", "svc"],
          "links": ["api-val", "val-svc"],
          "flows": [],
          "status": { "val": "ready" },
          "alt": "As regras decidem quais operações são enviadas ao webhook."
        }
      },
      {
        "id": "patch",
        "short": "patch",
        "chapter": "technique",
        "title": "O que ele devolve",
        "body": [
          "O mutante responde com <code>allowed</code> e um patch JSON que o API server aplica. O validador responde só <code>allowed</code> e uma mensagem.",
          "Tudo é síncrono: a criação espera a resposta, dentro do timeout."
        ],
        "changes": ["+ patch aplicado"],
        "sources": [
          { "label": "Webhooks de admissão", "url": "https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" }
        ],
        "metrics": { "webhooks": 2, "rules": 2, "rejected": 0 },
        "scene": {
          "visible": ["api", "mut", "svc"],
          "links": ["api-mut", "mut-svc"],
          "flows": [{ "link": "api-mut", "kind": "request", "rate": 0.4 }],
          "status": { "mut": "ready" },
          "alt": "O webhook responde com o patch que o API server aplica."
        }
      },
      {
        "id": "tls",
        "short": "tls",
        "chapter": "technique",
        "title": "TLS obrigatório",
        "body": [
          "O webhook só é chamado por HTTPS, e o API server valida o certificado contra o <code>caBundle</code> da configuração.",
          "O nome no certificado precisa bater com o Service e o namespace do webhook. Erro de SAN aparece como falha de admissão, não como erro de rede."
        ],
        "changes": ["+ certificado confiado"],
        "sources": [
          { "label": "Webhooks de admissão", "url": "https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" }
        ],
        "metrics": { "webhooks": 1, "rules": 2, "rejected": 0 },
        "scene": {
          "visible": ["api", "val", "svc"],
          "links": ["api-val", "val-svc"],
          "flows": [],
          "status": { "svc": "ready" },
          "alt": "O API server confia no certificado apresentado pelo webhook."
        }
      },
      {
        "id": "cai",
        "short": "cai",
        "chapter": "problem",
        "title": "failurePolicy decide o estrago",
        "body": [
          "Com <code>Fail</code>, webhook indisponível bloqueia toda criação que casa com a regra. Com <code>Ignore</code>, o objeto passa sem verificação.",
          "Não existe opção sem risco: Fail protege a política e derruba o cluster, Ignore protege a disponibilidade e abre o buraco."
        ],
        "changes": ["! admissão bloqueada"],
        "sources": [
          { "label": "Webhooks de admissão", "url": "https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" }
        ],
        "metrics": { "webhooks": 1, "rules": 2, "rejected": 1 },
        "scene": {
          "visible": ["api", "val"],
          "links": ["api-val"],
          "flows": [],
          "status": { "val": "crashed" },
          "alt": "Sem o webhook, a criação é recusada pela política Fail."
        }
      },
      {
        "id": "escopo",
        "short": "escopo",
        "chapter": "insight",
        "title": "Escopo por seletor",
        "body": [
          "<code>namespaceSelector</code> e <code>objectSelector</code> limitam o webhook a parte do cluster. Sem eles, a regra vale para tudo, inclusive para o namespace do sistema.",
          "Webhook que se aplica ao próprio namespace do webhook pode se trancar do lado de fora."
        ],
        "changes": ["+ escopo restrito"],
        "sources": [
          { "label": "Webhooks de admissão", "url": "https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" }
        ],
        "metrics": { "webhooks": 2, "rules": 3, "rejected": 0 },
        "scene": {
          "visible": ["api", "val", "svc"],
          "links": ["api-val", "val-svc"],
          "flows": [],
          "status": { "val": "ready", "svc": "ready" },
          "alt": "Os seletores limitam o webhook a namespaces e objetos específicos."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Webhook é serviço seu chamado por HTTPS, com regras declaradas na configuração. Mutante devolve patch, validador devolve decisão.",
          "TLS com caBundle correto e failurePolicy consciente. Sem seletor, a política vale para o cluster inteiro."
        ],
        "changes": ["+ webhooks entendidos"],
        "sources": [
          { "label": "Webhooks de admissão", "url": "https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" }
        ],
        "metrics": { "webhooks": 1, "rules": 2, "rejected": 0 },
        "scene": {
          "visible": ["api", "mut", "val", "svc"],
          "links": ["api-mut", "api-val", "mut-svc", "val-svc"],
          "flows": [],
          "status": { "svc": "ready" },
          "alt": "A cena final: API server e os dois webhooks servidos pelo mesmo Pod."
        }
      }
    ]
  },

  "aggregation": {
    "id": "aggregation",
    "title": "API aggregation: quando o CRD não basta",
    "summary": "Como plugar um servidor de API próprio no mesmo endpoint do Kubernetes, e o preço de operar mais um componente crítico.",
    "minutes": 7,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["apiservices", "groups", "routes"],
    "legend": [
      { "id": "user", "label": "Cliente", "color": "var(--sand)" },
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "ext", "label": "Servidor de extensão", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Quando a agregação é necessária", "step": 1 },
      { "text": "O que o APIService registra", "step": 2 },
      { "text": "O que você passa a operar", "step": 4 },
      { "text": "O que acontece quando ele cai", "step": 5 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 3, "label": "cliente", "tone": "sand" },
      "api": { "type": "node", "x": -1, "y": -2, "label": "API server", "tone": "violet" },
      "proxy": { "type": "ring", "x": 2, "y": 0, "label": "APIService", "tone": "sand2" },
      "ext": { "type": "node", "x": 6, "y": 3, "label": "servidor extra", "tone": "green" }
    },
    "links": {
      "user-api": { "from": "user", "to": "api", "label": "chama", "style": "solid" },
      "api-proxy": { "from": "api", "to": "proxy", "label": "encaminha", "style": "solid" },
      "proxy-ext": { "from": "proxy", "to": "ext", "label": "serve", "style": "solid" },
      "api-ext": { "from": "api", "to": "ext", "label": "delega", "style": "dashed" }
    },
    "steps": [
      {
        "id": "quando",
        "short": "quando",
        "chapter": "setup",
        "title": "CRD guarda dado, não comportamento",
        "body": [
          "CRD aceita qualquer objeto com schema, mas não tem subresource próprio, conversão entre versões ricas nem lógica de leitura.",
          "Quando você precisa de comportamento de API de verdade, o caminho é um servidor de extensão registrado por APIService."
        ],
        "changes": ["+ limite do CRD"],
        "sources": [
          { "label": "Agregação de API", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/apiserver-aggregation/" }
        ],
        "metrics": { "apiservices": 0, "groups": 1, "routes": 1 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "alt": "O cliente chama o API server como sempre."
        }
      },
      {
        "id": "apiservice",
        "short": "apiservice",
        "chapter": "technique",
        "title": "O APIService registra o grupo",
        "body": [
          "O objeto <code>APIService</code> diz: este grupo e versão são atendidos por aquele Service, com esta CA.",
          "O API server passa a encaminhar as chamadas daquele grupo para o servidor de extensão."
        ],
        "changes": ["+ grupo delegado"],
        "sources": [
          { "label": "Agregação de API", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/apiserver-aggregation/" }
        ],
        "metrics": { "apiservices": 1, "groups": 1, "routes": 1 },
        "scene": {
          "visible": ["api", "proxy", "ext"],
          "links": ["api-proxy", "proxy-ext"],
          "flows": [],
          "status": { "proxy": "ready" },
          "alt": "O APIService aponta para o Service que atende o grupo."
        }
      },
      {
        "id": "caminho",
        "short": "caminho",
        "chapter": "technique",
        "title": "Um endpoint só",
        "body": [
          "O cliente continua falando com o mesmo <code>kube-apiserver</code> e o mesmo <code>kubectl</code>. A diferença é invisível para quem chama.",
          "Autenticação e autorização continuam passando pelo API server, que repassa a identidade."
        ],
        "changes": ["+ chamada encaminhada"],
        "sources": [
          { "label": "Agregação de API", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/apiserver-aggregation/" }
        ],
        "metrics": { "apiservices": 1, "groups": 2, "routes": 2 },
        "scene": {
          "visible": ["user", "api", "proxy", "ext"],
          "links": ["user-api", "api-proxy", "proxy-ext"],
          "flows": [{ "link": "api-proxy", "kind": "request", "rate": 0.4 }],
          "status": { "ext": "ready" },
          "alt": "A chamada atravessa o API server e chega ao servidor de extensão."
        }
      },
      {
        "id": "custo",
        "short": "custo",
        "chapter": "insight",
        "title": "Você opera um API server",
        "body": [
          "O servidor de extensão precisa de TLS, réplicas, storage próprio se guardar estado, e acompanhamento de versão do Kubernetes.",
          "É o custo real da agregação: mais um componente crítico no caminho de leitura do cluster."
        ],
        "changes": ["+ operação assumida"],
        "sources": [
          { "label": "Agregação de API", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/apiserver-aggregation/" }
        ],
        "metrics": { "apiservices": 1, "groups": 1, "routes": 1 },
        "scene": {
          "visible": ["api", "ext"],
          "links": ["api-ext"],
          "flows": [],
          "status": { "ext": "ready", "api": "ready" },
          "alt": "O servidor de extensão passa a ser dependência do API server."
        }
      },
      {
        "id": "cai",
        "short": "cai",
        "chapter": "problem",
        "title": "Grupo fora do ar",
        "body": [
          "Com o servidor de extensão indisponível, o grupo dele responde erro. O resto do cluster continua, mas ferramentas que dependem daquele grupo param.",
          "O caso clássico é o metrics-server: sem ele, <code>kubectl top</code> e o HPA por métrica deixam de funcionar."
        ],
        "changes": ["! grupo indisponível"],
        "sources": [
          { "label": "Agregação de API", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/apiserver-aggregation/" }
        ],
        "metrics": { "apiservices": 1, "groups": 1, "routes": 0 },
        "scene": {
          "visible": ["api", "proxy"],
          "links": ["api-proxy"],
          "flows": [],
          "status": { "proxy": "crashed" },
          "alt": "O encaminhamento falha e o grupo fica sem resposta."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "APIService delega um grupo a um servidor de extensão, mantendo um endpoint só para o cliente.",
          "Em troca, você opera mais um componente crítico, com TLS, réplicas e storage. CRD resolve o caso simples; agregação resolve o caso de API de verdade."
        ],
        "changes": ["+ agregação entendida"],
        "sources": [
          { "label": "Agregação de API", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/apiserver-aggregation/" }
        ],
        "metrics": { "apiservices": 1, "groups": 1, "routes": 1 },
        "scene": {
          "visible": ["user", "api", "proxy", "ext"],
          "links": ["user-api", "api-proxy", "proxy-ext"],
          "flows": [],
          "status": { "ext": "ready" },
          "alt": "A cena final: o cliente, o API server e o servidor agregado."
        }
      }
    ]
  },

  "operators": {
    "id": "operators",
    "title": "Operator: software que opera software",
    "summary": "CRD mais controlador com conhecimento de domínio: o que ele realmente entrega, quando vale a pena e como ele vira risco.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["operators", "crds", "reconciles"],
    "legend": [
      { "id": "crd", "label": "CRD", "color": "var(--sand)" },
      { "id": "op", "label": "Operator", "color": "var(--violet)" },
      { "id": "work", "label": "Recursos", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que forma um operator", "step": 1 },
      { "text": "O que ele faz que um script não faz", "step": 2 },
      { "text": "Como ele cria recursos filhos", "step": 3 },
      { "text": "O risco de dar cluster-admin a ele", "step": 6 }
    ],
    "world": {
      "crd": { "type": "node", "x": -5, "y": -3, "label": "CRD", "tone": "sand" },
      "op": { "type": "ring", "x": 0, "y": 0, "label": "operator", "tone": "violet" },
      "api": { "type": "node", "x": 4, "y": -3, "label": "API server", "tone": "sand2" },
      "work": { "type": "pod", "x": 2, "y": 4, "label": "recursos", "tone": "green" }
    },
    "links": {
      "crd-op": { "from": "crd", "to": "op", "label": "tipo", "style": "solid" },
      "op-api": { "from": "op", "to": "api", "label": "observa", "style": "solid" },
      "op-work": { "from": "op", "to": "work", "label": "cria", "style": "solid" }
    },
    "steps": [
      {
        "id": "definicao",
        "short": "definicao",
        "chapter": "setup",
        "title": "Duas peças, um produto",
        "body": [
          "Operator é CRD mais controlador. O CRD define o tipo e o controlador sabe o que aquele tipo significa.",
          "Sem o controlador é só YAML. Sem o CRD o controlador não tem onde declarar intenção."
        ],
        "changes": ["+ operator identificado"],
        "sources": [
          { "label": "Operator pattern", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" }
        ],
        "metrics": { "operators": 1, "crds": 1, "reconciles": 0 },
        "scene": {
          "visible": ["crd", "op"],
          "links": ["crd-op"],
          "flows": [],
          "alt": "O CRD define o tipo e o operator o interpreta."
        }
      },
      {
        "id": "dominio",
        "short": "dominio",
        "chapter": "technique",
        "title": "Conhecimento de domínio",
        "body": [
          "O operator sabe o que um humano faria: criar o primário, configurar réplica, rodar backup, promover em failover, atualizar versão.",
          "É esse conhecimento empacotado que diferencia operator de um Helm chart, que só aplica manifesto uma vez."
        ],
        "changes": ["+ domínio empacotado"],
        "sources": [
          { "label": "Operator pattern", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" }
        ],
        "metrics": { "operators": 1, "crds": 1, "reconciles": 1 },
        "scene": {
          "visible": ["crd", "op", "api"],
          "links": ["crd-op", "op-api"],
          "flows": [{ "link": "op-api", "kind": "request", "rate": 0.4 }],
          "status": { "op": "ready" },
          "alt": "O operator consulta o API server para saber o estado real."
        }
      },
      {
        "id": "filhos",
        "short": "filhos",
        "chapter": "technique",
        "title": "Ele cria recursos filhos",
        "body": [
          "O objeto customizado vira StatefulSet, Service, Secret, ConfigMap. O operator cria e mantém esses filhos com owner reference.",
          "Apagar o objeto pai remove a árvore inteira. É a mesma relação de dono que existe entre Deployment e ReplicaSet."
        ],
        "changes": ["+ recursos filhos"],
        "sources": [
          { "label": "Operator pattern", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" }
        ],
        "metrics": { "operators": 1, "crds": 1, "reconciles": 2 },
        "scene": {
          "visible": ["op", "api", "work"],
          "links": ["op-api", "op-work"],
          "flows": [],
          "status": { "work": "ready" },
          "alt": "O operator cria e mantém os recursos que compõem o serviço."
        }
      },
      {
        "id": "status",
        "short": "status",
        "chapter": "technique",
        "title": "O status conta a verdade",
        "body": [
          "O operator escreve no <code>status</code> do objeto: condições, versão atual, endpoint, último backup.",
          "Status parado ou contraditório é o primeiro sinal de que o laço não está reconciliando."
        ],
        "changes": ["+ status atualizado"],
        "sources": [
          { "label": "Operator pattern", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" }
        ],
        "metrics": { "operators": 1, "crds": 1, "reconciles": 3 },
        "scene": {
          "visible": ["crd", "op"],
          "links": ["crd-op"],
          "flows": [],
          "status": { "crd": "ready", "op": "ready" },
          "alt": "O operator reflete o mundo real no status do objeto."
        }
      },
      {
        "id": "escada",
        "short": "escada",
        "chapter": "tradeoff",
        "title": "Helm, CRD ou operator",
        "body": [
          "Helm instala e sai de cena. CRD mais script cobre casos simples. Operator assume operação contínua: failover, backup, upgrade.",
          "Escolher operator significa aceitar operar mais um controlador com RBAC amplo. Para um serviço que não muda, é peso sem retorno."
        ],
        "changes": ["+ decisão comparada"],
        "sources": [
          { "label": "Operator pattern", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" }
        ],
        "metrics": { "operators": 1, "crds": 1, "reconciles": 2 },
        "scene": {
          "visible": ["crd", "op", "work"],
          "links": ["crd-op", "op-work"],
          "flows": [],
          "status": { "work": "ready" },
          "alt": "O operator só compensa quando há operação contínua."
        }
      },
      {
        "id": "risco",
        "short": "risco",
        "chapter": "problem",
        "title": "cluster-admin no operator",
        "body": [
          "Operator precisa criar muitos tipos de recurso e costuma receber permissão ampla. Comprometido, ele é o cluster.",
          "Outro risco é o upgrade: CRD muda de versão, objetos antigos ficam ilegíveis e o operator novo não reconcilia o que já existe."
        ],
        "changes": ["! permissão e upgrade arriscados"],
        "sources": [
          { "label": "Operator pattern", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" }
        ],
        "metrics": { "operators": 1, "crds": 1, "reconciles": 0 },
        "scene": {
          "visible": ["op", "api", "crd"],
          "links": ["op-api", "crd-op"],
          "flows": [],
          "status": { "op": "crashed" },
          "alt": "O operator parado deixa os recursos filhos sem manutenção."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Operator é CRD mais controlador com conhecimento de domínio, criando recursos filhos e mantendo status.",
          "Vale quando há operação contínua. O preço é RBAC amplo e mais um componente para atualizar."
        ],
        "changes": ["+ operators entendidos"],
        "sources": [
          { "label": "Operator pattern", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" }
        ],
        "metrics": { "operators": 1, "crds": 1, "reconciles": 2 },
        "scene": {
          "visible": ["crd", "op", "api", "work"],
          "links": ["crd-op", "op-api", "op-work"],
          "flows": [],
          "status": { "op": "ready", "work": "ready" },
          "alt": "A cena final: tipo, operator, API e os recursos mantidos."
        }
      }
    ]
  }
});
