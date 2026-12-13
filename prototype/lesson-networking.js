window.LESSONS = Object.assign(window.LESSONS || {}, {
  "pod-network": {
    "id": "pod-network",
    "title": "A rede plana: todo Pod tem IP",
    "summary": "O modelo que o Kubernetes exige da rede e o que a CNI faz para entregá-lo: um IP por Pod, sem NAT entre Pods.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["pods", "ips", "routes"],
    "legend": [
      { "id": "n1", "label": "Nó", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "cni", "label": "CNI", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "O que o Kubernetes exige da rede", "step": 1 },
      { "text": "O que a CNI entrega", "step": 3 },
      { "text": "Por que o IP do Pod não é o IP do nó", "step": 4 },
      { "text": "O que a rede do cluster não resolve", "step": 6 }
    ],
    "world": {
      "n1": { "type": "node", "x": -4, "y": -3, "label": "nó 1", "tone": "sand" },
      "n2": { "type": "node", "x": 4, "y": -3, "label": "nó 2", "tone": "sand" },
      "p1": { "type": "pod", "x": -6, "y": 2, "label": "10.244.1.5", "tone": "green" },
      "p2": { "type": "pod", "x": 2, "y": 2, "label": "10.244.2.7", "tone": "green" },
      "cni": { "type": "ring", "x": 0, "y": -5, "label": "CNI", "tone": "violet" }
    },
    "links": {
      "n1-p1": { "from": "n1", "to": "p1", "label": "hospeda", "style": "solid" },
      "n2-p2": { "from": "n2", "to": "p2", "label": "hospeda", "style": "solid" },
      "cni-n1": { "from": "cni", "to": "n1", "label": "pluga", "style": "dashed" },
      "cni-n2": { "from": "cni", "to": "n2", "label": "pluga", "style": "dashed" },
      "p1-p2": { "from": "p1", "to": "p2", "label": "direto", "style": "solid" }
    },
    "steps": [
      {
        "id": "requisitos",
        "short": "requisitos",
        "chapter": "setup",
        "title": "Três regras, nenhuma implementação",
        "body": [
          "O Kubernetes não implementa rede. Ele exige três coisas: todo Pod alcança todo Pod sem NAT, todo nó alcança todo Pod sem NAT, e o IP que o Pod vê de si é o mesmo que os outros veem.",
          "Quem cumpre isso é o plugin de rede. O cluster só assume que é verdade."
        ],
        "changes": ["+ modelo de rede declarado"],
        "sources": [
          { "label": "O modelo de rede", "url": "https://kubernetes.io/docs/concepts/cluster-administration/networking/" }
        ],
        "metrics": { "pods": 2, "ips": 2, "routes": 1 },
        "scene": {
          "visible": ["p1", "p2"],
          "links": ["p1-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Dois Pods se falam diretamente, cada um com o próprio IP."
        }
      },
      {
        "id": "cni",
        "short": "cni",
        "chapter": "technique",
        "title": "A CNI é a interface",
        "body": [
          "CNI é uma especificação de plugin: um binário que recebe um comando e devolve um IP, uma rota e uma interface. O runtime do nó chama esse binário ao criar o Pod.",
          "Calico, Cilium, Flannel, Antrea. Todos implementam a mesma interface, e por isso o Kubernetes não precisa saber qual você usa."
        ],
        "changes": ["+ plugin de rede instalado"],
        "sources": [
          { "label": "Plugins de rede", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/" }
        ],
        "metrics": { "pods": 2, "ips": 2, "routes": 3 },
        "scene": {
          "visible": ["cni", "n1", "n2"],
          "links": ["cni-n1", "cni-n2"],
          "flows": [{ "link": "cni-n1", "kind": "write", "rate": 0.4 }],
          "alt": "O mesmo plugin de rede é chamado nos dois nós."
        }
      },
      {
        "id": "ip",
        "short": "ip",
        "chapter": "technique",
        "title": "Um IP por Pod, não por nó",
        "body": [
          "Cada Pod recebe um endereço da faixa do nó, geralmente um /24 por nó dentro de um /16 do cluster. O IP do Pod não é o IP da máquina.",
          "Por isso dois Pods em nós diferentes se falam sem port forwarding. A rota existe na rede, não no seu manifesto."
        ],
        "changes": ["+ IP por Pod"],
        "sources": [
          { "label": "O modelo de rede", "url": "https://kubernetes.io/docs/concepts/cluster-administration/networking/" }
        ],
        "metrics": { "pods": 2, "ips": 2, "routes": 2 },
        "scene": {
          "visible": ["n1", "n2", "p1", "p2"],
          "links": ["n1-p1", "n2-p2", "p1-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Cada Pod tem um IP próprio, dentro da faixa do seu nó."
        }
      },
      {
        "id": "rotas",
        "short": "rotas",
        "chapter": "technique",
        "title": "Quem escreve a rota",
        "body": [
          "Alguém precisa dizer ao nó 1 como chegar na faixa do nó 2. Pode ser uma rota estática, BGP, VXLAN ou um overlay.",
          "É a decisão mais importante do plugin: com ou sem encapsulamento, e quem distribui as rotas entre os nós."
        ],
        "changes": ["+ rota entre nós"],
        "sources": [
          { "label": "Plugins de rede", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/" }
        ],
        "metrics": { "pods": 2, "ips": 2, "routes": 4 },
        "scene": {
          "visible": ["cni", "n1", "n2", "p1", "p2"],
          "links": ["cni-n1", "cni-n2", "n1-p1", "n2-p2", "p1-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O plugin distribui as rotas para que os nós alcancem as faixas uns dos outros."
        }
      },
      {
        "id": "sem-cni",
        "short": "sem-cni",
        "chapter": "problem",
        "title": "Sem plugin, Pod não sobe",
        "body": [
          "Cluster sem CNI deixa o Pod em <code>ContainerCreating</code> para sempre. O kubelet chama o plugin, não encontra e reporta no evento.",
          "O erro clássico é <code>network plugin is not ready</code>. Não é a imagem, não é o scheduler: falta rede."
        ],
        "changes": ["! Pod preso sem rede"],
        "sources": [
          { "label": "Plugins de rede", "url": "https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/" }
        ],
        "metrics": { "pods": 1, "ips": 0, "routes": 0 },
        "scene": {
          "visible": ["n1", "p1"],
          "links": ["n1-p1"],
          "flows": [],
          "status": { "p1": "new" },
          "alt": "O Pod existe, mas sem plugin de rede ele não sai do lugar."
        }
      },
      {
        "id": "limite",
        "short": "limite",
        "chapter": "insight",
        "title": "Rede plana não é firewall",
        "body": [
          "A rede do cluster garante alcance, não permissão. Todo Pod alcança todo Pod, inclusive o que não deveria.",
          "Quem restringe é a NetworkPolicy, e só se o plugin implementar. Sem política, o padrão é tudo aberto."
        ],
        "changes": ["+ fronteira da rede"],
        "sources": [
          { "label": "NetworkPolicy", "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/" }
        ],
        "metrics": { "pods": 2, "ips": 2, "routes": 1 },
        "scene": {
          "visible": ["p1", "p2"],
          "links": ["p1-p2"],
          "flows": [{ "link": "p1-p2", "kind": "request", "rate": 0.45 }],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Qualquer Pod alcança qualquer Pod enquanto não houver política."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O Kubernetes exige uma rede plana e delega a implementação à CNI. Cada Pod tem IP próprio e alcança os outros sem NAT.",
          "Alcance não é permissão. A rede é aberta por padrão; restringir é trabalho da NetworkPolicy."
        ],
        "changes": ["+ rede do cluster entendida"],
        "sources": [
          { "label": "O modelo de rede", "url": "https://kubernetes.io/docs/concepts/cluster-administration/networking/" }
        ],
        "metrics": { "pods": 2, "ips": 2, "routes": 3 },
        "scene": {
          "visible": ["cni", "n1", "n2", "p1", "p2"],
          "links": ["cni-n1", "cni-n2", "n1-p1", "n2-p2", "p1-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "A cena final: dois nós, dois Pods e o plugin que os liga."
        }
      }
    ]
  },

  "service-vip": {
    "id": "service-vip",
    "title": "Service: um IP que não existe",
    "summary": "Como um endereço virtual vira entrega real, e o que cada tipo de Service promete por fora do cluster.",
    "minutes": 10,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["services", "endpoints", "vips"],
    "legend": [
      { "id": "svc", "label": "Service", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "client", "label": "Cliente", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "Por que o IP do Service não responde ping", "step": 2 },
      { "text": "O que o seletor liga", "step": 3 },
      { "text": "A diferença entre ClusterIP, NodePort e LoadBalancer", "step": 4 },
      { "text": "Por que o Service sem endpoints falha", "step": 6 }
    ],
    "world": {
      "client": { "type": "user", "x": -7, "y": 3, "label": "cliente", "tone": "violet" },
      "svc": { "type": "node", "x": -2, "y": -1, "label": "Service 10.96.0.10", "tone": "sand" },
      "p1": { "type": "pod", "x": -3, "y": 4, "label": "pod a", "tone": "green" },
      "p2": { "type": "pod", "x": 2, "y": 4, "label": "pod b", "tone": "green" },
      "p3": { "type": "pod", "x": 5, "y": 0, "label": "sem rótulo", "tone": "rust" }
    },
    "links": {
      "client-svc": { "from": "client", "to": "svc", "label": "10.96.0.10", "style": "solid" },
      "svc-p1": { "from": "svc", "to": "p1", "label": "endpoint", "style": "solid" },
      "svc-p2": { "from": "svc", "to": "p2", "label": "endpoint", "style": "solid" },
      "svc-p3": { "from": "svc", "to": "p3", "label": "fora", "style": "dashed" },
      "client-p1": { "from": "client", "to": "p1", "label": "resolve", "style": "dashed" },
      "client-p2": { "from": "client", "to": "p2", "label": "resolve", "style": "dashed" }
    },
    "steps": [
      {
        "id": "problema",
        "short": "problema",
        "chapter": "setup",
        "title": "Pod nasce e morre",
        "body": [
          "Pod tem IP novo a cada recriação. Se o cliente guardar o IP, ele funciona até o primeiro deploy e depois quebra.",
          "O Service existe para dar um nome e um endereço que não mudam, enquanto os Pods por trás mudam o tempo todo."
        ],
        "changes": ["+ nome estável para um conjunto de Pods"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "services": 1, "endpoints": 0, "vips": 1 },
        "scene": {
          "visible": ["client", "svc"],
          "links": ["client-svc"],
          "flows": [],
          "alt": "O cliente fala com o Service, não com o Pod."
        }
      },
      {
        "id": "virtual",
        "short": "virtual",
        "chapter": "technique",
        "title": "O IP que ninguém tem",
        "body": [
          "O ClusterIP é virtual: não existe em nenhuma interface. Nenhum nó responde por ele, e por isso <code>ping</code> no IP do Service não funciona.",
          "Ele só faz sentido para TCP e UDP. A tradução acontece nas regras do nó, antes do pacote sair."
        ],
        "changes": ["+ ClusterIP alocado"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "services": 1, "endpoints": 0, "vips": 1 },
        "scene": {
          "visible": ["svc"],
          "links": [],
          "flows": [],
          "status": { "svc": "ready" },
          "alt": "O endereço do Service é uma regra, não uma interface de rede."
        }
      },
      {
        "id": "seletor",
        "short": "seletor",
        "chapter": "technique",
        "title": "O seletor preenche a lista",
        "body": [
          "O Service tem um seletor. O controlador de endpoints procura Pods prontos que casam com ele e escreve os IPs em um EndpointSlice.",
          "Ninguém registra Pod à mão. Pod que nasce pronto entra; Pod que fica fora do seletor nunca entra."
        ],
        "changes": ["+ endpoints preenchidos"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "services": 1, "endpoints": 2, "vips": 1 },
        "scene": {
          "visible": ["client", "svc", "p1", "p2", "p3"],
          "links": ["client-svc", "svc-p1", "svc-p2", "svc-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "Dois Pods entram nos endpoints e o terceiro fica de fora."
        }
      },
      {
        "id": "tipos",
        "short": "tipos",
        "chapter": "technique",
        "title": "Três tipos, três alcances",
        "body": [
          "<code>ClusterIP</code> só dentro do cluster. <code>NodePort</code> abre uma porta em todo nó. <code>LoadBalancer</code> pede um balanceador ao provedor e inclui o NodePort.",
          "Cada um é um degrau: o LoadBalancer é um NodePort com um endereço externo na frente."
        ],
        "changes": ["+ exposição externa"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "services": 3, "endpoints": 2, "vips": 3 },
        "scene": {
          "visible": ["client", "svc", "p1"],
          "links": ["client-svc", "svc-p1"],
          "flows": [{ "link": "client-svc", "kind": "request", "rate": 0.45 }],
          "status": { "p1": "ready" },
          "alt": "O tráfego entra pelo endereço externo e chega ao Pod pelo endpoint."
        }
      },
      {
        "id": "headless",
        "short": "headless",
        "chapter": "technique",
        "title": "Service sem IP",
        "body": [
          "Com <code>clusterIP: None</code>, o Service não tem endereço virtual: o DNS devolve direto os IPs dos Pods.",
          "É o que o StatefulSet usa para dar nome por réplica, e o que você quer quando o cliente precisa escolher a instância."
        ],
        "changes": ["+ Service headless"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "services": 1, "endpoints": 2, "vips": 0 },
        "scene": {
          "visible": ["client", "p1", "p2"],
          "links": ["client-p1", "client-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Sem IP virtual, o cliente recebe os endereços dos Pods diretamente."
        }
      },
      {
        "id": "sem-endpoint",
        "short": "sem-endpoint",
        "chapter": "problem",
        "title": "Service sem endpoints",
        "body": [
          "Seletor que não casa com nenhum Pod pronto deixa a lista vazia. A conexão é recusada, mesmo com o Service existindo e os Pods rodando.",
          "<code>kubectl get endpoints</code> mostra <code>none</code>. É o primeiro comando a rodar quando o serviço não responde."
        ],
        "changes": ["! endpoints vazios"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "services": 1, "endpoints": 0, "vips": 1 },
        "scene": {
          "visible": ["client", "svc", "p3"],
          "links": ["client-svc", "svc-p3"],
          "flows": [],
          "status": { "svc": "crashed", "p3": "ready" },
          "alt": "O Pod roda, mas está fora do seletor e o Service fica sem endpoints."
        }
      },
      {
        "id": "sessao",
        "short": "sessao",
        "chapter": "insight",
        "title": "O balanceamento é por conexão",
        "body": [
          "A escolha do Pod acontece quando a conexão é aberta, não a cada pacote. Uma conexão longa fica no mesmo Pod até fechar.",
          "Isso explica distribuição desigual com poucos clientes e conexões persistentes. Não é bug do Service: é a natureza da tradução."
        ],
        "changes": ["+ afinidade reconhecida"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "services": 1, "endpoints": 2, "vips": 1 },
        "scene": {
          "visible": ["client", "svc", "p1", "p2"],
          "links": ["client-svc", "svc-p1", "svc-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Uma conexão aberta fica presa ao mesmo Pod até terminar."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Service dá endereço e nome estáveis a um conjunto de Pods escolhidos por rótulo. O IP é virtual e a tradução é feita no nó.",
          "ClusterIP, NodePort e LoadBalancer são degraus de alcance. Sem endpoints, o Service existe e não entrega."
        ],
        "changes": ["+ Service entendido"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "services": 1, "endpoints": 2, "vips": 1 },
        "scene": {
          "visible": ["client", "svc", "p1", "p2"],
          "links": ["client-svc", "svc-p1", "svc-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "A cena final: cliente, Service e dois endpoints saudáveis."
        }
      }
    ]
  },

  "endpoint-slices": {
    "id": "endpoint-slices",
    "title": "EndpointSlice: a lista que muda",
    "summary": "Por que o Endpoints virou fatias, o que cada fatia carrega e como isso aguenta milhares de Pods.",
    "minutes": 7,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["endpoints", "slices", "pods"],
    "legend": [
      { "id": "ctrl", "label": "Controlador", "color": "var(--violet)" },
      { "id": "slice", "label": "EndpointSlice", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que uma fatia contém", "step": 1 },
      { "text": "Por que fatiar resolve escala", "step": 3 },
      { "text": "O que o campo conditions carrega", "step": 4 },
      { "text": "Quem consome a fatia", "step": 6 }
    ],
    "world": {
      "ctrl": { "type": "node", "x": -5, "y": -4, "label": "controlador", "tone": "violet" },
      "s1": { "type": "db", "x": -2, "y": 0, "label": "fatia 1", "tone": "sand" },
      "s2": { "type": "db", "x": 3, "y": 0, "label": "fatia 2", "tone": "sand" },
      "p1": { "type": "pod", "x": -4, "y": 4, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 1, "y": 4, "label": "", "tone": "green" },
      "p3": { "type": "pod", "x": 5, "y": 4, "label": "", "tone": "green" }
    },
    "links": {
      "ctrl-s1": { "from": "ctrl", "to": "s1", "label": "escreve", "style": "solid" },
      "ctrl-s2": { "from": "ctrl", "to": "s2", "label": "escreve", "style": "solid" },
      "s1-p1": { "from": "s1", "to": "p1", "label": "", "style": "dashed" },
      "s1-p2": { "from": "s1", "to": "p2", "label": "", "style": "dashed" },
      "s2-p3": { "from": "s2", "to": "p3", "label": "", "style": "dashed" }
    },
    "steps": [
      {
        "id": "fatia",
        "short": "fatia",
        "chapter": "setup",
        "title": "Uma fatia, cem endereços",
        "body": [
          "Um EndpointSlice carrega até cem endereços, mais a família de IP e o Service a que pertence. Vários Pods em um objeto só.",
          "É o substituto do antigo <code>Endpoints</code>, que guardava tudo em um único objeto."
        ],
        "changes": ["+ primeira fatia"],
        "sources": [
          { "label": "EndpointSlice", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" }
        ],
        "metrics": { "endpoints": 2, "slices": 1, "pods": 2 },
        "scene": {
          "visible": ["ctrl", "s1", "p1", "p2"],
          "links": ["ctrl-s1", "s1-p1", "s1-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O controlador escreve uma fatia com dois endereços."
        }
      },
      {
        "id": "rotulo",
        "short": "rotulo",
        "chapter": "technique",
        "title": "A fatia aponta para o Service",
        "body": [
          "Cada fatia tem o rótulo <code>kubernetes.io/service-name</code>. É assim que o kube-proxy sabe a qual Service aqueles endereços pertencem.",
          "Sem esse rótulo, a fatia existe e ninguém a consome."
        ],
        "changes": ["+ vínculo com o Service"],
        "sources": [
          { "label": "EndpointSlice", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" }
        ],
        "metrics": { "endpoints": 2, "slices": 1, "pods": 2 },
        "scene": {
          "visible": ["s1", "p1", "p2"],
          "links": ["s1-p1", "s1-p2"],
          "flows": [],
          "status": { "s1": "ready" },
          "alt": "A fatia carrega o nome do Service a que pertence."
        }
      },
      {
        "id": "escala",
        "short": "escala",
        "chapter": "technique",
        "title": "Por que fatiar",
        "body": [
          "Com um objeto único, cada Pod novo reescrevia a lista inteira, e todo nó relia tudo. Com milhares de Pods, isso vira tráfego de controle absurdo.",
          "Fatiado, só a fatia que mudou é reescrita e só quem a observa é notificado."
        ],
        "changes": ["+ segunda fatia"],
        "sources": [
          { "label": "EndpointSlice", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" }
        ],
        "metrics": { "endpoints": 3, "slices": 2, "pods": 3 },
        "scene": {
          "visible": ["ctrl", "s1", "s2", "p1", "p2", "p3"],
          "links": ["ctrl-s1", "ctrl-s2", "s1-p1", "s1-p2", "s2-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "Com mais de cem endereços, uma segunda fatia é criada."
        }
      },
      {
        "id": "conditions",
        "short": "conditions",
        "chapter": "technique",
        "title": "Pronto, servindo, terminando",
        "body": [
          "Cada endereço traz condições: <code>ready</code>, <code>serving</code> e <code>terminating</code>. Elas dizem mais do que \\\"existe\\\".",
          "Pod que falhou na sonda de prontidão continua na fatia com <code>ready: false</code>. O consumidor decide o que fazer com isso."
        ],
        "changes": ["+ condições por endereço"],
        "sources": [
          { "label": "EndpointSlice", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" }
        ],
        "metrics": { "endpoints": 3, "slices": 2, "pods": 3 },
        "scene": {
          "visible": ["s1", "p1", "p2"],
          "links": ["s1-p1", "s1-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "new" },
          "alt": "Um endereço está na fatia mas não está pronto."
        }
      },
      {
        "id": "quem-le",
        "short": "quem-le",
        "chapter": "technique",
        "title": "Quem consome",
        "body": [
          "O kube-proxy observa as fatias e escreve regras de tradução no nó. O Ingress controller e o service mesh leem as mesmas fatias.",
          "Nenhum deles conversa com o controlador de endpoints. Todos observam o mesmo objeto, cada um fazendo a sua parte."
        ],
        "changes": ["+ consumidores ligados"],
        "sources": [
          { "label": "EndpointSlice", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" }
        ],
        "metrics": { "endpoints": 3, "slices": 2, "pods": 3 },
        "scene": {
          "visible": ["ctrl", "s1", "s2", "p1", "p2", "p3"],
          "links": ["ctrl-s1", "ctrl-s2", "s1-p1", "s1-p2", "s2-p3"],
          "flows": [{ "link": "ctrl-s1", "kind": "write", "rate": 0.4 }],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "Vários consumidores observam as mesmas fatias."
        }
      },
      {
        "id": "vazio",
        "short": "vazio",
        "chapter": "problem",
        "title": "Fatia vazia é sintoma",
        "body": [
          "Fatia com zero endereços e nenhum evento novo costuma significar seletor errado ou Pods que nunca ficam prontos.",
          "Olhar a fatia mostra o que o Service realmente tem, sem passar pelo kubectl get pods e adivinhar."
        ],
        "changes": ["! fatia sem endereços"],
        "sources": [
          { "label": "EndpointSlice", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" }
        ],
        "metrics": { "endpoints": 0, "slices": 1, "pods": 0 },
        "scene": {
          "visible": ["s1"],
          "links": [],
          "flows": [],
          "status": { "s1": "crashed" },
          "alt": "A fatia existe, mas está sem endereços."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "EndpointSlice é a lista de endereços de um Service, fatiada para escalar e com condições por endereço.",
          "Ela é o ponto de encontro entre quem descobre Pods e quem escreve regras de rede."
        ],
        "changes": ["+ EndpointSlice entendido"],
        "sources": [
          { "label": "EndpointSlice", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" }
        ],
        "metrics": { "endpoints": 3, "slices": 2, "pods": 3 },
        "scene": {
          "visible": ["ctrl", "s1", "s2", "p1", "p2", "p3"],
          "links": ["ctrl-s1", "ctrl-s2", "s1-p1", "s1-p2", "s2-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "A cena final: duas fatias e três Pods saudáveis."
        }
      }
    ]
  },

  "proxy-rules": {
    "id": "proxy-rules",
    "title": "kube-proxy: a tradução no nó",
    "summary": "Onde o IP virtual realmente vira entrega: regras de iptables ou IPVS escritas em cada nó, e o que acontece quando elas atrasam.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["rules", "services", "endpoints"],
    "legend": [
      { "id": "kp", "label": "kube-proxy", "color": "var(--violet)" },
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que o kube-proxy escreve", "step": 2 },
      { "text": "A diferença entre iptables e IPVS", "step": 3 },
      { "text": "Por que a primeira conexão falha", "step": 5 },
      { "text": "O que fazer quando as regras atrasam", "step": 6 }
    ],
    "world": {
      "kp": { "type": "node", "x": -5, "y": -4, "label": "kube-proxy", "tone": "violet" },
      "node": { "type": "node", "x": 0, "y": -1, "label": "nó", "tone": "sand" },
      "p1": { "type": "pod", "x": -2, "y": 4, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 3, "y": 4, "label": "", "tone": "green" }
    },
    "links": {
      "kp-node": { "from": "kp", "to": "node", "label": "escreve regras", "style": "solid" },
      "node-p1": { "from": "node", "to": "p1", "label": "DNAT", "style": "solid" },
      "node-p2": { "from": "node", "to": "p2", "label": "DNAT", "style": "solid" }
    },
    "steps": [
      {
        "id": "observa",
        "short": "observa",
        "chapter": "setup",
        "title": "Ele observa, não decide",
        "body": [
          "O kube-proxy roda em cada nó, observa Services e EndpointSlices e escreve regras locais de tradução.",
          "Ele não é proxy de tráfego: o pacote não passa por um processo. Quem redireciona é o kernel, seguindo as regras."
        ],
        "changes": ["+ observação ligada"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "rules": 0, "services": 1, "endpoints": 2 },
        "scene": {
          "visible": ["kp", "node"],
          "links": ["kp-node"],
          "flows": [],
          "status": { "node": "ready" },
          "alt": "O kube-proxy observa o cluster e escreve no nó."
        }
      },
      {
        "id": "regras",
        "short": "regras",
        "chapter": "technique",
        "title": "A regra de tradução",
        "body": [
          "Para cada Service, o nó ganha uma regra: pacote destinado ao ClusterIP é reescrito para o IP de um Pod do endpoint.",
          "É DNAT. O cliente acha que fala com 10.96.0.10, e o pacote sai para 10.244.1.5."
        ],
        "changes": ["+ regra de DNAT"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "rules": 2, "services": 1, "endpoints": 2 },
        "scene": {
          "visible": ["kp", "node", "p1", "p2"],
          "links": ["kp-node", "node-p1", "node-p2"],
          "flows": [{ "link": "node-p1", "kind": "request", "rate": 0.4 }],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O nó reescreve o destino do pacote para um dos Pods."
        }
      },
      {
        "id": "modos",
        "short": "modos",
        "chapter": "technique",
        "title": "iptables ou IPVS",
        "body": [
          "No modo iptables, a busca é uma cadeia linear: mais Services, mais regras, mais tempo por pacote. No modo IPVS, é uma tabela hash.",
          "Com milhares de Services, iptables começa a pesar. IPVS escala melhor, mas exige módulo de kernel."
        ],
        "changes": ["+ modo escolhido"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "rules": 4, "services": 2, "endpoints": 4 },
        "scene": {
          "visible": ["kp", "node", "p1", "p2"],
          "links": ["kp-node", "node-p1", "node-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "As regras crescem com o número de Services e endpoints."
        }
      },
      {
        "id": "sync",
        "short": "sync",
        "chapter": "technique",
        "title": "A janela de atraso",
        "body": [
          "Entre o Pod ficar pronto e a regra aparecer no nó existe um intervalo. Nesse intervalo o endpoint está na lista, mas o nó ainda não sabe.",
          "É por isso que readiness importa: o endereço só entra quando o Pod responde, reduzindo a chance de mandar tráfego para o vazio."
        ],
        "changes": ["+ atraso de sincronização"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "rules": 2, "services": 1, "endpoints": 2 },
        "scene": {
          "visible": ["kp", "node", "p1"],
          "links": ["kp-node", "node-p1"],
          "flows": [],
          "status": { "p1": "new" },
          "alt": "O Pod está na lista, mas a regra do nó ainda não foi escrita."
        }
      },
      {
        "id": "primeira",
        "short": "primeira",
        "chapter": "problem",
        "title": "A primeira conexão falha",
        "body": [
          "Cliente novo, Service recém-criado, conexão recusada na primeira tentativa e sucesso na segunda. Já viu isso.",
          "Quase sempre é a corrida entre o endpoint existir e a regra chegar ao nó. Um retry resolve; sem retry, vira incidente."
        ],
        "changes": ["! primeira conexão perdida"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "rules": 1, "services": 1, "endpoints": 1 },
        "scene": {
          "visible": ["node", "p1"],
          "links": ["node-p1"],
          "flows": [],
          "status": { "p1": "new", "node": "crashed" },
          "alt": "A conexão chega antes da regra existir no nó."
        }
      },
      {
        "id": "investigar",
        "short": "investigar",
        "chapter": "solution",
        "title": "Onde olhar",
        "body": [
          "Se o Service não entrega, a ordem é: endpoints têm IP? a regra existe no nó? o Pod responde na porta certa?",
          "Cada etapa elimina uma camada. Sem essa ordem, você acaba reiniciando o kube-proxy por um problema de seletor."
        ],
        "changes": ["+ ordem de diagnóstico"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "rules": 2, "services": 1, "endpoints": 2 },
        "scene": {
          "visible": ["kp", "node", "p1", "p2"],
          "links": ["kp-node", "node-p1", "node-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "A cadeia completa: endpoints, regra no nó e Pod respondendo."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "kube-proxy traduz IP virtual em IP de Pod, escrevendo regras no kernel de cada nó. Ele não move pacote.",
          "O atraso entre intenção e regra é real. Retry no cliente e readiness no Pod cobrem a maior parte dele."
        ],
        "changes": ["+ kube-proxy entendido"],
        "sources": [
          { "label": "IPs virtuais", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/" }
        ],
        "metrics": { "rules": 2, "services": 1, "endpoints": 2 },
        "scene": {
          "visible": ["kp", "node", "p1", "p2"],
          "links": ["kp-node", "node-p1", "node-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "A cena final: kube-proxy, nó e os dois endpoints."
        }
      }
    ]
  },

  "cluster-dns": {
    "id": "cluster-dns",
    "title": "DNS do cluster: nomes que resolvem",
    "summary": "Como um nome de Service vira IP, o que o CoreDNS consulta e por que o seu Pod às vezes não resolve nada.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["dns", "services", "queries"],
    "legend": [
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "coredns", "label": "CoreDNS", "color": "var(--violet)" },
      { "id": "svc", "label": "Service", "color": "var(--sand)" }
    ],
    "goals": [
      { "text": "O formato completo de um nome", "step": 2 },
      { "text": "Como o Pod descobre o servidor DNS", "step": 3 },
      { "text": "O que search faz com nome curto", "step": 4 },
      { "text": "Por que a resolução falha", "step": 6 }
    ],
    "world": {
      "pod": { "type": "pod", "x": -5, "y": 2, "label": "app", "tone": "green" },
      "coredns": { "type": "node", "x": -1, "y": -3, "label": "CoreDNS", "tone": "violet" },
      "svc": { "type": "node", "x": 4, "y": -3, "label": "checkout", "tone": "sand" },
      "ext": { "type": "ring", "x": 5, "y": 3, "label": "DNS externo", "tone": "rust" }
    },
    "links": {
      "pod-coredns": { "from": "pod", "to": "coredns", "label": "consulta", "style": "solid" },
      "coredns-svc": { "from": "coredns", "to": "svc", "label": "responde", "style": "solid" },
      "coredns-ext": { "from": "coredns", "to": "ext", "label": "encaminha", "style": "dashed" }
    },
    "steps": [
      {
        "id": "porque",
        "short": "porque",
        "chapter": "setup",
        "title": "Nome em vez de IP",
        "body": [
          "O IP do Service é estável, mas ainda é um número. O DNS do cluster deixa você escrever <code>checkout</code> e esquecer o endereço.",
          "Quem responde é o CoreDNS, que roda como qualquer outra carga do cluster."
        ],
        "changes": ["+ resolução de nomes"],
        "sources": [
          { "label": "DNS para Pod e Service", "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" }
        ],
        "metrics": { "dns": 1, "services": 1, "queries": 1 },
        "scene": {
          "visible": ["pod", "coredns", "svc"],
          "links": ["pod-coredns", "coredns-svc"],
          "flows": [{ "link": "pod-coredns", "kind": "request", "rate": 0.45 }],
          "alt": "O Pod pergunta ao CoreDNS e recebe o endereço do Service."
        }
      },
      {
        "id": "formato",
        "short": "formato",
        "chapter": "technique",
        "title": "O nome completo",
        "body": [
          "O nome completo é <code>servico.namespace.svc.cluster.local</code>. Dentro do mesmo namespace, <code>checkout</code> basta.",
          "Para um Pod específico, existe <code>ip-10-244-1-5.namespace.pod.cluster.local</code>. É o que permite falar com uma réplica nomeada."
        ],
        "changes": ["+ formato do nome"],
        "sources": [
          { "label": "DNS para Pod e Service", "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" }
        ],
        "metrics": { "dns": 1, "services": 2, "queries": 2 },
        "scene": {
          "visible": ["pod", "coredns", "svc"],
          "links": ["pod-coredns", "coredns-svc"],
          "flows": [],
          "alt": "O nome carrega serviço, namespace e domínio do cluster."
        }
      },
      {
        "id": "resolv",
        "short": "resolv",
        "chapter": "technique",
        "title": "Como o Pod descobre o servidor",
        "body": [
          "O kubelet escreve <code>/etc/resolv.conf</code> do contêiner com o IP do CoreDNS e a lista de domínios de busca.",
          "Não é configuração da sua imagem. Se a imagem sobrescreve esse arquivo, a resolução quebra."
        ],
        "changes": ["+ resolv.conf escrito"],
        "sources": [
          { "label": "DNS para Pod e Service", "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" }
        ],
        "metrics": { "dns": 1, "services": 2, "queries": 2 },
        "scene": {
          "visible": ["pod", "coredns"],
          "links": ["pod-coredns"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O Pod aponta para o CoreDNS no próprio arquivo de resolução."
        }
      },
      {
        "id": "search",
        "short": "search",
        "chapter": "technique",
        "title": "O search completa o nome",
        "body": [
          "Ao pedir <code>checkout</code>, o resolvedor tenta <code>checkout.&lt;namespace&gt;.svc.cluster.local</code>, depois outros sufixos, até acertar.",
          "É por isso que nome curto funciona dentro do namespace e falha fora dele. O sufixo tentado é o do seu Pod, não o do destino."
        ],
        "changes": ["+ busca por sufixo"],
        "sources": [
          { "label": "DNS para Pod e Service", "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" }
        ],
        "metrics": { "dns": 2, "services": 2, "queries": 4 },
        "scene": {
          "visible": ["pod", "coredns", "svc"],
          "links": ["pod-coredns", "coredns-svc"],
          "flows": [],
          "status": { "pod": "ready", "svc": "ready" },
          "alt": "O resolvedor tenta sufixos até encontrar o nome completo."
        }
      },
      {
        "id": "externo",
        "short": "externo",
        "chapter": "technique",
        "title": "E o mundo fora",
        "body": [
          "O CoreDNS também encaminha consultas que não são do cluster para os servidores do nó ou do provedor.",
          "Isso significa que DNS do cluster e DNS externo compartilham o mesmo caminho. Se um quebra, o outro também."
        ],
        "changes": ["+ encaminhamento externo"],
        "sources": [
          { "label": "DNS personalizado", "url": "https://kubernetes.io/docs/tasks/administer-cluster/dns-custom-nameservers/" }
        ],
        "metrics": { "dns": 2, "services": 2, "queries": 3 },
        "scene": {
          "visible": ["coredns", "ext", "svc"],
          "links": ["coredns-svc", "coredns-ext"],
          "flows": [{ "link": "coredns-ext", "kind": "request", "rate": 0.4 }],
          "alt": "Consultas que não são do cluster são encaminhadas para fora."
        }
      },
      {
        "id": "falha",
        "short": "falha",
        "chapter": "problem",
        "title": "Quando nada resolve",
        "body": [
          "Os sintomas clássicos: <code>no such host</code>, timeout de cinco segundos, e nada mais. Duas causas comuns são CoreDNS sem réplica saudável e Pod sem rota para ele.",
          "Antes de culpar o DNS, teste com o IP do Service. Se o IP funciona e o nome não, o problema é resolução."
        ],
        "changes": ["! resolução falhando"],
        "sources": [
          { "label": "DNS para Pod e Service", "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" }
        ],
        "metrics": { "dns": 0, "services": 2, "queries": 3 },
        "scene": {
          "visible": ["pod", "coredns"],
          "links": ["pod-coredns"],
          "flows": [],
          "status": { "coredns": "crashed" },
          "alt": "Sem CoreDNS saudável, nenhum nome do cluster resolve."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O CoreDNS resolve nomes de Service e de Pod, e encaminha o resto. O Pod recebe a configuração do kubelet.",
          "Nome curto depende do namespace do seu Pod. Testar com IP separa problema de DNS de problema de rede."
        ],
        "changes": ["+ DNS entendido"],
        "sources": [
          { "label": "DNS para Pod e Service", "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" }
        ],
        "metrics": { "dns": 1, "services": 1, "queries": 1 },
        "scene": {
          "visible": ["pod", "coredns", "svc"],
          "links": ["pod-coredns", "coredns-svc"],
          "flows": [],
          "status": { "pod": "ready", "svc": "ready" },
          "alt": "A cena final: Pod, CoreDNS e o Service resolvido."
        }
      }
    ]
  },

  "ingress": {
    "id": "ingress",
    "title": "Ingress e Gateway API: entrada por nome",
    "summary": "Como o tráfego de fora chega ao Service certo pelo host e pelo caminho, e por que a API mudou.",
    "minutes": 9,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["routes", "hosts", "tls"],
    "legend": [
      { "id": "client", "label": "Cliente", "color": "var(--violet)" },
      { "id": "ing", "label": "Ingress", "color": "var(--sand)" },
      { "id": "svc", "label": "Service", "color": "var(--sand2)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que o Ingress é e o que ele não é", "step": 1 },
      { "text": "Como host e caminho escolhem o Service", "step": 2 },
      { "text": "Por que sem controller não acontece nada", "step": 4 },
      { "text": "O que a Gateway API muda", "step": 5 }
    ],
    "world": {
      "client": { "type": "user", "x": -7, "y": 3, "label": "cliente", "tone": "violet" },
      "ing": { "type": "node", "x": -2, "y": -1, "label": "Ingress", "tone": "sand" },
      "a": { "type": "node", "x": 1, "y": -5, "label": "svc api", "tone": "sand" },
      "b": { "type": "node", "x": 5, "y": -2, "label": "svc web", "tone": "sand" },
      "p1": { "type": "pod", "x": 3, "y": 4, "label": "", "tone": "green" }
    },
    "links": {
      "client-ing": { "from": "client", "to": "ing", "label": "https", "style": "solid" },
      "ing-a": { "from": "ing", "to": "a", "label": "/api", "style": "solid" },
      "ing-b": { "from": "ing", "to": "b", "label": "/", "style": "solid" },
      "a-p1": { "from": "a", "to": "p1", "label": "", "style": "dashed" }
    },
    "steps": [
      {
        "id": "regra",
        "short": "regra",
        "chapter": "setup",
        "title": "É uma regra, não um proxy",
        "body": [
          "Ingress é um objeto que declara roteamento HTTP: host, caminho e o Service de destino. Ele não processa tráfego.",
          "Quem processa é o Ingress controller, uma carga que roda no cluster e lê esses objetos."
        ],
        "changes": ["+ regra de entrada"],
        "sources": [
          { "label": "Ingress", "url": "https://kubernetes.io/docs/concepts/services-networking/ingress/" }
        ],
        "metrics": { "routes": 1, "hosts": 1, "tls": 0 },
        "scene": {
          "visible": ["client", "ing", "b"],
          "links": ["client-ing", "ing-b"],
          "flows": [],
          "alt": "O cliente entra pelo Ingress e chega ao Service."
        }
      },
      {
        "id": "host-caminho",
        "short": "host-caminho",
        "chapter": "technique",
        "title": "Host e caminho",
        "body": [
          "<code>api.exemplo.com/api</code> vai para um Service; <code>api.exemplo.com/</code> vai para outro. A regra é comparada da mais específica para a mais genérica.",
          "É roteamento de camada 7: o controller lê o cabeçalho Host e o caminho, coisa que um Service comum não faz."
        ],
        "changes": ["+ duas rotas"],
        "sources": [
          { "label": "Ingress", "url": "https://kubernetes.io/docs/concepts/services-networking/ingress/" }
        ],
        "metrics": { "routes": 2, "hosts": 1, "tls": 0 },
        "scene": {
          "visible": ["client", "ing", "a", "b"],
          "links": ["client-ing", "ing-a", "ing-b"],
          "flows": [],
          "status": { "a": "ready", "b": "ready" },
          "alt": "Duas rotas dividem o tráfego entre dois Services."
        }
      },
      {
        "id": "tls",
        "short": "tls",
        "chapter": "technique",
        "title": "TLS termina no controller",
        "body": [
          "O certificado é referenciado por um Secret no campo <code>tls</code>. O controller termina o TLS e fala HTTP com o Service.",
          "Do controller para o Pod, o tráfego é da rede do cluster. Criptografar até o Pod é outra camada, com mTLS ou um proxy."
        ],
        "changes": ["+ TLS configurado"],
        "sources": [
          { "label": "Ingress", "url": "https://kubernetes.io/docs/concepts/services-networking/ingress/" }
        ],
        "metrics": { "routes": 2, "hosts": 1, "tls": 1 },
        "scene": {
          "visible": ["client", "ing", "a", "b", "p1"],
          "links": ["client-ing", "ing-a", "ing-b", "a-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "O Ingress termina o TLS e entrega em HTTP para o Service."
        }
      },
      {
        "id": "sem-controller",
        "short": "sem-controller",
        "chapter": "problem",
        "title": "O Ingress que não faz nada",
        "body": [
          "Sem controller instalado, o objeto Ingress é aceito e ignorado. Nenhum erro, nenhum tráfego, nenhum aviso.",
          "O <code>ingressClassName</code> precisa casar com um controller existente. Se não casa, o objeto fica órfão e silencioso."
        ],
        "changes": ["! Ingress sem controller"],
        "sources": [
          { "label": "Ingress", "url": "https://kubernetes.io/docs/concepts/services-networking/ingress/" }
        ],
        "metrics": { "routes": 2, "hosts": 1, "tls": 1 },
        "scene": {
          "visible": ["client", "ing"],
          "links": ["client-ing"],
          "flows": [],
          "status": { "ing": "crashed" },
          "alt": "A regra existe, mas ninguém a lê e o tráfego não passa."
        }
      },
      {
        "id": "gateway",
        "short": "gateway",
        "chapter": "technique",
        "title": "Gateway API separa os papéis",
        "body": [
          "Na Gateway API, a infraestrutura declara o <code>Gateway</code> e cada time declara a sua <code>HTTPRoute</code>. Papéis separados, permissões separadas.",
          "É a evolução do Ingress: mais tipos de rota, mais campos explícitos e menos annotation específica de fornecedor."
        ],
        "changes": ["+ rota na Gateway API"],
        "sources": [
          { "label": "Gateway API", "url": "https://kubernetes.io/docs/concepts/services-networking/gateway/" }
        ],
        "metrics": { "routes": 3, "hosts": 2, "tls": 1 },
        "scene": {
          "visible": ["client", "ing", "a", "b"],
          "links": ["client-ing", "ing-a", "ing-b"],
          "flows": [],
          "status": { "a": "ready", "b": "ready" },
          "alt": "O Gateway divide a configuração entre infraestrutura e times."
        }
      },
      {
        "id": "trafego",
        "short": "trafego",
        "chapter": "insight",
        "title": "O controller é o ponto único",
        "body": [
          "Todo o tráfego externo passa pelo controller. Ele precisa de réplicas, limites e orçamento de interrupção como qualquer carga.",
          "Ingress controller subdimensionado derruba o serviço inteiro sem que nenhum Pod da aplicação tenha falhado."
        ],
        "changes": ["+ controller como carga"],
        "sources": [
          { "label": "Ingress", "url": "https://kubernetes.io/docs/concepts/services-networking/ingress/" }
        ],
        "metrics": { "routes": 2, "hosts": 1, "tls": 1 },
        "scene": {
          "visible": ["client", "ing", "a", "p1"],
          "links": ["client-ing", "ing-a", "a-p1"],
          "flows": [{ "link": "client-ing", "kind": "request", "rate": 0.45 }],
          "status": { "p1": "ready" },
          "alt": "Todo o tráfego externo atravessa o mesmo controller."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Ingress roteia por host e caminho para Services, e o controller é quem executa. Sem controller, a regra é decoração.",
          "Gateway API separa infraestrutura de rota por time. Em ambos os casos, o controller é carga crítica do cluster."
        ],
        "changes": ["+ entrada entendida"],
        "sources": [
          { "label": "Ingress", "url": "https://kubernetes.io/docs/concepts/services-networking/ingress/" }
        ],
        "metrics": { "routes": 2, "hosts": 1, "tls": 1 },
        "scene": {
          "visible": ["client", "ing", "a", "b", "p1"],
          "links": ["client-ing", "ing-a", "ing-b", "a-p1"],
          "flows": [],
          "status": { "a": "ready", "b": "ready", "p1": "ready" },
          "alt": "A cena final: cliente, Ingress, dois Services e o Pod."
        }
      }
    ]
  },

  "network-policy": {
    "id": "network-policy",
    "title": "NetworkPolicy: quem pode falar com quem",
    "summary": "A política que transforma rede aberta em lista de permitidos, e o detalhe que faz muita gente errar: ela é aditiva e depende do plugin.",
    "minutes": 9,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["policies", "allows", "pods"],
    "legend": [
      { "id": "pol", "label": "Política", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "ext", "label": "Fora do cluster", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "O que muda quando existe uma política", "step": 1 },
      { "text": "Como escolher quem é selecionado", "step": 2 },
      { "text": "Por que políticas se somam", "step": 4 },
      { "text": "O que a política não controla", "step": 6 }
    ],
    "world": {
      "pol": { "type": "node", "x": 0, "y": -5, "label": "política", "tone": "sand" },
      "web": { "type": "pod", "x": -4, "y": 2, "label": "web", "tone": "green" },
      "api": { "type": "pod", "x": 0, "y": 2, "label": "api", "tone": "green" },
      "db": { "type": "pod", "x": 4, "y": 2, "label": "db", "tone": "green" },
      "ext": { "type": "ring", "x": -6, "y": -2, "label": "internet", "tone": "rust" }
    },
    "links": {
      "pol-api": { "from": "pol", "to": "api", "label": "seleciona", "style": "dashed" },
      "web-api": { "from": "web", "to": "api", "label": "permitido", "style": "solid" },
      "api-db": { "from": "api", "to": "db", "label": "permitido", "style": "solid" },
      "ext-api": { "from": "ext", "to": "api", "label": "negado", "style": "dashed" }
    },
    "steps": [
      {
        "id": "aberto",
        "short": "aberto",
        "chapter": "setup",
        "title": "O padrão é aberto",
        "body": [
          "Sem política, todo Pod fala com todo Pod. A rede plana do cluster garante alcance, e nada restringe.",
          "No momento em que uma política seleciona um Pod, ele passa a negar por padrão tudo que não está permitido."
        ],
        "changes": ["+ Pod selecionado por política"],
        "sources": [
          { "label": "NetworkPolicy", "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/" }
        ],
        "metrics": { "policies": 1, "allows": 0, "pods": 3 },
        "scene": {
          "visible": ["pol", "web", "api", "db"],
          "links": ["pol-api"],
          "flows": [],
          "status": { "web": "ready", "api": "ready", "db": "ready" },
          "alt": "A política seleciona o Pod api e muda o padrão dele."
        }
      },
      {
        "id": "seletor",
        "short": "seletor",
        "chapter": "technique",
        "title": "Quem é selecionado",
        "body": [
          "O <code>podSelector</code> diz a quem a política se aplica. O <code>policyTypes</code> diz se ela controla entrada, saída ou as duas.",
          "Uma política de entrada em <code>api</code> não afeta <code>web</code> nem <code>db</code>. Ela vale só para quem ela seleciona."
        ],
        "changes": ["+ seletor e direção"],
        "sources": [
          { "label": "NetworkPolicy", "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/" }
        ],
        "metrics": { "policies": 1, "allows": 0, "pods": 3 },
        "scene": {
          "visible": ["pol", "web", "api", "db"],
          "links": ["pol-api"],
          "flows": [],
          "status": { "api": "new" },
          "alt": "A política de entrada vale só para o Pod que ela seleciona."
        }
      },
      {
        "id": "permitir",
        "short": "permitir",
        "chapter": "technique",
        "title": "A lista de permitidos",
        "body": [
          "<code>from</code> lista quem pode entrar: por rótulo de Pod, por namespace ou por faixa de IP. Quem não casa, não entra.",
          "Permitir <code>web</code> falar com <code>api</code> e <code>api</code> falar com <code>db</code> é declarar duas regras, não uma rede."
        ],
        "changes": ["+ duas permissões"],
        "sources": [
          { "label": "NetworkPolicy", "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/" }
        ],
        "metrics": { "policies": 2, "allows": 2, "pods": 3 },
        "scene": {
          "visible": ["pol", "web", "api", "db"],
          "links": ["pol-api", "web-api", "api-db"],
          "flows": [{ "link": "web-api", "kind": "request", "rate": 0.4 }],
          "status": { "web": "ready", "api": "ready", "db": "ready" },
          "alt": "Duas permissões explícitas: web para api e api para db."
        }
      },
      {
        "id": "aditiva",
        "short": "aditiva",
        "chapter": "insight",
        "title": "Políticas se somam",
        "body": [
          "Duas políticas no mesmo Pod não se sobrescrevem: a união das permissões vale. Não existe ordem de precedência.",
          "É o oposto de firewall com regra final. Para negar algo, você simplesmente não permite em nenhuma política."
        ],
        "changes": ["+ união de permissões"],
        "sources": [
          { "label": "NetworkPolicy", "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/" }
        ],
        "metrics": { "policies": 3, "allows": 3, "pods": 3 },
        "scene": {
          "visible": ["pol", "web", "api", "db"],
          "links": ["pol-api", "web-api", "api-db"],
          "flows": [],
          "status": { "web": "ready", "api": "ready", "db": "ready" },
          "alt": "Três políticas no mesmo Pod somam permissões em vez de competir."
        }
      },
      {
        "id": "negado",
        "short": "negado",
        "chapter": "problem",
        "title": "O tráfego que some",
        "body": [
          "Aplicar a política derruba o serviço de um time que não foi incluído no <code>from</code>. O sintoma é timeout, sem erro de aplicação.",
          "O DNS é o caso mais comum: política de saída sem permitir o CoreDNS quebra a resolução de todo mundo naquele namespace."
        ],
        "changes": ["! saída bloqueada"],
        "sources": [
          { "label": "NetworkPolicy", "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/" }
        ],
        "metrics": { "policies": 2, "allows": 1, "pods": 3 },
        "scene": {
          "visible": ["pol", "web", "api", "ext"],
          "links": ["pol-api", "web-api", "ext-api"],
          "flows": [],
          "status": { "web": "ready", "api": "crashed" },
          "alt": "A política bloqueia a origem que não estava na lista e o tráfego some."
        }
      },
      {
        "id": "limites",
        "short": "limites",
        "chapter": "tradeoff",
        "title": "O que ela não faz",
        "body": [
          "A política depende do plugin: CNI que não implementa ignora o objeto em silêncio. Ela também não cobre tráfego entre Pods no mesmo nó em todos os modos, nem identidade por usuário.",
          "Ela controla IP e porta, não conteúdo. Para HTTP, quem decide é o proxy ou o mesh."
        ],
        "changes": ["+ limites da política"],
        "sources": [
          { "label": "NetworkPolicy", "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/" }
        ],
        "metrics": { "policies": 1, "allows": 1, "pods": 3 },
        "scene": {
          "visible": ["pol", "api", "db"],
          "links": ["pol-api", "api-db"],
          "flows": [],
          "status": { "api": "ready", "db": "ready" },
          "alt": "A política vale para IP e porta, dentro do que o plugin implementa."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "NetworkPolicy é lista de permitidos por seletor e direção. Quando existe, o padrão do Pod selecionado passa a ser negar.",
          "Políticas se somam, dependem do plugin e não olham conteúdo. Saída sem DNS liberado é a armadilha mais comum."
        ],
        "changes": ["+ política entendida"],
        "sources": [
          { "label": "NetworkPolicy", "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/" }
        ],
        "metrics": { "policies": 2, "allows": 2, "pods": 3 },
        "scene": {
          "visible": ["pol", "web", "api", "db"],
          "links": ["pol-api", "web-api", "api-db"],
          "flows": [],
          "status": { "web": "ready", "api": "ready", "db": "ready" },
          "alt": "A cena final: o caminho permitido de web para api e de api para db."
        }
      }
    ]
  }
});
