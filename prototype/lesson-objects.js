window.LESSONS = Object.assign(window.LESSONS || {}, {
  "objects": {
    "id": "objects",
    "title": "Um objeto é uma intenção",
    "summary": "As cinco partes de qualquer objeto do Kubernetes e por que spec e status nunca são a mesma coisa.",
    "minutes": 9,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["objects", "fields", "rejected"],
    "legend": [
      { "id": "user", "label": "Você", "color": "var(--sand)" },
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "obj", "label": "Objeto", "color": "var(--sand2)" },
      { "id": "ctrl", "label": "Controlador", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "As cinco partes de um objeto", "step": 1 },
      { "text": "A diferença entre spec e status", "step": 2 },
      { "text": "Quem escreve o status", "step": 3 },
      { "text": "O que o API server recusa", "step": 6 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 4, "label": "você", "tone": "sand" },
      "api": { "type": "node", "x": -3, "y": -2, "label": "API server", "tone": "violet" },
      "obj": { "type": "node", "x": 2, "y": -3, "label": "objeto", "tone": "sand" },
      "ctrl": { "type": "node", "x": 3, "y": 3, "label": "controlador", "tone": "green" }
    },
    "links": {
      "user-api": { "from": "user", "to": "api", "label": "apply", "style": "solid" },
      "api-obj": { "from": "api", "to": "obj", "label": "grava", "style": "solid" },
      "ctrl-obj": { "from": "ctrl", "to": "obj", "label": "status", "style": "dashed" }
    },
    "steps": [
      {
        "id": "forma",
        "short": "forma",
        "chapter": "setup",
        "title": "Sempre as mesmas cinco partes",
        "body": [
          "Todo objeto tem <code>apiVersion</code>, <code>kind</code>, <code>metadata</code>, <code>spec</code> e <code>status</code>. Pod, Service, Deployment, tudo igual.",
          "Aprender essas cinco partes é aprender o modelo inteiro. O resto é o que cada tipo coloca dentro de <code>spec</code>."
        ],
        "changes": ["+ um objeto no formato padrão"],
        "sources": [
          { "label": "Objetos", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/" }
        ],
        "metrics": { "objects": 1, "fields": 5, "rejected": 0 },
        "scene": {
          "visible": ["user", "api", "obj"],
          "links": ["user-api", "api-obj"],
          "flows": [{ "link": "user-api", "kind": "write", "rate": 0.45 }],
          "status": { "obj": "new" },
          "alt": "Você envia um objeto com as cinco partes ao API server."
        }
      },
      {
        "id": "spec",
        "short": "spec",
        "chapter": "technique",
        "title": "spec é o que você quer",
        "body": [
          "<code>spec</code> é a sua parte: quantas réplicas, qual imagem, qual porta. É a intenção, escrita no presente.",
          "Você nunca escreve o resultado. Você escreve o pedido e o cluster trabalha para que o resultado apareça."
        ],
        "changes": ["+ spec preenchida"],
        "sources": [
          { "label": "Objetos", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/" }
        ],
        "metrics": { "objects": 1, "fields": 5, "rejected": 0 },
        "scene": {
          "visible": ["user", "api", "obj"],
          "links": ["user-api", "api-obj"],
          "flows": [],
          "alt": "A spec descreve o estado desejado do objeto."
        }
      },
      {
        "id": "status",
        "short": "status",
        "chapter": "technique",
        "title": "status é o que existe",
        "body": [
          "<code>status</code> é a parte do cluster: réplicas prontas, condições, endereço. Quem escreve é o controlador, não você.",
          "Se você tentar gravar o status à mão, o API server ignora. É o que impede a sua intenção de sobrescrever a realidade."
        ],
        "changes": ["+ status escrito pelo controlador"],
        "sources": [
          { "label": "Objetos", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/" },
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "objects": 1, "fields": 5, "rejected": 0 },
        "scene": {
          "visible": ["api", "obj", "ctrl"],
          "links": ["api-obj", "ctrl-obj"],
          "flows": [{ "link": "ctrl-obj", "kind": "write", "rate": 0.4 }],
          "status": { "obj": "ready" },
          "alt": "O controlador escreve o status do objeto depois de observar a realidade."
        }
      },
      {
        "id": "nome",
        "short": "nome",
        "chapter": "technique",
        "title": "Nome, namespace e identificação",
        "body": [
          "<code>metadata.name</code> mais o namespace identificam o objeto. Dois objetos com o mesmo nome em namespaces diferentes são objetos diferentes.",
          "Se o nome não importa, <code>generateName</code> deixa o servidor escolher um sufixo. É o que os controladores usam ao criar Pods."
        ],
        "changes": ["+ identidade definida"],
        "sources": [
          { "label": "Nomes", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/names/" }
        ],
        "metrics": { "objects": 2, "fields": 5, "rejected": 0 },
        "scene": {
          "visible": ["api", "obj"],
          "links": ["api-obj"],
          "flows": [],
          "alt": "O nome do objeto, dentro de um namespace, é o que o identifica."
        }
      },
      {
        "id": "rotulos",
        "short": "rotulos",
        "chapter": "technique",
        "title": "Labels e annotations",
        "body": [
          "<code>labels</code> são para selecionar: pares curtos que um seletor consegue filtrar. <code>annotations</code> são para anotar: texto livre que ninguém seleciona.",
          "A regra prática: se você vai perguntar \"quais são deste time?\", é label. Se é para uma ferramenta ler, é annotation."
        ],
        "changes": ["+ metadados de seleção"],
        "sources": [
          { "label": "Labels e seletores", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/" },
          { "label": "Annotations", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/annotations/" }
        ],
        "metrics": { "objects": 2, "fields": 5, "rejected": 0 },
        "scene": {
          "visible": ["user", "api", "obj"],
          "links": ["user-api", "api-obj"],
          "flows": [],
          "alt": "Labels e annotations ficam no metadata do objeto."
        }
      },
      {
        "id": "recusa",
        "short": "recusa",
        "chapter": "problem",
        "title": "O campo que não existe",
        "body": [
          "Campo desconhecido é recusado na validação do schema. Um <code>replicas</code> no lugar errado, um tipo trocado, e o objeto não entra.",
          "O erro volta na hora, com o caminho do campo. Isso é bom: o erro aparece no seu terminal, não três horas depois em produção."
        ],
        "changes": ["! objeto recusado pelo schema"],
        "sources": [
          { "label": "API concepts", "url": "https://kubernetes.io/docs/reference/using-api/api-concepts/" }
        ],
        "metrics": { "objects": 0, "fields": 5, "rejected": 1 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "status": { "api": "new" },
          "alt": "O objeto com campo inválido é recusado e não chega a existir."
        }
      },
      {
        "id": "imutavel",
        "short": "imutavel",
        "chapter": "insight",
        "title": "Alguns campos não mudam",
        "body": [
          "Parte da spec é imutável depois da criação: o seletor de um Deployment, o nome de um objeto, o tipo de um volume.",
          "Para mudar isso, o caminho é criar outro objeto e apagar o antigo. O cluster prefere recusar a mudança a aceitar um estado ambíguo."
        ],
        "changes": ["+ campos imutáveis conhecidos"],
        "sources": [
          { "label": "Objetos", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/" }
        ],
        "metrics": { "objects": 1, "fields": 5, "rejected": 1 },
        "scene": {
          "visible": ["api", "obj"],
          "links": ["api-obj"],
          "flows": [],
          "status": { "obj": "ready" },
          "alt": "O objeto existe, mas alguns campos não podem mais ser alterados."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Todo objeto tem tipo, versão, metadados, a sua intenção e o resultado observado.",
          "Você escreve spec; o cluster escreve status. O schema recusa o que não existe, e o que é imutável não muda."
        ],
        "changes": ["+ modelo de objeto entendido"],
        "sources": [
          { "label": "Objetos", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/" }
        ],
        "metrics": { "objects": 1, "fields": 5, "rejected": 0 },
        "scene": {
          "visible": ["user", "api", "obj", "ctrl"],
          "links": ["user-api", "api-obj", "ctrl-obj"],
          "flows": [],
          "status": { "obj": "ready" },
          "alt": "A cena final: você escreve, o API server guarda, o controlador reporta."
        }
      }
    ]
  },

  "api-versioning": {
    "id": "api-versioning",
    "title": "apiVersion: grupo, versão, estabilidade",
    "summary": "Por que o mesmo recurso aparece como apps/v1 e o que alpha, beta e estável prometem de verdade.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["groups", "versions", "deprecated"],
    "legend": [
      { "id": "user", "label": "Você", "color": "var(--sand)" },
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "group", "label": "Grupo", "color": "var(--sand2)" },
      { "id": "old", "label": "Versão antiga", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "O que o apiVersion carrega", "step": 1 },
      { "text": "O que alpha, beta e estável prometem", "step": 3 },
      { "text": "Por que duas versões convivem", "step": 4 },
      { "text": "Como descobrir o que o cluster aceita", "step": 6 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 4, "label": "você", "tone": "sand" },
      "api": { "type": "node", "x": -2, "y": -2, "label": "API server", "tone": "violet" },
      "group": { "type": "node", "x": 3, "y": -4, "label": "apps/v1", "tone": "sand" },
      "old": { "type": "node", "x": 4, "y": 2, "label": "v1beta1", "tone": "rust" }
    },
    "links": {
      "user-api": { "from": "user", "to": "api", "label": "apply", "style": "solid" },
      "api-group": { "from": "api", "to": "group", "label": "serve", "style": "solid" },
      "api-old": { "from": "api", "to": "old", "label": "converte", "style": "dashed" }
    },
    "steps": [
      {
        "id": "partes",
        "short": "partes",
        "chapter": "setup",
        "title": "Duas partes em um campo",
        "body": [
          "<code>apiVersion: apps/v1</code> diz duas coisas: o grupo (<code>apps</code>) e a versão (<code>v1</code>).",
          "O grupo separa famílias de recursos. O núcleo é o grupo vazio, e por isso aparece só como <code>v1</code> em Pod e Service."
        ],
        "changes": ["+ grupo e versão identificados"],
        "sources": [
          { "label": "API concepts", "url": "https://kubernetes.io/docs/reference/using-api/api-concepts/" }
        ],
        "metrics": { "groups": 1, "versions": 1, "deprecated": 0 },
        "scene": {
          "visible": ["user", "api", "group"],
          "links": ["user-api", "api-group"],
          "flows": [{ "link": "user-api", "kind": "write", "rate": 0.45 }],
          "alt": "O objeto declara o grupo apps e a versão v1."
        }
      },
      {
        "id": "descoberta",
        "short": "descoberta",
        "chapter": "technique",
        "title": "O cluster se descreve",
        "body": [
          "O API server publica o que sabe servir. <code>kubectl api-resources</code> lê essa lista, com grupo, versão e se o recurso tem namespace.",
          "É por isso que o kubectl funciona com CRD que ele nunca viu: ele pergunta antes de mandar."
        ],
        "changes": ["+ descoberta consultada"],
        "sources": [
          { "label": "API concepts", "url": "https://kubernetes.io/docs/reference/using-api/api-concepts/" }
        ],
        "metrics": { "groups": 3, "versions": 4, "deprecated": 0 },
        "scene": {
          "visible": ["api", "group"],
          "links": ["api-group"],
          "flows": [],
          "alt": "O API server lista grupos e versões que serve."
        }
      },
      {
        "id": "estabilidade",
        "short": "estabilidade",
        "chapter": "technique",
        "title": "O que cada estágio promete",
        "body": [
          "<code>alpha</code> pode sumir sem aviso. <code>beta</code> já tem teste, mas o formato ainda pode mudar. Estável é o compromisso de compatibilidade.",
          "A versão no nome não é vaidade: ela diz quanto você pode confiar naquele campo continuar existindo."
        ],
        "changes": ["+ estágio da versão lido"],
        "sources": [
          { "label": "API concepts", "url": "https://kubernetes.io/docs/reference/using-api/api-concepts/" }
        ],
        "metrics": { "groups": 3, "versions": 4, "deprecated": 0 },
        "scene": {
          "visible": ["api", "group"],
          "links": ["api-group"],
          "flows": [],
          "alt": "Cada versão traz um estágio de maturidade diferente."
        }
      },
      {
        "id": "duas-versoes",
        "short": "duas-versoes",
        "chapter": "technique",
        "title": "Duas portas, um objeto",
        "body": [
          "O mesmo Deployment pode ser lido como <code>apps/v1</code> ou por uma versão antiga ainda servida. O objeto guardado é um só.",
          "O API server converte na entrada e na saída. É isso que permite atualizar o cluster sem quebrar todo mundo no mesmo dia."
        ],
        "changes": ["+ conversão entre versões"],
        "sources": [
          { "label": "API concepts", "url": "https://kubernetes.io/docs/reference/using-api/api-concepts/" }
        ],
        "metrics": { "groups": 2, "versions": 3, "deprecated": 1 },
        "scene": {
          "visible": ["api", "group", "old"],
          "links": ["api-group", "api-old"],
          "flows": [{ "link": "api-old", "kind": "request", "rate": 0.4 }],
          "alt": "Duas versões do mesmo grupo servem o mesmo objeto guardado."
        }
      },
      {
        "id": "depreciacao",
        "short": "depreciacao",
        "chapter": "problem",
        "title": "A versão que sai",
        "body": [
          "Versões são depreciadas e depois removidas. Quando isso acontece, um manifesto antigo passa a falhar com \"no matches for kind\".",
          "O aviso vem antes, nos eventos e no retorno do kubectl. Quem ignora descobre no dia do upgrade."
        ],
        "changes": ["! versão removida"],
        "sources": [
          { "label": "API concepts", "url": "https://kubernetes.io/docs/reference/using-api/api-concepts/" }
        ],
        "metrics": { "groups": 1, "versions": 1, "deprecated": 1 },
        "scene": {
          "visible": ["user", "api", "old"],
          "links": ["user-api", "api-old"],
          "flows": [],
          "status": { "old": "crashed" },
          "alt": "A versão antiga não é mais servida e o manifesto falha."
        }
      },
      {
        "id": "descobrir",
        "short": "descobrir",
        "chapter": "solution",
        "title": "Perguntar antes de aplicar",
        "body": [
          "<code>kubectl explain deployment.spec</code> mostra o schema da versão que o cluster serve agora.",
          "<code>kubectl api-resources</code> mostra o que existe. Os dois juntos respondem \"esse campo ainda existe aqui?\" sem tentar e errar."
        ],
        "changes": ["+ schema consultado"],
        "sources": [
          { "label": "Referência da API", "url": "https://kubernetes.io/docs/reference/kubernetes-api/" }
        ],
        "metrics": { "groups": 3, "versions": 4, "deprecated": 1 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "alt": "O kubectl pergunta ao cluster o schema antes de enviar o objeto."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "apiVersion carrega grupo e versão. O cluster serve várias versões do mesmo objeto e converte entre elas.",
          "Alpha, beta e estável são promessas diferentes. Antes de aplicar, pergunte ao cluster o que ele aceita."
        ],
        "changes": ["+ versionamento entendido"],
        "sources": [
          { "label": "API concepts", "url": "https://kubernetes.io/docs/reference/using-api/api-concepts/" }
        ],
        "metrics": { "groups": 1, "versions": 1, "deprecated": 0 },
        "scene": {
          "visible": ["user", "api", "group"],
          "links": ["user-api", "api-group"],
          "flows": [],
          "alt": "A cena final: você, o API server e o grupo que ele serve."
        }
      }
    ]
  },

  "labels": {
    "id": "labels",
    "title": "Labels e seletores: como o cluster encontra",
    "summary": "O mecanismo mais subestimado do Kubernetes: um par chave/valor liga Service, Deployment, Pod e política.",
    "minutes": 10,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["objects", "matched", "labels"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "svc", "label": "Service", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "none", "label": "Fora do seletor", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Label não é annotation", "step": 1 },
      { "text": "Seletor de igualdade e de conjunto", "step": 3 },
      { "text": "Como o Service encontra seus Pods", "step": 4 },
      { "text": "O que um label errado causa", "step": 6 }
    ],
    "world": {
      "api": { "type": "node", "x": -6, "y": -4, "label": "API server", "tone": "violet" },
      "svc": { "type": "node", "x": -1, "y": -1, "label": "Service", "tone": "sand" },
      "p1": { "type": "pod", "x": -3, "y": 3, "label": "app=a", "tone": "green" },
      "p2": { "type": "pod", "x": 1, "y": 3, "label": "app=a", "tone": "green" },
      "p3": { "type": "pod", "x": 5, "y": 3, "label": "app=b", "tone": "rust" }
    },
    "links": {
      "api-svc": { "from": "api", "to": "svc", "label": "objeto", "style": "dashed" },
      "svc-p1": { "from": "svc", "to": "p1", "label": "seleciona", "style": "solid" },
      "svc-p2": { "from": "svc", "to": "p2", "label": "seleciona", "style": "solid" },
      "svc-p3": { "from": "svc", "to": "p3", "label": "ignora", "style": "dashed" }
    },
    "steps": [
      {
        "id": "par",
        "short": "par",
        "chapter": "setup",
        "title": "Um par chave/valor",
        "body": [
          "Um label é um par curto: <code>app=checkout</code>, <code>tier=frontend</code>, <code>env=prod</code>. Fica em <code>metadata.labels</code>.",
          "Não serve para documentar. Serve para selecionar. Se ninguém vai filtrar por aquilo, o lugar é em annotations."
        ],
        "changes": ["+ labels nos objetos"],
        "sources": [
          { "label": "Labels e seletores", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/" }
        ],
        "metrics": { "objects": 3, "matched": 0, "labels": 3 },
        "scene": {
          "visible": ["api", "svc", "p1", "p2", "p3"],
          "links": ["api-svc"],
          "flows": [],
          "alt": "Três Pods com rótulos diferentes convivem no mesmo namespace."
        }
      },
      {
        "id": "igualdade",
        "short": "igualdade",
        "chapter": "technique",
        "title": "Igualdade",
        "body": [
          "Um seletor de igualdade pede <code>app=a</code>. Só entra quem tem exatamente esse valor.",
          "É o formato que o Service e o Deployment usam. Simples, previsível e suficiente para a maioria dos casos."
        ],
        "changes": ["+ seletor app=a"],
        "sources": [
          { "label": "Labels e seletores", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/" }
        ],
        "metrics": { "objects": 3, "matched": 2, "labels": 3 },
        "scene": {
          "visible": ["svc", "p1", "p2", "p3"],
          "links": ["svc-p1", "svc-p2", "svc-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "crashed" },
          "alt": "Dois Pods têm app=a e entram no seletor; o terceiro tem app=b."
        }
      },
      {
        "id": "conjunto",
        "short": "conjunto",
        "chapter": "technique",
        "title": "Conjunto",
        "body": [
          "Seletores por conjunto aceitam <code>in</code>, <code>notin</code> e <code>exists</code>: <code>env in (prod, staging)</code>.",
          "Eles aparecem em políticas e em consultas, onde a pergunta é \"quais têm esta etiqueta?\" e não \"quais têm este valor exato?\"."
        ],
        "changes": ["+ seletor por conjunto"],
        "sources": [
          { "label": "Labels e seletores", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/" }
        ],
        "metrics": { "objects": 3, "matched": 2, "labels": 4 },
        "scene": {
          "visible": ["svc", "p1", "p2", "p3"],
          "links": ["svc-p1", "svc-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O seletor por conjunto aceita mais de um valor na mesma chave."
        }
      },
      {
        "id": "service",
        "short": "service",
        "chapter": "technique",
        "title": "O Service encontra por rótulo",
        "body": [
          "Um Service não conhece nome de Pod. Ele tem um seletor e o controlador de endpoints preenche a lista com quem casa.",
          "Pod novo que nasce com o rótulo entra sozinho. Pod que muda de rótulo sai sozinho. Não há registro para manter."
        ],
        "changes": ["+ endpoints preenchidos por seletor"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "objects": 3, "matched": 2, "labels": 4 },
        "scene": {
          "visible": ["api", "svc", "p1", "p2"],
          "links": ["api-svc", "svc-p1", "svc-p2"],
          "flows": [{ "link": "svc-p1", "kind": "request", "rate": 0.4 }],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "O Service encaminha para os dois Pods que casam com o seletor."
        }
      },
      {
        "id": "campo",
        "short": "campo",
        "chapter": "technique",
        "title": "Seletor por campo",
        "body": [
          "Além de rótulo, dá para filtrar por campo: <code>status.phase=Running</code>, <code>spec.nodeName=no-1</code>.",
          "Nem todo campo é indexado. Os que são aparecem em <code>kubectl explain</code>; os outros só funcionam no cliente."
        ],
        "changes": ["+ seletor por campo"],
        "sources": [
          { "label": "Seletores por campo", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/field-selectors/" }
        ],
        "metrics": { "objects": 3, "matched": 2, "labels": 4 },
        "scene": {
          "visible": ["api", "p1", "p2"],
          "links": [],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "A consulta filtra Pods pelo campo de fase em vez do rótulo."
        }
      },
      {
        "id": "errado",
        "short": "errado",
        "chapter": "problem",
        "title": "Um rótulo errado",
        "body": [
          "Digite <code>app: checkout</code> com espaço a mais ou com outro valor e o Pod existe, roda, mas não recebe tráfego.",
          "O sintoma é o pior tipo: tudo verde, conexão recusada. O primeiro lugar para olhar é <code>kubectl get endpoints</code>."
        ],
        "changes": ["! Pod fora do seletor"],
        "sources": [
          { "label": "Labels e seletores", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/" },
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "objects": 3, "matched": 0, "labels": 3 },
        "scene": {
          "visible": ["svc", "p3"],
          "links": ["svc-p3"],
          "flows": [],
          "status": { "p3": "ready" },
          "alt": "O Pod roda, mas o rótulo não casa com o seletor e ele fica sem tráfego."
        }
      },
      {
        "id": "mutavel",
        "short": "mutavel",
        "chapter": "insight",
        "title": "Rótulo muda, identidade não",
        "body": [
          "Você pode mudar labels de um Pod em execução. O objeto continua o mesmo; só muda quem o seleciona.",
          "Já o seletor de um Deployment é imutável. Mudar o seletor é criar outro Deployment, porque a ligação com os Pods existentes se perderia."
        ],
        "changes": ["+ mutabilidade dos rótulos"],
        "sources": [
          { "label": "Labels e seletores", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/" }
        ],
        "metrics": { "objects": 3, "matched": 2, "labels": 4 },
        "scene": {
          "visible": ["svc", "p1", "p2"],
          "links": ["svc-p1", "svc-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Mudar o rótulo de um Pod muda quem o seleciona, sem recriar o Pod."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Labels ligam objetos: Service a Pod, Deployment a ReplicaSet, política a carga. Sem seletor não há ligação.",
          "Label errado não gera erro, gera silêncio. Quando algo roda mas não recebe tráfego, olhe o seletor antes de olhar o código."
        ],
        "changes": ["+ seleção entendida"],
        "sources": [
          { "label": "Labels e seletores", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/" }
        ],
        "metrics": { "objects": 3, "matched": 2, "labels": 4 },
        "scene": {
          "visible": ["api", "svc", "p1", "p2", "p3"],
          "links": ["api-svc", "svc-p1", "svc-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "crashed" },
          "alt": "A cena final: o Service ligado aos dois Pods que casam com o rótulo."
        }
      }
    ]
  },

  "namespaces": {
    "id": "namespaces",
    "title": "Namespaces: o escopo dos nomes",
    "summary": "O que é separado por namespace, o que não é, e por que ele não é um firewall.",
    "minutes": 9,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["namespaces", "objects", "quotas"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "ns", "label": "Namespace", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que o namespace separa", "step": 1 },
      { "text": "Como um nome se repete sem conflito", "step": 2 },
      { "text": "Como um Pod encontra outro namespace", "step": 3 },
      { "text": "O que namespace não é", "step": 5 }
    ],
    "world": {
      "api": { "type": "node", "x": -6, "y": -4, "label": "API server", "tone": "violet" },
      "a": { "type": "node", "x": -4, "y": 2, "label": "ns dev", "tone": "sand" },
      "b": { "type": "node", "x": 2, "y": 2, "label": "ns prod", "tone": "sand" },
      "p1": { "type": "pod", "x": -4, "y": 2, "z": 0.85, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 2, "y": 2, "z": 0.85, "label": "", "tone": "green" }
    },
    "links": {
      "api-a": { "from": "api", "to": "a", "label": "escopo", "style": "dashed" },
      "api-b": { "from": "api", "to": "b", "label": "escopo", "style": "dashed" },
      "a-p1": { "from": "a", "to": "p1", "label": "", "style": "dashed" },
      "b-p2": { "from": "b", "to": "p2", "label": "", "style": "dashed" }
    },
    "steps": [
      {
        "id": "escopo",
        "short": "escopo",
        "chapter": "setup",
        "title": "Um escopo para nomes",
        "body": [
          "Namespace é um agrupamento dentro do cluster. Quase todo objeto pertence a um, e por isso precisa de <code>metadata.namespace</code>.",
          "Ele serve para organizar e para separar permissões. Não separa rede nem máquina."
        ],
        "changes": ["+ namespace criado"],
        "sources": [
          { "label": "Namespaces", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/" }
        ],
        "metrics": { "namespaces": 1, "objects": 0, "quotas": 0 },
        "scene": {
          "visible": ["api", "a"],
          "links": ["api-a"],
          "flows": [],
          "alt": "Um namespace novo agrupa objetos dentro do mesmo cluster."
        }
      },
      {
        "id": "mesmo-nome",
        "short": "mesmo-nome",
        "chapter": "technique",
        "title": "O mesmo nome em dois lugares",
        "body": [
          "Um Pod chamado <code>api</code> pode existir em <code>dev</code> e em <code>prod</code> ao mesmo tempo. São objetos distintos.",
          "Dentro do mesmo namespace, o nome é único. É por isso que o nome completo de um objeto sempre inclui o namespace."
        ],
        "changes": ["+ dois Pods com o mesmo nome"],
        "sources": [
          { "label": "Namespaces", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/" }
        ],
        "metrics": { "namespaces": 2, "objects": 2, "quotas": 0 },
        "scene": {
          "visible": ["api", "a", "b", "p1", "p2"],
          "links": ["api-a", "api-b", "a-p1", "b-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Dois Pods com o mesmo nome, cada um no seu namespace."
        }
      },
      {
        "id": "dns",
        "short": "dns",
        "chapter": "technique",
        "title": "Falar com o outro lado",
        "body": [
          "Dentro do mesmo namespace, o nome curto do Service basta. De outro namespace, é preciso <code>servico.namespace</code> ou o nome completo.",
          "O DNS do cluster resolve os dois formatos. Não há isolamento de rede por namespace: quem tem permissão alcança."
        ],
        "changes": ["+ resolução entre namespaces"],
        "sources": [
          { "label": "DNS para Service", "url": "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/" }
        ],
        "metrics": { "namespaces": 2, "objects": 2, "quotas": 0 },
        "scene": {
          "visible": ["a", "b", "p1", "p2"],
          "links": ["a-p1", "b-p2"],
          "flows": [],
          "alt": "Um Pod em dev alcança um Service em prod pelo nome qualificado."
        }
      },
      {
        "id": "quota",
        "short": "quota",
        "chapter": "technique",
        "title": "Quota e limite por namespace",
        "body": [
          "<code>ResourceQuota</code> limita o total do namespace: soma de CPU, memória, número de Pods. <code>LimitRange</code> define padrões por contêiner.",
          "É assim que um time não consome o cluster inteiro sem querer. Sem quota, um namespace pode pedir tudo."
        ],
        "changes": ["+ quota no namespace"],
        "sources": [
          { "label": "Quotas", "url": "https://kubernetes.io/docs/concepts/policy/resource-quotas/" }
        ],
        "metrics": { "namespaces": 2, "objects": 2, "quotas": 1 },
        "scene": {
          "visible": ["api", "a", "b"],
          "links": ["api-a", "api-b"],
          "flows": [],
          "alt": "A quota define quanto o namespace dev pode consumir no total."
        }
      },
      {
        "id": "nao-e-firewall",
        "short": "nao-e-firewall",
        "chapter": "insight",
        "title": "Namespace não é firewall",
        "body": [
          "Dois Pods em namespaces diferentes se falam se a rede permitir. Namespace não bloqueia tráfego.",
          "Quem bloqueia é a NetworkPolicy. Namespace é escopo de nome, permissão e cota; segurança de rede é outro objeto."
        ],
        "changes": ["+ fronteira do namespace"],
        "sources": [
          { "label": "NetworkPolicy", "url": "https://kubernetes.io/docs/concepts/services-networking/network-policies/" }
        ],
        "metrics": { "namespaces": 2, "objects": 2, "quotas": 1 },
        "scene": {
          "visible": ["a", "b", "p1", "p2"],
          "links": ["a-p1", "b-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Os Pods de namespaces diferentes continuam na mesma rede."
        }
      },
      {
        "id": "sem-namespace",
        "short": "sem-namespace",
        "chapter": "technique",
        "title": "O que fica fora",
        "body": [
          "Nó, PersistentVolume, StorageClass, CRD e Namespace em si não pertencem a namespace. São objetos do cluster.",
          "Isso explica o erro de quem tenta criar um PV \"no namespace do time\": ele não tem esse campo."
        ],
        "changes": ["+ objetos de cluster identificados"],
        "sources": [
          { "label": "Namespaces", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/" }
        ],
        "metrics": { "namespaces": 2, "objects": 4, "quotas": 1 },
        "scene": {
          "visible": ["api"],
          "links": [],
          "flows": [],
          "alt": "Objetos de cluster existem fora de qualquer namespace."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Namespace dá escopo de nome, cota e permissão. O nome só é único dentro dele.",
          "Ele não isola rede nem máquina. Para rede, existe NetworkPolicy; para máquina, existe nó."
        ],
        "changes": ["+ namespaces entendidos"],
        "sources": [
          { "label": "Namespaces", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/" }
        ],
        "metrics": { "namespaces": 2, "objects": 2, "quotas": 1 },
        "scene": {
          "visible": ["api", "a", "b", "p1", "p2"],
          "links": ["api-a", "api-b", "a-p1", "b-p2"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "A cena final: dois namespaces, cada um com seu Pod."
        }
      }
    ]
  },

  "owners": {
    "id": "owners",
    "title": "Donos, dependentes e finalizers",
    "summary": "Por que apagar um Deployment apaga os Pods, quem decide a ordem e o que segura um objeto na deleção.",
    "minutes": 9,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["objects", "owners", "finalizers"],
    "legend": [
      { "id": "dep", "label": "Deployment", "color": "var(--sand)" },
      { "id": "rs", "label": "ReplicaSet", "color": "var(--sand2)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "gc", "label": "Coletor", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "O que é uma referência de dono", "step": 1 },
      { "text": "Como a deleção em cascata funciona", "step": 3 },
      { "text": "O que um finalizer segura", "step": 4 },
      { "text": "Por que sobram objetos órfãos", "step": 6 }
    ],
    "world": {
      "dep": { "type": "node", "x": -2, "y": -5, "label": "Deployment", "tone": "sand" },
      "rs": { "type": "node", "x": -1, "y": -1, "label": "ReplicaSet", "tone": "sand" },
      "p1": { "type": "pod", "x": -3, "y": 3, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": 1, "y": 3, "label": "", "tone": "green" },
      "gc": { "type": "ring", "x": 4, "y": -3, "label": "coletor", "tone": "rust" }
    },
    "links": {
      "rs-dep": { "from": "rs", "to": "dep", "label": "dono", "style": "dashed" },
      "p1-rs": { "from": "p1", "to": "rs", "label": "dono", "style": "dashed" },
      "p2-rs": { "from": "p2", "to": "rs", "label": "dono", "style": "dashed" },
      "gc-rs": { "from": "gc", "to": "rs", "label": "apaga", "style": "solid" }
    },
    "steps": [
      {
        "id": "referencia",
        "short": "referencia",
        "chapter": "setup",
        "title": "Uma referência, não um campo",
        "body": [
          "O dono não é declarado no pai. É o filho que aponta para o pai, em <code>metadata.ownerReferences</code>.",
          "Isso permite que qualquer controlador crie objetos e diga de quem eles são, sem alterar o objeto do dono."
        ],
        "changes": ["+ referência de dono"],
        "sources": [
          { "label": "Donos e dependentes", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/" }
        ],
        "metrics": { "objects": 2, "owners": 1, "finalizers": 0 },
        "scene": {
          "visible": ["dep", "rs"],
          "links": ["rs-dep"],
          "flows": [],
          "alt": "O ReplicaSet aponta para o Deployment como seu dono."
        }
      },
      {
        "id": "cadeia",
        "short": "cadeia",
        "chapter": "technique",
        "title": "A cadeia",
        "body": [
          "Deployment é dono do ReplicaSet, que é dono dos Pods. Três níveis, cada um cuidando do seu.",
          "Você apaga o topo e a cadeia inteira segue. Você apaga um Pod e só ele é recriado pelo nível de cima."
        ],
        "changes": ["+ cadeia de três níveis"],
        "sources": [
          { "label": "Donos e dependentes", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/" }
        ],
        "metrics": { "objects": 4, "owners": 2, "finalizers": 0 },
        "scene": {
          "visible": ["dep", "rs", "p1", "p2"],
          "links": ["rs-dep", "p1-rs", "p2-rs"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "Deployment, ReplicaSet e dois Pods em cadeia de propriedade."
        }
      },
      {
        "id": "cascata",
        "short": "cascata",
        "chapter": "technique",
        "title": "Deleção em cascata",
        "body": [
          "Apagar o Deployment apaga o ReplicaSet e os Pods. A ordem pode ser em segundo plano ou esperando cada nível terminar.",
          "Existe também apagar só o dono e deixar os filhos: é a deleção órfã, usada quando você quer assumir os objetos."
        ],
        "changes": ["+ cascata configurada"],
        "sources": [
          { "label": "Donos e dependentes", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/" }
        ],
        "metrics": { "objects": 3, "owners": 1, "finalizers": 0 },
        "scene": {
          "visible": ["gc", "dep", "rs"],
          "links": ["gc-rs", "rs-dep"],
          "flows": [{ "link": "gc-rs", "kind": "write", "rate": 0.4 }],
          "status": { "dep": "crashed" },
          "alt": "O coletor de lixo apaga o ReplicaSet porque o dono dele sumiu."
        }
      },
      {
        "id": "finalizer",
        "short": "finalizer",
        "chapter": "technique",
        "title": "O que segura a deleção",
        "body": [
          "Um <code>finalizer</code> é uma marca que impede o objeto de sumir até alguém removê-la. Ele existe para limpar o que fica fora do cluster.",
          "Apagar um PVC com finalizer espera o volume ser desanexado. Apagar um LoadBalancer espera o balanceador ser removido no provedor."
        ],
        "changes": ["+ finalizer no objeto"],
        "sources": [
          { "label": "Finalizers", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/" }
        ],
        "metrics": { "objects": 3, "owners": 1, "finalizers": 1 },
        "scene": {
          "visible": ["dep", "rs"],
          "links": ["rs-dep"],
          "flows": [],
          "status": { "rs": "new" },
          "alt": "O objeto fica em Terminating enquanto o finalizer não é removido."
        }
      },
      {
        "id": "preso",
        "short": "preso",
        "chapter": "problem",
        "title": "Preso em Terminating",
        "body": [
          "Se o controlador que remove o finalizer morre, o objeto fica em <code>Terminating</code> para sempre.",
          "A saída é remover o finalizer à mão, com a consciência de que a limpeza externa não vai acontecer. Não é um bug do Kubernetes: é a proteção funcionando sem quem a conclua."
        ],
        "changes": ["! objeto preso em Terminating"],
        "sources": [
          { "label": "Finalizers", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/" }
        ],
        "metrics": { "objects": 1, "owners": 1, "finalizers": 1 },
        "scene": {
          "visible": ["rs"],
          "links": [],
          "flows": [],
          "status": { "rs": "crashed" },
          "alt": "O ReplicaSet está preso em Terminating esperando o finalizer sair."
        }
      },
      {
        "id": "orfao",
        "short": "orfao",
        "chapter": "insight",
        "title": "Objetos órfãos",
        "body": [
          "Um filho cujo dono não existe mais fica órfão. O coletor de lixo normalmente o apaga, mas se o dono foi criado em outro escopo, ele sobrevive.",
          "Órfãos aparecem quando alguém apaga à mão, quando um controlador morre no meio ou quando o namespace do dono é recriado."
        ],
        "changes": ["+ órfãos reconhecidos"],
        "sources": [
          { "label": "Donos e dependentes", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/" }
        ],
        "metrics": { "objects": 2, "owners": 0, "finalizers": 0 },
        "scene": {
          "visible": ["gc", "p1"],
          "links": [],
          "flows": [],
          "status": { "p1": "ready" },
          "alt": "O Pod sem dono continua rodando e o coletor não o remove."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O filho declara o dono. A cascata apaga na ordem certa, e o finalizer segura o que precisa de limpeza fora do cluster.",
          "Objeto preso em Terminating é sinal de finalizer sem quem o remova, não de cluster travado."
        ],
        "changes": ["+ propriedade entendida"],
        "sources": [
          { "label": "Donos e dependentes", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/" }
        ],
        "metrics": { "objects": 4, "owners": 2, "finalizers": 0 },
        "scene": {
          "visible": ["dep", "rs", "p1", "p2"],
          "links": ["rs-dep", "p1-rs", "p2-rs"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready" },
          "alt": "A cena final: a cadeia de donos completa e saudável."
        }
      }
    ]
  },

  "apply": {
    "id": "apply",
    "title": "Apply: quem é dono de cada campo",
    "summary": "Do apply do cliente ao server-side apply: o que acontece quando duas pessoas editam o mesmo objeto.",
    "minutes": 11,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["fields", "managers", "conflicts"],
    "legend": [
      { "id": "user", "label": "Você", "color": "var(--sand)" },
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "other", "label": "Outro dono", "color": "var(--rust)" },
      { "id": "obj", "label": "Objeto", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "A diferença entre create e apply", "step": 1 },
      { "text": "O que é um gerente de campo", "step": 3 },
      { "text": "Por que existe conflito", "step": 4 },
      { "text": "O que o prune remove", "step": 6 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 4, "label": "você", "tone": "sand" },
      "api": { "type": "node", "x": -2, "y": -2, "label": "API server", "tone": "violet" },
      "obj": { "type": "node", "x": 3, "y": -4, "label": "objeto", "tone": "green" },
      "other": { "type": "user", "x": 6, "y": 3, "label": "outro time", "tone": "rust" }
    },
    "links": {
      "user-api": { "from": "user", "to": "api", "label": "apply", "style": "solid" },
      "api-obj": { "from": "api", "to": "obj", "label": "grava", "style": "solid" },
      "other-api": { "from": "other", "to": "api", "label": "apply", "style": "dashed" }
    },
    "steps": [
      {
        "id": "create",
        "short": "create",
        "chapter": "setup",
        "title": "Create não pergunta",
        "body": [
          "<code>kubectl create</code> manda criar. Se o objeto existe, falha. Se você mudou o arquivo, nada acontece.",
          "<code>kubectl apply</code> manda chegar naquele estado. Se existe, ele atualiza; se não, cria."
        ],
        "changes": ["+ arquivo como fonte"],
        "sources": [
          { "label": "Gerenciamento de objetos", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/" }
        ],
        "metrics": { "fields": 0, "managers": 1, "conflicts": 0 },
        "scene": {
          "visible": ["user", "api", "obj"],
          "links": ["user-api", "api-obj"],
          "flows": [{ "link": "user-api", "kind": "write", "rate": 0.45 }],
          "alt": "O apply leva o arquivo ao API server como estado desejado."
        }
      },
      {
        "id": "ultimo",
        "short": "ultimo",
        "chapter": "problem",
        "title": "O apply do cliente",
        "body": [
          "O apply clássico guarda no próprio objeto a última versão que você enviou, em uma annotation.",
          "Na próxima vez, ele compara três coisas: o arquivo, o que ele guardou e o que está gravado. É assim que ele sabe o que remover sem apagar o que outro escreveu."
        ],
        "changes": ["+ última configuração guardada"],
        "sources": [
          { "label": "Gerenciamento de objetos", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/" }
        ],
        "metrics": { "fields": 3, "managers": 1, "conflicts": 0 },
        "scene": {
          "visible": ["user", "api", "obj"],
          "links": ["user-api", "api-obj"],
          "flows": [],
          "alt": "A última configuração aplicada fica anotada dentro do próprio objeto."
        }
      },
      {
        "id": "gerente",
        "short": "gerente",
        "chapter": "technique",
        "title": "Gerentes de campo",
        "body": [
          "No server-side apply, o API server guarda quem é dono de cada campo: você, o controlador, o webhook.",
          "O dono de um campo é quem o define. Se outro tenta mudar o mesmo campo, o servidor recusa em vez de escolher sozinho."
        ],
        "changes": ["+ donos por campo registrados"],
        "sources": [
          { "label": "Server-side apply", "url": "https://kubernetes.io/docs/reference/using-api/server-side-apply/" }
        ],
        "metrics": { "fields": 6, "managers": 2, "conflicts": 0 },
        "scene": {
          "visible": ["api", "obj"],
          "links": ["api-obj"],
          "flows": [],
          "status": { "obj": "ready" },
          "alt": "O API server registra qual gerente definiu cada campo do objeto."
        }
      },
      {
        "id": "conflito",
        "short": "conflito",
        "chapter": "problem",
        "title": "O conflito",
        "body": [
          "Dois times aplicam o mesmo objeto. Um define <code>replicas: 3</code>, o outro <code>replicas: 5</code>. O servidor responde conflito no campo.",
          "O conflito é informação, não erro de infraestrutura. Alguém precisa decidir de quem é aquele campo, ou dividir o objeto em dois."
        ],
        "changes": ["! conflito de campo"],
        "sources": [
          { "label": "Server-side apply", "url": "https://kubernetes.io/docs/reference/using-api/server-side-apply/" }
        ],
        "metrics": { "fields": 6, "managers": 2, "conflicts": 1 },
        "scene": {
          "visible": ["user", "other", "api", "obj"],
          "links": ["user-api", "other-api", "api-obj"],
          "flows": [],
          "status": { "obj": "new" },
          "alt": "Dois gerentes disputam o mesmo campo e o servidor aponta o conflito."
        }
      },
      {
        "id": "force",
        "short": "force",
        "chapter": "technique",
        "title": "Assumir com force",
        "body": [
          "<code>--force-conflicts</code> toma o campo para si. Funciona, mas é uma decisão: o outro perde a posse e o próximo apply dele vai conflitar.",
          "Em time pequeno, force resolve. Em time grande, force é como apagar o aviso de incêndio."
        ],
        "changes": ["+ posse tomada"],
        "sources": [
          { "label": "Server-side apply", "url": "https://kubernetes.io/docs/reference/using-api/server-side-apply/" }
        ],
        "metrics": { "fields": 6, "managers": 1, "conflicts": 0 },
        "scene": {
          "visible": ["user", "api", "obj"],
          "links": ["user-api", "api-obj"],
          "flows": [],
          "status": { "obj": "ready" },
          "alt": "O conflito é resolvido à força e um gerente assume o campo."
        }
      },
      {
        "id": "prune",
        "short": "prune",
        "chapter": "technique",
        "title": "O que o prune remove",
        "body": [
          "Apply com prune remove objetos que estavam no arquivo e não estão mais. Sem prune, o que você apagou do YAML continua vivo.",
          "É a diferença entre \"aplicar o que está aqui\" e \"o cluster deve ser exatamente isto\". A segunda frase apaga coisas."
        ],
        "changes": ["+ prune habilitado"],
        "sources": [
          { "label": "Gerenciamento de objetos", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/" }
        ],
        "metrics": { "fields": 6, "managers": 1, "conflicts": 0 },
        "scene": {
          "visible": ["user", "api", "obj"],
          "links": ["user-api", "api-obj"],
          "flows": [],
          "alt": "O prune apaga o objeto que saiu do arquivo e continua no cluster."
        }
      },
      {
        "id": "formas",
        "short": "formas",
        "chapter": "tradeoff",
        "title": "Três formas de gerenciar",
        "body": [
          "Imperativo: <code>kubectl run</code> e <code>kubectl edit</code>, rápido e sem histórico. Declarativo com apply: o arquivo manda. Server-side apply: o servidor guarda a posse.",
          "O que importa é escolher uma e manter. Misturar as três no mesmo objeto é a receita para campo que volta sozinho."
        ],
        "changes": ["+ forma de gestão escolhida"],
        "sources": [
          { "label": "Gerenciamento de objetos", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/" }
        ],
        "metrics": { "fields": 6, "managers": 2, "conflicts": 1 },
        "scene": {
          "visible": ["user", "other", "api", "obj"],
          "links": ["user-api", "other-api", "api-obj"],
          "flows": [],
          "alt": "Duas formas de gestão no mesmo objeto produzem conflito de posse."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Apply leva o objeto ao estado do arquivo. Server-side apply registra quem é dono de cada campo.",
          "Conflito é sinal de que duas fontes mandam no mesmo lugar. Resolva a posse, não o sintoma."
        ],
        "changes": ["+ apply entendido"],
        "sources": [
          { "label": "Server-side apply", "url": "https://kubernetes.io/docs/reference/using-api/server-side-apply/" }
        ],
        "metrics": { "fields": 6, "managers": 1, "conflicts": 0 },
        "scene": {
          "visible": ["user", "api", "obj"],
          "links": ["user-api", "api-obj"],
          "flows": [],
          "status": { "obj": "ready" },
          "alt": "A cena final: um arquivo, um gerente e o objeto no estado desejado."
        }
      }
    ]
  }
});
