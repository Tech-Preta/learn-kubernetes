window.LESSONS = Object.assign(window.LESSONS || {}, {
  "deployment": {
    "id": "deployment",
    "title": "Deployment: trocar versão sem cair",
    "summary": "Como o Deployment transforma uma mudança de imagem em ReplicaSet novo, sobe aos poucos e volta atrás se der errado.",
    "minutes": 10,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["replicas", "available", "revisions"],
    "legend": [
      { "id": "dep", "label": "Deployment", "color": "var(--sand)" },
      { "id": "rs", "label": "ReplicaSet", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Por que cada mudança cria um ReplicaSet", "step": 2 },
      { "text": "O que maxSurge e maxUnavailable controlam", "step": 3 },
      { "text": "Como o rollback funciona", "step": 5 },
      { "text": "Quando o rollout trava", "step": 6 }
    ],
    "world": {
      "dep": { "type": "node", "x": 0, "y": -5, "label": "Deployment", "tone": "sand" },
      "old": { "type": "node", "x": -4, "y": -1, "label": "RS v1", "tone": "violet" },
      "new": { "type": "node", "x": 4, "y": -1, "label": "RS v2", "tone": "violet" },
      "p1": { "type": "pod", "x": -6, "y": 3, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": -2, "y": 3, "label": "", "tone": "green" },
      "p3": { "type": "pod", "x": 3, "y": 3, "label": "", "tone": "green" }
    },
    "links": {
      "dep-old": { "from": "dep", "to": "old", "label": "dono", "style": "dashed" },
      "dep-new": { "from": "dep", "to": "new", "label": "dono", "style": "dashed" },
      "old-p1": { "from": "old", "to": "p1", "label": "", "style": "dashed" },
      "old-p2": { "from": "old", "to": "p2", "label": "", "style": "dashed" },
      "new-p3": { "from": "new", "to": "p3", "label": "", "style": "dashed" }
    },
    "steps": [
      {
        "id": "declarar",
        "short": "declarar",
        "chapter": "setup",
        "title": "Uma intenção, três réplicas",
        "body": [
          "Você declara réplicas, seletor e o modelo do Pod. O Deployment garante que existam exatamente aquelas réplicas.",
          "Ele não cria Pods: cria um ReplicaSet, e o ReplicaSet cria os Pods. Um nível a mais para poder trocar a versão sem parar tudo."
        ],
        "changes": ["+ Deployment com 3 réplicas"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "replicas": 3, "available": 3, "revisions": 1 },
        "scene": {
          "visible": ["dep", "old", "p1", "p2"],
          "links": ["dep-old", "old-p1", "old-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O Deployment é dono de um ReplicaSet, que é dono dos Pods."
        }
      },
      {
        "id": "nova-versao",
        "short": "nova-versao",
        "chapter": "technique",
        "title": "Mudou a imagem, nasceu outro RS",
        "body": [
          "Trocar a imagem muda o modelo do Pod. O Deployment cria um ReplicaSet novo e deixa o antigo parado, com zero réplicas.",
          "O histórico fica ali, pronto para o rollback. Nada é apagado na primeira atualização."
        ],
        "changes": ["+ ReplicaSet v2 criado"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "replicas": 3, "available": 3, "revisions": 2 },
        "scene": {
          "visible": ["dep", "old", "new", "p1", "p2"],
          "links": ["dep-old", "dep-new", "old-p1", "old-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Um segundo ReplicaSet aparece ao lado do primeiro."
        }
      },
      {
        "id": "estrategia",
        "short": "estrategia",
        "chapter": "technique",
        "title": "Subir aos poucos",
        "body": [
          "<code>maxSurge</code> permite Pods extras durante a troca; <code>maxUnavailable</code> permite quantos podem faltar. Com 25% e 25%, sobe um antes de derrubar um.",
          "É essa conta que define se a atualização é segura ou um apagão. O padrão é conservador, mas não é mágica."
        ],
        "changes": ["+ Pod novo entrando"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "replicas": 4, "available": 3, "revisions": 2 },
        "scene": {
          "visible": ["dep", "old", "new", "p1", "p2", "p3"],
          "links": ["dep-old", "dep-new", "old-p1", "old-p2", "new-p3"],
          "flows": [{ "link": "new-p3", "kind": "start", "rate": 0.4 }],
          "status": { "p1": "ready", "p2": "ready", "p3": "new" },
          "alt": "O ReplicaSet novo sobe um Pod enquanto os antigos ainda servem."
        }
      },
      {
        "id": "troca",
        "short": "troca",
        "chapter": "technique",
        "title": "A troca termina",
        "body": [
          "O Pod novo fica pronto e o antigo é removido. O ciclo se repete até todas as réplicas estarem na versão nova.",
          "Durante todo o tempo existe capacidade suficiente para atender. É essa a promessa do rollout."
        ],
        "changes": ["+ versão nova completa"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "replicas": 3, "available": 3, "revisions": 2 },
        "scene": {
          "visible": ["dep", "old", "new", "p3"],
          "links": ["dep-old", "dep-new", "new-p3"],
          "flows": [],
          "status": { "p3": "ready" },
          "alt": "Todos os Pods agora pertencem ao ReplicaSet novo."
        }
      },
      {
        "id": "rollback",
        "short": "rollback",
        "chapter": "solution",
        "title": "Voltar atrás",
        "body": [
          "<code>kubectl rollout undo</code> troca o modelo de volta para o ReplicaSet anterior. Como ele ainda existe, a volta é só escala.",
          "Rollback não desfaz migração de banco nem mudança de formato de dado. Ele desfaz o Pod, não o mundo."
        ],
        "changes": ["+ rollback para v1"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "replicas": 3, "available": 2, "revisions": 2 },
        "scene": {
          "visible": ["dep", "old", "new", "p1", "p2"],
          "links": ["dep-old", "dep-new", "old-p1", "old-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O Deployment volta a apontar para o ReplicaSet antigo."
        }
      },
      {
        "id": "travado",
        "short": "travado",
        "chapter": "problem",
        "title": "O rollout que não termina",
        "body": [
          "Se o Pod novo não fica pronto, o rollout para no meio: réplicas antigas seguem servindo, réplicas novas não sobem.",
          "<code>kubectl rollout status</code> mostra o motivo. Quase sempre é imagem inexistente, sonda falhando ou limite de recurso."
        ],
        "changes": ["! rollout parado"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "replicas": 3, "available": 2, "revisions": 2 },
        "scene": {
          "visible": ["dep", "old", "new", "p1", "p2", "p3"],
          "links": ["dep-old", "dep-new", "old-p1", "old-p2", "new-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "crashed" },
          "alt": "O Pod novo não fica pronto e o rollout fica parado no meio."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Deployment guarda versões como ReplicaSets e troca uma pela outra dentro dos limites de sobra e falta que você declarou.",
          "Rollback é barato porque o ReplicaSet antigo continua existindo. O que não volta é o que aconteceu fora do cluster."
        ],
        "changes": ["+ rollout entendido"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "replicas": 3, "available": 3, "revisions": 2 },
        "scene": {
          "visible": ["dep", "old", "new", "p3"],
          "links": ["dep-old", "dep-new", "new-p3"],
          "flows": [],
          "status": { "p3": "ready" },
          "alt": "A cena final: Deployment com dois ReplicaSets, um deles ativo."
        }
      }
    ]
  },

  "replicaset": {
    "id": "replicaset",
    "title": "ReplicaSet: o contador de réplicas",
    "summary": "O objeto que só sabe contar: mantém N Pods vivos, adota os que casam e por que quase nunca é escrito à mão.",
    "minutes": 7,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["replicas", "desired", "observed"],
    "legend": [
      { "id": "rs", "label": "ReplicaSet", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "stray", "label": "Pod avulso", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "O que o ReplicaSet garante", "step": 1 },
      { "text": "Como ele reconhece seus Pods", "step": 2 },
      { "text": "O que acontece quando um Pod morre", "step": 3 },
      { "text": "Por que não usá-lo direto", "step": 6 }
    ],
    "world": {
      "rs": { "type": "node", "x": 0, "y": -4, "label": "ReplicaSet", "tone": "violet" },
      "p1": { "type": "pod", "x": -5, "y": 2, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": -1, "y": 2, "label": "", "tone": "green" },
      "p3": { "type": "pod", "x": 3, "y": 2, "label": "", "tone": "green" },
      "stray": { "type": "pod", "x": 6, "y": -1, "label": "adotado", "tone": "rust" }
    },
    "links": {
      "rs-p1": { "from": "rs", "to": "p1", "label": "", "style": "dashed" },
      "rs-p2": { "from": "rs", "to": "p2", "label": "", "style": "dashed" },
      "rs-p3": { "from": "rs", "to": "p3", "label": "", "style": "dashed" },
      "rs-stray": { "from": "rs", "to": "stray", "label": "adota", "style": "solid" }
    },
    "steps": [
      {
        "id": "contador",
        "short": "contador",
        "chapter": "setup",
        "title": "Só sabe contar",
        "body": [
          "O ReplicaSet tem um número desejado e um seletor. Ele compara quantos Pods casam com o seletor e cria ou apaga até bater.",
          "Não sabe de versão, não sabe de saúde, não sabe de tráfego. Só conta."
        ],
        "changes": ["+ ReplicaSet com 3 réplicas"],
        "sources": [
          { "label": "ReplicaSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/" }
        ],
        "metrics": { "replicas": 3, "desired": 3, "observed": 3 },
        "scene": {
          "visible": ["rs", "p1", "p2", "p3"],
          "links": ["rs-p1", "rs-p2", "rs-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "O ReplicaSet mantém três Pods vivos."
        }
      },
      {
        "id": "seletor",
        "short": "seletor",
        "chapter": "technique",
        "title": "Reconhece por rótulo",
        "body": [
          "O ReplicaSet não guarda nome de Pod. Ele guarda um seletor e considera seus todos os Pods que casam com ele.",
          "Um Pod criado à mão com o mesmo rótulo é contado. Se o número já bate, o ReplicaSet apaga o excedente."
        ],
        "changes": ["+ Pod avulso adotado"],
        "sources": [
          { "label": "ReplicaSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/" }
        ],
        "metrics": { "replicas": 4, "desired": 3, "observed": 4 },
        "scene": {
          "visible": ["rs", "p1", "p2", "p3", "stray"],
          "links": ["rs-p1", "rs-p2", "rs-p3", "rs-stray"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready", "stray": "new" },
          "alt": "Um Pod avulso com o rótulo certo entra na contagem do ReplicaSet."
        }
      },
      {
        "id": "morte",
        "short": "morte",
        "chapter": "technique",
        "title": "Morreu, repõe",
        "body": [
          "Um Pod morre e o número cai para dois. O ReplicaSet vê a diferença e cria outro com o mesmo modelo.",
          "O substituto tem nome novo e endereço novo. Quem precisava falar com ele usava Service, não IP."
        ],
        "changes": ["+ substituto criado"],
        "sources": [
          { "label": "ReplicaSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/" }
        ],
        "metrics": { "replicas": 3, "desired": 3, "observed": 3 },
        "scene": {
          "visible": ["rs", "p1", "p3"],
          "links": ["rs-p1", "rs-p3"],
          "flows": [],
          "status": { "p1": "crashed", "p3": "ready" },
          "alt": "O ReplicaSet percebe a falta e cria outro Pod."
        }
      },
      {
        "id": "escala",
        "short": "escala",
        "chapter": "technique",
        "title": "Escalar é mudar o número",
        "body": [
          "Aumentar réplicas é mudar o número desejado. O ReplicaSet cria a diferença, sem tocar nos Pods existentes.",
          "Diminuir apaga os excedentes. Não há escolha de qual sai: o critério é interno e você não controla."
        ],
        "changes": ["+ escala para 5"],
        "sources": [
          { "label": "ReplicaSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/" }
        ],
        "metrics": { "replicas": 5, "desired": 5, "observed": 5 },
        "scene": {
          "visible": ["rs", "p1", "p2", "p3", "stray"],
          "links": ["rs-p1", "rs-p2", "rs-p3", "rs-stray"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready", "stray": "ready" },
          "alt": "O ReplicaSet cresce para cinco Pods."
        }
      },
      {
        "id": "orfao",
        "short": "orfao",
        "chapter": "insight",
        "title": "Quem manda no Pod",
        "body": [
          "O dono de um Pod é declarado pelo próprio Pod, no <code>ownerReferences</code>. Um Pod adotado passa a apontar para o ReplicaSet.",
          "Se você remover o dono, o Pod fica órfão e sobrevive. É uma forma de tirar um Pod do controle sem apagá-lo."
        ],
        "changes": ["+ dono registrado no Pod"],
        "sources": [
          { "label": "Donos e dependentes", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/" }
        ],
        "metrics": { "replicas": 5, "desired": 5, "observed": 5 },
        "scene": {
          "visible": ["rs", "p1", "stray"],
          "links": ["rs-p1", "rs-stray"],
          "flows": [],
          "status": { "p1": "ready", "stray": "ready" },
          "alt": "Cada Pod aponta para o ReplicaSet como dono."
        }
      },
      {
        "id": "porque-nao",
        "short": "porque-nao",
        "chapter": "tradeoff",
        "title": "Por que não usar direto",
        "body": [
          "ReplicaSet não troca versão. Mudar o modelo dele não faz rollout: ele recusa ou recria tudo de uma vez.",
          "Por isso o Deployment existe por cima. Você usa ReplicaSet diretamente só quando quer controle manual de versões."
        ],
        "changes": ["+ Deployment como padrão"],
        "sources": [
          { "label": "Deployment", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" }
        ],
        "metrics": { "replicas": 3, "desired": 3, "observed": 3 },
        "scene": {
          "visible": ["rs", "p1", "p2", "p3"],
          "links": ["rs-p1", "rs-p2", "rs-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "O ReplicaSet mantém a contagem, sem estratégia de atualização."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "ReplicaSet conta Pods por seletor e repõe o que falta. Ele é o motor por trás do Deployment.",
          "Não atualiza versão e não escolhe qual Pod sai. Para isso existe um nível acima."
        ],
        "changes": ["+ ReplicaSet entendido"],
        "sources": [
          { "label": "ReplicaSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/" }
        ],
        "metrics": { "replicas": 3, "desired": 3, "observed": 3 },
        "scene": {
          "visible": ["rs", "p1", "p2", "p3"],
          "links": ["rs-p1", "rs-p2", "rs-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "A cena final: ReplicaSet e suas três réplicas."
        }
      }
    ]
  },

  "statefulset": {
    "id": "statefulset",
    "title": "StatefulSet: identidade que persiste",
    "summary": "Para quando a réplica tem nome, ordem e o próprio disco: bancos, filas e clusters que não aceitam ser anônimos.",
    "minutes": 10,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["replicas", "ordinals", "volumes"],
    "legend": [
      { "id": "sts", "label": "StatefulSet", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "pvc", "label": "Volume", "color": "var(--violet)" },
      { "id": "svc", "label": "Service headless", "color": "var(--sand2)" }
    ],
    "goals": [
      { "text": "O que é identidade estável", "step": 1 },
      { "text": "Por que a ordem importa", "step": 3 },
      { "text": "Como cada réplica ganha seu disco", "step": 4 },
      { "text": "O que quebra no downgrade", "step": 6 }
    ],
    "world": {
      "sts": { "type": "node", "x": -2, "y": -5, "label": "StatefulSet", "tone": "sand" },
      "svc": { "type": "node", "x": 5, "y": -4, "label": "Service", "tone": "sand" },
      "p0": { "type": "pod", "x": -6, "y": 2, "label": "db-0", "tone": "green" },
      "p1": { "type": "pod", "x": -1, "y": 2, "label": "db-1", "tone": "green" },
      "p2": { "type": "pod", "x": 4, "y": 2, "label": "db-2", "tone": "green" },
      "v0": { "type": "db", "x": -6, "y": 5, "label": "PVC", "tone": "violet" }
    },
    "links": {
      "sts-p0": { "from": "sts", "to": "p0", "label": "", "style": "dashed" },
      "sts-p1": { "from": "sts", "to": "p1", "label": "", "style": "dashed" },
      "sts-p2": { "from": "sts", "to": "p2", "label": "", "style": "dashed" },
      "svc-p0": { "from": "svc", "to": "p0", "label": "db-0.svc", "style": "solid" },
      "p0-v0": { "from": "p0", "to": "v0", "label": "PVC", "style": "solid" },
      "p1-v0": { "from": "p1", "to": "v0", "label": "PVC", "style": "solid" }
    },
    "steps": [
      {
        "id": "identidade",
        "short": "identidade",
        "chapter": "setup",
        "title": "Nome que não muda",
        "body": [
          "No Deployment, o Pod se chama <code>api-7f9c-x2k</code> e o próximo tem outro nome. No StatefulSet, os nomes são <code>db-0</code>, <code>db-1</code>, <code>db-2</code>.",
          "Se <code>db-1</code> morre, o substituto também se chama <code>db-1</code>. A identidade sobrevive ao Pod."
        ],
        "changes": ["+ identidade ordinal"],
        "sources": [
          { "label": "StatefulSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" }
        ],
        "metrics": { "replicas": 3, "ordinals": 3, "volumes": 0 },
        "scene": {
          "visible": ["sts", "p0", "p1", "p2"],
          "links": ["sts-p0", "sts-p1", "sts-p2"],
          "flows": [],
          "status": { "p0": "ready", "p1": "ready", "p2": "ready" },
          "alt": "Três réplicas com nomes fixos db-0, db-1 e db-2."
        }
      },
      {
        "id": "dns",
        "short": "dns",
        "chapter": "technique",
        "title": "Endereço por réplica",
        "body": [
          "Com um Service headless, cada Pod ganha um nome DNS próprio: <code>db-0.svc</code>. O cliente escolhe a réplica.",
          "É o que permite um cluster de banco onde o nó primário é endereçado pelo nome, não por um balanceamento aleatório."
        ],
        "changes": ["+ DNS por réplica"],
        "sources": [
          { "label": "StatefulSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" }
        ],
        "metrics": { "replicas": 3, "ordinals": 3, "volumes": 0 },
        "scene": {
          "visible": ["sts", "svc", "p0", "p1"],
          "links": ["sts-p0", "sts-p1", "svc-p0"],
          "flows": [],
          "status": { "p0": "ready", "p1": "ready" },
          "alt": "O Service headless dá um nome DNS estável a cada réplica."
        }
      },
      {
        "id": "ordem",
        "short": "ordem",
        "chapter": "technique",
        "title": "Uma por vez, em ordem",
        "body": [
          "Na criação, <code>db-0</code> precisa ficar pronto antes de <code>db-1</code> começar. Na remoção, a ordem é inversa.",
          "Isso existe porque cluster de banco tem ordem: o primeiro vira primário, os outros entram como réplica dele."
        ],
        "changes": ["+ criação em ordem"],
        "sources": [
          { "label": "StatefulSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" }
        ],
        "metrics": { "replicas": 3, "ordinals": 3, "volumes": 0 },
        "scene": {
          "visible": ["sts", "p0", "p1"],
          "links": ["sts-p0", "sts-p1"],
          "flows": [],
          "status": { "p0": "ready", "p1": "new" },
          "alt": "O segundo Pod só nasce depois que o primeiro está pronto."
        }
      },
      {
        "id": "volume",
        "short": "volume",
        "chapter": "technique",
        "title": "Um disco por réplica",
        "body": [
          "Um <code>volumeClaimTemplate</code> cria um PVC para cada réplica, com nome derivado: <code>data-db-0</code>, <code>data-db-1</code>.",
          "O Pod pode morrer e renascer; o PVC continua. É assim que a réplica reencontra o próprio dado."
        ],
        "changes": ["+ PVC por réplica"],
        "sources": [
          { "label": "StatefulSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" },
          { "label": "PersistentVolumeClaim", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/" }
        ],
        "metrics": { "replicas": 3, "ordinals": 3, "volumes": 3 },
        "scene": {
          "visible": ["sts", "p0", "p1", "p2", "v0"],
          "links": ["sts-p0", "sts-p1", "sts-p2", "p0-v0"],
          "flows": [],
          "status": { "p0": "ready", "p1": "ready", "p2": "ready" },
          "alt": "Cada réplica monta o próprio volume persistente."
        }
      },
      {
        "id": "reboot",
        "short": "reboot",
        "chapter": "insight",
        "title": "Mesmo nome, mesmo disco",
        "body": [
          "<code>db-1</code> morre, o StatefulSet cria outro <code>db-1</code> e o PVC dele é remontado.",
          "Para o cluster de banco, é como se nada tivesse mudado: mesmo nome, mesmo dado, mesmo papel."
        ],
        "changes": ["+ réplica recuperada"],
        "sources": [
          { "label": "StatefulSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" }
        ],
        "metrics": { "replicas": 3, "ordinals": 3, "volumes": 3 },
        "scene": {
          "visible": ["sts", "p1", "v0"],
          "links": ["sts-p1", "p1-v0"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "A réplica volta com o mesmo nome e o mesmo volume."
        }
      },
      {
        "id": "upgrade",
        "short": "upgrade",
        "chapter": "problem",
        "title": "O upgrade que não volta",
        "body": [
          "Atualização de StatefulSet costuma ser em ordem inversa e uma por vez. Se a nova versão corromper o formato do dado, o rollback não conserta.",
          "Banco de dados não é stateless: a garantia do Kubernetes é sobre o Pod, não sobre o conteúdo do volume."
        ],
        "changes": ["! rollback não recupera dado"],
        "sources": [
          { "label": "StatefulSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" }
        ],
        "metrics": { "replicas": 3, "ordinals": 3, "volumes": 3 },
        "scene": {
          "visible": ["sts", "p0", "p1", "p2", "v0"],
          "links": ["sts-p0", "sts-p1", "sts-p2", "p0-v0"],
          "flows": [],
          "status": { "p2": "crashed" },
          "alt": "Uma réplica falhou no upgrade e o dado dela já foi alterado."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "StatefulSet dá nome estável, ordem e volume próprio por réplica. É o que bancos e filas precisam.",
          "Em troca, ele é mais lento para escalar e não te protege do dado errado. Backup continua sendo seu trabalho."
        ],
        "changes": ["+ StatefulSet entendido"],
        "sources": [
          { "label": "StatefulSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" }
        ],
        "metrics": { "replicas": 3, "ordinals": 3, "volumes": 3 },
        "scene": {
          "visible": ["sts", "svc", "p0", "p1", "p2", "v0"],
          "links": ["sts-p0", "sts-p1", "sts-p2", "svc-p0", "p0-v0"],
          "flows": [],
          "status": { "p0": "ready", "p1": "ready", "p2": "ready" },
          "alt": "A cena final: três réplicas nomeadas, cada uma com seu volume."
        }
      }
    ]
  },

  "daemonset": {
    "id": "daemonset",
    "title": "DaemonSet: um em cada nó",
    "summary": "O controlador que garante uma cópia por nó, inclusive em nó que acabou de entrar, e o que fazer com nós especiais.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["nodes", "pods", "desired"],
    "legend": [
      { "id": "ds", "label": "DaemonSet", "color": "var(--sand)" },
      { "id": "node", "label": "Nó", "color": "var(--sand2)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que o DaemonSet garante", "step": 1 },
      { "text": "Por que ele ignora taints", "step": 3 },
      { "text": "O que acontece com nó novo", "step": 4 },
      { "text": "Quando ele não roda", "step": 6 }
    ],
    "world": {
      "ds": { "type": "node", "x": 0, "y": -5, "label": "DaemonSet", "tone": "sand" },
      "n1": { "type": "node", "x": -5, "y": 2, "label": "nó 1", "tone": "sand" },
      "n2": { "type": "node", "x": 0, "y": 2, "label": "nó 2", "tone": "sand" },
      "n3": { "type": "node", "x": 5, "y": 2, "label": "nó 3", "tone": "sand" },
      "d1": { "type": "pod", "x": -5, "y": 2, "z": 0.85, "label": "", "tone": "green" },
      "d2": { "type": "pod", "x": 0, "y": 2, "z": 0.85, "label": "", "tone": "green" }
    },
    "links": {
      "ds-n1": { "from": "ds", "to": "n1", "label": "um por nó", "style": "dashed" },
      "ds-n2": { "from": "ds", "to": "n2", "label": "", "style": "dashed" },
      "ds-n3": { "from": "ds", "to": "n3", "label": "", "style": "dashed" },
      "n1-d1": { "from": "n1", "to": "d1", "label": "", "style": "solid" },
      "n2-d2": { "from": "n2", "to": "d2", "label": "", "style": "solid" }
    },
    "steps": [
      {
        "id": "por-no",
        "short": "por-no",
        "chapter": "setup",
        "title": "Um por nó",
        "body": [
          "O DaemonSet não pede um número de réplicas. Ele pede uma cópia em cada nó que satisfaça o seletor.",
          "Entrou um nó novo, entra um Pod. Saiu um nó, o Pod dele some."
        ],
        "changes": ["+ DaemonSet em três nós"],
        "sources": [
          { "label": "DaemonSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/" }
        ],
        "metrics": { "nodes": 3, "pods": 3, "desired": 3 },
        "scene": {
          "visible": ["ds", "n1", "n2", "n3", "d1", "d2"],
          "links": ["ds-n1", "ds-n2", "ds-n3", "n1-d1", "n2-d2"],
          "flows": [],
          "status": { "d1": "ready", "d2": "ready" },
          "alt": "O DaemonSet mantém uma cópia em cada um dos três nós."
        }
      },
      {
        "id": "uso",
        "short": "uso",
        "chapter": "technique",
        "title": "Para que serve",
        "body": [
          "Agente de log, coletor de métricas, CNI, kube-proxy. Coisas que precisam rodar onde a carga roda, não em um lugar só.",
          "É o oposto de um Deployment: em vez de réplicas espalhadas, presença em todos os lugares."
        ],
        "changes": ["+ agente por nó"],
        "sources": [
          { "label": "DaemonSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/" }
        ],
        "metrics": { "nodes": 3, "pods": 3, "desired": 3 },
        "scene": {
          "visible": ["ds", "n1", "n2", "n3", "d1", "d2"],
          "links": ["ds-n1", "ds-n2", "ds-n3", "n1-d1", "n2-d2"],
          "flows": [],
          "status": { "d1": "ready", "d2": "ready" },
          "alt": "Cada nó roda o agente do DaemonSet junto com a carga."
        }
      },
      {
        "id": "taints",
        "short": "taints",
        "chapter": "technique",
        "title": "Nós especiais",
        "body": [
          "Nós de control plane têm taint para não receber carga comum. O DaemonSet pode declarar toleration e rodar neles mesmo assim.",
          "Sem essa toleration, o agente não cobre o nó inteiro e você descobre na hora em que precisa do log dele."
        ],
        "changes": ["+ toleration no DaemonSet"],
        "sources": [
          { "label": "Taints e tolerations", "url": "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" }
        ],
        "metrics": { "nodes": 4, "pods": 4, "desired": 4 },
        "scene": {
          "visible": ["ds", "n1", "n2", "n3", "d1", "d2"],
          "links": ["ds-n1", "ds-n2", "ds-n3", "n1-d1", "n2-d2"],
          "flows": [],
          "status": { "d1": "ready", "d2": "ready" },
          "alt": "Com toleration, o DaemonSet alcança também os nós marcados."
        }
      },
      {
        "id": "novo-no",
        "short": "novo-no",
        "chapter": "technique",
        "title": "Nó novo, Pod novo",
        "body": [
          "Quando um nó entra, o controlador do DaemonSet vê o nó sem Pod e cria um. Não precisa de ninguém escalando nada.",
          "É a vantagem sobre instalar o agente à mão: o cluster se completa sozinho."
        ],
        "changes": ["+ nó 4 coberto"],
        "sources": [
          { "label": "DaemonSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/" }
        ],
        "metrics": { "nodes": 4, "pods": 4, "desired": 4 },
        "scene": {
          "visible": ["ds", "n1", "n2", "n3", "d1", "d2"],
          "links": ["ds-n1", "ds-n2", "ds-n3", "n1-d1", "n2-d2"],
          "flows": [{ "link": "ds-n3", "kind": "new", "rate": 0.4 }],
          "status": { "d1": "ready", "d2": "ready" },
          "alt": "O nó novo recebe automaticamente a cópia do DaemonSet."
        }
      },
      {
        "id": "rollout",
        "short": "rollout",
        "chapter": "technique",
        "title": "Atualizar em todos",
        "body": [
          "A atualização padrão é rolling: um nó por vez, respeitando <code>maxUnavailable</code>.",
          "Cuidado com agente de rede: se ele reinicia em todos os nós ao mesmo tempo, o cluster perde conectividade no meio."
        ],
        "changes": ["+ atualização gradual"],
        "sources": [
          { "label": "DaemonSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/" }
        ],
        "metrics": { "nodes": 4, "pods": 4, "desired": 4 },
        "scene": {
          "visible": ["ds", "n1", "n2", "d1", "d2"],
          "links": ["ds-n1", "ds-n2", "n1-d1", "n2-d2"],
          "flows": [],
          "status": { "d1": "new", "d2": "ready" },
          "alt": "O DaemonSet atualiza um nó por vez."
        }
      },
      {
        "id": "nao-roda",
        "short": "nao-roda",
        "chapter": "problem",
        "title": "Quando ele não roda",
        "body": [
          "Seletor de nó, taint sem toleration, nó com condição de não pronto: qualquer um deixa um nó sem o agente.",
          "O sintoma é silencioso: o cluster parece completo, mas aquele nó não manda log nem recebe regra de rede."
        ],
        "changes": ["! nó sem o agente"],
        "sources": [
          { "label": "DaemonSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/" }
        ],
        "metrics": { "nodes": 4, "pods": 3, "desired": 4 },
        "scene": {
          "visible": ["ds", "n1", "n2", "n3", "d1", "d2"],
          "links": ["ds-n1", "ds-n2", "ds-n3", "n1-d1", "n2-d2"],
          "flows": [],
          "status": { "n3": "new", "d1": "ready", "d2": "ready" },
          "alt": "Um nó ficou fora do seletor e está sem o agente."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "DaemonSet garante presença, não quantidade. Um Pod por nó elegível, criado sozinho quando o nó entra.",
          "Ele é a base de log, métrica, rede e armazenamento local. Se falta em um nó, falta exatamente onde você vai precisar."
        ],
        "changes": ["+ DaemonSet entendido"],
        "sources": [
          { "label": "DaemonSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/" }
        ],
        "metrics": { "nodes": 4, "pods": 4, "desired": 4 },
        "scene": {
          "visible": ["ds", "n1", "n2", "n3", "d1", "d2"],
          "links": ["ds-n1", "ds-n2", "ds-n3", "n1-d1", "n2-d2"],
          "flows": [],
          "status": { "d1": "ready", "d2": "ready" },
          "alt": "A cena final: o DaemonSet presente em todos os nós."
        }
      }
    ]
  },

  "jobs": {
    "id": "jobs",
    "title": "Job e CronJob: até terminar",
    "summary": "Carga que tem fim: quantas conclusões, quantas tentativas e o que fazer quando o horário do cron passa.",
    "minutes": 10,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["jobs", "completions", "failures"],
    "legend": [
      { "id": "job", "label": "Job", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "cron", "label": "CronJob", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "Por que Job não usa restartPolicy Always", "step": 1 },
      { "text": "O que completions e parallelism fazem", "step": 3 },
      { "text": "Quando desistir com backoffLimit", "step": 4 },
      { "text": "O que acontece com horário perdido", "step": 6 }
    ],
    "world": {
      "cron": { "type": "node", "x": -5, "y": -5, "label": "CronJob", "tone": "violet" },
      "job": { "type": "node", "x": 0, "y": -3, "label": "Job", "tone": "sand" },
      "p1": { "type": "pod", "x": -2, "y": 2, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 2, "y": 2, "label": "", "tone": "green" },
      "fail": { "type": "pod", "x": 5, "y": -1, "label": "falhou", "tone": "rust" }
    },
    "links": {
      "cron-job": { "from": "cron", "to": "job", "label": "cria", "style": "dashed" },
      "job-p1": { "from": "job", "to": "p1", "label": "", "style": "dashed" },
      "job-p2": { "from": "job", "to": "p2", "label": "", "style": "dashed" },
      "job-fail": { "from": "job", "to": "fail", "label": "tenta", "style": "solid" }
    },
    "steps": [
      {
        "id": "fim",
        "short": "fim",
        "chapter": "setup",
        "title": "Carga que termina",
        "body": [
          "Job é para processo que acaba: migração, relatório, processamento de fila. Ele não quer o Pod vivo para sempre.",
          "Por isso o Pod de um Job usa <code>OnFailure</code> ou <code>Never</code>. Com <code>Always</code>, ele reiniciaria para sempre e o Job nunca completaria."
        ],
        "changes": ["+ Job com uma conclusão"],
        "sources": [
          { "label": "Job", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/job/" }
        ],
        "metrics": { "jobs": 1, "completions": 0, "failures": 0 },
        "scene": {
          "visible": ["job", "p1"],
          "links": ["job-p1"],
          "flows": [],
          "status": { "p1": "new" },
          "alt": "O Job cria um Pod e espera que ele termine com sucesso."
        }
      },
      {
        "id": "concluido",
        "short": "concluido",
        "chapter": "technique",
        "title": "Concluído é diferente de pronto",
        "body": [
          "O Pod termina com código zero e o Job conta uma conclusão. O Pod fica em <code>Completed</code>, não em <code>Running</code>.",
          "O Job só é considerado completo quando o número de conclusões bate com o pedido."
        ],
        "changes": ["+ primeira conclusão"],
        "sources": [
          { "label": "Job", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/job/" }
        ],
        "metrics": { "jobs": 1, "completions": 1, "failures": 0 },
        "scene": {
          "visible": ["job", "p1"],
          "links": ["job-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "O Pod terminou com sucesso e o Job registra uma conclusão."
        }
      },
      {
        "id": "paralelo",
        "short": "paralelo",
        "chapter": "technique",
        "title": "Paralelismo controlado",
        "body": [
          "<code>completions</code> é quantas execuções bem-sucedidas você precisa. <code>parallelism</code> é quantas rodam ao mesmo tempo.",
          "Com 10 conclusões e 3 de paralelismo, o Job mantém três Pods trabalhando até fechar as dez. É assim que se processa fila em lote."
        ],
        "changes": ["+ Job com paralelismo"],
        "sources": [
          { "label": "Job", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/job/" }
        ],
        "metrics": { "jobs": 1, "completions": 10, "failures": 0 },
        "scene": {
          "visible": ["job", "p1", "p2"],
          "links": ["job-p1", "job-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Dois Pods do Job trabalham em paralelo até completar o total."
        }
      },
      {
        "id": "desiste",
        "short": "desiste",
        "chapter": "problem",
        "title": "Quando desistir",
        "body": [
          "<code>backoffLimit</code> define quantas tentativas antes de o Job ser marcado como falho. O padrão é seis.",
          "Sem esse limite, um bug determinístico ficaria criando Pods para sempre. Com ele, o cluster para e você recebe o aviso."
        ],
        "changes": ["! Job marcado como falho"],
        "sources": [
          { "label": "Job", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/job/" }
        ],
        "metrics": { "jobs": 1, "completions": 0, "failures": 6 },
        "scene": {
          "visible": ["job", "fail"],
          "links": ["job-fail"],
          "flows": [],
          "status": { "fail": "crashed" },
          "alt": "O Job esgotou as tentativas e foi marcado como falho."
        }
      },
      {
        "id": "limpeza",
        "short": "limpeza",
        "chapter": "technique",
        "title": "Quem apaga o Pod concluído",
        "body": [
          "Pod concluído fica no cluster até alguém apagar. <code>ttlSecondsAfterFinished</code> agenda essa limpeza automaticamente.",
          "Sem TTL, você acumula milhares de Pods concluídos e o etcd paga a conta."
        ],
        "changes": ["+ limpeza automática"],
        "sources": [
          { "label": "Job", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/job/" }
        ],
        "metrics": { "jobs": 1, "completions": 1, "failures": 0 },
        "scene": {
          "visible": ["job", "p1"],
          "links": ["job-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "O Pod concluído é removido depois do tempo configurado."
        }
      },
      {
        "id": "cron",
        "short": "cron",
        "chapter": "problem",
        "title": "O horário que passou",
        "body": [
          "CronJob cria Jobs em horário. Se o cluster estava ocupado, o horário pode passar sem execução.",
          "<code>concurrencyPolicy</code> decide se a próxima espera, substitui ou roda junto. <code>startingDeadlineSeconds</code> define até quando vale a pena rodar atrasado."
        ],
        "changes": ["+ execução atrasada decidida"],
        "sources": [
          { "label": "CronJob", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/" }
        ],
        "metrics": { "jobs": 2, "completions": 1, "failures": 1 },
        "scene": {
          "visible": ["cron", "job", "p1"],
          "links": ["cron-job", "job-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "O CronJob cria um Job novo no horário agendado."
        }
      },
      {
        "id": "idempotente",
        "short": "idempotente",
        "chapter": "insight",
        "title": "Pode rodar duas vezes",
        "body": [
          "Job pode executar o mesmo Pod mais de uma vez: falha, retry, nó que caiu. A tarefa precisa tolerar repetição.",
          "Migração que roda duas vezes e duplica dado é migração que quebra o banco. Idempotência é requisito, não detalhe."
        ],
        "changes": ["+ repetição assumida"],
        "sources": [
          { "label": "Job", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/job/" }
        ],
        "metrics": { "jobs": 1, "completions": 2, "failures": 1 },
        "scene": {
          "visible": ["job", "p1", "fail"],
          "links": ["job-p1", "job-fail"],
          "flows": [],
          "status": { "p1": "ready", "fail": "crashed" },
          "alt": "O mesmo Job rodou duas vezes por causa de uma tentativa que falhou."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Job quer conclusão, não permanência. Completions e parallelism definem o trabalho; backoffLimit define quando parar.",
          "CronJob é Job com relógio, e relógio atrasa. Sua tarefa precisa aguentar rodar de novo."
        ],
        "changes": ["+ Jobs entendidos"],
        "sources": [
          { "label": "Job", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/job/" }
        ],
        "metrics": { "jobs": 1, "completions": 1, "failures": 0 },
        "scene": {
          "visible": ["cron", "job", "p1"],
          "links": ["cron-job", "job-p1"],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "A cena final: CronJob, Job e o Pod concluído."
        }
      }
    ]
  },

  "hpa": {
    "id": "hpa",
    "title": "HPA: escalar pelo número",
    "summary": "Como o autoscaler lê uso, compara com a meta e muda réplicas, e por que ele não faz nada sem requests.",
    "minutes": 9,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["replicas", "target", "current"],
    "legend": [
      { "id": "hpa", "label": "HPA", "color": "var(--violet)" },
      { "id": "dep", "label": "Deployment", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "De onde vem a métrica", "step": 1 },
      { "text": "Como o cálculo de réplicas funciona", "step": 2 },
      { "text": "Por que sem requests não escala", "step": 4 },
      { "text": "Por que ele oscila", "step": 6 }
    ],
    "world": {
      "hpa": { "type": "node", "x": -5, "y": -4, "label": "HPA", "tone": "violet" },
      "dep": { "type": "node", "x": 0, "y": -4, "label": "Deployment", "tone": "sand" },
      "p1": { "type": "pod", "x": -3, "y": 2, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 1, "y": 2, "label": "", "tone": "green" },
      "p3": { "type": "pod", "x": 5, "y": 2, "label": "", "tone": "green" }
    },
    "links": {
      "hpa-dep": { "from": "hpa", "to": "dep", "label": "escala", "style": "solid" },
      "dep-p1": { "from": "dep", "to": "p1", "label": "", "style": "dashed" },
      "dep-p2": { "from": "dep", "to": "p2", "label": "", "style": "dashed" },
      "dep-p3": { "from": "dep", "to": "p3", "label": "", "style": "dashed" }
    },
    "steps": [
      {
        "id": "metrica",
        "short": "metrica",
        "chapter": "setup",
        "title": "De onde vem o número",
        "body": [
          "O HPA lê métricas de uso do Pod, normalmente do servidor de métricas do cluster. CPU e memória vêm daí.",
          "Ele não olha o seu dashboard. Se a métrica não está publicada, o HPA não tem o que comparar."
        ],
        "changes": ["+ métrica disponível"],
        "sources": [
          { "label": "HPA", "url": "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" }
        ],
        "metrics": { "replicas": 2, "target": 70, "current": 40 },
        "scene": {
          "visible": ["hpa", "dep", "p1", "p2"],
          "links": ["hpa-dep", "dep-p1", "dep-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O HPA lê o uso médio dos Pods do Deployment."
        }
      },
      {
        "id": "conta",
        "short": "conta",
        "chapter": "technique",
        "title": "A conta",
        "body": [
          "A regra é proporcional: réplicas desejadas = atual × (uso atual ÷ uso alvo). Uso de 140% com alvo de 70% dobra a quantidade.",
          "O resultado é arredondado para cima e limitado por <code>minReplicas</code> e <code>maxReplicas</code>."
        ],
        "changes": ["+ réplicas recalculadas"],
        "sources": [
          { "label": "HPA", "url": "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" }
        ],
        "metrics": { "replicas": 4, "target": 70, "current": 140 },
        "scene": {
          "visible": ["hpa", "dep", "p1", "p2", "p3"],
          "links": ["hpa-dep", "dep-p1", "dep-p2", "dep-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "new" },
          "alt": "O uso passou do alvo e o HPA aumenta as réplicas."
        }
      },
      {
        "id": "estabiliza",
        "short": "estabiliza",
        "chapter": "technique",
        "title": "Subir rápido, descer devagar",
        "body": [
          "O HPA tem janelas de estabilização diferentes para subir e descer. Descer é mais conservador por padrão.",
          "Isso evita o efeito sanfona: sobe, o uso cai, desce, o uso volta. O atraso na descida é proteção."
        ],
        "changes": ["+ janelas de estabilização"],
        "sources": [
          { "label": "HPA", "url": "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" }
        ],
        "metrics": { "replicas": 4, "target": 70, "current": 65 },
        "scene": {
          "visible": ["hpa", "dep", "p1", "p2", "p3"],
          "links": ["hpa-dep", "dep-p1", "dep-p2", "dep-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "O uso caiu, mas o HPA espera antes de reduzir."
        }
      },
      {
        "id": "sem-request",
        "short": "sem-request",
        "chapter": "problem",
        "title": "Sem request, sem porcentagem",
        "body": [
          "A meta é uma porcentagem do request. Sem request, não existe base de cálculo e o HPA fica sem número.",
          "O evento diz que não conseguiu calcular. Não é bug do autoscaler: é declaração faltando."
        ],
        "changes": ["! HPA sem métrica"],
        "sources": [
          { "label": "Recursos por contêiner", "url": "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" }
        ],
        "metrics": { "replicas": 2, "target": 70, "current": 0 },
        "scene": {
          "visible": ["hpa", "dep", "p1"],
          "links": ["hpa-dep", "dep-p1"],
          "flows": [],
          "status": { "hpa": "crashed", "p1": "ready" },
          "alt": "Sem requests declarados, o HPA não consegue calcular a meta."
        }
      },
      {
        "id": "teto",
        "short": "teto",
        "chapter": "insight",
        "title": "O teto é o limite",
        "body": [
          "Chegou em <code>maxReplicas</code>, o HPA para de subir mesmo com uso alto. O sintoma é latência subindo com réplicas no teto.",
          "Escalar horizontalmente também tem limite físico: se não há nó com espaço, os Pods novos ficam Pending."
        ],
        "changes": ["+ teto atingido"],
        "sources": [
          { "label": "HPA", "url": "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" }
        ],
        "metrics": { "replicas": 6, "target": 70, "current": 120 },
        "scene": {
          "visible": ["hpa", "dep", "p1", "p2", "p3"],
          "links": ["hpa-dep", "dep-p1", "dep-p2", "dep-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "new" },
          "alt": "O HPA está no teto e um Pod novo espera por espaço no nó."
        }
      },
      {
        "id": "oscila",
        "short": "oscila",
        "chapter": "problem",
        "title": "O efeito sanfona",
        "body": [
          "Alvo muito baixo e janela curta produzem sobe e desce constante. Cada troca custa tempo de inicialização.",
          "A correção quase nunca é no HPA: é no alvo, na janela ou na própria aplicação, que demora a aquecer."
        ],
        "changes": ["! réplicas oscilando"],
        "sources": [
          { "label": "HPA", "url": "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" }
        ],
        "metrics": { "replicas": 3, "target": 50, "current": 55 },
        "scene": {
          "visible": ["hpa", "dep", "p1", "p2"],
          "links": ["hpa-dep", "dep-p1", "dep-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "new" },
          "alt": "As réplicas sobem e descem em ciclos curtos."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "HPA compara uso com a meta e ajusta réplicas proporcionalmente, dentro de mínimo e máximo.",
          "Ele depende de métrica e de request. Sem os dois, o autoscaler é só um objeto parado no cluster."
        ],
        "changes": ["+ HPA entendido"],
        "sources": [
          { "label": "HPA", "url": "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/" }
        ],
        "metrics": { "replicas": 4, "target": 70, "current": 65 },
        "scene": {
          "visible": ["hpa", "dep", "p1", "p2", "p3"],
          "links": ["hpa-dep", "dep-p1", "dep-p2", "dep-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "alt": "A cena final: HPA, Deployment e réplicas ajustadas ao uso."
        }
      }
    ]
  }
});
