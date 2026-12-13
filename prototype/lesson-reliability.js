window.LESSONS = Object.assign(window.LESSONS || {}, {
  "self-healing": {
    "id": "self-healing",
    "title": "O que se conserta sozinho",
    "summary": "Recriar, reagendar, reiniciar: três recuperações automáticas diferentes, e o que nenhuma delas resolve.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["pods", "restarts", "recoveries"],
    "legend": [
      { "id": "ctrl", "label": "Controlador", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "node", "label": "Nó", "color": "var(--sand)" }
    ],
    "goals": [
      { "text": "Quem recria o Pod", "step": 1 },
      { "text": "Diferença entre reiniciar e reagendar", "step": 3 },
      { "text": "O que a sonda provoca", "step": 4 },
      { "text": "O que a recuperação não cobre", "step": 5 }
    ],
    "world": {
      "ctrl": { "type": "ring", "x": 0, "y": -4, "label": "controlador", "tone": "violet" },
      "pod": { "type": "pod", "x": -3, "y": 1, "label": "app", "tone": "green" },
      "node": { "type": "node", "x": 3, "y": 2, "label": "nó", "tone": "sand" },
      "probe": { "type": "ring", "x": -6, "y": 4, "label": "sonda", "tone": "rust" }
    },
    "links": {
      "ctrl-pod": { "from": "ctrl", "to": "pod", "label": "recria", "style": "solid" },
      "pod-node": { "from": "pod", "to": "node", "label": "roda", "style": "solid" },
      "probe-pod": { "from": "probe", "to": "pod", "label": "verifica", "style": "dashed" }
    },
    "steps": [
      {
        "id": "recria",
        "short": "recria",
        "chapter": "setup",
        "title": "O controlador repõe",
        "body": [
          "Pod não é recriado por si. Quem repõe é o controlador: Deployment, StatefulSet, DaemonSet ou Job comparam o número desejado com o existente.",
          "Pod criado direto, sem dono, não volta. Ele é o único caso em que apagar é apagar."
        ],
        "changes": ["+ Pod sob controlador"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "pods": 1, "restarts": 0, "recoveries": 0 },
        "scene": {
          "visible": ["ctrl", "pod"],
          "links": ["ctrl-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O controlador mantém um Pod no lugar do que sumiu."
        }
      },
      {
        "id": "reagenda",
        "short": "reagenda",
        "chapter": "technique",
        "title": "Nó perdido, Pod novo",
        "body": [
          "Se o nó para de responder, o controlador cria um Pod novo e o scheduler escolhe outro nó. O Pod antigo é removido depois do timeout.",
          "O Pod novo tem outro nome, outro IP e começa do zero. Identidade estável é trabalho de StatefulSet."
        ],
        "changes": ["+ Pod reagendado"],
        "sources": [
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "pods": 2, "restarts": 0, "recoveries": 1 },
        "scene": {
          "visible": ["ctrl", "pod", "node"],
          "links": ["ctrl-pod", "pod-node"],
          "flows": [],
          "status": { "pod": "new" },
          "alt": "O Pod é recriado em outro nó com nome e IP novos."
        }
      },
      {
        "id": "reinicia",
        "short": "reinicia",
        "chapter": "technique",
        "title": "Contêiner caiu, kubelet sobe",
        "body": [
          "Se o processo morre, o kubelet reinicia o contêiner no mesmo Pod, com backoff crescente: 10s, 20s, 40s até 5 minutos.",
          "O nome e o IP continuam os mesmos. O contador de restarts é o histórico dessa recuperação."
        ],
        "changes": ["+ contêiner reiniciado"],
        "sources": [
          { "label": "Ciclo de vida do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }
        ],
        "metrics": { "pods": 1, "restarts": 1, "recoveries": 1 },
        "scene": {
          "visible": ["pod", "node"],
          "links": ["pod-node"],
          "flows": [],
          "status": { "pod": "new", "node": "ready" },
          "alt": "O kubelet reinicia o contêiner no mesmo Pod."
        }
      },
      {
        "id": "sonda",
        "short": "sonda",
        "chapter": "technique",
        "title": "A sonda decide",
        "body": [
          "Liveness falhando reinicia o contêiner. Readiness falhando tira o Pod do Service sem reiniciar nada.",
          "Confundir as duas é o erro clássico: liveness agressiva em app lenta gera reinício em cascata."
        ],
        "changes": ["+ sonda configurada"],
        "sources": [
          { "label": "Ciclo de vida do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }
        ],
        "metrics": { "pods": 1, "restarts": 1, "recoveries": 1 },
        "scene": {
          "visible": ["probe", "pod", "node"],
          "links": ["probe-pod", "pod-node"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A sonda decide se o contêiner reinicia ou sai do balanceamento."
        }
      },
      {
        "id": "nao-cura",
        "short": "nao-cura",
        "chapter": "problem",
        "title": "Reiniciar não é consertar",
        "body": [
          "ConfigMap ausente, Secret errado, banco fora do ar: o contêiner reinicia em loop e nunca fica pronto. A recuperação só repete o erro.",
          "Dado corrompido, migração malfeita e dependência derrubada também não se resolvem com reinício. O laço é sintoma, não solução."
        ],
        "changes": ["! recuperação em loop"],
        "sources": [
          { "label": "Ciclo de vida do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }
        ],
        "metrics": { "pods": 1, "restarts": 7, "recoveries": 0 },
        "scene": {
          "visible": ["ctrl", "pod"],
          "links": ["ctrl-pod"],
          "flows": [],
          "status": { "pod": "crashed" },
          "alt": "O Pod reinicia em loop sem nunca ficar pronto."
        }
      },
      {
        "id": "tempo",
        "short": "tempo",
        "chapter": "insight",
        "title": "Recuperar leva tempo",
        "body": [
          "Detecção, grace period, backoff, pull de imagem e start da aplicação somam minutos. Recuperação automática não é disponibilidade instantânea.",
          "Por isso réplica, orçamento de interrupção e readiness importam mais do que a velocidade do reinício."
        ],
        "changes": ["+ tempo de recuperação"],
        "sources": [
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "pods": 2, "restarts": 0, "recoveries": 1 },
        "scene": {
          "visible": ["ctrl", "pod", "node"],
          "links": ["ctrl-pod", "pod-node"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A recuperação passa por detecção, recriação e start da aplicação."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Controlador recria Pod, kubelet reinicia contêiner, scheduler reagenda em outro nó. São recuperações diferentes.",
          "Nenhuma conserta configuração errada ou dado corrompido, e todas levam tempo. Readiness e réplica cobrem o intervalo."
        ],
        "changes": ["+ self-healing entendido"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "pods": 1, "restarts": 0, "recoveries": 1 },
        "scene": {
          "visible": ["ctrl", "pod", "node", "probe"],
          "links": ["ctrl-pod", "pod-node", "probe-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: controlador, sonda, Pod e nó."
        }
      }
    ]
  },

  "rollout": {
    "id": "rollout",
    "title": "Rollout: trocar versão sem cair",
    "summary": "maxSurge, maxUnavailable e readiness gate: a matemática que decide quantos Pods existem durante a atualização.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["revisions", "surge", "ready"],
    "legend": [
      { "id": "dep", "label": "Deployment", "color": "var(--sand)" },
      { "id": "rs", "label": "ReplicaSet", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que surge e o que fica indisponível", "step": 2 },
      { "text": "Por que readiness decide o ritmo", "step": 3 },
      { "text": "O que trava um rollout", "step": 5 },
      { "text": "Como voltar atrás", "step": 6 }
    ],
    "world": {
      "dep": { "type": "node", "x": 0, "y": -5, "label": "Deployment", "tone": "sand" },
      "rs1": { "type": "node", "x": -5, "y": 0, "label": "RS antigo", "tone": "sand2" },
      "rs2": { "type": "node", "x": 4, "y": 0, "label": "RS novo", "tone": "violet" },
      "pod": { "type": "pod", "x": 3, "y": 4, "label": "app", "tone": "green" }
    },
    "links": {
      "dep-rs1": { "from": "dep", "to": "rs1", "label": "antigo", "style": "dashed" },
      "dep-rs2": { "from": "dep", "to": "rs2", "label": "novo", "style": "solid" },
      "rs2-pod": { "from": "rs2", "to": "pod", "label": "cria", "style": "solid" }
    },
    "steps": [
      {
        "id": "estrategia",
        "short": "estrategia",
        "chapter": "setup",
        "title": "Duas estratégias",
        "body": [
          "<code>Recreate</code> derruba tudo e sobe tudo: simples e com indisponibilidade. <code>RollingUpdate</code> troca aos poucos e é o padrão.",
          "RollingUpdate usa dois números: quanto pode crescer e quanto pode faltar durante a troca."
        ],
        "changes": ["+ estratégia escolhida"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "revisions": 1, "surge": 0, "ready": 3 },
        "scene": {
          "visible": ["dep", "rs1"],
          "links": ["dep-rs1"],
          "flows": [],
          "status": { "rs1": "ready" },
          "alt": "O Deployment mantém um ReplicaSet ativo antes da troca."
        }
      },
      {
        "id": "surge",
        "short": "surge",
        "chapter": "technique",
        "title": "maxSurge e maxUnavailable",
        "body": [
          "Com <code>maxSurge: 1</code> e <code>maxUnavailable: 0</code>, um Pod novo sobe antes de qualquer antigo sair. Capacidade nunca cai.",
          "Com <code>maxSurge: 0</code> e <code>maxUnavailable: 1</code>, o antigo sai primeiro. Economiza recurso e aceita perder capacidade."
        ],
        "changes": ["+ Pod novo criado"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "revisions": 2, "surge": 1, "ready": 3 },
        "scene": {
          "visible": ["dep", "rs1", "rs2"],
          "links": ["dep-rs1", "dep-rs2"],
          "flows": [],
          "status": { "rs2": "new", "rs1": "ready" },
          "alt": "O ReplicaSet novo sobe ao lado do antigo."
        }
      },
      {
        "id": "gate",
        "short": "gate",
        "chapter": "technique",
        "title": "Readiness é o freio",
        "body": [
          "O rollout só avança quando o Pod novo fica <code>Ready</code>. Sem readiness, o Pod conta como pronto assim que o contêiner inicia.",
          "É por isso que sonda de readiness é pré-requisito de rollout seguro: ela segura a troca até a aplicação responder."
        ],
        "changes": ["+ Pod novo pronto"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "revisions": 2, "surge": 1, "ready": 4 },
        "scene": {
          "visible": ["rs1", "rs2", "pod"],
          "links": ["rs2-pod"],
          "flows": [{ "link": "rs2-pod", "kind": "start", "rate": 0.4 }],
          "status": { "pod": "ready" },
          "alt": "O Pod novo só conta depois de passar na sonda de readiness."
        }
      },
      {
        "id": "pausa",
        "short": "pausa",
        "chapter": "technique",
        "title": "Pausar e observar",
        "body": [
          "<code>kubectl rollout pause</code> congela a troca no meio, útil para canário manual. <code>progressDeadlineSeconds</code> marca o rollout como falho se não avançar.",
          "O histórico de revisões fica no Deployment, e cada revisão aponta para um ReplicaSet."
        ],
        "changes": ["+ rollout pausado"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "revisions": 3, "surge": 0, "ready": 2 },
        "scene": {
          "visible": ["dep", "rs2"],
          "links": ["dep-rs2"],
          "flows": [],
          "status": { "rs2": "new" },
          "alt": "O rollout fica congelado até ser retomado."
        }
      },
      {
        "id": "trava",
        "short": "trava",
        "chapter": "problem",
        "title": "O Pod que nunca fica pronto",
        "body": [
          "Se o Pod novo nunca passa na readiness, o rollout não termina e o antigo continua servindo. O sintoma é um Pod novo reiniciando há minutos.",
          "O evento do Deployment diz que excedeu o progress deadline. O Pod diz por quê."
        ],
        "changes": ["! rollout travado"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "revisions": 2, "surge": 1, "ready": 1 },
        "scene": {
          "visible": ["rs2", "pod"],
          "links": ["rs2-pod"],
          "flows": [],
          "status": { "pod": "crashed" },
          "alt": "O Pod novo não fica pronto e o rollout não avança."
        }
      },
      {
        "id": "rollback",
        "short": "rollback",
        "chapter": "solution",
        "title": "Voltar é apontar de novo",
        "body": [
          "<code>kubectl rollout undo</code> reativa o ReplicaSet anterior. Não é recriar do zero: o ReplicaSet antigo ainda existe.",
          "Por isso o histórico de revisões precisa ficar: sem revisão anterior não há rollback, só novo deploy."
        ],
        "changes": ["+ revisão anterior reativada"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "revisions": 3, "surge": 1, "ready": 3 },
        "scene": {
          "visible": ["dep", "rs1"],
          "links": ["dep-rs1"],
          "flows": [],
          "status": { "rs1": "ready" },
          "alt": "O rollback reativa o ReplicaSet da revisão anterior."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "RollingUpdate troca aos poucos com maxSurge e maxUnavailable. Readiness define o ritmo, não o relógio.",
          "Rollout travado é Pod que não fica pronto. Rollback reativa o ReplicaSet anterior, desde que o histórico exista."
        ],
        "changes": ["+ rollout entendido"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "revisions": 2, "surge": 1, "ready": 3 },
        "scene": {
          "visible": ["dep", "rs1", "rs2", "pod"],
          "links": ["dep-rs1", "dep-rs2", "rs2-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: Deployment, dois ReplicaSets e o Pod novo."
        }
      }
    ]
  },

  "version-skew": {
    "id": "version-skew",
    "title": "Versões diferentes no mesmo cluster",
    "summary": "A janela de versões suportada entre componentes, a ordem do upgrade e o que uma API removida faz com o seu manifesto.",
    "minutes": 7,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["versions", "nodes", "skew"],
    "legend": [
      { "id": "cp", "label": "Control plane", "color": "var(--violet)" },
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "cli", "label": "kubectl", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Por que a janela existe", "step": 1 },
      { "text": "Quanto o kubelet pode atrasar", "step": 2 },
      { "text": "A ordem do upgrade", "step": 3 },
      { "text": "O que não tem volta", "step": 5 }
    ],
    "world": {
      "cp": { "type": "node", "x": -5, "y": -3, "label": "control plane", "tone": "violet" },
      "api": { "type": "node", "x": 0, "y": 0, "label": "API server", "tone": "sand2" },
      "node": { "type": "node", "x": 5, "y": -3, "label": "kubelet", "tone": "sand" },
      "cli": { "type": "user", "x": 0, "y": 4, "label": "kubectl", "tone": "green" }
    },
    "links": {
      "cli-api": { "from": "cli", "to": "api", "label": "fala", "style": "solid" },
      "api-node": { "from": "api", "to": "node", "label": "serve", "style": "solid" },
      "node-cp": { "from": "node", "to": "cp", "label": "reporta", "style": "dashed" }
    },
    "steps": [
      {
        "id": "regra",
        "short": "regra",
        "chapter": "setup",
        "title": "Nem tudo na mesma versão",
        "body": [
          "Um cluster real tem componentes em versões diferentes durante o upgrade. O Kubernetes define até quanto essa diferença é suportada.",
          "Fora da janela, o comportamento não é garantido: pode funcionar, mas ninguém promete."
        ],
        "changes": ["+ janela conhecida"],
        "sources": [
          { "label": "Upgrade de cluster", "url": "https://kubernetes.io/docs/tasks/administer-cluster/cluster-upgrade/" }
        ],
        "metrics": { "versions": 2, "nodes": 2, "skew": 1 },
        "scene": {
          "visible": ["cli", "api"],
          "links": ["cli-api"],
          "flows": [],
          "alt": "O cliente e o API server podem estar em versões diferentes."
        }
      },
      {
        "id": "janela",
        "short": "janela",
        "chapter": "technique",
        "title": "kubelet pode ficar atrás",
        "body": [
          "O kubelet pode estar até três versões menores atrás do API server. O kubectl pode estar uma menor à frente ou atrás.",
          "Essa folga é o que permite atualizar o control plane primeiro e os nós depois, sem parar o cluster."
        ],
        "changes": ["+ folga usada"],
        "sources": [
          { "label": "Upgrade de cluster", "url": "https://kubernetes.io/docs/tasks/administer-cluster/cluster-upgrade/" }
        ],
        "metrics": { "versions": 2, "nodes": 2, "skew": 3 },
        "scene": {
          "visible": ["api", "node"],
          "links": ["api-node"],
          "flows": [],
          "status": { "api": "ready", "node": "new" },
          "alt": "O nó roda uma versão anterior e continua funcionando."
        }
      },
      {
        "id": "ordem",
        "short": "ordem",
        "chapter": "technique",
        "title": "A ordem é control plane primeiro",
        "body": [
          "Atualize o control plane, depois os kubelets, um nó por vez, com cordon e drain antes de cada um.",
          "Nunca suba o kubelet antes do API server: o nó novo pode pedir recurso que o control plane antigo não conhece."
        ],
        "changes": ["+ ordem definida"],
        "sources": [
          { "label": "Upgrade de cluster", "url": "https://kubernetes.io/docs/tasks/administer-cluster/cluster-upgrade/" }
        ],
        "metrics": { "versions": 2, "nodes": 3, "skew": 1 },
        "scene": {
          "visible": ["cp", "api", "node"],
          "links": ["api-node", "node-cp"],
          "flows": [],
          "status": { "cp": "ready" },
          "alt": "O control plane sobe primeiro e os nós acompanham depois."
        }
      },
      {
        "id": "deprecada",
        "short": "deprecada",
        "chapter": "problem",
        "title": "API que sumiu",
        "body": [
          "Quando uma versão de API é removida, manifesto antigo passa a falhar com erro de recurso não encontrado. O objeto pode continuar existindo no cluster.",
          "A política de depreciação avisa com antecedência e o guia lista as substituições. Migrar antes é a única saída barata."
        ],
        "changes": ["! manifesto quebrado"],
        "sources": [
          { "label": "Política de depreciação", "url": "https://kubernetes.io/docs/reference/using-api/deprecation-policy/" }
        ],
        "metrics": { "versions": 3, "nodes": 2, "skew": 2 },
        "scene": {
          "visible": ["cli", "api"],
          "links": ["cli-api"],
          "flows": [],
          "status": { "cli": "crashed" },
          "alt": "O manifesto aponta para uma versão de API que não existe mais."
        }
      },
      {
        "id": "sem-volta",
        "short": "sem-volta",
        "chapter": "insight",
        "title": "Downgrade não é suportado",
        "body": [
          "Voltar a versão do control plane não é caminho suportado. O plano de volta é restaurar o backup do etcd feito antes do upgrade.",
          "É por isso que snapshot antes de upgrade não é opcional: ele é o rollback do control plane."
        ],
        "changes": ["+ rollback definido"],
        "sources": [
          { "label": "Upgrade de cluster", "url": "https://kubernetes.io/docs/tasks/administer-cluster/cluster-upgrade/" }
        ],
        "metrics": { "versions": 2, "nodes": 2, "skew": 0 },
        "scene": {
          "visible": ["api", "node"],
          "links": ["api-node"],
          "flows": [],
          "status": { "api": "crashed", "node": "ready" },
          "alt": "Sem downgrade, a volta depende do backup do etcd."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Componentes podem ficar algumas versões apartados dentro de uma janela definida. Control plane sobe primeiro, kubelets depois.",
          "API removida quebra manifesto antigo, e downgrade não existe: o rollback do control plane é o backup do etcd."
        ],
        "changes": ["+ version skew entendido"],
        "sources": [
          { "label": "Upgrade de cluster", "url": "https://kubernetes.io/docs/tasks/administer-cluster/cluster-upgrade/" }
        ],
        "metrics": { "versions": 2, "nodes": 2, "skew": 1 },
        "scene": {
          "visible": ["cp", "api", "node", "cli"],
          "links": ["cli-api", "api-node", "node-cp"],
          "flows": [],
          "status": { "api": "ready" },
          "alt": "A cena final: cliente, control plane, API server e nó."
        }
      }
    ]
  },

  "etcd-backup": {
    "id": "etcd-backup",
    "title": "Backup do etcd",
    "summary": "O único estado que não se recria: como tirar um snapshot, onde guardar, o que o quórum protege e como restaurar.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["snapshots", "nodes", "quorum"],
    "legend": [
      { "id": "etcd", "label": "etcd", "color": "var(--violet)" },
      { "id": "snap", "label": "Snapshot", "color": "var(--sand)" },
      { "id": "disk", "label": "Cópia externa", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Por que só o etcd importa", "step": 1 },
      { "text": "Como tirar o snapshot", "step": 2 },
      { "text": "O que o quórum tolera", "step": 4 },
      { "text": "Como restaurar", "step": 5 }
    ],
    "world": {
      "etcd": { "type": "db", "x": -3, "y": -2, "label": "etcd", "tone": "violet" },
      "snap": { "type": "db", "x": 1, "y": 0, "label": "snapshot", "tone": "sand" },
      "disk": { "type": "db", "x": 5, "y": -2, "label": "fora do cluster", "tone": "green" },
      "api": { "type": "node", "x": -2, "y": 4, "label": "API server", "tone": "sand2" }
    },
    "links": {
      "api-etcd": { "from": "api", "to": "etcd", "label": "grava", "style": "solid" },
      "etcd-snap": { "from": "etcd", "to": "snap", "label": "gera", "style": "solid" },
      "snap-disk": { "from": "snap", "to": "disk", "label": "copia", "style": "solid" }
    },
    "steps": [
      {
        "id": "porque",
        "short": "porque",
        "chapter": "setup",
        "title": "O estado que não se recria",
        "body": [
          "Deployment, Service e Secret vivem no etcd. O resto do cluster pode ser recriado a partir de manifesto, mas o etcd é a fonte da verdade.",
          "Perder o etcd é perder o cluster. Não existe reconciliação que recrie objeto que ninguém sabe que existia."
        ],
        "changes": ["+ fonte da verdade identificada"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "snapshots": 0, "nodes": 3, "quorum": 2 },
        "scene": {
          "visible": ["api", "etcd"],
          "links": ["api-etcd"],
          "flows": [],
          "status": { "etcd": "ready" },
          "alt": "O API server grava todo o estado no etcd."
        }
      },
      {
        "id": "snapshot",
        "short": "snapshot",
        "chapter": "technique",
        "title": "O snapshot é consistente",
        "body": [
          "O snapshot é uma cópia consistente do banco em um ponto no tempo, tirada com <code>etcdctl snapshot save</code>.",
          "Ele pesa o I/O do etcd. Em cluster grande, tirar snapshot em horário de pico é risco de latência no control plane."
        ],
        "changes": ["+ snapshot gerado"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "snapshots": 1, "nodes": 3, "quorum": 2 },
        "scene": {
          "visible": ["etcd", "snap"],
          "links": ["etcd-snap"],
          "flows": [{ "link": "etcd-snap", "kind": "write", "rate": 0.4 }],
          "status": { "snap": "ready" },
          "alt": "O etcd gera uma cópia consistente do seu estado."
        }
      },
      {
        "id": "guardar",
        "short": "guardar",
        "chapter": "technique",
        "title": "Fora do cluster",
        "body": [
          "Snapshot guardado no mesmo disco do etcd não protege contra perda do nó. Guardar em outro lugar, cifrado, com retenção.",
          "O snapshot contém Secrets. Ele é material sensível e precisa do mesmo cuidado do etcd."
        ],
        "changes": ["+ cópia externa"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "snapshots": 1, "nodes": 3, "quorum": 2 },
        "scene": {
          "visible": ["snap", "disk"],
          "links": ["snap-disk"],
          "flows": [],
          "status": { "disk": "ready" },
          "alt": "O snapshot sai do cluster e fica em armazenamento externo."
        }
      },
      {
        "id": "quorum",
        "short": "quorum",
        "chapter": "problem",
        "title": "Quórum é a maioria",
        "body": [
          "Três membros toleram a perda de um. Cinco toleram dois. Perder a maioria congela o cluster para escrita, mesmo com nós vivos.",
          "É por isso que etcd se instala em número ímpar e por isso que perder dois de três é perda total, não degradação."
        ],
        "changes": ["! quórum perdido"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "snapshots": 1, "nodes": 1, "quorum": 0 },
        "scene": {
          "visible": ["etcd", "api"],
          "links": ["api-etcd"],
          "flows": [],
          "status": { "etcd": "crashed", "api": "crashed" },
          "alt": "Sem maioria, o etcd para de aceitar escrita."
        }
      },
      {
        "id": "restore",
        "short": "restore",
        "chapter": "technique",
        "title": "Restaurar é subir de novo",
        "body": [
          "O restore cria um etcd novo a partir do snapshot, com os mesmos endpoints. Em cluster de três, um membro por vez, com os outros parados.",
          "Depois do restore, os componentes do control plane reconectam e o estado volta ao instante do snapshot."
        ],
        "changes": ["+ snapshot restaurado"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "snapshots": 1, "nodes": 3, "quorum": 2 },
        "scene": {
          "visible": ["etcd", "snap", "disk"],
          "links": ["etcd-snap", "snap-disk"],
          "flows": [],
          "status": { "etcd": "new" },
          "alt": "O etcd é recriado a partir da cópia guardada."
        }
      },
      {
        "id": "teste",
        "short": "teste",
        "chapter": "insight",
        "title": "Backup não testado não é backup",
        "body": [
          "Snapshot que nunca foi restaurado é esperança. O teste é restaurar em ambiente separado e conferir se o cluster sobe.",
          "O teste também mede o tempo real de recuperação, que é o número que importa no incidente."
        ],
        "changes": ["+ restauração testada"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "snapshots": 2, "nodes": 3, "quorum": 2 },
        "scene": {
          "visible": ["snap", "disk"],
          "links": ["snap-disk"],
          "flows": [],
          "status": { "snap": "ready", "disk": "ready" },
          "alt": "A restauração é ensaiada antes de ser necessária."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O etcd é o único estado que não se recria. Snapshot consistente, guardado fora do cluster e cifrado, é o backup que importa.",
          "Quórum é maioria: três toleram um. Restaurar cria um etcd novo, e só o teste de restauração prova que o backup vale."
        ],
        "changes": ["+ backup do etcd entendido"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "snapshots": 1, "nodes": 3, "quorum": 2 },
        "scene": {
          "visible": ["api", "etcd", "snap", "disk"],
          "links": ["api-etcd", "etcd-snap", "snap-disk"],
          "flows": [],
          "status": { "etcd": "ready", "disk": "ready" },
          "alt": "A cena final: API server, etcd e a cópia fora do cluster."
        }
      }
    ]
  },

  "observability": {
    "id": "observability",
    "title": "Métrica, log e evento",
    "summary": "Cada sinal responde uma pergunta diferente, tem custo e retenção diferentes. Escolher errado deixa o incidente sem resposta.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["metrics", "logs", "events"],
    "legend": [
      { "id": "user", "label": "Você", "color": "var(--sand)" },
      { "id": "metrics", "label": "Métricas", "color": "var(--violet)" },
      { "id": "logs", "label": "Logs", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "A pergunta de cada sinal", "step": 1 },
      { "text": "Quando a métrica não basta", "step": 2 },
      { "text": "Quanto tempo o evento dura", "step": 4 },
      { "text": "Por que alertar em sintoma", "step": 6 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 2, "label": "plantão", "tone": "sand" },
      "metrics": { "type": "db", "x": -2, "y": -3, "label": "métricas", "tone": "violet" },
      "logs": { "type": "db", "x": 3, "y": 0, "label": "logs", "tone": "green" },
      "events": { "type": "db", "x": 4, "y": 4, "label": "eventos", "tone": "rust" }
    },
    "links": {
      "user-metrics": { "from": "user", "to": "metrics", "label": "consulta", "style": "solid" },
      "user-logs": { "from": "user", "to": "logs", "label": "busca", "style": "solid" },
      "user-events": { "from": "user", "to": "events", "label": "lê", "style": "dashed" }
    },
    "steps": [
      {
        "id": "tres",
        "short": "tres",
        "chapter": "setup",
        "title": "Três sinais, três perguntas",
        "body": [
          "Métrica responde se e quanto. Log responde o que aconteceu naquele processo. Evento responde o que o cluster tentou fazer com o objeto.",
          "Escolher o sinal errado é o que transforma um incidente de dez minutos em uma hora."
        ],
        "changes": ["+ sinais mapeados"],
        "sources": [
          { "label": "Observabilidade", "url": "https://kubernetes.io/docs/concepts/cluster-administration/observability/" }
        ],
        "metrics": { "metrics": 1, "logs": 0, "events": 0 },
        "scene": {
          "visible": ["user", "metrics"],
          "links": ["user-metrics"],
          "flows": [],
          "alt": "O plantão começa pela série temporal."
        }
      },
      {
        "id": "metrica",
        "short": "metrica",
        "chapter": "technique",
        "title": "Métrica é agregado",
        "body": [
          "Série temporal é barata de guardar e ótima para tendência, alerta e capacidade. Não diz qual requisição falhou.",
          "Cuidado com cardinalidade: label com valor único por requisição derruba o servidor de métricas."
        ],
        "changes": ["+ métricas coletadas"],
        "sources": [
          { "label": "Métricas do sistema", "url": "https://kubernetes.io/docs/concepts/cluster-administration/system-metrics/" }
        ],
        "metrics": { "metrics": 4, "logs": 1, "events": 0 },
        "scene": {
          "visible": ["user", "metrics", "logs"],
          "links": ["user-metrics", "user-logs"],
          "flows": [],
          "status": { "metrics": "ready" },
          "alt": "A métrica mostra a tendência e o log mostra o caso."
        }
      },
      {
        "id": "log",
        "short": "log",
        "chapter": "technique",
        "title": "Log é do processo",
        "body": [
          "O kubelet guarda o stdout do contêiner em arquivo no nó e rotaciona por tamanho. <code>kubectl logs</code> lê esse arquivo.",
          "Log de contêiner que morreu continua acessível com <code>--previous</code>, mas some quando o Pod é removido do nó."
        ],
        "changes": ["+ logs acessíveis"],
        "sources": [
          { "label": "Depurar aplicação", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" }
        ],
        "metrics": { "metrics": 4, "logs": 2, "events": 0 },
        "scene": {
          "visible": ["user", "logs"],
          "links": ["user-logs"],
          "flows": [],
          "status": { "logs": "ready" },
          "alt": "O log vem do processo, guardado no nó."
        }
      },
      {
        "id": "evento",
        "short": "evento",
        "chapter": "technique",
        "title": "Evento tem prazo curto",
        "body": [
          "Evento é registro do cluster sobre um objeto: agendou, puxou imagem, falhou sonda. A retenção padrão é de uma hora.",
          "Depois disso, a informação só existe se você tiver coletado para fora. Evento é pista, não histórico."
        ],
        "changes": ["+ eventos lidos"],
        "sources": [
          { "label": "Depurar cluster", "url": "https://kubernetes.io/docs/tasks/debug/debug-cluster/" }
        ],
        "metrics": { "metrics": 4, "logs": 2, "events": 3 },
        "scene": {
          "visible": ["user", "events", "logs"],
          "links": ["user-events", "user-logs"],
          "flows": [],
          "status": { "events": "ready" },
          "alt": "O evento diz o que o cluster tentou e por que falhou."
        }
      },
      {
        "id": "cegueira",
        "short": "cegueira",
        "chapter": "problem",
        "title": "Descobrir pelo cliente",
        "body": [
          "Sem métrica e sem alerta, o primeiro aviso é reclamação de usuário. O incidente começa antes da detecção.",
          "Sem log centralizado, o Pod que reiniciou levou a evidência junto. Resta o evento, que expira em uma hora."
        ],
        "changes": ["! observação ausente"],
        "sources": [
          { "label": "Observabilidade", "url": "https://kubernetes.io/docs/concepts/cluster-administration/observability/" }
        ],
        "metrics": { "metrics": 0, "logs": 0, "events": 1 },
        "scene": {
          "visible": ["user", "metrics"],
          "links": ["user-metrics"],
          "flows": [],
          "status": { "metrics": "crashed", "user": "new" },
          "alt": "Sem sinal, o problema aparece primeiro no cliente."
        }
      },
      {
        "id": "sinal",
        "short": "sinal",
        "chapter": "insight",
        "title": "Alerta em sintoma, investiga em causa",
        "body": [
          "Alerta bom é sintoma que o usuário sente: erro, latência, indisponibilidade. Alerta de causa enche o plantão de ruído.",
          "Métrica detecta, log explica, evento localiza o objeto. Trace amarra a requisição quando há muitos serviços."
        ],
        "changes": ["+ alerta ajustado"],
        "sources": [
          { "label": "Observabilidade", "url": "https://kubernetes.io/docs/concepts/cluster-administration/observability/" }
        ],
        "metrics": { "metrics": 5, "logs": 2, "events": 2 },
        "scene": {
          "visible": ["user", "metrics", "logs", "events"],
          "links": ["user-metrics", "user-logs", "user-events"],
          "flows": [],
          "status": { "metrics": "ready", "logs": "ready" },
          "alt": "Cada sinal cobre uma parte da investigação."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Métrica é agregado e tendência; log é o caso concreto; evento é o que o cluster tentou e expira rápido.",
          "Alerta em sintoma. Sem coleta, o Pod que morre leva a evidência e o evento some em uma hora."
        ],
        "changes": ["+ observabilidade entendida"],
        "sources": [
          { "label": "Observabilidade", "url": "https://kubernetes.io/docs/concepts/cluster-administration/observability/" }
        ],
        "metrics": { "metrics": 4, "logs": 2, "events": 2 },
        "scene": {
          "visible": ["user", "metrics", "logs", "events"],
          "links": ["user-metrics", "user-logs", "user-events"],
          "flows": [],
          "status": { "events": "ready" },
          "alt": "A cena final: os três sinais e quem os consulta."
        }
      }
    ]
  },

  "disaster-recovery": {
    "id": "disaster-recovery",
    "title": "Recuperação de desastre",
    "summary": "RTO, RPO e a ordem real de um restore: o que volta primeiro, o que depende do provedor e por que ensaiar muda o resultado.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["rto", "rpo", "restores"],
    "legend": [
      { "id": "cluster", "label": "Cluster", "color": "var(--sand)" },
      { "id": "backup", "label": "Backup", "color": "var(--violet)" },
      { "id": "runbook", "label": "Runbook", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que RTO e RPO medem", "step": 1 },
      { "text": "O que precisa estar no inventário", "step": 2 },
      { "text": "A ordem do restore", "step": 3 },
      { "text": "Por que ensaiar", "step": 6 }
    ],
    "world": {
      "cluster": { "type": "node", "x": 0, "y": -3, "label": "cluster", "tone": "sand" },
      "backup": { "type": "db", "x": -5, "y": 1, "label": "backup", "tone": "violet" },
      "runbook": { "type": "db", "x": 4, "y": 1, "label": "runbook", "tone": "green" },
      "user": { "type": "user", "x": 0, "y": 5, "label": "plantão", "tone": "rust" }
    },
    "links": {
      "cluster-backup": { "from": "cluster", "to": "backup", "label": "snapshot", "style": "solid" },
      "user-runbook": { "from": "user", "to": "runbook", "label": "segue", "style": "solid" },
      "runbook-cluster": { "from": "runbook", "to": "cluster", "label": "restaura", "style": "solid" }
    },
    "steps": [
      {
        "id": "rto-rpo",
        "short": "rto-rpo",
        "chapter": "setup",
        "title": "Dois números, duas promessas",
        "body": [
          "RTO é quanto tempo até voltar a operar. RPO é quanto dado você aceita perder, medido em tempo.",
          "Sem esses dois números escritos, backup é ritual: ninguém sabe se está bom o suficiente."
        ],
        "changes": ["+ metas definidas"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "rto": 0, "rpo": 0, "restores": 0 },
        "scene": {
          "visible": ["user", "runbook"],
          "links": ["user-runbook"],
          "flows": [],
          "alt": "O plantão segue um plano com metas de tempo definidas."
        }
      },
      {
        "id": "inventario",
        "short": "inventario",
        "chapter": "technique",
        "title": "O que precisa voltar",
        "body": [
          "Etcd, volumes persistentes, Secrets que moram fora, DNS, certificados, imagens no registry e a configuração do cluster.",
          "Cada item tem um mecanismo de backup diferente. Snapshot do etcd não traz o disco do banco."
        ],
        "changes": ["+ inventário levantado"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "rto": 30, "rpo": 60, "restores": 0 },
        "scene": {
          "visible": ["cluster", "backup"],
          "links": ["cluster-backup"],
          "flows": [],
          "status": { "backup": "ready" },
          "alt": "O backup cobre o etcd e precisa cobrir também os volumes."
        }
      },
      {
        "id": "ordem",
        "short": "ordem",
        "chapter": "technique",
        "title": "A ordem do restore",
        "body": [
          "Primeiro o etcd, depois os nós entram, depois os workloads sobem. Volume precisa existir antes do Pod que o usa.",
          "Restaurar fora de ordem gera Pod pendente esperando PVC que o provisioner ainda não conhece."
        ],
        "changes": ["+ ordem definida"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "rto": 45, "rpo": 60, "restores": 1 },
        "scene": {
          "visible": ["runbook", "cluster"],
          "links": ["runbook-cluster"],
          "flows": [],
          "status": { "cluster": "new" },
          "alt": "O runbook define a ordem: etcd, nós, workloads."
        }
      },
      {
        "id": "dados",
        "short": "dados",
        "chapter": "problem",
        "title": "O disco que não voltou",
        "body": [
          "PVC com política <code>Delete</code> apaga o volume no provedor junto com o objeto. Restaurar o etcd recria o PVC, não o dado.",
          "Dado de aplicação precisa de backup próprio: snapshot de volume, dump do banco, cópia para outra região."
        ],
        "changes": ["! dado perdido"],
        "sources": [
          { "label": "Snapshots de volume", "url": "https://kubernetes.io/docs/concepts/storage/volume-snapshots/" }
        ],
        "metrics": { "rto": 45, "rpo": 240, "restores": 1 },
        "scene": {
          "visible": ["cluster", "backup"],
          "links": ["cluster-backup"],
          "flows": [],
          "status": { "backup": "crashed" },
          "alt": "O etcd voltou, mas o volume do banco não existia mais."
        }
      },
      {
        "id": "runbook",
        "short": "runbook",
        "chapter": "solution",
        "title": "Escrito, com dono",
        "body": [
          "Runbook com comando exato, ordem, quem aprova e tempo estimado por etapa. Em incidente ninguém descobre comando novo.",
          "O runbook também diz o que não fazer: subir dois membros do etcd ao mesmo tempo, por exemplo."
        ],
        "changes": ["+ runbook escrito"],
        "sources": [
          { "label": "Depurar cluster", "url": "https://kubernetes.io/docs/tasks/debug/debug-cluster/" }
        ],
        "metrics": { "rto": 45, "rpo": 60, "restores": 2 },
        "scene": {
          "visible": ["user", "runbook", "cluster"],
          "links": ["user-runbook", "runbook-cluster"],
          "flows": [],
          "status": { "runbook": "ready" },
          "alt": "O runbook guia a restauração com passos e ordem."
        }
      },
      {
        "id": "ensaio",
        "short": "ensaio",
        "chapter": "insight",
        "title": "Ensaio é a única prova",
        "body": [
          "Restaurar em ambiente separado mede o RTO real e revela dependência esquecida: permissão, DNS, cota, certificado vencido.",
          "O ensaio também treina quem vai executar. Backup testado uma vez por trimestre vale mais do que dez cópias nunca abertas."
        ],
        "changes": ["+ ensaio realizado"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "rto": 40, "rpo": 60, "restores": 3 },
        "scene": {
          "visible": ["user", "backup", "cluster"],
          "links": ["cluster-backup"],
          "flows": [],
          "status": { "cluster": "ready", "backup": "ready" },
          "alt": "O ensaio mede o tempo real de recuperação."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "RTO é tempo de volta, RPO é dado perdido aceitável. Inventário, ordem e runbook transformam backup em recuperação.",
          "Etcd primeiro, volumes por mecanismo próprio, e ensaio periódico. Sem teste, o plano é hipótese."
        ],
        "changes": ["+ recuperação entendida"],
        "sources": [
          { "label": "Operar etcd", "url": "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" }
        ],
        "metrics": { "rto": 40, "rpo": 60, "restores": 2 },
        "scene": {
          "visible": ["user", "backup", "runbook", "cluster"],
          "links": ["cluster-backup", "user-runbook", "runbook-cluster"],
          "flows": [],
          "status": { "cluster": "ready" },
          "alt": "A cena final: backup, runbook e o cluster restaurado."
        }
      }
    ]
  },

  "maintenance": {
    "id": "maintenance",
    "title": "Manutenção sem derrubar",
    "summary": "cordon, drain e orçamento de interrupção: como tirar um nó de serviço sem que o usuário perceba.",
    "minutes": 7,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["nodes", "pods", "evictions"],
    "legend": [
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "pdb", "label": "PDB", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "O que cordon e drain fazem", "step": 1 },
      { "text": "Quem o drain não remove", "step": 2 },
      { "text": "O que o PDB limita", "step": 3 },
      { "text": "O PDB que trava o drain", "step": 4 }
    ],
    "world": {
      "node": { "type": "node", "x": -3, "y": 1, "label": "nó", "tone": "sand" },
      "pod": { "type": "pod", "x": 2, "y": 1, "label": "app", "tone": "green" },
      "pdb": { "type": "ring", "x": 5, "y": -3, "label": "PDB", "tone": "violet" },
      "sched": { "type": "node", "x": -3, "y": -4, "label": "scheduler", "tone": "sand2" }
    },
    "links": {
      "node-pod": { "from": "node", "to": "pod", "label": "roda", "style": "solid" },
      "pdb-pod": { "from": "pdb", "to": "pod", "label": "protege", "style": "solid" },
      "sched-node": { "from": "sched", "to": "node", "label": "evita", "style": "dashed" }
    },
    "steps": [
      {
        "id": "cordon",
        "short": "cordon",
        "chapter": "setup",
        "title": "Primeiro parar de receber",
        "body": [
          "<code>cordon</code> marca o nó como não agendável. Nada é removido, mas Pod novo não entra.",
          "É o passo que impede o scheduler de repor justamente no nó que você vai desligar."
        ],
        "changes": ["+ nó isolado"],
        "sources": [
          { "label": "Drenar nó com segurança", "url": "https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" }
        ],
        "metrics": { "nodes": 1, "pods": 1, "evictions": 0 },
        "scene": {
          "visible": ["sched", "node"],
          "links": ["sched-node"],
          "flows": [],
          "status": { "node": "new" },
          "alt": "O nó marcado deixa de receber Pods novos."
        }
      },
      {
        "id": "drain",
        "short": "drain",
        "chapter": "technique",
        "title": "Depois esvaziar",
        "body": [
          "<code>drain</code> remove os Pods do nó, respeitando orçamento de interrupção e grace period. Pods de DaemonSet ficam, porque pertencem ao nó.",
          "Pods com volume local ou com <code>emptyDir</code> são casos que o drain trata com cuidado: o dado some com o Pod."
        ],
        "changes": ["+ Pods removidos"],
        "sources": [
          { "label": "Drenar nó com segurança", "url": "https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" }
        ],
        "metrics": { "nodes": 1, "pods": 0, "evictions": 1 },
        "scene": {
          "visible": ["node", "pod"],
          "links": ["node-pod"],
          "flows": [],
          "status": { "pod": "crashed" },
          "alt": "O Pod é removido do nó e recriado em outro."
        }
      },
      {
        "id": "pdb",
        "short": "pdb",
        "chapter": "technique",
        "title": "O orçamento protege",
        "body": [
          "<code>minAvailable</code> ou <code>maxUnavailable</code> limitam quantos Pods podem sair por vez em interrupção voluntária.",
          "O drain respeita o PDB: ele espera em vez de tirar tudo de uma vez."
        ],
        "changes": ["+ orçamento respeitado"],
        "sources": [
          { "label": "Orçamento de interrupção", "url": "https://kubernetes.io/docs/tasks/run-application/configure-pdb/" }
        ],
        "metrics": { "nodes": 1, "pods": 1, "evictions": 1 },
        "scene": {
          "visible": ["pod", "pdb"],
          "links": ["pdb-pod"],
          "flows": [],
          "status": { "pdb": "ready" },
          "alt": "O PDB limita quantos Pods saem ao mesmo tempo."
        }
      },
      {
        "id": "trava",
        "short": "trava",
        "chapter": "problem",
        "title": "PDB que nunca libera",
        "body": [
          "Com <code>minAvailable</code> igual ao número de réplicas, nenhuma saída é permitida. O drain fica esperando para sempre.",
          "O mesmo acontece com réplica única e <code>minAvailable: 1</code>. O PDB certo deixa folga para pelo menos uma saída."
        ],
        "changes": ["! drain bloqueado"],
        "sources": [
          { "label": "Orçamento de interrupção", "url": "https://kubernetes.io/docs/tasks/run-application/configure-pdb/" }
        ],
        "metrics": { "nodes": 1, "pods": 1, "evictions": 0 },
        "scene": {
          "visible": ["node", "pod", "pdb"],
          "links": ["node-pod", "pdb-pod"],
          "flows": [],
          "status": { "pdb": "crashed", "pod": "ready" },
          "alt": "O PDB impede a saída e o drain não termina."
        }
      },
      {
        "id": "grace",
        "short": "grace",
        "chapter": "technique",
        "title": "Sair com calma",
        "body": [
          "<code>terminationGracePeriodSeconds</code> dá tempo para o processo terminar. Um <code>preStop</code> avisa o balanceador antes de fechar.",
          "Sem isso, a requisição em curso é cortada e o usuário vê erro em manutenção planejada."
        ],
        "changes": ["+ saída graciosa"],
        "sources": [
          { "label": "Ciclo de vida do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }
        ],
        "metrics": { "nodes": 1, "pods": 1, "evictions": 1 },
        "scene": {
          "visible": ["pod", "node"],
          "links": ["node-pod"],
          "flows": [],
          "status": { "pod": "new" },
          "alt": "O Pod recebe tempo para terminar antes de sair."
        }
      },
      {
        "id": "volta",
        "short": "volta",
        "chapter": "solution",
        "title": "Devolver ao serviço",
        "body": [
          "<code>uncordon</code> libera o nó de novo, e os Pods voltam a ser agendados nele conforme a necessidade.",
          "Antes de devolver, confira condição do nó e versão: nó que voltou com problema recebe carga igual."
        ],
        "changes": ["+ nó liberado"],
        "sources": [
          { "label": "Drenar nó com segurança", "url": "https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" }
        ],
        "metrics": { "nodes": 1, "pods": 1, "evictions": 1 },
        "scene": {
          "visible": ["sched", "node", "pod"],
          "links": ["sched-node", "node-pod"],
          "flows": [],
          "status": { "node": "ready", "pod": "ready" },
          "alt": "O nó volta a receber Pods depois da manutenção."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "cordon impede agendamento, drain esvazia respeitando PDB e grace period. DaemonSet fica no nó.",
          "PDB sem folga trava o drain. Saída graciosa e verificação antes do uncordon fecham a manutenção sem erro para o usuário."
        ],
        "changes": ["+ manutenção entendida"],
        "sources": [
          { "label": "Drenar nó com segurança", "url": "https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" }
        ],
        "metrics": { "nodes": 1, "pods": 1, "evictions": 1 },
        "scene": {
          "visible": ["sched", "node", "pod", "pdb"],
          "links": ["sched-node", "node-pod", "pdb-pod"],
          "flows": [],
          "status": { "node": "ready", "pod": "ready" },
          "alt": "A cena final: nó liberado, Pod no lugar e o PDB respeitado."
        }
      }
    ]
  }
});
