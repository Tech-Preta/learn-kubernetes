window.LESSONS = Object.assign(window.LESSONS || {}, {
  "nodes": {
    "id": "nodes",
    "title": "O nó: a máquina que entra no cluster",
    "summary": "O que é um nó, o que ele declara, como um Pod chega nele e o que acontece quando ele sai do ar.",
    "minutes": 10,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["nodes", "pods", "conditions"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que faz uma máquina virar nó", "step": 1 },
      { "text": "A diferença entre capacidade e alocável", "step": 2 },
      { "text": "O que a condição Ready significa", "step": 3 },
      { "text": "Por que nó e Pod não são a mesma coisa", "step": 5 },
      { "text": "O que muda quando o nó fica NotReady", "step": 6 }
    ],
    "world": {
      "api": { "type": "node", "x": -7, "y": -4, "label": "API server", "tone": "violet" },
      "n1": { "type": "node", "x": -4, "y": 2, "label": "nó 1", "tone": "sand" },
      "n2": { "type": "node", "x": 2, "y": 2, "label": "nó 2", "tone": "sand" },
      "p1": { "type": "pod", "x": -4, "y": 2, "z": 0.85, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 2, "y": 2, "z": 0.85, "label": "", "tone": "green" }
    },
    "links": {
      "api-n1": { "from": "api", "to": "n1", "label": "heartbeat", "style": "dashed" },
      "api-n2": { "from": "api", "to": "n2", "label": "heartbeat", "style": "dashed" },
      "n1-p1": { "from": "n1", "to": "p1", "label": "", "style": "dashed" },
      "n2-p2": { "from": "n2", "to": "p2", "label": "", "style": "dashed" }
    },
    "steps": [
      {
        "id": "registro",
        "short": "registro",
        "chapter": "setup",
        "title": "Uma máquina vira nó",
        "body": [
          "Uma máquina só entra no cluster quando um kubelet roda nela e se registra no API server. O objeto <code>Node</code> nasce desse registro.",
          "A partir daí o cluster sabe que ela existe, quanto tem e se está saudável."
        ],
        "changes": ["+ objeto Node criado"],
        "sources": [
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "nodes": 1, "pods": 0, "conditions": 1 },
        "scene": {
          "visible": ["api", "n1"],
          "links": ["api-n1"],
          "flows": [{ "link": "api-n1", "kind": "request", "rate": 0.4 }],
          "status": { "n1": "ready" },
          "alt": "O kubelet do nó 1 se registra no API server e cria o objeto Node."
        }
      },
      {
        "id": "capacidade",
        "short": "capacidade",
        "chapter": "technique",
        "title": "Capacidade e alocável",
        "body": [
          "O nó publica dois números: <code>capacity</code>, o total da máquina, e <code>allocatable</code>, o que sobra para Pods depois de reservar o sistema.",
          "O scheduler só olha o alocável. Uma máquina de 8 GB pode oferecer bem menos que 8 GB aos Pods."
        ],
        "changes": ["+ capacidade e alocável publicados"],
        "sources": [
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "nodes": 1, "pods": 0, "conditions": 1 },
        "scene": {
          "visible": ["api", "n1"],
          "links": ["api-n1"],
          "flows": [],
          "alt": "O nó informa ao API server o total da máquina e o que sobra para os Pods."
        }
      },
      {
        "id": "primeiro-pod",
        "short": "primeiro-pod",
        "chapter": "technique",
        "title": "O primeiro Pod",
        "body": [
          "O scheduler escolhe o nó e grava o vínculo. O kubelet daquele nó vê o Pod na watch e começa a executá-lo.",
          "O Pod passa a existir naquele nó, não no cluster como um todo. Se o nó sai, o Pod sai com ele."
        ],
        "changes": ["+ Pod agendado no nó 1"],
        "sources": [
          { "label": "Ciclo do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" },
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "nodes": 1, "pods": 1, "conditions": 1 },
        "scene": {
          "visible": ["api", "n1", "p1"],
          "links": ["api-n1", "n1-p1"],
          "flows": [],
          "status": { "n1": "ready", "p1": "ready" },
          "alt": "O Pod foi vinculado ao nó 1 e o kubelet local o executa."
        }
      },
      {
        "id": "enderecos",
        "short": "enderecos",
        "chapter": "technique",
        "title": "Endereço e rótulos",
        "body": [
          "Cada nó tem um endereço interno e, quase sempre, um externo. O interno é o que os outros nós e o control plane usam.",
          "Os rótulos do nó, como zona e tipo de máquina, são o que permite pedir ao scheduler para escolher onde um Pod cai."
        ],
        "changes": ["+ segundo nó no cluster"],
        "sources": [
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "nodes": 2, "pods": 2, "conditions": 2 },
        "scene": {
          "visible": ["api", "n1", "n2", "p1", "p2"],
          "links": ["api-n1", "api-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "status": { "n1": "ready", "n2": "ready", "p1": "ready", "p2": "ready" },
          "alt": "Dois nós registrados, cada um com seu Pod e seu endereço."
        }
      },
      {
        "id": "nao-e-o-pod",
        "short": "nao-e-o-pod",
        "chapter": "insight",
        "title": "Nó não é Pod",
        "body": [
          "O nó é a máquina; o Pod é a menor unidade que o cluster agenda. Um nó roda muitos Pods e não pertence a nenhum deles.",
          "É por isso que apagar um nó não apaga a intenção: o controlador recria os Pods em outro lugar, se houver outro lugar."
        ],
        "changes": ["+ fronteira entre máquina e carga"],
        "sources": [
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "nodes": 2, "pods": 2, "conditions": 2 },
        "scene": {
          "visible": ["api", "n1", "n2", "p1", "p2"],
          "links": ["api-n1", "api-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "status": { "n1": "ready", "n2": "ready", "p1": "ready", "p2": "ready" },
          "alt": "Dois nós com dois Pods: a máquina hospeda, o Pod é a carga."
        }
      },
      {
        "id": "notready",
        "short": "notready",
        "chapter": "problem",
        "title": "O nó fica NotReady",
        "body": [
          "O kubelet reporta de tempos em tempos. Se ele para de reportar, o controlador de nó marca a condição <code>Ready</code> como falsa.",
          "Os Pods não são removidos na hora: o cluster espera alguns minutos antes de considerar o nó perdido. Nesse intervalo, ninguém sabe se eles estão vivos."
        ],
        "changes": ["! nó 1 sem heartbeat"],
        "sources": [
          { "label": "Status do nó", "url": "https://kubernetes.io/docs/reference/node/node-status/" }
        ],
        "metrics": { "nodes": 2, "pods": 1, "conditions": 1 },
        "scene": {
          "visible": ["api", "n1", "n2", "p2"],
          "links": ["api-n2", "n2-p2"],
          "flows": [],
          "status": { "n1": "crashed", "n2": "ready", "p2": "ready" },
          "alt": "O nó 1 parou de reportar e está NotReady; o nó 2 segue saudável."
        }
      },
      {
        "id": "cordon",
        "short": "cordon",
        "chapter": "technique",
        "title": "Tirar o nó de circulação",
        "body": [
          "Antes de uma manutenção, <code>kubectl cordon</code> marca o nó como não agendável. Nada novo cai nele; o que já roda continua.",
          "<code>kubectl drain</code> vai além: despeja os Pods, respeitando os que não podem sair sozinhos."
        ],
        "changes": ["+ nó 1 isolado para manutenção"],
        "sources": [
          { "label": "Taints e tolerations", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" }
        ],
        "metrics": { "nodes": 2, "pods": 1, "conditions": 1 },
        "scene": {
          "visible": ["api", "n1", "n2", "p2"],
          "links": ["api-n1", "api-n2", "n2-p2"],
          "flows": [],
          "status": { "n1": "new", "n2": "ready", "p2": "ready" },
          "alt": "O nó 1 recebe a marca de não agendável e os Pods ficam no nó 2."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O nó é a máquina registrada por um kubelet: publica capacidade, alocável, endereço, rótulos e condições.",
          "Pod é carga, nó é onde a carga roda. Quando o nó sai, o cluster espera, marca NotReady e reagenda o que puder."
        ],
        "changes": ["+ papel do nó entendido"],
        "sources": [
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "nodes": 2, "pods": 2, "conditions": 2 },
        "scene": {
          "visible": ["api", "n1", "n2", "p1", "p2"],
          "links": ["api-n1", "api-n2", "n1-p1", "n2-p2"],
          "flows": [],
          "status": { "n1": "ready", "n2": "ready", "p1": "ready", "p2": "ready" },
          "alt": "A cena final: dois nós saudáveis, cada um com seu Pod."
        }
      }
    ]
  },

  "kubelet": {
    "id": "kubelet",
    "title": "O kubelet: quem executa",
    "summary": "O agente de cada nó: observa o Pod, pede o contêiner ao runtime, mantém rodando e reporta de volta.",
    "minutes": 10,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["pods", "containers", "probes"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "kubelet", "label": "kubelet", "color": "var(--violet2)" },
      { "id": "runtime", "label": "Runtime", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que o kubelet observa e o que executa", "step": 1 },
      { "text": "Quem cria o contêiner de verdade", "step": 2 },
      { "text": "O que a sonda mede", "step": 4 },
      { "text": "O que o kubelet reporta", "step": 5 },
      { "text": "Por que o kubelet é autônomo", "step": 6 }
    ],
    "world": {
      "api": { "type": "node", "x": -4, "y": -4, "label": "API server", "tone": "violet" },
      "kubelet": { "type": "node", "x": 0, "y": -1, "label": "kubelet", "tone": "violet" },
      "runtime": { "type": "node", "x": 4, "y": 1, "label": "runtime", "tone": "sand" },
      "pod": { "type": "pod", "x": 0, "y": 3, "label": "Pod", "tone": "green" }
    },
    "links": {
      "api-kubelet": { "from": "api", "to": "kubelet", "label": "watch", "style": "dashed" },
      "kubelet-runtime": { "from": "kubelet", "to": "runtime", "label": "CRI", "style": "solid" },
      "runtime-pod": { "from": "runtime", "to": "pod", "label": "cria", "style": "solid" },
      "kubelet-pod": { "from": "kubelet", "to": "pod", "label": "sonda", "style": "dashed" }
    },
    "steps": [
      {
        "id": "observa",
        "short": "observa",
        "chapter": "setup",
        "title": "O agente de cada nó",
        "body": [
          "Em cada nó roda um kubelet. Ele observa a API e compara os Pods que deveriam existir no nó com os que existem.",
          "A diferença é o trabalho dele: pedir contêineres ao runtime, montar volumes, reportar estado."
        ],
        "changes": ["+ kubelet no nó"],
        "sources": [
          { "label": "kubelet", "url": "https://kubernetes.io/docs/reference/command-line-tools-reference/kubelet/" }
        ],
        "metrics": { "pods": 0, "containers": 0, "probes": 0 },
        "scene": {
          "visible": ["api", "kubelet"],
          "links": ["api-kubelet"],
          "flows": [{ "link": "api-kubelet", "kind": "request", "rate": 0.4 }],
          "alt": "O kubelet observa o API server e o runtime local."
        }
      },
      {
        "id": "runtime",
        "short": "runtime",
        "chapter": "technique",
        "title": "Quem cria o contêiner",
        "body": [
          "O kubelet não cria contêiner: ele descreve o que quer ao runtime do nó, por uma interface padrão chamada CRI.",
          "O runtime baixa a imagem, cria o contêiner e devolve o estado. O kubelet só orquestra."
        ],
        "changes": ["+ runtime cria o contêiner"],
        "sources": [
          { "label": "CRI", "url": "https://kubernetes.io/docs/concepts/architecture/cri/" }
        ],
        "metrics": { "pods": 1, "containers": 1, "probes": 0 },
        "scene": {
          "visible": ["kubelet", "runtime", "pod"],
          "links": ["kubelet-runtime", "runtime-pod"],
          "flows": [{ "link": "kubelet-runtime", "kind": "start", "rate": 0.45 }],
          "status": { "pod": "new" },
          "alt": "O kubelet pede ao runtime, que cria o contêiner do Pod."
        }
      },
      {
        "id": "volume",
        "short": "volume",
        "chapter": "technique",
        "title": "Montar antes de iniciar",
        "body": [
          "Antes de iniciar o contêiner, o kubelet resolve os volumes do Pod: pede ao CSI, monta o sistema de arquivos, deixa pronto.",
          "Se o volume não monta, o Pod fica em <code>ContainerCreating</code>. O erro aparece no evento, não no log da aplicação."
        ],
        "changes": ["+ volume montado no nó"],
        "sources": [
          { "label": "kubelet", "url": "https://kubernetes.io/docs/reference/command-line-tools-reference/kubelet/" },
          { "label": "Plugin de dispositivo", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/device-plugins/" }
        ],
        "metrics": { "pods": 1, "containers": 1, "probes": 0 },
        "scene": {
          "visible": ["kubelet", "runtime", "pod"],
          "links": ["kubelet-runtime", "runtime-pod"],
          "flows": [],
          "status": { "pod": "new" },
          "alt": "O kubelet prepara o volume do Pod antes de mandar o runtime iniciar."
        }
      },
      {
        "id": "sonda",
        "short": "sonda",
        "chapter": "technique",
        "title": "A sonda",
        "body": [
          "A sonda de vivacidade pergunta ao contêiner: você está bem? Se a resposta falhar repetidas vezes, o kubelet reinicia o contêiner.",
          "A sonda não entende a aplicação: ela testa o que você declarou, uma rota HTTP, um comando ou uma porta."
        ],
        "changes": ["+ sonda de vivacidade"],
        "sources": [
          { "label": "Sondas", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }
        ],
        "metrics": { "pods": 1, "containers": 1, "probes": 1 },
        "scene": {
          "visible": ["kubelet", "pod"],
          "links": ["kubelet-pod"],
          "flows": [{ "link": "kubelet-pod", "kind": "ready", "rate": 0.4 }],
          "status": { "pod": "ready" },
          "alt": "O kubelet consulta a sonda do contêiner periodicamente."
        }
      },
      {
        "id": "reporta",
        "short": "reporta",
        "chapter": "technique",
        "title": "O que volta para o cluster",
        "body": [
          "O kubelet reporta o estado de cada Pod e as condições do nó: memória, disco, processo, rede.",
          "É esse relatório que o scheduler e os controladores leem. Sem reportar, o nó parece morto mesmo estando vivo."
        ],
        "changes": ["+ estado reportado"],
        "sources": [
          { "label": "Status do nó", "url": "https://kubernetes.io/docs/reference/node/node-status/" }
        ],
        "metrics": { "pods": 1, "containers": 1, "probes": 1 },
        "scene": {
          "visible": ["api", "kubelet", "pod"],
          "links": ["api-kubelet", "kubelet-pod"],
          "flows": [{ "link": "api-kubelet", "kind": "write", "rate": 0.4 }],
          "status": { "pod": "ready" },
          "alt": "O kubelet grava no API server o estado do Pod e as condições do nó."
        }
      },
      {
        "id": "autonomo",
        "short": "autonomo",
        "chapter": "problem",
        "title": "Autonomia",
        "body": [
          "Se a rede cair e o nó ficar isolado, o kubelet continua rodando os contêineres e reiniciando o que morre.",
          "Ele não cria Pods novos nem recebe ordens: só mantém o que já tem. É por isso que o nó sobrevive a uma queda do control plane."
        ],
        "changes": ["! nó isolado mantém os Pods"],
        "sources": [
          { "label": "Comunicação com o control plane", "url": "https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/" }
        ],
        "metrics": { "pods": 1, "containers": 1, "probes": 1 },
        "scene": {
          "visible": ["kubelet", "pod"],
          "links": ["kubelet-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O kubelet mantém o Pod mesmo sem contato com o control plane."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O kubelet observa a API, prepara volumes, pede contêineres ao runtime, aplica as sondas e reporta o estado.",
          "Ele é autônomo: sem control plane, o nó continua rodando o que já tem."
        ],
        "changes": ["+ papel do kubelet entendido"],
        "sources": [
          { "label": "kubelet", "url": "https://kubernetes.io/docs/reference/command-line-tools-reference/kubelet/" }
        ],
        "metrics": { "pods": 1, "containers": 1, "probes": 1 },
        "scene": {
          "visible": ["kubelet", "pod"],
          "links": ["kubelet-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: kubelet e Pod no nó."
        }
      }
    ]
  },

  "container-runtime": {
    "id": "container-runtime",
    "title": "O runtime: a interface CRI",
    "summary": "O contrato entre o kubelet e quem realmente cria contêiner: imagem, sandbox, cgroups e o que quebra quando o runtime cai.",
    "minutes": 9,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["images", "containers", "pulls"],
    "legend": [
      { "id": "kubelet", "label": "kubelet", "color": "var(--violet2)" },
      { "id": "runtime", "label": "Runtime", "color": "var(--sand)" },
      { "id": "registry", "label": "Registry", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Por que existe uma interface e não uma implementação", "step": 1 },
      { "text": "O caminho da imagem até o contêiner", "step": 2 },
      { "text": "O que é a sandbox do Pod", "step": 3 },
      { "text": "O que acontece quando o runtime cai", "step": 5 }
    ],
    "world": {
      "kubelet": { "type": "node", "x": -5, "y": -3, "label": "kubelet", "tone": "violet" },
      "runtime": { "type": "node", "x": 0, "y": -1, "label": "containerd", "tone": "sand" },
      "registry": { "type": "db", "x": 5, "y": -4, "label": "registry", "tone": "violet" },
      "pod": { "type": "pod", "x": 0, "y": 3, "label": "Pod", "tone": "green" }
    },
    "links": {
      "kubelet-runtime": { "from": "kubelet", "to": "runtime", "label": "CRI", "style": "solid" },
      "runtime-registry": { "from": "runtime", "to": "registry", "label": "pull", "style": "solid" },
      "runtime-pod": { "from": "runtime", "to": "pod", "label": "cria", "style": "solid" }
    },
    "steps": [
      {
        "id": "contrato",
        "short": "contrato",
        "chapter": "setup",
        "title": "Um contrato, vários runtimes",
        "body": [
          "O kubelet não conhece containerd nem CRI-O. Ele fala CRI: um conjunto de chamadas para criar, iniciar, parar e inspecionar.",
          "Por isso dá para trocar o runtime do nó sem mudar uma linha do cluster. O contrato é a fronteira."
        ],
        "changes": ["+ interface CRI no nó"],
        "sources": [
          { "label": "CRI", "url": "https://kubernetes.io/docs/concepts/architecture/cri/" }
        ],
        "metrics": { "images": 0, "containers": 0, "pulls": 0 },
        "scene": {
          "visible": ["kubelet", "runtime"],
          "links": ["kubelet-runtime"],
          "flows": [],
          "alt": "O kubelet fala com o runtime pela interface CRI."
        }
      },
      {
        "id": "pull",
        "short": "pull",
        "chapter": "technique",
        "title": "A imagem vem de fora",
        "body": [
          "O runtime baixa a imagem do registry. A política de pull decide quando: sempre, só se faltar, ou nunca.",
          "É aqui que aparecem os erros mais comuns de nó: credencial do registry, tag inexistente, limite de download."
        ],
        "changes": ["+ imagem baixada"],
        "sources": [
          { "label": "Imagens", "url": "https://kubernetes.io/docs/concepts/containers/images/" }
        ],
        "metrics": { "images": 1, "containers": 0, "pulls": 1 },
        "scene": {
          "visible": ["runtime", "registry"],
          "links": ["runtime-registry"],
          "flows": [{ "link": "runtime-registry", "kind": "request", "rate": 0.45 }],
          "alt": "O runtime puxa a imagem do registry antes de criar o contêiner."
        }
      },
      {
        "id": "sandbox",
        "short": "sandbox",
        "chapter": "technique",
        "title": "A sandbox do Pod",
        "body": [
          "Primeiro o runtime cria a sandbox: a rede e o isolamento compartilhados pelos contêineres do Pod.",
          "Só depois vêm os contêineres. Todos do mesmo Pod dividem a mesma rede, por isso falam por <code>localhost</code>."
        ],
        "changes": ["+ sandbox criada"],
        "sources": [
          { "label": "CRI", "url": "https://kubernetes.io/docs/concepts/architecture/cri/" },
          { "label": "Ciclo do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }
        ],
        "metrics": { "images": 1, "containers": 1, "pulls": 1 },
        "scene": {
          "visible": ["kubelet", "runtime", "pod"],
          "links": ["kubelet-runtime", "runtime-pod"],
          "flows": [],
          "status": { "pod": "new" },
          "alt": "O runtime cria a sandbox de rede do Pod e depois os contêineres."
        }
      },
      {
        "id": "recursos",
        "short": "recursos",
        "chapter": "technique",
        "title": "Limites viram cgroups",
        "body": [
          "O que você declara em <code>requests</code> e <code>limits</code> chega ao runtime como configuração de cgroup no kernel.",
          "O kernel é quem aplica: memória acima do limite vira morte do processo, CPU acima do limite vira espera."
        ],
        "changes": ["+ limites aplicados no kernel"],
        "sources": [
          { "label": "Restrições do kernel", "url": "https://kubernetes.io/docs/concepts/security/linux-kernel-security-constraints/" }
        ],
        "metrics": { "images": 1, "containers": 1, "pulls": 1 },
        "scene": {
          "visible": ["runtime", "pod"],
          "links": ["runtime-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O runtime configura o cgroup do contêiner com os limites declarados."
        }
      },
      {
        "id": "runtime-cai",
        "short": "runtime-cai",
        "chapter": "problem",
        "title": "O runtime cai",
        "body": [
          "Com o runtime fora, o kubelet não cria, não para e não inspeciona nada. Os contêineres que já rodam podem continuar, mas ninguém os governa.",
          "O nó fica NotReady. Sondas param de responder, e o cluster começa a contar o tempo para considerar o nó perdido."
        ],
        "changes": ["! runtime sem resposta"],
        "sources": [
          { "label": "CRI", "url": "https://kubernetes.io/docs/concepts/architecture/cri/" }
        ],
        "metrics": { "images": 1, "containers": 1, "pulls": 1 },
        "scene": {
          "visible": ["kubelet", "runtime", "pod"],
          "links": ["kubelet-runtime", "runtime-pod"],
          "flows": [],
          "status": { "runtime": "crashed", "pod": "crashed" },
          "alt": "O runtime parou de responder e o kubelet não consegue governar os contêineres."
        }
      },
      {
        "id": "troca",
        "short": "troca",
        "chapter": "solution",
        "title": "Trocar sem quebrar",
        "body": [
          "Como o contrato é a CRI, trocar containerd por CRI-O é trocar o serviço no nó, não o cluster.",
          "O que não é portável é o que fica abaixo: formato de imagem, runtime de baixo nível, opções de kernel."
        ],
        "changes": ["+ runtime substituído"],
        "sources": [
          { "label": "CRI", "url": "https://kubernetes.io/docs/concepts/architecture/cri/" }
        ],
        "metrics": { "images": 1, "containers": 1, "pulls": 2 },
        "scene": {
          "visible": ["kubelet", "runtime", "registry", "pod"],
          "links": ["kubelet-runtime", "runtime-registry", "runtime-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O mesmo kubelet passa a falar com outro runtime e os Pods voltam."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O runtime é quem baixa a imagem, cria a sandbox, cria os contêineres e aplica os limites no kernel.",
          "O kubelet só manda pelo contrato CRI. Sem runtime, o nó não governa nada."
        ],
        "changes": ["+ papel do runtime entendido"],
        "sources": [
          { "label": "CRI", "url": "https://kubernetes.io/docs/concepts/architecture/cri/" }
        ],
        "metrics": { "images": 1, "containers": 1, "pulls": 1 },
        "scene": {
          "visible": ["kubelet", "runtime", "pod"],
          "links": ["kubelet-runtime", "runtime-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: kubelet, runtime e o Pod criado."
        }
      }
    ]
  },

  "kube-proxy": {
    "id": "kube-proxy",
    "title": "kube-proxy: as regras de rede do nó",
    "summary": "Como um IP de Service que não existe em lugar nenhum vira uma regra no kernel de cada nó.",
    "minutes": 10,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["services", "endpoints", "rules"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "proxy", "label": "kube-proxy", "color": "var(--violet2)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "client", "label": "Cliente", "color": "var(--sand)" }
    ],
    "goals": [
      { "text": "Por que o IP do Service não pertence a ninguém", "step": 1 },
      { "text": "O que o kube-proxy observa", "step": 2 },
      { "text": "Como a regra escolhe o Pod", "step": 4 },
      { "text": "O que acontece sem endpoints", "step": 5 }
    ],
    "world": {
      "api": { "type": "node", "x": -7, "y": -4, "label": "API server", "tone": "violet" },
      "proxy": { "type": "node", "x": -2, "y": -2, "label": "kube-proxy", "tone": "violet" },
      "svc": { "type": "node", "x": 3, "y": -5, "label": "Service", "tone": "sand" },
      "client": { "type": "user", "x": -7, "y": 3, "label": "cliente", "tone": "sand" },
      "p1": { "type": "pod", "x": 1, "y": 3, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 5, "y": 3, "label": "", "tone": "green" }
    },
    "links": {
      "api-proxy": { "from": "api", "to": "proxy", "label": "watch", "style": "dashed" },
      "api-svc": { "from": "api", "to": "svc", "label": "objeto", "style": "dashed" },
      "proxy-svc": { "from": "proxy", "to": "svc", "label": "regra", "style": "solid" },
      "client-svc": { "from": "client", "to": "svc", "label": "IP do Service", "style": "solid" },
      "proxy-p1": { "from": "proxy", "to": "p1", "label": "DNAT", "style": "solid" },
      "proxy-p2": { "from": "proxy", "to": "p2", "label": "DNAT", "style": "solid" }
    },
    "steps": [
      {
        "id": "ip-virtual",
        "short": "ip-virtual",
        "chapter": "setup",
        "title": "Um IP que não existe",
        "body": [
          "Um Service tem um IP próprio, mas nenhuma máquina usa esse endereço. Ninguém responde por ele na rede.",
          "O que existe são regras nos nós: quando um pacote vai para esse IP, o kernel o reescreve para um Pod real."
        ],
        "changes": ["+ Service com IP virtual"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "services": 1, "endpoints": 2, "rules": 0 },
        "scene": {
          "visible": ["api", "svc", "client"],
          "links": ["api-svc", "client-svc"],
          "flows": [],
          "alt": "O cliente envia para o IP do Service, que não pertence a nenhuma máquina."
        }
      },
      {
        "id": "observa",
        "short": "observa",
        "chapter": "technique",
        "title": "O kube-proxy observa",
        "body": [
          "Em cada nó roda um kube-proxy. Ele observa Services e EndpointSlices e mantém as regras locais em dia.",
          "Ele não encaminha pacote: ele escreve regra. Quem encaminha é o kernel."
        ],
        "changes": ["+ kube-proxy com watch aberto"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "services": 1, "endpoints": 2, "rules": 1 },
        "scene": {
          "visible": ["api", "proxy", "svc"],
          "links": ["api-proxy", "api-svc", "proxy-svc"],
          "flows": [{ "link": "api-proxy", "kind": "request", "rate": 0.4 }],
          "alt": "O kube-proxy lê Services e EndpointSlices no API server e escreve regras no nó."
        }
      },
      {
        "id": "endpoints",
        "short": "endpoints",
        "chapter": "technique",
        "title": "Quem está atrás do Service",
        "body": [
          "O EndpointSlice lista os Pods prontos que atendem ao seletor do Service. Só entra quem passa na sonda de prontidão.",
          "É por isso que um Pod que ainda inicia não recebe tráfego: ele não está na lista."
        ],
        "changes": ["+ dois endpoints prontos"],
        "sources": [
          { "label": "EndpointSlices", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" }
        ],
        "metrics": { "services": 1, "endpoints": 2, "rules": 2 },
        "scene": {
          "visible": ["api", "proxy", "svc", "p1", "p2"],
          "links": ["api-proxy", "proxy-svc", "proxy-p1", "proxy-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Dois Pods prontos aparecem como endpoints do Service."
        }
      },
      {
        "id": "dnat",
        "short": "dnat",
        "chapter": "technique",
        "title": "A reescrita do destino",
        "body": [
          "O pacote chega com o IP do Service. A regra troca o destino por um dos endpoints e a resposta volta pelo caminho inverso.",
          "Essa troca é o DNAT. O cliente nunca soube qual Pod respondeu, e o Pod nunca soube que veio de um Service."
        ],
        "changes": ["+ regra de DNAT ativa"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "services": 1, "endpoints": 2, "rules": 3 },
        "scene": {
          "visible": ["client", "proxy", "svc", "p1"],
          "links": ["client-svc", "proxy-svc", "proxy-p1"],
          "flows": [{ "link": "client-svc", "kind": "request", "rate": 0.45 }],
          "status": { "p1": "ready" },
          "alt": "O kernel reescreve o destino do IP do Service para o Pod 1."
        }
      },
      {
        "id": "sem-endpoint",
        "short": "sem-endpoint",
        "chapter": "problem",
        "title": "Sem endpoint, sem destino",
        "body": [
          "Se nenhum Pod está pronto, o Service não tem para onde encaminhar. O pacote é recusado na hora.",
          "O sintoma clássico é conexão recusada mesmo com o Service existindo. A causa quase sempre está na sonda ou no seletor."
        ],
        "changes": ["! Service sem endpoints"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "services": 1, "endpoints": 0, "rules": 1 },
        "scene": {
          "visible": ["client", "svc", "proxy"],
          "links": ["client-svc", "proxy-svc"],
          "flows": [],
          "status": { "proxy": "new" },
          "alt": "O Service não tem endpoints e a conexão é recusada."
        }
      },
      {
        "id": "modos",
        "short": "modos",
        "chapter": "tradeoff",
        "title": "iptables, IPVS ou nftables",
        "body": [
          "O kube-proxy tem modos: regras de iptables, balanceamento com IPVS ou as regras novas de nftables.",
          "O modo muda o custo de atualizar milhares de Services. O comportamento para quem consome é o mesmo: um IP, muitos Pods."
        ],
        "changes": ["+ modo de proxy escolhido"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "services": 3, "endpoints": 6, "rules": 6 },
        "scene": {
          "visible": ["api", "proxy", "svc", "p1", "p2"],
          "links": ["api-proxy", "proxy-svc", "proxy-p1", "proxy-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Mais Services e mais endpoints: o kube-proxy reescreve o conjunto de regras."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O IP do Service é virtual. Quem o transforma em Pod real são regras no kernel de cada nó, escritas pelo kube-proxy.",
          "Sem endpoint pronto, não há destino. Sonda e seletor são o que colocam um Pod na lista."
        ],
        "changes": ["+ caminho do Service entendido"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "services": 1, "endpoints": 2, "rules": 3 },
        "scene": {
          "visible": ["client", "svc", "proxy", "p1", "p2"],
          "links": ["client-svc", "proxy-svc", "proxy-p1", "proxy-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "A cena final: cliente, IP do Service, kube-proxy e os dois Pods."
        }
      }
    ]
  },

  "node-lifecycle": {
    "id": "node-lifecycle",
    "title": "O ciclo de vida do nó",
    "summary": "As condições que o nó publica, o heartbeat que o mantém vivo e o despejo quando memória ou disco acabam.",
    "minutes": 11,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["nodes", "conditions", "evictions"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "lease", "label": "Lease", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Quais condições o nó publica", "step": 1 },
      { "text": "Como o heartbeat funciona", "step": 2 },
      { "text": "Quando o nó é considerado perdido", "step": 3 },
      { "text": "Quem é despejado primeiro", "step": 5 }
    ],
    "world": {
      "api": { "type": "node", "x": -6, "y": -5, "label": "API server", "tone": "violet" },
      "lease": { "type": "db", "x": -1, "y": -5, "label": "Lease", "tone": "rust" },
      "n1": { "type": "node", "x": -4, "y": 2, "label": "nó 1", "tone": "sand" },
      "p1": { "type": "pod", "x": -5, "y": 2, "z": 0.85, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": -3, "y": 2, "z": 0.85, "label": "", "tone": "green" },
      "p3": { "type": "pod", "x": 3, "y": 2, "label": "despejado", "tone": "rust" }
    },
    "links": {
      "n1-lease": { "from": "n1", "to": "lease", "label": "renova", "style": "solid" },
      "lease-api": { "from": "lease", "to": "api", "label": "heartbeat", "style": "dashed" },
      "api-n1": { "from": "api", "to": "n1", "label": "condições", "style": "dashed" },
      "n1-p1": { "from": "n1", "to": "p1", "label": "", "style": "dashed" },
      "n1-p2": { "from": "n1", "to": "p2", "label": "", "style": "dashed" },
      "n1-p3": { "from": "n1", "to": "p3", "label": "despeja", "style": "solid" }
    },
    "steps": [
      {
        "id": "condicoes",
        "short": "condicoes",
        "chapter": "setup",
        "title": "As condições do nó",
        "body": [
          "O nó publica condições, não um único estado: <code>Ready</code>, <code>MemoryPressure</code>, <code>DiskPressure</code>, <code>PIDPressure</code> e <code>NetworkUnavailable</code>.",
          "Elas são independentes. Um nó pode estar Ready e com pressão de disco ao mesmo tempo."
        ],
        "changes": ["+ condições publicadas"],
        "sources": [
          { "label": "Status do nó", "url": "https://kubernetes.io/docs/reference/node/node-status/" }
        ],
        "metrics": { "nodes": 1, "conditions": 5, "evictions": 0 },
        "scene": {
          "visible": ["api", "n1"],
          "links": ["api-n1"],
          "flows": [],
          "status": { "n1": "ready" },
          "alt": "O nó 1 publica cinco condições, todas em estado normal."
        }
      },
      {
        "id": "heartbeat",
        "short": "heartbeat",
        "chapter": "technique",
        "title": "O batimento",
        "body": [
          "O kubelet renova um objeto <code>Lease</code> a cada poucos segundos. É o batimento que diz ao cluster que o nó está vivo.",
          "O Lease é separado do objeto Node justamente para não escrever o nó inteiro a cada batida."
        ],
        "changes": ["+ Lease renovado"],
        "sources": [
          { "label": "Leases", "url": "https://kubernetes.io/docs/concepts/architecture/leases/" }
        ],
        "metrics": { "nodes": 1, "conditions": 5, "evictions": 0 },
        "scene": {
          "visible": ["n1", "lease", "api"],
          "links": ["n1-lease", "lease-api"],
          "flows": [{ "link": "n1-lease", "kind": "write", "rate": 0.45 }],
          "alt": "O kubelet renova o Lease e o cluster vê o nó vivo."
        }
      },
      {
        "id": "perdido",
        "short": "perdido",
        "chapter": "problem",
        "title": "Quando o batimento para",
        "body": [
          "Sem renovação, o controlador de nó marca <code>Ready</code> como falso e aplica um taint de <code>NoExecute</code> no nó.",
          "Esse taint é o que expulsa os Pods. Antes disso, existe uma tolerância padrão de alguns minutos, para que uma queda breve de rede não vire tempestade de reagendamento."
        ],
        "changes": ["! nó marcado como perdido"],
        "sources": [
          { "label": "Taints e tolerations", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" }
        ],
        "metrics": { "nodes": 1, "conditions": 0, "evictions": 0 },
        "scene": {
          "visible": ["api", "n1", "lease"],
          "links": ["api-n1", "n1-lease"],
          "flows": [],
          "status": { "n1": "crashed", "lease": "crashed" },
          "alt": "O Lease não é renovado e o nó passa a ser considerado perdido."
        }
      },
      {
        "id": "pressao",
        "short": "pressao",
        "chapter": "technique",
        "title": "Pressão de memória e disco",
        "body": [
          "Quando a memória ou o disco do nó passam de um limite, o kubelet liga a condição de pressão.",
          "A partir daí ele para de aceitar Pods novos e começa a despejar os que já estão lá, para o nó não travar de vez."
        ],
        "changes": ["+ MemoryPressure ativa"],
        "sources": [
          { "label": "Despejo por pressão", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" }
        ],
        "metrics": { "nodes": 1, "conditions": 4, "evictions": 1 },
        "scene": {
          "visible": ["api", "n1", "p1", "p2"],
          "links": ["api-n1", "n1-p1", "n1-p2"],
          "flows": [],
          "status": { "n1": "new", "p1": "ready", "p2": "ready" },
          "alt": "O nó entra em pressão de memória e deixa de aceitar Pods novos."
        }
      },
      {
        "id": "ordem",
        "short": "ordem",
        "chapter": "technique",
        "title": "Quem sai primeiro",
        "body": [
          "O despejo respeita a qualidade de serviço: primeiro os Pods <code>BestEffort</code>, depois <code>Burstable</code>, por último <code>Guaranteed</code>.",
          "Dentro do mesmo nível, sai primeiro quem usa mais do que pediu. Declarar <code>requests</code> é o que protege um Pod."
        ],
        "changes": ["! Pod despejado por pressão"],
        "sources": [
          { "label": "Despejo por pressão", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" }
        ],
        "metrics": { "nodes": 1, "conditions": 4, "evictions": 1 },
        "scene": {
          "visible": ["n1", "p1", "p3"],
          "links": ["n1-p1", "n1-p3"],
          "flows": [],
          "status": { "p1": "ready", "p3": "crashed" },
          "alt": "O Pod sem requests é despejado e o Pod com requests permanece."
        }
      },
      {
        "id": "manutencao",
        "short": "manutencao",
        "chapter": "solution",
        "title": "Manutenção sem drama",
        "body": [
          "Para atualizar um nó: <code>cordon</code> para parar de receber Pods, <code>drain</code> para despejar com calma, manutenção, <code>uncordon</code> para voltar.",
          "O drain respeita orçamentos de interrupção. Sem orçamento declarado, ele pode travar esperando um Pod que não pode sair."
        ],
        "changes": ["+ nó drenado e devolvido"],
        "sources": [
          { "label": "Taints e tolerations", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" },
          { "label": "Status do nó", "url": "https://kubernetes.io/docs/reference/node/node-status/" }
        ],
        "metrics": { "nodes": 1, "conditions": 5, "evictions": 2 },
        "scene": {
          "visible": ["api", "n1", "p1"],
          "links": ["api-n1", "n1-p1"],
          "flows": [],
          "status": { "n1": "ready", "p1": "ready" },
          "alt": "O nó volta ao cluster depois da manutenção e recebe Pods de novo."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O nó publica condições independentes e se mantém vivo por um Lease renovado pelo kubelet.",
          "Sem batimento, vira NotReady e recebe taint de NoExecute. Com pressão, despeja começando por quem pediu menos."
        ],
        "changes": ["+ ciclo de vida entendido"],
        "sources": [
          { "label": "Status do nó", "url": "https://kubernetes.io/docs/reference/node/node-status/" }
        ],
        "metrics": { "nodes": 1, "conditions": 5, "evictions": 0 },
        "scene": {
          "visible": ["api", "n1", "lease", "p1", "p2"],
          "links": ["api-n1", "n1-lease", "n1-p1", "n1-p2"],
          "flows": [],
          "status": { "n1": "ready", "p1": "ready", "p2": "ready" },
          "alt": "A cena final: nó saudável, Lease renovado e dois Pods rodando."
        }
      }
    ]
  }
});
