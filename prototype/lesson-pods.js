window.LESSONS = Object.assign(window.LESSONS || {}, {
  "pod-anatomy": {
    "id": "pod-anatomy",
    "title": "Anatomia de um Pod",
    "summary": "Por que o Pod existe quando o contêiner já existia: rede compartilhada, volumes compartilhados e ciclo único.",
    "minutes": 9,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["containers", "volumes", "ips"],
    "legend": [
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "net", "label": "Rede", "color": "var(--violet)" },
      { "id": "vol", "label": "Volume", "color": "var(--sand)" }
    ],
    "goals": [
      { "text": "Por que o Pod não é só um contêiner", "step": 1 },
      { "text": "O que todos os contêineres dividem", "step": 2 },
      { "text": "Por que existe o contêiner de pausa", "step": 3 },
      { "text": "O que o volume resolve", "step": 5 }
    ],
    "world": {
      "pod": { "type": "node", "x": 0, "y": -1, "label": "Pod", "tone": "green" },
      "c1": { "type": "pod", "x": -3, "y": 2, "label": "app", "tone": "green" },
      "c2": { "type": "pod", "x": 1, "y": 2, "label": "sidecar", "tone": "sand" },
      "net": { "type": "node", "x": -4, "y": -4, "label": "IP do Pod", "tone": "violet" },
      "vol": { "type": "db", "x": 4, "y": -3, "label": "volume", "tone": "sand" }
    },
    "links": {
      "pod-c1": { "from": "pod", "to": "c1", "label": "", "style": "dashed" },
      "pod-c2": { "from": "pod", "to": "c2", "label": "", "style": "dashed" },
      "pod-net": { "from": "pod", "to": "net", "label": "compartilha", "style": "solid" },
      "c1-vol": { "from": "c1", "to": "vol", "label": "monta", "style": "solid" },
      "c2-vol": { "from": "c2", "to": "vol", "label": "monta", "style": "solid" }
    },
    "steps": [
      {
        "id": "porque",
        "short": "porque",
        "chapter": "setup",
        "title": "Um contêiner não bastava",
        "body": [
          "Se o Pod fosse só um contêiner, bastaria chamar de contêiner. Ele existe porque algumas coisas precisam nascer, viver e morrer juntas.",
          "Rede, endereço, volumes e ciclo de vida são do Pod. Os processos dentro dele são os contêineres."
        ],
        "changes": ["+ Pod como unidade"],
        "sources": [
          { "label": "Pods", "url": "https://kubernetes.io/docs/concepts/workloads/pods/" }
        ],
        "metrics": { "containers": 1, "volumes": 0, "ips": 1 },
        "scene": {
          "visible": ["pod", "c1"],
          "links": ["pod-c1"],
          "flows": [],
          "status": { "c1": "ready" },
          "alt": "Um Pod com um único contêiner: a menor unidade agendável."
        }
      },
      {
        "id": "rede",
        "short": "rede",
        "chapter": "technique",
        "title": "Uma rede para todos",
        "body": [
          "Todos os contêineres do Pod dividem o mesmo espaço de rede e o mesmo endereço IP. Eles se falam por <code>localhost</code>.",
          "Não há NAT entre eles, nem porta para negociar. Dois contêineres não podem usar a mesma porta no mesmo Pod."
        ],
        "changes": ["+ rede compartilhada"],
        "sources": [
          { "label": "Pods", "url": "https://kubernetes.io/docs/concepts/workloads/pods/" }
        ],
        "metrics": { "containers": 2, "volumes": 0, "ips": 1 },
        "scene": {
          "visible": ["pod", "c1", "c2", "net"],
          "links": ["pod-c1", "pod-c2", "pod-net"],
          "flows": [],
          "status": { "c1": "ready", "c2": "ready" },
          "alt": "Dois contêineres no mesmo Pod compartilham um único IP."
        }
      },
      {
        "id": "pausa",
        "short": "pausa",
        "chapter": "technique",
        "title": "O contêiner invisível",
        "body": [
          "O runtime cria um contêiner de pausa, que não faz nada além de segurar o espaço de rede. Ele é o dono do IP do Pod.",
          "Quando ele morre, o Pod morre. É por isso que reiniciar um contêiner não muda o endereço do Pod."
        ],
        "changes": ["+ contêiner de pausa"],
        "sources": [
          { "label": "Pods", "url": "https://kubernetes.io/docs/concepts/workloads/pods/" },
          { "label": "CRI", "url": "https://kubernetes.io/docs/concepts/architecture/cri/" }
        ],
        "metrics": { "containers": 3, "volumes": 0, "ips": 1 },
        "scene": {
          "visible": ["pod", "c1", "net"],
          "links": ["pod-c1", "pod-net"],
          "flows": [],
          "status": { "c1": "ready" },
          "alt": "O contêiner de pausa mantém o espaço de rede do Pod."
        }
      },
      {
        "id": "volumes",
        "short": "volumes",
        "chapter": "technique",
        "title": "Um disco para dois",
        "body": [
          "Volumes são declarados no Pod e montados em cada contêiner que precisa deles. É a forma de dois processos trocarem arquivo.",
          "O volume sobrevive ao reinício do contêiner. Ele não sobrevive à morte do Pod, a não ser que venha de fora."
        ],
        "changes": ["+ volume compartilhado"],
        "sources": [
          { "label": "Volumes", "url": "https://kubernetes.io/docs/concepts/storage/volumes/" }
        ],
        "metrics": { "containers": 2, "volumes": 1, "ips": 1 },
        "scene": {
          "visible": ["pod", "c1", "c2", "vol"],
          "links": ["pod-c1", "pod-c2", "c1-vol", "c2-vol"],
          "flows": [],
          "status": { "c1": "ready", "c2": "ready" },
          "alt": "Dois contêineres montam o mesmo volume e trocam arquivos por ele."
        }
      },
      {
        "id": "ciclo",
        "short": "ciclo",
        "chapter": "technique",
        "title": "Um ciclo, várias políticas",
        "body": [
          "<code>restartPolicy</code> é do Pod: <code>Always</code>, <code>OnFailure</code> ou <code>Never</code>. Ela vale para todos os contêineres.",
          "Por isso um Job usa <code>OnFailure</code> e um Deployment usa <code>Always</code>. A política diz o que fazer quando o processo termina."
        ],
        "changes": ["+ política de reinício"],
        "sources": [
          { "label": "Ciclo do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }
        ],
        "metrics": { "containers": 2, "volumes": 1, "ips": 1 },
        "scene": {
          "visible": ["pod", "c1", "c2"],
          "links": ["pod-c1", "pod-c2"],
          "flows": [],
          "status": { "c1": "ready", "c2": "ready" },
          "alt": "Os dois contêineres seguem a mesma política de reinício do Pod."
        }
      },
      {
        "id": "nao-escala",
        "short": "nao-escala",
        "chapter": "insight",
        "title": "Pod não é réplica",
        "body": [
          "Você não escala um Pod: cria outro. Pod é descartável por desenho, e o controlador é quem mantém a quantidade.",
          "É por isso que Pod criado à mão não volta se o nó morrer. Sem controlador, ninguém reconstrói a intenção."
        ],
        "changes": ["+ Pod descartável"],
        "sources": [
          { "label": "Pods", "url": "https://kubernetes.io/docs/concepts/workloads/pods/" }
        ],
        "metrics": { "containers": 2, "volumes": 1, "ips": 2 },
        "scene": {
          "visible": ["pod", "c1", "net"],
          "links": ["pod-c1", "pod-net"],
          "flows": [],
          "status": { "c1": "ready" },
          "alt": "O Pod é uma instância descartável, não um objeto que se multiplica."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O Pod é a unidade de rede, de volume e de política de reinício. Os contêineres são processos dentro dela.",
          "Compartilham IP e localhost, não compartilham sistema de arquivos a não ser por volume."
        ],
        "changes": ["+ anatomia entendida"],
        "sources": [
          { "label": "Pods", "url": "https://kubernetes.io/docs/concepts/workloads/pods/" }
        ],
        "metrics": { "containers": 2, "volumes": 1, "ips": 1 },
        "scene": {
          "visible": ["pod", "c1", "c2", "net", "vol"],
          "links": ["pod-c1", "pod-c2", "pod-net", "c1-vol", "c2-vol"],
          "flows": [],
          "status": { "c1": "ready", "c2": "ready" },
          "alt": "A cena final: Pod com dois contêineres, um IP e um volume."
        }
      }
    ]
  },

  "init-sidecar": {
    "id": "init-sidecar",
    "title": "Init, sidecar e efêmero",
    "summary": "Três jeitos de rodar um contêiner que não é o principal, e o que cada um garante sobre ordem e vida.",
    "minutes": 10,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["containers", "init", "sidecars"],
    "legend": [
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "init", "label": "Init", "color": "var(--sand)" },
      { "id": "app", "label": "App", "color": "var(--green2)" },
      { "id": "dbg", "label": "Efêmero", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "O que um init container garante", "step": 1 },
      { "text": "O que muda no sidecar nativo", "step": 3 },
      { "text": "Para que serve um contêiner efêmero", "step": 5 },
      { "text": "Qual dos três usar", "step": 6 }
    ],
    "world": {
      "pod": { "type": "node", "x": 0, "y": -2, "label": "Pod", "tone": "green" },
      "i1": { "type": "pod", "x": -5, "y": 2, "label": "init", "tone": "sand" },
      "app": { "type": "pod", "x": -1, "y": 2, "label": "app", "tone": "green" },
      "sc": { "type": "pod", "x": 3, "y": 2, "label": "sidecar", "tone": "sand" },
      "dbg": { "type": "pod", "x": 6, "y": -4, "label": "debug", "tone": "rust" }
    },
    "links": {
      "pod-i1": { "from": "pod", "to": "i1", "label": "antes", "style": "dashed" },
      "pod-app": { "from": "pod", "to": "app", "label": "principal", "style": "solid" },
      "pod-sc": { "from": "pod", "to": "sc", "label": "junto", "style": "solid" },
      "pod-dbg": { "from": "pod", "to": "dbg", "label": "depois", "style": "dashed" }
    },
    "steps": [
      {
        "id": "init",
        "short": "init",
        "chapter": "setup",
        "title": "Init roda antes",
        "body": [
          "Init containers rodam em ordem, um por vez, antes de qualquer contêiner principal. Se um falha, o Pod não inicia.",
          "Servem para o que precisa acontecer antes: esperar o banco subir, baixar um arquivo, ajustar permissão de volume."
        ],
        "changes": ["+ init container"],
        "sources": [
          { "label": "Init containers", "url": "https://kubernetes.io/docs/concepts/workloads/pods/init-containers/" }
        ],
        "metrics": { "containers": 2, "init": 1, "sidecars": 0 },
        "scene": {
          "visible": ["pod", "i1"],
          "links": ["pod-i1"],
          "flows": [{ "link": "pod-i1", "kind": "start", "rate": 0.4 }],
          "status": { "i1": "new" },
          "alt": "O init container roda sozinho antes do contêiner principal."
        }
      },
      {
        "id": "ordem",
        "short": "ordem",
        "chapter": "technique",
        "title": "Ordem, não paralelo",
        "body": [
          "Com três init containers, o segundo só começa quando o primeiro termina com sucesso. Não há paralelismo entre eles.",
          "Se um deles falha e a política permite, o Pod reinicia o init do começo. É por isso que init precisa ser idempotente."
        ],
        "changes": ["+ init em sequência"],
        "sources": [
          { "label": "Init containers", "url": "https://kubernetes.io/docs/concepts/workloads/pods/init-containers/" }
        ],
        "metrics": { "containers": 3, "init": 2, "sidecars": 0 },
        "scene": {
          "visible": ["pod", "i1", "app"],
          "links": ["pod-i1", "pod-app"],
          "flows": [],
          "status": { "i1": "ready", "app": "new" },
          "alt": "O init termina e só então o contêiner principal começa."
        }
      },
      {
        "id": "sidecar",
        "short": "sidecar",
        "chapter": "technique",
        "title": "Sidecar nativo",
        "body": [
          "Sidecar é um contêiner comum na mesma lista, com <code>restartPolicy: Always</code> no próprio contêiner. Ele roda junto e é reiniciado junto.",
          "A diferença para antes: ele não precisa terminar para o principal começar, e o Pod não termina enquanto ele estiver rodando."
        ],
        "changes": ["+ sidecar ao lado do app"],
        "sources": [
          { "label": "Sidecar containers", "url": "https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/" }
        ],
        "metrics": { "containers": 2, "init": 0, "sidecars": 1 },
        "scene": {
          "visible": ["pod", "app", "sc"],
          "links": ["pod-app", "pod-sc"],
          "flows": [],
          "status": { "app": "ready", "sc": "ready" },
          "alt": "O sidecar roda em paralelo com o contêiner principal."
        }
      },
      {
        "id": "uso",
        "short": "uso",
        "chapter": "technique",
        "title": "Para que serve um sidecar",
        "body": [
          "Proxy de service mesh, coletor de log, agente de métricas, renovador de certificado. Nenhum é a aplicação, todos precisam estar perto dela.",
          "Eles compartilham rede e volume com o principal. É a forma de estender um processo sem alterar a imagem dele."
        ],
        "changes": ["+ sidecar com função"],
        "sources": [
          { "label": "Sidecar containers", "url": "https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/" }
        ],
        "metrics": { "containers": 3, "init": 0, "sidecars": 2 },
        "scene": {
          "visible": ["pod", "app", "sc"],
          "links": ["pod-app", "pod-sc"],
          "flows": [{ "link": "pod-sc", "kind": "request", "rate": 0.4 }],
          "status": { "app": "ready", "sc": "ready" },
          "alt": "O sidecar recebe tráfego e repassa ao contêiner principal pela rede do Pod."
        }
      },
      {
        "id": "efemero",
        "short": "efemero",
        "chapter": "technique",
        "title": "Efêmero para investigar",
        "body": [
          "Um contêiner efêmero é adicionado a um Pod que já está rodando, para você entrar e olhar. Ele não pode ser removido sem recriar o Pod.",
          "Serve quando a imagem não tem shell ou quando você não quer reiniciar nada para investigar um problema ao vivo."
        ],
        "changes": ["+ contêiner de debug"],
        "sources": [
          { "label": "Contêineres efêmeros", "url": "https://kubernetes.io/docs/concepts/workloads/pods/ephemeral-containers/" }
        ],
        "metrics": { "containers": 2, "init": 0, "sidecars": 1 },
        "scene": {
          "visible": ["pod", "app", "dbg"],
          "links": ["pod-app", "pod-dbg"],
          "flows": [],
          "status": { "app": "ready", "dbg": "new" },
          "alt": "O contêiner efêmero entra no Pod em execução para depuração."
        }
      },
      {
        "id": "escolha",
        "short": "escolha",
        "chapter": "tradeoff",
        "title": "Qual dos três",
        "body": [
          "Precisa acontecer antes e terminar: init. Precisa rodar junto e viver enquanto o Pod vive: sidecar. Precisa olhar um Pod que já está de pé: efêmero.",
          "Errar a escolha custa caro: init que nunca termina trava o Pod, sidecar que morre derruba o Pod inteiro."
        ],
        "changes": ["+ critério de escolha"],
        "sources": [
          { "label": "Init containers", "url": "https://kubernetes.io/docs/concepts/workloads/pods/init-containers/" },
          { "label": "Sidecar containers", "url": "https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/" }
        ],
        "metrics": { "containers": 3, "init": 1, "sidecars": 1 },
        "scene": {
          "visible": ["pod", "i1", "app", "sc", "dbg"],
          "links": ["pod-i1", "pod-app", "pod-sc", "pod-dbg"],
          "flows": [],
          "status": { "app": "ready" },
          "alt": "Init, principal, sidecar e efêmero no mesmo Pod, cada um no seu papel."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Init prepara, em ordem e até terminar. Sidecar acompanha, em paralelo. Efêmero investiga, sem recriar o Pod.",
          "Todos dividem a rede e os volumes do Pod, e todos aparecem no mesmo lugar quando algo dá errado."
        ],
        "changes": ["+ tipos de contêiner entendidos"],
        "sources": [
          { "label": "Pods", "url": "https://kubernetes.io/docs/concepts/workloads/pods/" }
        ],
        "metrics": { "containers": 2, "init": 1, "sidecars": 1 },
        "scene": {
          "visible": ["pod", "i1", "app", "sc"],
          "links": ["pod-i1", "pod-app", "pod-sc"],
          "flows": [],
          "status": { "app": "ready", "sc": "ready" },
          "alt": "A cena final: init concluído, app e sidecar rodando."
        }
      }
    ]
  },

  "probes": {
    "id": "probes",
    "title": "Sondas: vivo, pronto, iniciando",
    "summary": "Três perguntas diferentes que o kubelet faz ao contêiner, e o estrago de usar a errada.",
    "minutes": 10,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["probes", "restarts", "ready"],
    "legend": [
      { "id": "kubelet", "label": "kubelet", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "svc", "label": "Service", "color": "var(--sand)" }
    ],
    "goals": [
      { "text": "O que a sonda de vivacidade decide", "step": 1 },
      { "text": "O que a sonda de prontidão decide", "step": 3 },
      { "text": "Quando a sonda de startup ajuda", "step": 4 },
      { "text": "Por que sonda mal escolhida causa queda", "step": 5 }
    ],
    "world": {
      "kubelet": { "type": "node", "x": -5, "y": -3, "label": "kubelet", "tone": "violet" },
      "pod": { "type": "pod", "x": 0, "y": 0, "label": "Pod", "tone": "green" },
      "svc": { "type": "node", "x": 5, "y": -3, "label": "Service", "tone": "sand" }
    },
    "links": {
      "kubelet-pod": { "from": "kubelet", "to": "pod", "label": "sonda", "style": "solid" },
      "svc-pod": { "from": "svc", "to": "pod", "label": "tráfego", "style": "solid" }
    },
    "steps": [
      {
        "id": "liveness",
        "short": "liveness",
        "chapter": "setup",
        "title": "Vivacidade: reinicie",
        "body": [
          "A sonda de vivacidade responde a uma pergunta só: este processo ainda funciona? Se falhar vezes seguidas, o kubelet reinicia o contêiner.",
          "Use quando reiniciar resolve, como um processo travado. Não use para dependência externa: reiniciar não conserta o banco fora do ar."
        ],
        "changes": ["+ sonda de vivacidade"],
        "sources": [
          { "label": "Sondas", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }
        ],
        "metrics": { "probes": 1, "restarts": 0, "ready": 1 },
        "scene": {
          "visible": ["kubelet", "pod"],
          "links": ["kubelet-pod"],
          "flows": [{ "link": "kubelet-pod", "kind": "ready", "rate": 0.4 }],
          "status": { "pod": "ready" },
          "alt": "O kubelet consulta a sonda de vivacidade e o contêiner responde."
        }
      },
      {
        "id": "falha",
        "short": "falha",
        "chapter": "problem",
        "title": "Quando ela falha",
        "body": [
          "Três falhas seguidas e o contêiner é reiniciado. O contador de reinícios sobe, o Pod continua no mesmo nó.",
          "Se a sonda estiver errada, você cria um laço: o contêiner sobe, a sonda falha antes de ele ficar pronto, e ele é morto de novo."
        ],
        "changes": ["! contêiner reiniciado"],
        "sources": [
          { "label": "Ciclo do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }
        ],
        "metrics": { "probes": 1, "restarts": 1, "ready": 0 },
        "scene": {
          "visible": ["kubelet", "pod"],
          "links": ["kubelet-pod"],
          "flows": [],
          "status": { "pod": "crashed" },
          "alt": "A sonda falhou e o contêiner foi reiniciado."
        }
      },
      {
        "id": "readiness",
        "short": "readiness",
        "chapter": "technique",
        "title": "Prontidão: receba tráfego",
        "body": [
          "A sonda de prontidão decide se o Pod entra nos endpoints do Service. Falhou, sai da lista e para de receber tráfego.",
          "Ela não reinicia nada. É a sonda certa para dependência: se o banco está fora, o Pod fica fora da rotação até voltar."
        ],
        "changes": ["+ sonda de prontidão"],
        "sources": [
          { "label": "Sondas", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }
        ],
        "metrics": { "probes": 2, "restarts": 0, "ready": 0 },
        "scene": {
          "visible": ["kubelet", "pod", "svc"],
          "links": ["kubelet-pod", "svc-pod"],
          "flows": [],
          "status": { "pod": "new" },
          "alt": "O Pod ainda não está pronto e por isso não recebe tráfego do Service."
        }
      },
      {
        "id": "startup",
        "short": "startup",
        "chapter": "technique",
        "title": "Startup: dê tempo",
        "body": [
          "A sonda de startup existe para aplicações lentas. Enquanto ela não passa, vivacidade e prontidão ficam desligadas.",
          "É o que evita matar uma aplicação que leva dois minutos para carregar cache. Depois que passa, ela não roda mais."
        ],
        "changes": ["+ sonda de startup"],
        "sources": [
          { "label": "Sondas", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }
        ],
        "metrics": { "probes": 3, "restarts": 0, "ready": 1 },
        "scene": {
          "visible": ["kubelet", "pod"],
          "links": ["kubelet-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A sonda de startup segura as outras até a aplicação terminar de subir."
        }
      },
      {
        "id": "errada",
        "short": "errada",
        "chapter": "problem",
        "title": "A sonda que derruba tudo",
        "body": [
          "Vivacidade apontando para uma rota que consulta o banco: o banco oscila, todos os Pods são reiniciados ao mesmo tempo.",
          "O cluster obedeceu. A escolha da sonda transformou uma falha externa em um apagão interno."
        ],
        "changes": ["! reinícios em cascata"],
        "sources": [
          { "label": "Sondas", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }
        ],
        "metrics": { "probes": 1, "restarts": 4, "ready": 0 },
        "scene": {
          "visible": ["kubelet", "pod", "svc"],
          "links": ["kubelet-pod", "svc-pod"],
          "flows": [],
          "status": { "pod": "crashed" },
          "alt": "Todos os Pods reiniciam porque a sonda de vivacidade depende de um serviço externo."
        }
      },
      {
        "id": "config",
        "short": "config",
        "chapter": "technique",
        "title": "Os números importam",
        "body": [
          "<code>periodSeconds</code>, <code>timeoutSeconds</code> e <code>failureThreshold</code> definem quanto tempo o cluster espera antes de agir.",
          "Sonda com timeout maior que o período é sonda que sempre falha. Vale conferir os três juntos, não cada um isolado."
        ],
        "changes": ["+ limiares ajustados"],
        "sources": [
          { "label": "Sondas", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }
        ],
        "metrics": { "probes": 3, "restarts": 1, "ready": 1 },
        "scene": {
          "visible": ["kubelet", "pod"],
          "links": ["kubelet-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O kubelet repete a sonda no intervalo configurado."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Vivacidade reinicia, prontidão tira do tráfego, startup dá tempo. Cada uma responde a uma pergunta diferente.",
          "A pergunta que a sonda faz precisa ter a ver com o que ela vai fazer. Sonda de vivacidade que depende de terceiro vira reinício em massa."
        ],
        "changes": ["+ sondas entendidas"],
        "sources": [
          { "label": "Sondas", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }
        ],
        "metrics": { "probes": 3, "restarts": 0, "ready": 1 },
        "scene": {
          "visible": ["kubelet", "pod", "svc"],
          "links": ["kubelet-pod", "svc-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: Pod pronto, recebendo tráfego e respondendo às sondas."
        }
      }
    ]
  },

  "qos": {
    "id": "qos",
    "title": "Requests, limits e QoS",
    "summary": "O que o scheduler usa, o que o kernel aplica e por que o seu Pod foi morto com OOMKilled.",
    "minutes": 10,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["requests", "limits", "oom"],
    "legend": [
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "kernel", "label": "Kernel", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "O que request e limit fazem de diferente", "step": 1 },
      { "text": "Quem aplica o limite", "step": 2 },
      { "text": "As três classes de QoS", "step": 4 },
      { "text": "Por que aparece OOMKilled", "step": 5 }
    ],
    "world": {
      "node": { "type": "node", "x": -5, "y": -3, "label": "nó", "tone": "sand" },
      "p1": { "type": "pod", "x": -2, "y": 2, "label": "Guaranteed", "tone": "green" },
      "p2": { "type": "pod", "x": 2, "y": 2, "label": "Burstable", "tone": "sand" },
      "p3": { "type": "pod", "x": 6, "y": 2, "label": "BestEffort", "tone": "rust" },
      "kernel": { "type": "ring", "x": 3, "y": -4, "label": "cgroup", "tone": "rust" }
    },
    "links": {
      "node-p1": { "from": "node", "to": "p1", "label": "reserva", "style": "solid" },
      "node-p2": { "from": "node", "to": "p2", "label": "", "style": "dashed" },
      "node-p3": { "from": "node", "to": "p3", "label": "", "style": "dashed" },
      "kernel-p1": { "from": "kernel", "to": "p1", "label": "limita", "style": "solid" },
      "kernel-p2": { "from": "kernel", "to": "p2", "label": "limita", "style": "solid" }
    },
    "steps": [
      {
        "id": "request",
        "short": "request",
        "chapter": "setup",
        "title": "Request é reserva",
        "body": [
          "<code>requests</code> é o que o scheduler reserva no nó antes de agendar. Sem request, ele não sabe se cabe.",
          "O request não limita nada em execução. Ele só garante que aquele espaço está contado para o seu Pod."
        ],
        "changes": ["+ request declarado"],
        "sources": [
          { "label": "Recursos por contêiner", "url": "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" }
        ],
        "metrics": { "requests": 1, "limits": 0, "oom": 0 },
        "scene": {
          "visible": ["node", "p1"],
          "links": ["node-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "O nó reserva para o Pod a quantidade declarada em requests."
        }
      },
      {
        "id": "limit",
        "short": "limit",
        "chapter": "technique",
        "title": "Limit é teto",
        "body": [
          "<code>limits</code> é o máximo que o contêiner pode usar. Passou de memória, o kernel mata o processo; passou de CPU, ele espera.",
          "Quem aplica é o kernel, via cgroup. O Kubernetes só escreve a configuração."
        ],
        "changes": ["+ limit aplicado no kernel"],
        "sources": [
          { "label": "Recursos por contêiner", "url": "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" }
        ],
        "metrics": { "requests": 1, "limits": 1, "oom": 0 },
        "scene": {
          "visible": ["node", "p1", "kernel"],
          "links": ["node-p1", "kernel-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "O kernel aplica o teto de memória e CPU no cgroup do contêiner."
        }
      },
      {
        "id": "sem-request",
        "short": "sem-request",
        "chapter": "problem",
        "title": "Sem request, sem garantia",
        "body": [
          "Pod sem request é agendado como se não precisasse de nada. O nó aceita mais Pods do que cabe de verdade.",
          "Quando todos crescem juntos, o nó fica sem memória e alguém é escolhido para morrer. Não é azar: é falta de declaração."
        ],
        "changes": ["! nó superalocado"],
        "sources": [
          { "label": "Recursos por contêiner", "url": "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" }
        ],
        "metrics": { "requests": 0, "limits": 0, "oom": 1 },
        "scene": {
          "visible": ["node", "p2", "p3"],
          "links": ["node-p2", "node-p3"],
          "flows": [],
          "status": { "p3": "crashed" },
          "alt": "Dois Pods sem request ocupam o nó até faltar memória."
        }
      },
      {
        "id": "classes",
        "short": "classes",
        "chapter": "technique",
        "title": "As três classes",
        "body": [
          "<code>Guaranteed</code>: request igual a limit em todos os recursos. <code>Burstable</code>: request menor que limit. <code>BestEffort</code>: nenhum dos dois.",
          "A classe não é escolhida: ela é deduzida do que você declarou. E ela decide quem morre primeiro quando o nó aperta."
        ],
        "changes": ["+ classe de QoS deduzida"],
        "sources": [
          { "label": "QoS do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/" }
        ],
        "metrics": { "requests": 2, "limits": 2, "oom": 0 },
        "scene": {
          "visible": ["node", "p1", "p2", "p3"],
          "links": ["node-p1", "node-p2", "node-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "Três Pods no mesmo nó, cada um em uma classe de QoS diferente."
        }
      },
      {
        "id": "oom",
        "short": "oom",
        "chapter": "problem",
        "title": "OOMKilled",
        "body": [
          "O contêiner passou do limit de memória e o kernel o matou. O status mostra <code>OOMKilled</code> e o Pod reinicia.",
          "Duas causas comuns: limit baixo demais para a carga real, ou vazamento de memória na aplicação. O gráfico de uso ao longo do tempo separa as duas."
        ],
        "changes": ["! contêiner morto por memória"],
        "sources": [
          { "label": "QoS do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/" }
        ],
        "metrics": { "requests": 2, "limits": 2, "oom": 1 },
        "scene": {
          "visible": ["node", "p2", "kernel"],
          "links": ["node-p2", "kernel-p2"],
          "flows": [],
          "status": { "p2": "crashed", "kernel": "new" },
          "alt": "O contêiner passa do limite de memória e o kernel o encerra."
        }
      },
      {
        "id": "cpu",
        "short": "cpu",
        "chapter": "insight",
        "title": "CPU não mata, atrasa",
        "body": [
          "Memória acima do limite é morte. CPU acima do limite é espera: o processo é freado, a latência sobe, nada cai.",
          "É por isso que limit de CPU baixo gera aplicação lenta, e limit de memória baixo gera reinício. Sintomas diferentes, mesma causa."
        ],
        "changes": ["+ throttling reconhecido"],
        "sources": [
          { "label": "Recursos por contêiner", "url": "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" }
        ],
        "metrics": { "requests": 2, "limits": 2, "oom": 0 },
        "scene": {
          "visible": ["node", "p1", "kernel"],
          "links": ["node-p1", "kernel-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "O contêiner é freado pela CPU e continua respondendo, só mais devagar."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Request é reserva para o scheduler; limit é teto aplicado pelo kernel. A relação entre os dois define a classe de QoS.",
          "OOMKilled é limite de memória. Latência alta com CPU no teto é throttling. Nenhum dos dois é mistério."
        ],
        "changes": ["+ recursos entendidos"],
        "sources": [
          { "label": "QoS do Pod", "url": "https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/" }
        ],
        "metrics": { "requests": 2, "limits": 2, "oom": 0 },
        "scene": {
          "visible": ["node", "p1", "p2", "p3", "kernel"],
          "links": ["node-p1", "node-p2", "node-p3", "kernel-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "A cena final: três classes no nó e o kernel aplicando os limites."
        }
      }
    ]
  },

  "disruptions": {
    "id": "disruptions",
    "title": "Interrupções e orçamento",
    "summary": "A diferença entre um Pod que morre e um Pod que é desligado de propósito, e como impedir que a manutenção derrube tudo.",
    "minutes": 9,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["pods", "budget", "disruptions"],
    "legend": [
      { "id": "dep", "label": "Deployment", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "drain", "label": "Manutenção", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Involuntária contra voluntária", "step": 1 },
      { "text": "O que o orçamento protege", "step": 3 },
      { "text": "Por que o drain trava", "step": 4 },
      { "text": "Como dimensionar o orçamento", "step": 5 }
    ],
    "world": {
      "dep": { "type": "node", "x": -3, "y": -5, "label": "Deployment", "tone": "sand" },
      "p1": { "type": "pod", "x": -5, "y": 2, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": -1, "y": 2, "label": "", "tone": "green" },
      "p3": { "type": "pod", "x": 3, "y": 2, "label": "", "tone": "green" },
      "drain": { "type": "node", "x": 5, "y": -4, "label": "drain", "tone": "rust" }
    },
    "links": {
      "dep-p1": { "from": "dep", "to": "p1", "label": "dono", "style": "dashed" },
      "dep-p2": { "from": "dep", "to": "p2", "label": "dono", "style": "dashed" },
      "dep-p3": { "from": "dep", "to": "p3", "label": "dono", "style": "dashed" },
      "drain-p2": { "from": "drain", "to": "p2", "label": "despeja", "style": "solid" }
    },
    "steps": [
      {
        "id": "tipos",
        "short": "tipos",
        "chapter": "setup",
        "title": "Duas formas de perder um Pod",
        "body": [
          "Interrupção involuntária: o nó morre, falta memória, o kernel mata. Ninguém escolheu, e não há o que negociar.",
          "Interrupção voluntária: alguém decidiu, com <code>drain</code>, atualização ou remoção de réplica. É essa que dá para controlar."
        ],
        "changes": ["+ interrupções classificadas"],
        "sources": [
          { "label": "Interrupções", "url": "https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" }
        ],
        "metrics": { "pods": 3, "budget": 0, "disruptions": 0 },
        "scene": {
          "visible": ["dep", "p1", "p2", "p3"],
          "links": ["dep-p1", "dep-p2", "dep-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "Três réplicas saudáveis, cada uma em um nó."
        }
      },
      {
        "id": "reagenda",
        "short": "reagenda",
        "chapter": "technique",
        "title": "O controlador repõe",
        "body": [
          "Perder um Pod não é perder o serviço: o ReplicaSet cria outro. O problema é o intervalo entre a morte e o substituto ficar pronto.",
          "Quanto maior a réplica e melhor o espalhamento, menor o buraco. Com uma réplica só, o buraco é o serviço inteiro."
        ],
        "changes": ["+ substituto criado"],
        "sources": [
          { "label": "ReplicaSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/" }
        ],
        "metrics": { "pods": 3, "budget": 0, "disruptions": 1 },
        "scene": {
          "visible": ["dep", "p1", "p2", "p3"],
          "links": ["dep-p1", "dep-p2", "dep-p3"],
          "flows": [],
          "status": { "p1": "crashed", "p2": "ready", "p3": "ready" },
          "alt": "Um Pod caiu e o controlador já está criando o substituto."
        }
      },
      {
        "id": "pdb",
        "short": "pdb",
        "chapter": "technique",
        "title": "O orçamento",
        "body": [
          "Um <code>PodDisruptionBudget</code> declara quantos Pods precisam continuar de pé durante uma interrupção voluntária: <code>minAvailable: 2</code>.",
          "Ele não impede falha involuntária. Ele impede que a manutenção derrube mais do que você autorizou."
        ],
        "changes": ["+ orçamento declarado"],
        "sources": [
          { "label": "Orçamento de interrupção", "url": "https://kubernetes.io/docs/tasks/run-application/configure-pdb/" }
        ],
        "metrics": { "pods": 3, "budget": 2, "disruptions": 0 },
        "scene": {
          "visible": ["dep", "p1", "p2", "p3"],
          "links": ["dep-p1", "dep-p2", "dep-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "O orçamento exige dois Pods disponíveis durante qualquer manutenção."
        }
      },
      {
        "id": "trava",
        "short": "trava",
        "chapter": "problem",
        "title": "O drain que não termina",
        "body": [
          "O drain pede permissão ao orçamento. Com três Pods e mínimo de dois, ele despeja um e espera o substituto ficar pronto antes do próximo.",
          "Se o substituto não cabe em nenhum nó, o drain fica esperando para sempre. O orçamento funcionou: ele evitou o apagão."
        ],
        "changes": ["! drain bloqueado"],
        "sources": [
          { "label": "Interrupções", "url": "https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" }
        ],
        "metrics": { "pods": 3, "budget": 2, "disruptions": 1 },
        "scene": {
          "visible": ["dep", "p1", "p2", "p3", "drain"],
          "links": ["dep-p1", "dep-p2", "dep-p3", "drain-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "new", "p3": "ready" },
          "alt": "O drain despeja um Pod e espera o substituto antes de continuar."
        }
      },
      {
        "id": "dimensionar",
        "short": "dimensionar",
        "chapter": "tradeoff",
        "title": "Dimensionar o orçamento",
        "body": [
          "Com 3 réplicas, <code>minAvailable: 2</code> permite uma saída por vez. <code>minAvailable: 3</code> bloqueia qualquer manutenção.",
          "Orçamento apertado demais trava o cluster; frouxo demais não protege. O número certo vem da capacidade que você aceita perder."
        ],
        "changes": ["+ orçamento ajustado"],
        "sources": [
          { "label": "Orçamento de interrupção", "url": "https://kubernetes.io/docs/tasks/run-application/configure-pdb/" }
        ],
        "metrics": { "pods": 3, "budget": 1, "disruptions": 2 },
        "scene": {
          "visible": ["dep", "p1", "p2", "p3"],
          "links": ["dep-p1", "dep-p2", "dep-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "new", "p3": "ready" },
          "alt": "Com orçamento de um Pod indisponível, a manutenção avança um por vez."
        }
      },
      {
        "id": "nao-protege",
        "short": "nao-protege",
        "chapter": "insight",
        "title": "O que o orçamento não faz",
        "body": [
          "Ele não impede queda de nó, não impede OOM e não impede que alguém apague o Deployment. Só controla interrupção voluntária.",
          "Também não cria capacidade. Se não há onde agendar o substituto, o orçamento só torna a espera visível."
        ],
        "changes": ["+ limite do orçamento"],
        "sources": [
          { "label": "Interrupções", "url": "https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" }
        ],
        "metrics": { "pods": 2, "budget": 2, "disruptions": 0 },
        "scene": {
          "visible": ["dep", "p1", "p2"],
          "links": ["dep-p1", "dep-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O orçamento não impede a queda involuntária de um nó."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Interrupção involuntária é acidente; voluntária é decisão. O orçamento governa só a segunda.",
          "Ele troca velocidade de manutenção por disponibilidade. O número é uma escolha sua, não do cluster."
        ],
        "changes": ["+ interrupções entendidas"],
        "sources": [
          { "label": "Interrupções", "url": "https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" }
        ],
        "metrics": { "pods": 3, "budget": 2, "disruptions": 0 },
        "scene": {
          "visible": ["dep", "p1", "p2", "p3"],
          "links": ["dep-p1", "dep-p2", "dep-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "A cena final: três réplicas saudáveis sob um orçamento de dois."
        }
      }
    ]
  }
});
