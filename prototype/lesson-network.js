window.LESSONS = Object.assign(window.LESSONS || {}, {
  "request-path": {
    "id": "request-path",
    "title": "O caminho de uma requisição",
    "summary": "Do nome do Service até o container: quem resolve, quem lista os Pods prontos e quem reescreve o destino do pacote.",
    "minutes": 14,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["dns", "conns", "backends"],
    "legend": [
      { "id": "control", "label": "Control plane", "color": "var(--violet)" },
      { "id": "node", "label": "Nó worker", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "traffic", "label": "Requisição", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Quem traduz o nome do Service em IP", "step": 2 },
      { "text": "Por que o IP do Service não existe em interface", "step": 3 },
      { "text": "Quem decide quais Pods recebem tráfego", "step": 5 },
      { "text": "O que o kube-proxy escreve no nó", "step": 6 },
      { "text": "Por que um Pod doente sai da rotação", "step": 9 },
      { "text": "Quando não existe VIP nenhum", "step": 11 }
    ],
    "world": {
      "client": { "type": "user", "x": -6.5, "y": 6.5, "label": "cliente", "tone": "sand" },
      "dns": { "type": "node", "x": -7.5, "y": -1, "label": "CoreDNS", "tone": "violet" },
      "ctrl": { "type": "node", "x": -1.5, "y": -6.2, "label": "control plane", "tone": "violet" },
      "slice": { "type": "db", "x": 4, "y": -3, "label": "EndpointSlice", "tone": "violet" },
      "service": { "type": "ring", "x": 4, "y": 1, "label": "Service", "tone": "rust" },
      "proxy": { "type": "node", "x": -2.5, "y": 1.5, "label": "kube-proxy", "tone": "sand" },
      "node1": { "type": "node", "x": -5, "y": 4, "label": "nó 1", "tone": "sand" },
      "node2": { "type": "node", "x": -1.5, "y": 4, "label": "nó 2", "tone": "sand" },
      "pod1": { "type": "pod", "x": -5.6, "y": 4, "z": 0.85, "label": "", "tone": "green" },
      "pod2": { "type": "pod", "x": -4.4, "y": 4, "z": 0.85, "label": "", "tone": "green" },
      "pod3": { "type": "pod", "x": -1.5, "y": 4, "z": 0.85, "label": "", "tone": "green" }
    },
    "links": {
      "client-dns": { "from": "client", "to": "dns", "label": "DNS", "style": "solid", "bend": 30 },
      "client-service": { "from": "client", "to": "service", "label": "HTTPS", "style": "solid", "bend": -90 },
      "proxy-service": { "from": "proxy", "to": "service", "label": "watch", "style": "dashed" },
      "proxy-slice": { "from": "proxy", "to": "slice", "label": "watch", "style": "dashed" },
      "proxy-node1": { "from": "proxy", "to": "node1", "label": "regras", "style": "dashed" },
      "proxy-node2": { "from": "proxy", "to": "node2", "label": "regras", "style": "dashed" },
      "ctrl-slice": { "from": "ctrl", "to": "slice", "label": "mantém", "style": "dashed" },
      "service-node1": { "from": "service", "to": "node1", "label": "", "style": "solid" },
      "service-node2": { "from": "service", "to": "node2", "label": "", "style": "solid" },
      "service-slice": { "from": "service", "to": "slice", "label": "sem selector", "style": "dashed" },
      "slice-node1": { "from": "slice", "to": "node1", "label": "", "style": "dashed" }
    },
    "steps": [
      {
        "id": "nome",
        "short": "nome",
        "chapter": "setup",
        "title": "Ninguém decora IP de Pod",
        "body": [
          "O cliente chama <code>api.default.svc.cluster.local</code>, não um endereço de Pod. O nome é estável; os Pods por trás dele não são.",
          "O primeiro problema é de tradução: alguém precisa transformar esse nome em um endereço que a rede entenda."
        ],
        "changes": ["+ pedido para o nome do Service"],
        "sources": [
          { "label": "DNS para Pods e Services", "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/#dns-records" }
        ],
        "metrics": { "dns": 0, "conns": 0, "backends": 0 },
        "scene": {
          "visible": ["client", "service"],
          "links": ["client-service"],
          "flows": [{ "link": "client-service", "kind": "request", "rate": 0.5 }],
          "card": { "title": "nome", "lines": ["api.default.svc", "cluster.local"] },
          "alt": "Um cliente, à esquerda, envia uma requisição para o nome do Service. Nenhum IP de Pod aparece."
        }
      },
      {
        "id": "dns",
        "short": "dns",
        "chapter": "technique",
        "title": "O DNS do cluster responde",
        "body": [
          "O Pod pergunta ao DNS do cluster, normalmente o <b>CoreDNS</b>, qual é o endereço daquele nome. O kubelet já deixou o servidor DNS no <code>/etc/resolv.conf</code> do Pod.",
          "A resposta é o <b>ClusterIP</b> do Service: um endereço estável que existe enquanto o Service existir."
        ],
        "changes": ["+ resposta DNS com o ClusterIP"],
        "sources": [
          { "label": "Registros DNS de Services", "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/#dns-records" },
          { "label": "resolv.conf do Pod", "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" }
        ],
        "metrics": { "dns": 1, "conns": 0, "backends": 0 },
        "scene": {
          "visible": ["client", "dns", "service"],
          "links": ["client-dns", "client-service"],
          "flows": [{ "link": "client-dns", "kind": "request", "rate": 0.5 }],
          "pulse": ["dns"],
          "card": { "title": "resposta (exemplo)", "lines": ["tipo: A/AAAA", "valor: 10.96.0.42"] },
          "alt": "O cliente consulta o CoreDNS, que devolve o ClusterIP do Service."
        }
      },
      {
        "id": "vip",
        "short": "vip",
        "chapter": "problem",
        "title": "O IP do Service não está em lugar nenhum",
        "body": [
          "O ClusterIP é um <b>IP virtual</b>: não existe em nenhuma interface de nó ou de Pod. Ninguém pode simplesmente abrir uma conexão até ele.",
          "Por isso o cluster precisa de regras de tradução. Sem elas, o pacote sai e não chega a lugar algum."
        ],
        "changes": ["! ClusterIP não é uma interface de rede"],
        "sources": [
          { "label": "IPs virtuais e proxies", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/#proxy-modes" }
        ],
        "metrics": { "dns": 1, "conns": 0, "backends": 0 },
        "scene": {
          "visible": ["client", "service", "proxy"],
          "links": ["client-service", "proxy-service"],
          "flows": [{ "link": "client-service", "kind": "request", "rate": 0.45 }],
          "pulse": ["service"],
          "card": { "title": "ClusterIP (exemplo)", "lines": ["10.96.0.42", "não é interface", "é regra"] },
          "alt": "O pacote segue para o IP virtual do Service. O kube-proxy observa o Service."
        }
      },
      {
        "id": "selector",
        "short": "selector",
        "chapter": "technique",
        "title": "O Service escolhe Pods por label",
        "body": [
          "O Service não conhece Pods por nome. Ele declara um <code>selector</code>, por exemplo <code>app: api</code>, e a porta que traduz para o container.",
          "Pod que não tem o label não entra. Label trocado é uma das causas mais comuns de Service sem backend."
        ],
        "changes": ["+ selector app=api", "+ porta 80 para targetPort 8080"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/#endpointslices" }
        ],
        "metrics": { "dns": 1, "conns": 0, "backends": 0 },
        "scene": {
          "visible": ["ctrl", "slice", "service"],
          "links": ["ctrl-slice"],
          "flows": [{ "link": "ctrl-slice", "kind": "write", "rate": 0.4 }],
          "card": { "title": "Service", "lines": ["selector: app=api", "port: 80", "targetPort: 8080"] },
          "alt": "O control plane liga o Service ao EndpointSlice. O Service declara selector e portas."
        }
      },
      {
        "id": "slice",
        "short": "slice",
        "chapter": "technique",
        "title": "EndpointSlice lista quem pode receber",
        "body": [
          "O control plane mantém um ou mais <b>EndpointSlice</b>: listas com os IPs dos Pods que casam com o selector. Por padrão, cada fatia fica com até 100 endpoints.",
          "Cada endpoint carrega condições. <code>ready</code> e <code>serving</code> dizem se ele pode receber tráfego, e para Pods isso espelha a condição Ready do Pod."
        ],
        "changes": ["+ 3 endpoints prontos"],
        "sources": [
          { "label": "EndpointSlice", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" },
          { "label": "Condições", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/#conditions" }
        ],
        "metrics": { "dns": 1, "conns": 0, "backends": 3 },
        "scene": {
          "visible": ["ctrl", "slice", "node1", "node2", "pod1", "pod2", "pod3"],
          "links": ["ctrl-slice", "slice-node1"],
          "flows": [{ "link": "ctrl-slice", "kind": "write", "rate": 0.4 }],
          "status": { "pod1": "ready", "pod2": "ready", "pod3": "ready" },
          "card": { "title": "EndpointSlice", "lines": ["3 endereços", "ready: true", "serving: true"] },
          "alt": "O control plane mantém o EndpointSlice com os IPs dos três Pods prontos."
        }
      },
      {
        "id": "kubeproxy",
        "short": "kube-proxy",
        "chapter": "technique",
        "title": "O kube-proxy programa cada nó",
        "body": [
          "O <b>kube-proxy</b> roda em cada nó, observa Services e EndpointSlices e escreve regras no sistema operacional: iptables, IPVS ou nftables, conforme o modo.",
          "Em clusters com eBPF no lugar do kube-proxy, a tradução acontece no kernel. O contrato é o mesmo: o VIP funciona em qualquer nó."
        ],
        "changes": ["+ regras no nó 1", "+ regras no nó 2"],
        "sources": [
          { "label": "Modos de proxy", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/#proxy-modes" }
        ],
        "metrics": { "dns": 1, "conns": 0, "backends": 3 },
        "scene": {
          "visible": ["proxy", "service", "slice", "node1", "node2"],
          "links": ["proxy-service", "proxy-slice", "proxy-node1", "proxy-node2"],
          "flows": [
            { "link": "proxy-service", "kind": "write", "rate": 0.35 },
            { "link": "proxy-node1", "kind": "write", "rate": 0.45 },
            { "link": "proxy-node2", "kind": "write", "rate": 0.4 }
          ],
          "pulse": ["node1", "node2"],
          "card": { "title": "kube-proxy", "lines": ["watch: Service", "watch: EndpointSlice", "modo: iptables"] },
          "alt": "O kube-proxy observa o Service e o EndpointSlice e escreve regras nos dois nós."
        }
      },
      {
        "id": "dnat",
        "short": "dnat",
        "chapter": "technique",
        "title": "O destino é reescrito no caminho",
        "body": [
          "O pacote chega ao nó com destino ao VIP. A regra escolhe um backend e reescreve o destino para o IP do Pod, o <b>destination NAT</b>.",
          "O IP de origem do cliente não é reescrito. Para o Pod, a conexão parece vir do cliente original."
        ],
        "changes": ["+ DNAT para 10.244.1.7"],
        "sources": [
          { "label": "Modo iptables", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/#proxy-mode-iptables" }
        ],
        "metrics": { "dns": 1, "conns": 1, "backends": 3 },
        "scene": {
          "visible": ["client", "service", "proxy", "node1", "pod1"],
          "links": ["client-service", "proxy-node1", "service-node1"],
          "flows": [
            { "link": "client-service", "kind": "request", "rate": 0.6 },
            { "link": "service-node1", "kind": "request", "rate": 0.6 }
          ],
          "status": { "pod1": "ready" },
          "card": { "title": "regra (exemplo)", "lines": ["destino: 10.96.0.42:80", "DNAT: 10.244.1.7:8080"] },
          "alt": "A requisição chega ao nó 1 e é redirecionada para o Pod 1 por destination NAT."
        }
      },
      {
        "id": "conexao",
        "short": "conexão",
        "chapter": "insight",
        "title": "Uma conexão, um backend",
        "body": [
          "Por padrão o kube-proxy escolhe um backend por conexão, de forma aleatória. Duas conexões do mesmo cliente podem cair em Pods diferentes.",
          "Se isso for problema, <code>sessionAffinity: ClientIP</code> prende o cliente ao mesmo Pod, com timeout padrão de 10800 segundos."
        ],
        "changes": ["+ 2 conexões em Pods diferentes"],
        "sources": [
          { "label": "Afinidade de sessão", "url": "https://kubernetes.io/docs/reference/networking/virtual-ips/#session-affinity" }
        ],
        "metrics": { "dns": 1, "conns": 2, "backends": 3 },
        "scene": {
          "visible": ["client", "service", "node1", "node2", "pod1", "pod2", "pod3"],
          "links": ["client-service", "service-node1", "service-node2"],
          "flows": [
            { "link": "service-node1", "kind": "request", "rate": 0.5 },
            { "link": "service-node2", "kind": "request", "rate": 0.5 }
          ],
          "status": { "pod1": "ready", "pod2": "ready", "pod3": "ready" },
          "card": { "title": "sessionAffinity", "lines": ["padrão: None", "ClientIP: mesmo Pod", "timeout: 10800s"] },
          "alt": "Duas conexões do cliente saem do Service para Pods em nós diferentes."
        }
      },
      {
        "id": "notready",
        "short": "notready",
        "chapter": "tradeoff",
        "title": "Readiness falhou, saiu da lista",
        "body": [
          "Se a <b>readiness probe</b> falha, o Pod continua rodando, mas a condição Ready fica falsa. O endpoint deixa de ser <code>ready</code> e <code>serving</code>.",
          "Novas conexões não vão mais para ele. É assim que um Pod doente sai da rotação sem ninguém editar o Service."
        ],
        "changes": ["! Pod 2 fora do EndpointSlice"],
        "sources": [
          { "label": "Condições do endpoint", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/#conditions" },
          { "label": "Readiness probe", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }
        ],
        "metrics": { "dns": 1, "conns": 2, "backends": 2 },
        "scene": {
          "visible": ["service", "slice", "node1", "node2", "pod1", "pod2", "pod3"],
          "links": ["service-node1", "service-node2", "slice-node1"],
          "flows": [],
          "status": { "pod1": "ready", "pod2": "crashed", "pod3": "ready" },
          "pulse": ["slice"],
          "card": { "title": "condições", "lines": ["pod2 ready: false", "serving: false", "tráfego: outros Pods"] },
          "alt": "O Pod 2 falhou na readiness e ficou apagado. O tráfego segue para os Pods 1 e 3."
        }
      },
      {
        "id": "sem-selector",
        "short": "sem selector",
        "chapter": "tradeoff",
        "title": "Quando o Service não escolhe ninguém",
        "body": [
          "Sem <code>selector</code>, o control plane não cria EndpointSlice automático. Alguém precisa criar o EndpointSlice apontando para IPs, e o Service só encaminha para eles.",
          "É o caminho para service discovery externo, como um banco fora do cluster, ou para migrar um serviço aos poucos."
        ],
        "changes": ["+ Service sem selector", "+ endpoints mantidos à mão"],
        "sources": [
          { "label": "Services sem selector", "url": "https://kubernetes.io/docs/concepts/services-networking/service/#services-without-selectors" }
        ],
        "metrics": { "dns": 1, "conns": 2, "backends": 2 },
        "scene": {
          "visible": ["service", "slice"],
          "links": ["service-slice"],
          "flows": [],
          "pulse": ["slice"],
          "card": { "title": "Service", "lines": ["selector: (vazio)", "clusterIP: 10.96.0.50", "endpoints: manuais"] },
          "alt": "Um Service sem selector aponta para um EndpointSlice mantido à mão."
        }
      },
      {
        "id": "headless",
        "short": "headless",
        "chapter": "insight",
        "title": "Sem VIP, o DNS entrega os Pods",
        "body": [
          "Com <code>clusterIP: None</code> o Service é <b>headless</b>: não há VIP, o kube-proxy não trata esse Service e não existe balanceamento da plataforma.",
          "O DNS passa a devolver os IPs dos Pods. O cliente escolhe, o que serve para bancos e para quem precisa falar com cada réplica."
        ],
        "changes": ["! sem ClusterIP", "+ DNS devolve IPs dos Pods"],
        "sources": [
          { "label": "Headless Services", "url": "https://kubernetes.io/docs/concepts/services-networking/service/#headless-services" }
        ],
        "metrics": { "dns": 2, "conns": 2, "backends": 3 },
        "scene": {
          "visible": ["client", "dns", "node1", "node2", "pod1", "pod2", "pod3"],
          "links": ["client-dns"],
          "flows": [{ "link": "client-dns", "kind": "request", "rate": 0.5 }],
          "pulse": ["dns"],
          "status": { "pod1": "ready", "pod2": "ready", "pod3": "ready" },
          "card": { "title": "headless", "lines": ["clusterIP: None", "DNS: 3 IPs", "kube-proxy: fora"] },
          "alt": "O cliente consulta o DNS e recebe os IPs dos três Pods diretamente, sem VIP."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Quatro peças, um caminho",
        "body": [
          "O DNS resolve o nome para o ClusterIP. O control plane mantém o EndpointSlice com os Pods prontos. O kube-proxy traduz o destino no nó. O Service é só o nome estável que amarra tudo.",
          "Quando algo não responde, a ordem de investigação é essa: nome, DNS, endpoints, regras do nó."
        ],
        "changes": ["+ caminho completo"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" },
          { "label": "EndpointSlice", "url": "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/" }
        ],
        "metrics": { "dns": 2, "conns": 3, "backends": 3 },
        "scene": {
          "visible": ["client", "dns", "ctrl", "slice", "service", "node1", "node2", "pod1", "pod2", "pod3"],
          "links": ["client-dns", "client-service", "ctrl-slice", "service-node1", "service-node2"],
          "flows": [
            { "link": "client-service", "kind": "request", "rate": 0.5 },
            { "link": "service-node1", "kind": "request", "rate": 0.55 },
            { "link": "service-node2", "kind": "request", "rate": 0.45 }
          ],
          "status": { "pod1": "ready", "pod2": "ready", "pod3": "ready" },
          "card": { "title": "resumo", "lines": ["DNS: nome para VIP", "EndpointSlice: Pods prontos", "kube-proxy: DNAT"] },
          "alt": "A cena completa: cliente, DNS, control plane, Service, EndpointSlice, dois nós e três Pods."
        }
      }
    ]
  }
});