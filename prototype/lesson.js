window.LESSONS = Object.assign(window.LESSONS || {}, {
"life-of-a-pod": {
  "id": "life-of-a-pod",
  "title": "A vida de um Pod",
  "summary": "Do kubectl apply ao tráfego real: quem grava, quem escolhe o nó, quem inicia o container e o que acontece quando algo falha.",
  "minutes": 12,
  "level": "beginner",
  "version": "v1.37.4",
  "metrics": ["podsReady", "traffic", "restarts"],
  "legend": [
    { "id": "control", "label": "Control plane", "color": "var(--violet)" },
    { "id": "node", "label": "Nó worker", "color": "var(--sand)" },
    { "id": "pod", "label": "Pod", "color": "var(--green)" },
    { "id": "traffic", "label": "Requisição", "color": "var(--rust)" }
  ],
  "goals": [
    { "text": "O que o API server valida antes de gravar", "step": 2 },
    { "text": "Por que o Pod nasce Pending", "step": 5 },
    { "text": "Como o scheduler escolhe o nó", "step": 6 },
    { "text": "Quem inicia o container", "step": 7 },
    { "text": "Quando o Pod entra no Service", "step": 8 },
    { "text": "O que acontece quando o container cai", "step": 10 }
  ],
  "world": {
    "user": { "type": "user", "x": -7, "y": 7, "label": "você", "tone": "sand" },
    "api": { "type": "node", "x": -2, "y": -5, "label": "API server", "tone": "violet" },
    "etcd": { "type": "db", "x": 2, "y": -6, "label": "etcd", "tone": "violet" },
    "scheduler": { "type": "node", "x": 2, "y": -2, "label": "scheduler", "tone": "violet" },
    "controller": { "type": "node", "x": -2, "y": -1, "label": "controller", "tone": "violet" },
    "service": { "type": "ring", "x": 7, "y": 2, "label": "Service", "tone": "rust" },
    "node1": { "type": "node", "x": -4, "y": 5, "label": "nó 1", "tone": "sand" },
    "node2": { "type": "node", "x": 3, "y": 5, "label": "nó 2", "tone": "sand" },
    "q1": { "type": "pod", "x": -6.4, "y": 1, "label": "Pending", "tone": "green" },
    "q2": { "type": "pod", "x": -5, "y": 1, "label": "", "tone": "green" },
    "q3": { "type": "pod", "x": -3.6, "y": 1, "label": "", "tone": "green" },
    "pod1": { "type": "pod", "x": -4.8, "y": 5, "z": 0.85, "label": "", "tone": "green" },
    "pod2": { "type": "pod", "x": -3.2, "y": 5, "z": 0.85, "label": "", "tone": "green" },
    "pod3": { "type": "pod", "x": 2.2, "y": 5, "z": 0.85, "label": "", "tone": "green" },
    "pod4": { "type": "pod", "x": 3.8, "y": 5, "z": 0.85, "label": "novo", "tone": "green" }
  },
  "links": {
    "user-api": { "from": "user", "to": "api", "label": "kubectl", "style": "solid" },
    "api-etcd": { "from": "api", "to": "etcd", "label": "write", "style": "solid" },
    "controller-api": { "from": "controller", "to": "api", "label": "watch", "style": "dashed" },
    "controller-q1": { "from": "controller", "to": "q1", "label": "ReplicaSet", "style": "dashed" },
    "scheduler-api": { "from": "scheduler", "to": "api", "label": "watch", "style": "dashed" },
    "scheduler-node1": { "from": "scheduler", "to": "node1", "label": "bind", "style": "dashed" },
    "api-node1": { "from": "api", "to": "node1", "label": "PodSpec", "style": "dashed" },
    "q1-pod1": { "from": "q1", "to": "pod1", "label": "", "style": "dashed" },
    "node1-pod1": { "from": "node1", "to": "pod1", "label": "", "style": "dashed" },
    "service-node1": { "from": "service", "to": "node1", "label": "", "style": "solid" },
    "service-node2": { "from": "service", "to": "node2", "label": "", "style": "solid" },
    "user-service": { "from": "user", "to": "service", "label": "HTTPS", "style": "solid", "bend": -70 },
    "node1-node2": { "from": "node1", "to": "node2", "label": "substitui", "style": "dashed" }
  },
  "steps": [
    {
      "id": "apply",
      "short": "apply",
      "chapter": "setup",
      "title": "Você declara o estado desejado",
      "body": [
        "Um arquivo YAML descreve o que você quer: um <b>Deployment</b> com 3 réplicas de uma imagem.",
        "O <code>kubectl</code> lê o arquivo e envia o objeto ao API server. Você não diz como criar; diz como deve ficar."
      ],
      "changes": ["+ Deployment desejado: 3 réplicas"],
      "sources": [
        { "label": "Estado desejado", "url": "https://kubernetes.io/docs/concepts/cluster-administration/#declarative-management" },
        { "label": "kubectl", "url": "https://kubernetes.io/docs/reference/kubectl/" }
      ],
      "metrics": { "podsReady": 0, "traffic": 0, "restarts": 0 },
      "scene": {
        "visible": ["user", "api"],
        "links": ["user-api"],
        "flows": [{ "link": "user-api", "kind": "request", "rate": 0.55 }],
        "card": { "title": "Deployment", "lines": ["réplicas: 3", "imagem: web:1.37"] },
        "alt": "Você, à esquerda, envia um Deployment ao API server. Nenhum Pod existe ainda."
      }
    },
    {
      "id": "validar",
      "short": "validar",
      "chapter": "technique",
      "title": "O porteiro do cluster",
      "body": [
        "O API server autentica quem chamou, autoriza com <b>RBAC</b> e passa por admissão (mutating e validating).",
        "Só então valida o schema. Falta de permissão volta 403; YAML inválido volta 422."
      ],
      "changes": ["+ autenticado", "+ autorizado", "+ admitido"],
      "sources": [
        { "label": "Autenticação", "url": "https://kubernetes.io/docs/reference/access-authn-authz/authentication/" },
        { "label": "Admissão", "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" }
      ],
      "metrics": { "podsReady": 0, "traffic": 0, "restarts": 0 },
      "scene": {
        "visible": ["user", "api"],
        "links": ["user-api"],
        "flows": [{ "link": "user-api", "kind": "request", "rate": 0.55 }],
        "pulse": ["api"],
        "card": { "title": "Três portões", "lines": ["autenticação", "autorização (RBAC)", "admissão"] },
        "alt": "O API server recebe o pedido e aplica três portões: autenticação, autorização e admissão."
      }
    },
    {
      "id": "etcd",
      "short": "etcd",
      "chapter": "technique",
      "title": "O etcd é a fonte da verdade",
      "body": [
        "O API server grava o objeto no <b>etcd</b>. A partir daí, o estado desejado existe no cluster.",
        "O etcd guarda pares chave-valor e precisa de quórum. Se perde a maioria, o cluster para de aceitar mudanças."
      ],
      "changes": ["+ Deployment no etcd"],
      "sources": [
        { "label": "etcd", "url": "https://kubernetes.io/docs/concepts/architecture/#etcd" }
      ],
      "metrics": { "podsReady": 0, "traffic": 0, "restarts": 0 },
      "scene": {
        "visible": ["api", "etcd"],
        "links": ["api-etcd"],
        "flows": [{ "link": "api-etcd", "kind": "write", "rate": 0.5 }],
        "pulse": ["etcd"],
        "card": { "title": "etcd", "lines": ["chave: /registry/...", "quórum: 2 de 3"] },
        "alt": "O API server grava o Deployment no etcd, o banco de dados do cluster."
      }
    },
    {
      "id": "replicaset",
      "short": "replicaset",
      "chapter": "technique",
      "title": "O controlador cria o ReplicaSet",
      "body": [
        "O <b>controller-manager</b> vê um Deployment novo e cria um ReplicaSet. O ReplicaSet garante o número de Pods.",
        "Cada Pod nasce com um <code>ownerReference</code>, então apagar o dono apaga os filhos."
      ],
      "changes": ["+ ReplicaSet", "+ 3 Pods Pending"],
      "sources": [
        { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
      ],
      "metrics": { "podsReady": 0, "traffic": 0, "restarts": 0 },
      "scene": {
        "visible": ["controller", "api", "q1", "q2", "q3"],
        "links": ["controller-api", "controller-q1"],
        "flows": [{ "link": "controller-q1", "kind": "start", "rate": 0.4 }],
        "pulse": ["q1", "q2", "q3"],
        "card": { "title": "ReplicaSet", "lines": ["desired: 3", "current: 3", "owner: Deployment"] },
        "alt": "O controlador cria um ReplicaSet e três Pods, todos Pending e sem nó."
      }
    },
    {
      "id": "pending",
      "short": "pending",
      "chapter": "problem",
      "title": "Pending: ainda sem nó",
      "body": [
        "O Pod existe, mas o campo <code>nodeName</code> está vazio. O <b>scheduler</b> é quem preenche.",
        "Enquanto isso, o Pod fica <b>Pending</b>. Isso não é erro; é a fila de espera."
      ],
      "changes": ["+ 3 Pods Pending"],
      "sources": [
        { "label": "kube-scheduler", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" }
      ],
      "metrics": { "podsReady": 0, "traffic": 0, "restarts": 0 },
      "scene": {
        "visible": ["scheduler", "q1", "q2", "q3"],
        "links": [],
        "flows": [],
        "pulse": ["q1", "q2", "q3"],
        "card": { "title": "Pod", "lines": ["phase: Pending", "nodeName: (vazio)"] },
        "alt": "Três Pods Pending esperam na fila. O scheduler observa, mas ainda não escolheu um nó."
      }
    },
    {
      "id": "scheduler",
      "short": "scheduler",
      "chapter": "technique",
      "title": "O scheduler escolhe o nó",
      "body": [
        "O scheduler filtra os nós que cabem (CPU, memória, taints, affinity) e pontua os restantes.",
        "Ele grava o <code>nodeName</code> no Pod. Isso é o <b>binding</b>: a partir daqui, o Pod pertence àquele nó."
      ],
      "changes": ["+ Pod vinculado ao nó 1"],
      "sources": [
        { "label": "kube-scheduler", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" }
      ],
      "metrics": { "podsReady": 0, "traffic": 0, "restarts": 0 },
      "scene": {
        "visible": ["scheduler", "node1", "q1", "q2", "q3", "pod1"],
        "links": ["scheduler-node1", "q1-pod1"],
        "flows": [{ "link": "q1-pod1", "kind": "bind", "rate": 0.45 }],
        "pulse": ["node1"],
        "card": { "title": "Binding", "lines": ["nodeName: no-1", "scheduler: escolheu"] },
        "alt": "O scheduler escolhe o nó 1 e grava o nome dele no Pod."
      }
    },
    {
      "id": "kubelet",
      "short": "kubelet",
      "chapter": "technique",
      "title": "O kubelet inicia o container",
      "body": [
        "O <b>kubelet</b> do nó vê o Pod atribuído a ele, cria o sandbox de rede via CNI, baixa a imagem via CRI e inicia os containers.",
        "O Pod passa de <b>Pending</b> para <b>Running</b>, mas ainda não recebe tráfego."
      ],
      "changes": ["+ sandbox de rede", "+ container iniciado"],
      "sources": [
        { "label": "kubelet", "url": "https://kubernetes.io/docs/concepts/architecture/#kubelet" }
      ],
      "metrics": { "podsReady": 0, "traffic": 0, "restarts": 0 },
      "scene": {
        "visible": ["node1", "pod1"],
        "links": ["node1-pod1"],
        "flows": [{ "link": "node1-pod1", "kind": "start", "rate": 0.5 }],
        "pulse": ["pod1"],
        "status": { "pod1": "ready" },
        "card": { "title": "Container", "lines": ["phase: Running", "ready: false", "imagem: baixada"] },
        "alt": "O kubelet cria o sandbox de rede e inicia o container no nó 1."
      }
    },
    {
      "id": "ready",
      "short": "ready",
      "chapter": "insight",
      "title": "Ready é diferente de Running",
      "body": [
        "A <b>readiness probe</b> passa. O kubelet marca o Pod como <b>Ready</b> e o EndpointSlice recebe o IP.",
        "Só agora o Service pode mandar tráfego para ele. Liveness reinicia; readiness tira do balanceamento."
      ],
      "changes": ["+ readiness OK", "+ EndpointSlice com o IP"],
      "sources": [
        { "label": "Probes", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }
      ],
      "metrics": { "podsReady": 3, "traffic": 0, "restarts": 0 },
      "scene": {
        "visible": ["node1", "node2", "pod1", "pod2", "pod3", "service"],
        "links": ["service-node1", "service-node2"],
        "flows": [],
        "pulse": ["pod1", "pod2", "pod3"],
        "status": { "pod1": "ready", "pod2": "ready", "pod3": "ready" },
        "card": { "title": "EndpointSlice", "lines": ["3 IPs prontos", "só Ready entra"] },
        "alt": "Os três Pods ficam Ready e entram no EndpointSlice do Service."
      }
    },
    {
      "id": "traffic",
      "short": "traffic",
      "chapter": "insight",
      "title": "O Service entrega a requisição",
      "body": [
        "O Service tem um IP virtual estável. O <b>kube-proxy</b> (ou eBPF) traduz o destino para um Pod.",
        "O cliente fala com o Service; o Pod pode morrer e ser trocado sem o cliente saber."
      ],
      "changes": ["+ tráfego para os 3 Pods"],
      "sources": [
        { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" },
        { "label": "EndpointSlice", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" }
      ],
      "metrics": { "podsReady": 3, "traffic": 120, "restarts": 0 },
      "scene": {
        "visible": ["user", "service", "node1", "node2", "pod1", "pod2", "pod3"],
        "links": ["user-service", "service-node1", "service-node2"],
        "flows": [
          { "link": "user-service", "kind": "request", "rate": 0.5 },
          { "link": "service-node1", "kind": "request", "rate": 0.6 },
          { "link": "service-node2", "kind": "request", "rate": 0.45 }
        ],
        "status": { "pod1": "ready", "pod2": "ready", "pod3": "ready" },
        "pulse": ["service"],
        "card": { "title": "Service", "lines": ["VIP: 10.96.0.10", "DNAT: IP do Pod"] },
        "alt": "Uma requisição sai do cliente, passa pelo Service e chega a um dos três Pods."
      }
    },
    {
      "id": "falha",
      "short": "falha",
      "chapter": "tradeoff",
      "title": "Quando algo falha",
      "body": [
        "Se o container cai, o kubelet reinicia conforme <code>restartPolicy</code>. Se o nó inteiro cai, o node controller marca <b>NotReady</b> e o ReplicaSet cria um substituto em outro nó.",
        "PDB limita interrupções voluntárias. O sistema se cura, mas o tempo de cura depende de probes, tolerations e capacidade livre."
      ],
      "changes": ["+ restart no container", "+ Pod substituto no nó 2"],
      "sources": [
        { "label": "restartPolicy", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#restart-policy" },
        { "label": "PDB", "url": "https://kubernetes.io/docs/tasks/run-application/configure-pdb/" }
      ],
      "metrics": { "podsReady": 3, "traffic": 120, "restarts": 1 },
      "scene": {
        "visible": ["node1", "node2", "pod2", "pod3", "pod4", "service"],
        "links": ["service-node1", "service-node2", "node1-node2"],
        "flows": [{ "link": "node1-node2", "kind": "new", "rate": 0.4 }],
        "status": { "pod2": "crashed", "pod3": "ready", "pod4": "new" },
        "pulse": ["pod4"],
        "card": { "title": "restartPolicy: Always", "lines": ["crash: kubelet reinicia", "nó perdido: novo Pod"] },
        "alt": "Um Pod falha no nó 1; o kubelet reinicia o container e o ReplicaSet cria um substituto no nó 2."
      }
    }
  ]
}
});