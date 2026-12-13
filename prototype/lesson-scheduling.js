window.LESSONS = Object.assign(window.LESSONS || {}, {
  "node-affinity": {
    "id": "node-affinity",
    "title": "Onde o Pod pode ir",
    "summary": "nodeSelector, afinidade obrigatória e preferida: três formas de dizer ao scheduler em qual máquina o Pod cabe.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["nodes", "pods", "matched"],
    "legend": [
      { "id": "sched", "label": "Scheduler", "color": "var(--violet)" },
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que o nodeSelector faz", "step": 1 },
      { "text": "Obrigatório contra preferido", "step": 3 },
      { "text": "Como a afinidade lê rótulos do nó", "step": 4 },
      { "text": "O que acontece quando nada casa", "step": 5 }
    ],
    "world": {
      "sched": { "type": "node", "x": -6, "y": -4, "label": "scheduler", "tone": "violet" },
      "n1": { "type": "node", "x": -3, "y": 2, "label": "nó gpu", "tone": "sand" },
      "n2": { "type": "node", "x": 1, "y": 2, "label": "nó comum", "tone": "sand" },
      "n3": { "type": "node", "x": 5, "y": 2, "label": "nó gpu", "tone": "sand" },
      "pod": { "type": "pod", "x": -3, "y": 5, "label": "treino", "tone": "green" }
    },
    "links": {
      "sched-n1": { "from": "sched", "to": "n1", "label": "cabe", "style": "solid" },
      "sched-n2": { "from": "sched", "to": "n2", "label": "não casa", "style": "dashed" },
      "sched-n3": { "from": "sched", "to": "n3", "label": "cabe", "style": "solid" },
      "n1-pod": { "from": "n1", "to": "pod", "label": "agenda", "style": "solid" }
    },
    "steps": [
      {
        "id": "seletor",
        "short": "seletor",
        "chapter": "setup",
        "title": "nodeSelector: o mais simples",
        "body": [
          "Você marca o nó com um rótulo, como <code>disk=ssd</code>, e o Pod declara <code>nodeSelector: {disk: ssd}</code>. O scheduler só considera nós com esse rótulo.",
          "É igualdade pura, uma chave por linha. Funciona bem e não tenta ser esperto."
        ],
        "changes": ["+ nó rotulado e Pod restrito"],
        "sources": [
          { "label": "Atribuir Pod a nó", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" }
        ],
        "metrics": { "nodes": 3, "pods": 1, "matched": 2 },
        "scene": {
          "visible": ["sched", "n1", "n2", "n3", "pod"],
          "links": ["sched-n1", "sched-n2", "sched-n3", "n1-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O Pod só considera os nós que têm o rótulo exigido."
        }
      },
      {
        "id": "obrigatoria",
        "short": "obrigatoria",
        "chapter": "technique",
        "title": "Afinidade obrigatória",
        "body": [
          "<code>requiredDuringSchedulingIgnoredDuringExecution</code> aceita expressões: <code>In</code>, <code>NotIn</code>, <code>Exists</code> e mais de uma chave.",
          "É uma regra dura: se nenhum nó satisfaz, o Pod fica <code>Pending</code>. Não há exceção."
        ],
        "changes": ["+ regra dura de afinidade"],
        "sources": [
          { "label": "Atribuir Pod a nó", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" }
        ],
        "metrics": { "nodes": 3, "pods": 1, "matched": 2 },
        "scene": {
          "visible": ["sched", "n1", "n2", "n3", "pod"],
          "links": ["sched-n1", "sched-n2", "sched-n3", "n1-pod"],
          "flows": [],
          "status": { "n2": "new", "pod": "ready" },
          "alt": "A regra obrigatória elimina os nós que não casam."
        }
      },
      {
        "id": "preferida",
        "short": "preferida",
        "chapter": "technique",
        "title": "Afinidade preferida",
        "body": [
          "<code>preferredDuringSchedulingIgnoredDuringExecution</code> dá peso em vez de proibir. O scheduler tenta, e aceita outro nó se não houver escolha.",
          "É a diferença entre \"só pode aqui\" e \"prefiro aqui\". A segunda quase nunca deixa o Pod pendente."
        ],
        "changes": ["+ preferência com peso"],
        "sources": [
          { "label": "Atribuir Pod a nó", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" }
        ],
        "metrics": { "nodes": 3, "pods": 1, "matched": 3 },
        "scene": {
          "visible": ["sched", "n1", "n2", "n3", "pod"],
          "links": ["sched-n1", "sched-n2", "sched-n3", "n1-pod"],
          "flows": [{ "link": "sched-n1", "kind": "request", "rate": 0.4 }],
          "status": { "pod": "ready" },
          "alt": "A preferência soma pontos em vez de excluir nós."
        }
      },
      {
        "id": "anti",
        "short": "anti",
        "chapter": "technique",
        "title": "Anti-afinidade",
        "body": [
          "Anti-afinidade é a mesma regra ao contrário: evite nós que já têm Pods com certo rótulo, ou espalhe por zona.",
          "É a forma declarativa de dizer \"não quero as duas réplicas na mesma máquina\" sem escolher a máquina."
        ],
        "changes": ["+ anti-afinidade"],
        "sources": [
          { "label": "Atribuir Pod a nó", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" }
        ],
        "metrics": { "nodes": 3, "pods": 2, "matched": 2 },
        "scene": {
          "visible": ["sched", "n1", "n2", "n3"],
          "links": ["sched-n1", "sched-n2", "sched-n3"],
          "flows": [],
          "status": { "n1": "ready", "n3": "ready" },
          "alt": "As réplicas são espalhadas para não dividir o mesmo nó."
        }
      },
      {
        "id": "pending",
        "short": "pending",
        "chapter": "problem",
        "title": "Pending por rótulo errado",
        "body": [
          "Um <code>nodeSelector</code> com valor que nenhum nó tem deixa o Pod em <code>Pending</code> sem erro de imagem e sem log.",
          "O evento <code>FailedScheduling</code> lista os nós e o motivo de cada um. É a primeira coisa a ler."
        ],
        "changes": ["! Pod sem nó compatível"],
        "sources": [
          { "label": "Depurar Pods", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" }
        ],
        "metrics": { "nodes": 3, "pods": 1, "matched": 0 },
        "scene": {
          "visible": ["sched", "n1", "n2", "n3", "pod"],
          "links": ["sched-n1", "sched-n2", "sched-n3"],
          "flows": [],
          "status": { "pod": "new" },
          "alt": "Nenhum nó tem o rótulo exigido e o Pod fica pendente."
        }
      },
      {
        "id": "depois",
        "short": "depois",
        "chapter": "insight",
        "title": "IgnoredDuringExecution",
        "body": [
          "As regras valem na hora de agendar. Se o rótulo do nó mudar depois, o Pod continua onde está.",
          "Para reagir a mudança, existe o descheduler ou um novo agendamento. O scheduler não fica vigiando."
        ],
        "changes": ["+ limite da afinidade"],
        "sources": [
          { "label": "Atribuir Pod a nó", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" }
        ],
        "metrics": { "nodes": 3, "pods": 1, "matched": 2 },
        "scene": {
          "visible": ["n1", "n2", "n3", "pod"],
          "links": ["n1-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O Pod permanece no nó mesmo depois que o rótulo muda."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "nodeSelector é igualdade simples; afinidade obrigatória proíbe e a preferida pontua. Anti-afinidade espalha.",
          "Todas valem só no agendamento. Se nada casa, o evento de <code>FailedScheduling</code> diz por quê."
        ],
        "changes": ["+ afinidade entendida"],
        "sources": [
          { "label": "Atribuir Pod a nó", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" }
        ],
        "metrics": { "nodes": 3, "pods": 1, "matched": 2 },
        "scene": {
          "visible": ["sched", "n1", "n2", "n3", "pod"],
          "links": ["sched-n1", "sched-n2", "sched-n3", "n1-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: o scheduler escolhendo entre nós rotulados."
        }
      }
    ]
  },

  "taints": {
    "id": "taints",
    "title": "Taints: o nó que recusa",
    "summary": "A marca que afasta Pods do nó, a toleration que aceita a marca, e por que os dois lados precisam concordar.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["nodes", "pods", "taints"],
    "legend": [
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "ctrl", "label": "Control plane", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "A diferença entre taint e afinidade", "step": 1 },
      { "text": "Os três efeitos", "step": 3 },
      { "text": "Como tolerar sem escolher", "step": 4 },
      { "text": "O nó que fica vazio", "step": 5 }
    ],
    "world": {
      "node": { "type": "node", "x": -4, "y": -3, "label": "nó comum", "tone": "sand" },
      "ctrl": { "type": "node", "x": 3, "y": -3, "label": "control plane", "tone": "violet" },
      "p1": { "type": "pod", "x": -4, "y": 3, "label": "app", "tone": "green" },
      "p2": { "type": "pod", "x": 3, "y": 3, "label": "kube-proxy", "tone": "sand" }
    },
    "links": {
      "node-p1": { "from": "node", "to": "p1", "label": "aceita", "style": "solid" },
      "ctrl-p2": { "from": "ctrl", "to": "p2", "label": "tolera", "style": "solid" }
    },
    "steps": [
      {
        "id": "reverso",
        "short": "reverso",
        "chapter": "setup",
        "title": "O nó também escolhe",
        "body": [
          "Afinidade é o Pod dizendo onde quer ir. Taint é o nó dizendo quem não quer receber.",
          "Os dois lados precisam concordar: o Pod precisa tolerar a marca e o nó precisa ter espaço."
        ],
        "changes": ["+ taint no nó"],
        "sources": [
          { "label": "Taints e tolerations", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" }
        ],
        "metrics": { "nodes": 2, "pods": 1, "taints": 1 },
        "scene": {
          "visible": ["node", "ctrl", "p1"],
          "links": ["node-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "O nó de control plane carrega uma marca que afasta Pods comuns."
        }
      },
      {
        "id": "formato",
        "short": "formato",
        "chapter": "technique",
        "title": "Chave, valor e efeito",
        "body": [
          "Um taint tem <code>key</code>, <code>value</code> e <code>effect</code>. O efeito decide o que acontece com quem não tolera.",
          "Sem efeito, o taint não faz nada. É o campo que transforma a marca em comportamento."
        ],
        "changes": ["+ efeito definido"],
        "sources": [
          { "label": "Taints e tolerations", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" }
        ],
        "metrics": { "nodes": 2, "pods": 1, "taints": 1 },
        "scene": {
          "visible": ["ctrl"],
          "links": [],
          "flows": [],
          "status": { "ctrl": "ready" },
          "alt": "A marca do nó tem chave, valor e efeito."
        }
      },
      {
        "id": "efeitos",
        "short": "efeitos",
        "chapter": "technique",
        "title": "Os três efeitos",
        "body": [
          "<code>NoSchedule</code> impede agendamento novo. <code>PreferNoSchedule</code> evita, mas aceita se não houver opção. <code>NoExecute</code> também expulsa o que já está rodando.",
          "NoExecute é o mais agressivo e o mais usado em manutenção e em nó que perdeu condição."
        ],
        "changes": ["+ efeitos conhecidos"],
        "sources": [
          { "label": "Taints e tolerations", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" }
        ],
        "metrics": { "nodes": 2, "pods": 2, "taints": 1 },
        "scene": {
          "visible": ["node", "ctrl", "p1", "p2"],
          "links": ["node-p1"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O efeito decide se o Pod é barrado, evitado ou expulso."
        }
      },
      {
        "id": "tolerar",
        "short": "tolerar",
        "chapter": "technique",
        "title": "Tolerar não é ir",
        "body": [
          "A toleration diz que o Pod aceita aquele taint. Ela não obriga o Pod a ir para lá.",
          "Para forçar, combine toleration com afinidade no rótulo do nó. Sem os dois, o Pod pode acabar em qualquer lugar."
        ],
        "changes": ["+ toleration declarada"],
        "sources": [
          { "label": "Taints e tolerations", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" }
        ],
        "metrics": { "nodes": 2, "pods": 2, "taints": 1 },
        "scene": {
          "visible": ["ctrl", "p2"],
          "links": ["ctrl-p2"],
          "flows": [{ "link": "ctrl-p2", "kind": "start", "rate": 0.4 }],
          "status": { "p2": "ready" },
          "alt": "O Pod com toleration é aceito no nó marcado."
        }
      },
      {
        "id": "vazio",
        "short": "vazio",
        "chapter": "problem",
        "title": "O nó que ninguém usa",
        "body": [
          "Taint aplicado sem nenhum Pod que o tolere deixa o nó ocioso enquanto os outros ficam cheios. O cluster não reclama.",
          "O sintoma é capacidade sobrando em um lugar e <code>Pending</code> em outro. Olhar taints é parte do diagnóstico."
        ],
        "changes": ["! nó ocioso"],
        "sources": [
          { "label": "Taints e tolerations", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" }
        ],
        "metrics": { "nodes": 2, "pods": 1, "taints": 2 },
        "scene": {
          "visible": ["node", "ctrl", "p1"],
          "links": ["node-p1"],
          "flows": [],
          "status": { "node": "ready", "ctrl": "new", "p1": "ready" },
          "alt": "Um nó inteiro fica sem Pod porque ninguém tolera a marca."
        }
      },
      {
        "id": "expiracao",
        "short": "expiracao",
        "chapter": "insight",
        "title": "Taint temporário",
        "body": [
          "Um taint pode ter <code>tolerationSeconds</code>: o Pod tolera por um tempo e depois é expulso.",
          "É o que permite manutenção graciosa: avisa, espera o Pod sair e só então desliga o nó."
        ],
        "changes": ["+ tolerância por tempo"],
        "sources": [
          { "label": "Taints e tolerations", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" }
        ],
        "metrics": { "nodes": 2, "pods": 1, "taints": 1 },
        "scene": {
          "visible": ["node", "p1"],
          "links": ["node-p1"],
          "flows": [],
          "status": { "p1": "new" },
          "alt": "O Pod tolera o taint por um tempo e depois é despejado."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Taint afasta, toleration aceita. NoExecute também expulsa, e tolerationSeconds dá tempo para sair.",
          "Tolerar não é escolher: para garantir o destino, use afinidade junto."
        ],
        "changes": ["+ taints entendidos"],
        "sources": [
          { "label": "Taints e tolerations", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" }
        ],
        "metrics": { "nodes": 2, "pods": 2, "taints": 1 },
        "scene": {
          "visible": ["node", "ctrl", "p1", "p2"],
          "links": ["node-p1", "ctrl-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "A cena final: um nó comum e um nó marcado, cada um com seu Pod."
        }
      }
    ]
  },

  "topology-spread": {
    "id": "topology-spread",
    "title": "Espalhar, não empilhar",
    "summary": "Como distribuir réplicas por zona e por nó sem escolher a máquina, e o que acontece quando não há onde espalhar.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["nodes", "pods", "zones"],
    "legend": [
      { "id": "dep", "label": "Deployment", "color": "var(--sand)" },
      { "id": "zone", "label": "Zona", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que maxSkew mede", "step": 2 },
      { "text": "Zona contra nó", "step": 3 },
      { "text": "O que DoNotSchedule faz", "step": 4 },
      { "text": "O que o espalhamento não resolve", "step": 6 }
    ],
    "world": {
      "dep": { "type": "node", "x": 0, "y": -5, "label": "Deployment", "tone": "sand" },
      "z1": { "type": "node", "x": -5, "y": -1, "label": "zona a", "tone": "violet" },
      "z2": { "type": "node", "x": 0, "y": -1, "label": "zona b", "tone": "violet" },
      "z3": { "type": "node", "x": 5, "y": -1, "label": "zona c", "tone": "violet" },
      "p1": { "type": "pod", "x": -5, "y": 3, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 0, "y": 3, "label": "", "tone": "green" },
      "p3": { "type": "pod", "x": 5, "y": 3, "label": "", "tone": "green" }
    },
    "links": {
      "dep-z1": { "from": "dep", "to": "z1", "label": "", "style": "dashed" },
      "dep-z2": { "from": "dep", "to": "z2", "label": "", "style": "dashed" },
      "dep-z3": { "from": "dep", "to": "z3", "label": "", "style": "dashed" },
      "z1-p1": { "from": "z1", "to": "p1", "label": "", "style": "solid" },
      "z1-p3": { "from": "z1", "to": "p3", "label": "não cabe", "style": "dashed" },
      "z2-p2": { "from": "z2", "to": "p2", "label": "", "style": "solid" },
      "z3-p3": { "from": "z3", "to": "p3", "label": "", "style": "solid" }
    },
    "steps": [
      {
        "id": "problema",
        "short": "problema",
        "chapter": "setup",
        "title": "Tudo no mesmo lugar",
        "body": [
          "O scheduler tenta empilhar para sobrar espaço. Isso é bom para custo e ruim para disponibilidade: uma zona cai e leva todas as réplicas.",
          "Topology spread existe para dizer quanto desequilíbrio você aceita entre zonas ou nós."
        ],
        "changes": ["+ réplicas concentradas"],
        "sources": [
          { "label": "Topology spread", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/" }
        ],
        "metrics": { "nodes": 3, "pods": 3, "zones": 3 },
        "scene": {
          "visible": ["dep", "z1", "z2", "p1"],
          "links": ["dep-z1", "z1-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "As três réplicas acabaram todas na mesma zona."
        }
      },
      {
        "id": "skew",
        "short": "skew",
        "chapter": "technique",
        "title": "O que maxSkew mede",
        "body": [
          "<code>maxSkew</code> é a diferença máxima aceitável entre o domínio mais cheio e o mais vazio. <code>topologyKey</code> é o rótulo que define o domínio.",
          "Com <code>maxSkew: 1</code> e três zonas, nenhuma zona pode ter dois Pods a mais que outra."
        ],
        "changes": ["+ limite de desequilíbrio"],
        "sources": [
          { "label": "Topology spread", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/" }
        ],
        "metrics": { "nodes": 3, "pods": 3, "zones": 3 },
        "scene": {
          "visible": ["dep", "z1", "z2", "z3", "p1"],
          "links": ["dep-z1", "dep-z2", "dep-z3", "z1-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "O limite de desequilíbrio é comparado entre as zonas."
        }
      },
      {
        "id": "dominio",
        "short": "dominio",
        "chapter": "technique",
        "title": "Zona ou nó",
        "body": [
          "Com <code>topologyKey: topology.kubernetes.io/zone</code>, o espalhamento é por zona. Com <code>kubernetes.io/hostname</code>, é por nó.",
          "Por zona protege contra queda de datacenter. Por nó protege contra queda de máquina. São riscos diferentes."
        ],
        "changes": ["+ domínio escolhido"],
        "sources": [
          { "label": "Topology spread", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/" }
        ],
        "metrics": { "nodes": 3, "pods": 3, "zones": 3 },
        "scene": {
          "visible": ["z1", "z2", "z3", "p1", "p2", "p3"],
          "links": ["z1-p1", "z2-p2", "z3-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "Uma réplica por zona, distribuídas pelo rótulo de topologia."
        }
      },
      {
        "id": "duro",
        "short": "duro",
        "chapter": "problem",
        "title": "DoNotSchedule",
        "body": [
          "Com <code>whenUnsatisfiable: DoNotSchedule</code>, o Pod não é agendado se violar o limite. Com <code>ScheduleAnyway</code>, ele é agendado mesmo desequilibrado.",
          "Regra dura em cluster de duas zonas com três réplicas deixa um Pod <code>Pending</code> para sempre."
        ],
        "changes": ["! Pod pendente por simetria"],
        "sources": [
          { "label": "Topology spread", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/" }
        ],
        "metrics": { "nodes": 2, "pods": 3, "zones": 2 },
        "scene": {
          "visible": ["z1", "z2", "p1", "p2", "p3"],
          "links": ["z1-p1", "z2-p2", "z1-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "new" },
          "alt": "A terceira réplica não cabe sem violar o limite de desequilíbrio."
        }
      },
      {
        "id": "combinar",
        "short": "combinar",
        "chapter": "technique",
        "title": "Combinar com afinidade",
        "body": [
          "Espalhamento escolhe o equilíbrio, afinidade escolhe o conjunto de nós. Juntos, dizem \"espalhe, mas só entre nós com GPU\".",
          "<code>nodeAffinityPolicy</code> e <code>nodeTaintsPolicy</code> decidem se nós fora do conjunto contam no cálculo."
        ],
        "changes": ["+ políticas combinadas"],
        "sources": [
          { "label": "Topology spread", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/" }
        ],
        "metrics": { "nodes": 3, "pods": 3, "zones": 3 },
        "scene": {
          "visible": ["dep", "z1", "z2", "z3", "p1", "p2"],
          "links": ["dep-z1", "dep-z2", "z1-p1", "z2-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O espalhamento considera só os nós elegíveis pela afinidade."
        }
      },
      {
        "id": "limite",
        "short": "limite",
        "chapter": "insight",
        "title": "O que ele não resolve",
        "body": [
          "Espalhamento não cria capacidade. Se a zona não tem nó com espaço, a réplica não vai para lá.",
          "Também não protege contra erro de configuração que derruba as três réplicas ao mesmo tempo. Isso é rollout e orçamento."
        ],
        "changes": ["+ limite do espalhamento"],
        "sources": [
          { "label": "Topology spread", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/" }
        ],
        "metrics": { "nodes": 3, "pods": 2, "zones": 3 },
        "scene": {
          "visible": ["z1", "z2", "z3", "p1"],
          "links": ["z1-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "Sem nó disponível na zona, a réplica não é criada lá."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Topology spread limita o desequilíbrio entre domínios definidos por rótulo. O domínio pode ser zona ou nó.",
          "Regra dura protege a simetria e pode deixar Pod pendente. Combine com afinidade para escolher onde espalhar."
        ],
        "changes": ["+ espalhamento entendido"],
        "sources": [
          { "label": "Topology spread", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/" }
        ],
        "metrics": { "nodes": 3, "pods": 3, "zones": 3 },
        "scene": {
          "visible": ["dep", "z1", "z2", "z3", "p1", "p2", "p3"],
          "links": ["dep-z1", "dep-z2", "dep-z3", "z1-p1", "z2-p2", "z3-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "A cena final: uma réplica em cada zona."
        }
      }
    ]
  },

  "priority": {
    "id": "priority",
    "title": "Prioridade e preempção",
    "summary": "O que acontece quando não cabe todo mundo: quem entra primeiro, quem sai e o estrago de usar prioridade alta em tudo.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["pods", "priorities", "preemptions"],
    "legend": [
      { "id": "high", "label": "Prioridade alta", "color": "var(--rust)" },
      { "id": "low", "label": "Prioridade baixa", "color": "var(--green)" },
      { "id": "node", "label": "Nó", "color": "var(--sand)" }
    ],
    "goals": [
      { "text": "Como a fila de agendamento funciona", "step": 1 },
      { "text": "O que a preempção faz", "step": 3 },
      { "text": "Por que preempção não é garantia", "step": 4 },
      { "text": "O risco de prioridade em tudo", "step": 6 }
    ],
    "world": {
      "node": { "type": "node", "x": 0, "y": -4, "label": "nó cheio", "tone": "sand" },
      "h1": { "type": "pod", "x": -4, "y": 2, "label": "crítico", "tone": "rust" },
      "l1": { "type": "pod", "x": 0, "y": 2, "label": "batch", "tone": "green" },
      "l2": { "type": "pod", "x": 4, "y": 2, "label": "batch", "tone": "green" }
    },
    "links": {
      "node-h1": { "from": "node", "to": "h1", "label": "", "style": "solid" },
      "node-l1": { "from": "node", "to": "l1", "label": "", "style": "solid" },
      "node-l2": { "from": "node", "to": "l2", "label": "expulso", "style": "dashed" }
    },
    "steps": [
      {
        "id": "fila",
        "short": "fila",
        "chapter": "setup",
        "title": "A fila tem ordem",
        "body": [
          "O scheduler mantém uma fila de Pods que ainda não têm nó. Ela é ordenada por prioridade: maior primeiro.",
          "Prioridade vem de uma <code>PriorityClass</code>, referenciada pelo nome no Pod. Sem classe, a prioridade é zero."
        ],
        "changes": ["+ prioridade definida"],
        "sources": [
          { "label": "Prioridade e preempção", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" }
        ],
        "metrics": { "pods": 3, "priorities": 1, "preemptions": 0 },
        "scene": {
          "visible": ["node", "h1", "l1", "l2"],
          "links": ["node-h1", "node-l1", "node-l2"],
          "flows": [],
          "status": { "h1": "ready", "l1": "ready", "l2": "ready" },
          "alt": "Os três Pods estão no mesmo nó, com prioridades diferentes."
        }
      },
      {
        "id": "cheio",
        "short": "cheio",
        "chapter": "problem",
        "title": "O nó enche",
        "body": [
          "Um Pod de prioridade alta chega e não há recurso. Sem preempção, ele ficaria <code>Pending</code> mesmo sendo crítico.",
          "Com preempção, o scheduler procura Pods de prioridade menor no nó e os remove para abrir espaço."
        ],
        "changes": ["! Pod crítico sem espaço"],
        "sources": [
          { "label": "Prioridade e preempção", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" }
        ],
        "metrics": { "pods": 3, "priorities": 2, "preemptions": 0 },
        "scene": {
          "visible": ["node", "h1", "l1", "l2"],
          "links": ["node-h1", "node-l1", "node-l2"],
          "flows": [],
          "status": { "h1": "new", "l1": "ready", "l2": "ready" },
          "alt": "O Pod crítico espera enquanto o nó está ocupado."
        }
      },
      {
        "id": "preempcao",
        "short": "preempcao",
        "chapter": "technique",
        "title": "Quem sai",
        "body": [
          "O scheduler escolhe o conjunto de Pods de menor prioridade que abre espaço suficiente, e os marca para remoção.",
          "Eles são encerrados com o grace period normal. Se estiverem com <code>terminationGracePeriodSeconds</code> alto, demoram."
        ],
        "changes": ["+ preempção executada"],
        "sources": [
          { "label": "Prioridade e preempção", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" }
        ],
        "metrics": { "pods": 3, "priorities": 2, "preemptions": 1 },
        "scene": {
          "visible": ["node", "h1", "l1"],
          "links": ["node-h1", "node-l1"],
          "flows": [],
          "status": { "h1": "ready", "l1": "ready", "l2": "crashed" },
          "alt": "O Pod de menor prioridade é removido para abrir espaço."
        }
      },
      {
        "id": "volta",
        "short": "volta",
        "chapter": "insight",
        "title": "O despejado volta",
        "body": [
          "O Pod removido é recriado pelo controlador e volta para a fila. Se não houver espaço, fica <code>Pending</code>.",
          "Preempção não garante que o crítico rode: só tenta. E cria um ciclo de expulsão se as prioridades competirem."
        ],
        "changes": ["+ ciclo de expulsão"],
        "sources": [
          { "label": "Prioridade e preempção", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" }
        ],
        "metrics": { "pods": 3, "priorities": 2, "preemptions": 2 },
        "scene": {
          "visible": ["node", "h1", "l1", "l2"],
          "links": ["node-h1", "node-l1", "node-l2"],
          "flows": [],
          "status": { "h1": "ready", "l1": "new", "l2": "new" },
          "alt": "O Pod expulso volta para a fila e disputa espaço de novo."
        }
      },
      {
        "id": "sistema",
        "short": "sistema",
        "chapter": "technique",
        "title": "As classes do sistema",
        "body": [
          "<code>system-cluster-critical</code> e <code>system-node-critical</code> são reservadas para componentes do cluster e têm prioridade altíssima.",
          "Isso explica por que kube-proxy e CNI continuam rodando quando o nó está cheio. Não é sorte, é prioridade."
        ],
        "changes": ["+ classes de sistema"],
        "sources": [
          { "label": "Prioridade e preempção", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" }
        ],
        "metrics": { "pods": 3, "priorities": 3, "preemptions": 1 },
        "scene": {
          "visible": ["node", "h1", "l1"],
          "links": ["node-h1", "node-l1"],
          "flows": [],
          "status": { "h1": "ready", "l1": "ready" },
          "alt": "Os componentes de sistema têm prioridade reservada."
        }
      },
      {
        "id": "risco",
        "short": "risco",
        "chapter": "problem",
        "title": "Prioridade em tudo",
        "body": [
          "Se todo time coloca prioridade alta no seu Pod, ninguém tem prioridade alta. A ordenação vira ruído e a preempção vira loteria.",
          "Prioridade é um contrato de negócio: poucas classes, com significado claro e revisão."
        ],
        "changes": ["! prioridades inflacionadas"],
        "sources": [
          { "label": "Prioridade e preempção", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" }
        ],
        "metrics": { "pods": 3, "priorities": 1, "preemptions": 0 },
        "scene": {
          "visible": ["node", "h1", "l1", "l2"],
          "links": ["node-h1", "node-l1", "node-l2"],
          "flows": [],
          "status": { "h1": "ready", "l1": "ready", "l2": "ready" },
          "alt": "Todos com a mesma prioridade e o scheduler sem critério."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Prioridade ordena a fila; preempção abre espaço removendo Pods de prioridade menor. Nenhuma das duas cria capacidade.",
          "Classes poucas e com sentido. Prioridade alta em tudo é o mesmo que prioridade nenhuma."
        ],
        "changes": ["+ prioridade entendida"],
        "sources": [
          { "label": "Prioridade e preempção", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" }
        ],
        "metrics": { "pods": 3, "priorities": 2, "preemptions": 1 },
        "scene": {
          "visible": ["node", "h1", "l1", "l2"],
          "links": ["node-h1", "node-l1", "node-l2"],
          "flows": [],
          "status": { "h1": "ready", "l1": "ready", "l2": "new" },
          "alt": "A cena final: o crítico rodando e o batch esperando."
        }
      }
    ]
  },

  "node-pressure": {
    "id": "node-pressure",
    "title": "Pressão de nó e despejo",
    "summary": "O que o kubelet faz quando memória ou disco acabam, quem é despejado primeiro e por que o nó nunca fica em silêncio.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["nodes", "pods", "evictions"],
    "legend": [
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "kubelet", "label": "kubelet", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que dispara a pressão", "step": 1 },
      { "text": "Quem é despejado primeiro", "step": 3 },
      { "text": "Como o nó avisa", "step": 4 },
      { "text": "O que evita o despejo", "step": 5 }
    ],
    "world": {
      "node": { "type": "node", "x": 0, "y": -4, "label": "nó", "tone": "sand" },
      "kubelet": { "type": "node", "x": -5, "y": -4, "label": "kubelet", "tone": "violet" },
      "p1": { "type": "pod", "x": -4, "y": 2, "label": "BestEffort", "tone": "green" },
      "p2": { "type": "pod", "x": 0, "y": 2, "label": "Burstable", "tone": "sand" },
      "p3": { "type": "pod", "x": 4, "y": 2, "label": "Guaranteed", "tone": "violet" }
    },
    "links": {
      "kubelet-node": { "from": "kubelet", "to": "node", "label": "monitora", "style": "solid" },
      "node-p1": { "from": "node", "to": "p1", "label": "despeja", "style": "dashed" },
      "node-p2": { "from": "node", "to": "p2", "label": "", "style": "solid" },
      "node-p3": { "from": "node", "to": "p3", "label": "", "style": "solid" }
    },
    "steps": [
      {
        "id": "sinais",
        "short": "sinais",
        "chapter": "setup",
        "title": "O que aperta primeiro",
        "body": [
          "O kubelet monitora memória, disco, inodes e imagem. Quando um desses passa do limite, o nó entra em condição de pressão.",
          "A condição aparece em <code>node.status.conditions</code> e muda o comportamento do agendamento imediatamente."
        ],
        "changes": ["+ pressão detectada"],
        "sources": [
          { "label": "Despejo por pressão", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" }
        ],
        "metrics": { "nodes": 1, "pods": 3, "evictions": 0 },
        "scene": {
          "visible": ["kubelet", "node", "p1", "p2", "p3"],
          "links": ["kubelet-node", "node-p1", "node-p2", "node-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "O kubelet acompanha o consumo do nó o tempo todo."
        }
      },
      {
        "id": "condicao",
        "short": "condicao",
        "chapter": "technique",
        "title": "A condição muda o nó",
        "body": [
          "Com <code>MemoryPressure</code>, o nó recebe um taint automático e para de receber Pods novos que não o tolerem.",
          "É por isso que um nó sob pressão fica isolado antes de começar a matar. O cluster tenta parar de piorar."
        ],
        "changes": ["+ nó isolado por taint"],
        "sources": [
          { "label": "Despejo por pressão", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" }
        ],
        "metrics": { "nodes": 1, "pods": 3, "evictions": 0 },
        "scene": {
          "visible": ["kubelet", "node", "p2", "p3"],
          "links": ["kubelet-node", "node-p2", "node-p3"],
          "flows": [],
          "status": { "node": "crashed", "p2": "ready", "p3": "ready" },
          "alt": "O nó sob pressão deixa de aceitar Pods novos."
        }
      },
      {
        "id": "ordem",
        "short": "ordem",
        "chapter": "technique",
        "title": "Quem sai primeiro",
        "body": [
          "O despejo começa pelos Pods que menos usam o recurso crítico: BestEffort primeiro, depois Burstable acima do request, e Guaranteed por último.",
          "O request é a linha de corte. Quem está dentro do que pediu tem mais chance de ficar."
        ],
        "changes": ["+ ordem de despejo"],
        "sources": [
          { "label": "Despejo por pressão", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" }
        ],
        "metrics": { "nodes": 1, "pods": 3, "evictions": 1 },
        "scene": {
          "visible": ["node", "p1", "p2", "p3"],
          "links": ["node-p1", "node-p2", "node-p3"],
          "flows": [],
          "status": { "p1": "crashed", "p2": "ready", "p3": "ready" },
          "alt": "O Pod BestEffort é o primeiro a ser despejado."
        }
      },
      {
        "id": "evento",
        "short": "evento",
        "chapter": "insight",
        "title": "O nó avisa",
        "body": [
          "Despejo gera evento no Pod e no nó, com motivo <code>Evicted</code> e a mensagem do recurso que faltou.",
          "O Pod despejado não é apagado: fica com status <code>Failed</code> e mensagem. É a evidência que sobra para investigar."
        ],
        "changes": ["+ evento registrado"],
        "sources": [
          { "label": "Despejo por pressão", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" }
        ],
        "metrics": { "nodes": 1, "pods": 3, "evictions": 2 },
        "scene": {
          "visible": ["node", "p1", "p2"],
          "links": ["node-p1", "node-p2"],
          "flows": [],
          "status": { "p1": "crashed", "p2": "ready" },
          "alt": "O Pod despejado mantém o motivo no status."
        }
      },
      {
        "id": "evitar",
        "short": "evitar",
        "chapter": "solution",
        "title": "O que reduz o risco",
        "body": [
          "Declarar request realista, limitar o que pode crescer sem controle e reservar recurso para o sistema (<code>system-reserved</code> e <code>kube-reserved</code>).",
          "Também ajuda usar Guaranteed no que é crítico: sem folga para estourar, o kernel não escolhe aquele Pod."
        ],
        "changes": ["+ risco reduzido"],
        "sources": [
          { "label": "Despejo por pressão", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" }
        ],
        "metrics": { "nodes": 1, "pods": 3, "evictions": 0 },
        "scene": {
          "visible": ["node", "p2", "p3"],
          "links": ["node-p2", "node-p3"],
          "flows": [],
          "status": { "p2": "ready", "p3": "ready" },
          "alt": "Com requests realistas, o nó não chega ao ponto de despejar."
        }
      },
      {
        "id": "nao-e-caos",
        "short": "nao-e-caos",
        "chapter": "insight",
        "title": "Não é aleatório",
        "body": [
          "O despejo segue ordem por classe de QoS, uso acima do request e prioridade do Pod. É política, não sorte.",
          "Mas ele não é instantâneo: entre o limite ser cruzado e o Pod sair, o nó pode ficar lento. Latência é o primeiro sintoma."
        ],
        "changes": ["+ ordem compreendida"],
        "sources": [
          { "label": "Despejo por pressão", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" }
        ],
        "metrics": { "nodes": 1, "pods": 3, "evictions": 1 },
        "scene": {
          "visible": ["kubelet", "node", "p2", "p3"],
          "links": ["kubelet-node", "node-p2", "node-p3"],
          "flows": [],
          "status": { "p2": "ready", "p3": "ready" },
          "alt": "O despejo segue a classe de QoS e a prioridade do Pod."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Pressão de nó isola o nó por taint e despeja Pods em ordem: BestEffort, Burstable acima do request, Guaranteed por último.",
          "O evento <code>Evicted</code> é a evidência. Request realista e reserva de sistema reduzem o risco."
        ],
        "changes": ["+ pressão entendida"],
        "sources": [
          { "label": "Despejo por pressão", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" }
        ],
        "metrics": { "nodes": 1, "pods": 3, "evictions": 1 },
        "scene": {
          "visible": ["kubelet", "node", "p1", "p2", "p3"],
          "links": ["kubelet-node", "node-p1", "node-p2", "node-p3"],
          "flows": [],
          "status": { "p1": "crashed", "p2": "ready", "p3": "ready" },
          "alt": "A cena final: o nó sob pressão e o Pod despejado."
        }
      }
    ]
  },

  "dra": {
    "id": "dra",
    "title": "DRA: recursos além de CPU",
    "summary": "Como pedir GPU, FPGA ou dispositivo especializado sem contar número inteiro no request, e o que muda no agendamento.",
    "minutes": 9,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["claims", "devices", "nodes"],
    "legend": [
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "claim", "label": "Claim", "color": "var(--sand)" },
      { "id": "driver", "label": "Driver DRA", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "O limite do request inteiro", "step": 1 },
      { "text": "O que é um ResourceClaim", "step": 2 },
      { "text": "Quem aloca o dispositivo", "step": 3 },
      { "text": "O que acontece quando não há dispositivo", "step": 5 }
    ],
    "world": {
      "pod": { "type": "pod", "x": -5, "y": 2, "label": "treino", "tone": "green" },
      "claim": { "type": "node", "x": -1, "y": 0, "label": "claim", "tone": "sand" },
      "driver": { "type": "ring", "x": 3, "y": -3, "label": "driver", "tone": "violet" },
      "gpu": { "type": "db", "x": 5, "y": 3, "label": "GPU", "tone": "green" }
    },
    "links": {
      "pod-claim": { "from": "pod", "to": "claim", "label": "usa", "style": "solid" },
      "claim-driver": { "from": "claim", "to": "driver", "label": "pede", "style": "solid" },
      "driver-gpu": { "from": "driver", "to": "gpu", "label": "aloca", "style": "solid" }
    },
    "steps": [
      {
        "id": "limite",
        "short": "limite",
        "chapter": "setup",
        "title": "O request inteiro não descreve tudo",
        "body": [
          "<code>nvidia.com/gpu: 1</code> diz a quantidade e nada mais: nem modelo, nem memória, nem se pode compartilhar.",
          "Para recurso com atributos, o Kubernetes ganhou a Dynamic Resource Allocation, com objetos próprios."
        ],
        "changes": ["+ limite do request reconhecido"],
        "sources": [
          { "label": "DRA", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/" }
        ],
        "metrics": { "claims": 0, "devices": 1, "nodes": 1 },
        "scene": {
          "visible": ["pod", "gpu"],
          "links": [],
          "flows": [],
          "status": { "gpu": "ready" },
          "alt": "O request inteiro diz só quantos dispositivos o Pod quer."
        }
      },
      {
        "id": "claim",
        "short": "claim",
        "chapter": "technique",
        "title": "O claim descreve o pedido",
        "body": [
          "Um <code>ResourceClaim</code> declara o que você precisa: tipo de dispositivo, atributos mínimos, quantos. É o análogo do PVC para dispositivos.",
          "O Pod referencia o claim pelo nome. O claim é que carrega a descrição, não o Pod."
        ],
        "changes": ["+ ResourceClaim criado"],
        "sources": [
          { "label": "DRA", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/" }
        ],
        "metrics": { "claims": 1, "devices": 1, "nodes": 1 },
        "scene": {
          "visible": ["pod", "claim", "gpu"],
          "links": ["pod-claim"],
          "flows": [],
          "status": { "claim": "new" },
          "alt": "O Pod referencia um claim que descreve o dispositivo."
        }
      },
      {
        "id": "driver",
        "short": "driver",
        "chapter": "technique",
        "title": "O driver aloca",
        "body": [
          "Um driver DRA roda no cluster, publica os dispositivos disponíveis em <code>ResourceSlice</code> e atende os claims.",
          "O scheduler consulta esses objetos para saber onde há dispositivo livre, em vez de contar número em cada nó."
        ],
        "changes": ["+ driver publicando dispositivos"],
        "sources": [
          { "label": "DRA", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/" }
        ],
        "metrics": { "claims": 1, "devices": 2, "nodes": 2 },
        "scene": {
          "visible": ["claim", "driver", "gpu"],
          "links": ["claim-driver", "driver-gpu"],
          "flows": [{ "link": "driver-gpu", "kind": "write", "rate": 0.4 }],
          "status": { "claim": "ready", "gpu": "ready" },
          "alt": "O driver reserva o dispositivo e reporta a alocação."
        }
      },
      {
        "id": "compartilhar",
        "short": "compartilhar",
        "chapter": "technique",
        "title": "Compartilhar com política",
        "body": [
          "Um dispositivo pode ser exclusivo, compartilhado entre Pods ou dividido em partes, dependendo do que o driver suporta.",
          "Isso é o que o request inteiro nunca conseguiu expressar: GPU dividida entre duas cargas pequenas, por exemplo."
        ],
        "changes": ["+ compartilhamento declarado"],
        "sources": [
          { "label": "DRA", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/" }
        ],
        "metrics": { "claims": 2, "devices": 1, "nodes": 1 },
        "scene": {
          "visible": ["pod", "claim", "driver", "gpu"],
          "links": ["pod-claim", "claim-driver", "driver-gpu"],
          "flows": [],
          "status": { "claim": "ready", "gpu": "ready" },
          "alt": "Dois claims apontam para o mesmo dispositivo com política de divisão."
        }
      },
      {
        "id": "sem-device",
        "short": "sem-device",
        "chapter": "problem",
        "title": "Sem dispositivo, sem Pod",
        "body": [
          "Se nenhum nó tem o dispositivo pedido, o Pod fica <code>Pending</code> e o evento aponta o claim não alocado.",
          "O erro aparece no claim, não no Pod. Olhar só o Pod leva a concluir que o problema é de imagem ou de nó."
        ],
        "changes": ["! claim não alocado"],
        "sources": [
          { "label": "DRA", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/" }
        ],
        "metrics": { "claims": 1, "devices": 0, "nodes": 2 },
        "scene": {
          "visible": ["pod", "claim"],
          "links": ["pod-claim"],
          "flows": [],
          "status": { "claim": "crashed", "pod": "new" },
          "alt": "O claim não encontra dispositivo e o Pod espera."
        }
      },
      {
        "id": "quando",
        "short": "quando",
        "chapter": "tradeoff",
        "title": "Quando vale a pena",
        "body": [
          "Para GPU, FPGA, NIC especializada e acelerador com atributos, DRA descreve o que você precisa. Para CPU e memória, requests continuam sendo o caminho.",
          "O custo é mais objetos e um driver para operar. Se o dispositivo é simples e exclusivo, o request inteiro ainda resolve."
        ],
        "changes": ["+ critério de uso"],
        "sources": [
          { "label": "DRA", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/" }
        ],
        "metrics": { "claims": 1, "devices": 1, "nodes": 1 },
        "scene": {
          "visible": ["pod", "claim", "driver", "gpu"],
          "links": ["pod-claim", "claim-driver", "driver-gpu"],
          "flows": [],
          "status": { "claim": "ready", "gpu": "ready" },
          "alt": "O caminho completo de um dispositivo alocado por DRA."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "DRA troca contagem por descrição: claim pede atributos, driver aloca, scheduler escolhe o nó com dispositivo livre.",
          "É a evolução do request inteiro para recursos especializados. Para CPU e memória, nada muda."
        ],
        "changes": ["+ DRA entendida"],
        "sources": [
          { "label": "DRA", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/" }
        ],
        "metrics": { "claims": 1, "devices": 1, "nodes": 1 },
        "scene": {
          "visible": ["pod", "claim", "driver", "gpu"],
          "links": ["pod-claim", "claim-driver", "driver-gpu"],
          "flows": [],
          "status": { "claim": "ready", "gpu": "ready" },
          "alt": "A cena final: Pod, claim, driver e o dispositivo."
        }
      }
    ]
  },

  "pending": {
    "id": "pending",
    "title": "O Pod que não agenda",
    "summary": "Um roteiro de diagnóstico para o Pending: ler o evento, separar recurso de seletor e saber quando o problema não é o scheduler.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["pods", "pending", "events"],
    "legend": [
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "sched", "label": "Scheduler", "color": "var(--violet)" },
      { "id": "node", "label": "Nó", "color": "var(--sand)" }
    ],
    "goals": [
      { "text": "O que Pending significa", "step": 1 },
      { "text": "As três famílias de causa", "step": 2 },
      { "text": "Como ler o evento", "step": 3 },
      { "text": "Quando não é o scheduler", "step": 5 }
    ],
    "world": {
      "pod": { "type": "pod", "x": -5, "y": 2, "label": "pendente", "tone": "green" },
      "sched": { "type": "node", "x": 0, "y": -3, "label": "scheduler", "tone": "violet" },
      "n1": { "type": "node", "x": 3, "y": 1, "label": "nó cheio", "tone": "sand" },
      "n2": { "type": "node", "x": 5, "y": 4, "label": "nó marcado", "tone": "rust" }
    },
    "links": {
      "pod-sched": { "from": "pod", "to": "sched", "label": "pede nó", "style": "solid" },
      "sched-n1": { "from": "sched", "to": "n1", "label": "sem recurso", "style": "dashed" },
      "sched-n2": { "from": "sched", "to": "n2", "label": "taint", "style": "dashed" }
    },
    "steps": [
      {
        "id": "significa",
        "short": "significa",
        "chapter": "setup",
        "title": "Pending é falta de nó",
        "body": [
          "O Pod foi aceito pelo API server, existe no etcd, mas ainda não tem nó atribuído. O kubelet dele nem sabe que o Pod existe.",
          "Por isso não há log de aplicação: o contêiner nunca foi criado."
        ],
        "changes": ["+ Pod sem nó"],
        "sources": [
          { "label": "Agendamento", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/" }
        ],
        "metrics": { "pods": 1, "pending": 1, "events": 0 },
        "scene": {
          "visible": ["pod", "sched"],
          "links": ["pod-sched"],
          "flows": [],
          "status": { "pod": "new" },
          "alt": "O Pod existe e espera uma decisão do scheduler."
        }
      },
      {
        "id": "familias",
        "short": "familias",
        "chapter": "technique",
        "title": "Três famílias de causa",
        "body": [
          "Recurso: não há CPU ou memória suficiente. Seletor: nenhum nó casa com afinidade ou nodeSelector. Marca: todos os nós elegíveis têm taint.",
          "Quase todo Pending cai em uma dessas três. O evento diz qual."
        ],
        "changes": ["+ causas classificadas"],
        "sources": [
          { "label": "Agendamento", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/" }
        ],
        "metrics": { "pods": 1, "pending": 1, "events": 1 },
        "scene": {
          "visible": ["pod", "sched", "n1", "n2"],
          "links": ["pod-sched", "sched-n1", "sched-n2"],
          "flows": [],
          "status": { "n1": "ready", "n2": "new" },
          "alt": "O scheduler testa cada nó e descarta por motivo diferente."
        }
      },
      {
        "id": "evento",
        "short": "evento",
        "chapter": "technique",
        "title": "O evento lista os nós",
        "body": [
          "<code>FailedScheduling</code> traz a mensagem agregada: <code>0/5 nodes are available: 3 Insufficient memory, 2 node(s) had untolerated taint</code>.",
          "É um resumo por motivo. Ler essa linha economiza meia hora de investigação."
        ],
        "changes": ["+ evento lido"],
        "sources": [
          { "label": "Depurar Pods", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" }
        ],
        "metrics": { "pods": 1, "pending": 1, "events": 2 },
        "scene": {
          "visible": ["pod", "sched", "n1", "n2"],
          "links": ["pod-sched", "sched-n1", "sched-n2"],
          "flows": [],
          "status": { "pod": "new" },
          "alt": "O evento agrega o motivo de recusa de cada nó."
        }
      },
      {
        "id": "recurso",
        "short": "recurso",
        "chapter": "problem",
        "title": "Recurso: o nó não cabe",
        "body": [
          "Request maior do que qualquer nó livre mantém o Pod pendente mesmo com cluster ocioso em média. O scheduler olha nó por nó.",
          "A saída é reduzir request, adicionar nó ou permitir que o autoscaler cresça o grupo."
        ],
        "changes": ["! request maior que o nó"],
        "sources": [
          { "label": "Agendamento", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/" }
        ],
        "metrics": { "pods": 1, "pending": 1, "events": 2 },
        "scene": {
          "visible": ["pod", "sched", "n1"],
          "links": ["pod-sched", "sched-n1"],
          "flows": [],
          "status": { "n1": "crashed", "pod": "new" },
          "alt": "Nenhum nó tem espaço para o request declarado."
        }
      },
      {
        "id": "nao-scheduler",
        "short": "nao-scheduler",
        "chapter": "insight",
        "title": "Quando não é o scheduler",
        "body": [
          "Pod em <code>ContainerCreating</code> já tem nó: o problema é volume, imagem ou rede. Pod em <code>Pending</code> com nó atribuído é outra coisa, como volume que não vincula.",
          "Separar \"tem nó?\" de \"tem contêiner?\" divide o diagnóstico em dois caminhos bem diferentes."
        ],
        "changes": ["+ diagnóstico separado"],
        "sources": [
          { "label": "Depurar Pods", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" }
        ],
        "metrics": { "pods": 2, "pending": 1, "events": 3 },
        "scene": {
          "visible": ["pod", "sched", "n1"],
          "links": ["pod-sched", "sched-n1"],
          "flows": [],
          "status": { "pod": "new", "n1": "ready" },
          "alt": "O Pod tem nó, mas o contêiner não sobe por outro motivo."
        }
      },
      {
        "id": "resolver",
        "short": "resolver",
        "chapter": "solution",
        "title": "A ordem que funciona",
        "body": [
          "Ver o evento, classificar em recurso, seletor ou marca, e corrigir a causa. Reiniciar o Pod não muda nada: ele é recriado igual.",
          "Se for marca, decidir se o Pod deve tolerar ou se o nó deve perder o taint. São decisões diferentes, com donos diferentes."
        ],
        "changes": ["+ causa corrigida"],
        "sources": [
          { "label": "Agendamento", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/" }
        ],
        "metrics": { "pods": 1, "pending": 0, "events": 3 },
        "scene": {
          "visible": ["pod", "sched", "n1"],
          "links": ["pod-sched", "sched-n1"],
          "flows": [],
          "status": { "pod": "ready", "n1": "ready" },
          "alt": "Corrigida a causa, o Pod finalmente recebe um nó."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Pending é ausência de nó. O evento <code>FailedScheduling</code> diz se é recurso, seletor ou taint.",
          "Se o Pod já tem nó, o problema é outro. Reiniciar não resolve causa de agendamento."
        ],
        "changes": ["+ diagnóstico entendido"],
        "sources": [
          { "label": "Depurar Pods", "url": "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" }
        ],
        "metrics": { "pods": 1, "pending": 0, "events": 2 },
        "scene": {
          "visible": ["pod", "sched", "n1", "n2"],
          "links": ["pod-sched", "sched-n1"],
          "flows": [],
          "status": { "pod": "ready", "n1": "ready" },
          "alt": "A cena final: Pod agendado depois de corrigir a causa."
        }
      }
    ]
  }
});
