window.LESSONS = Object.assign(window.LESSONS || {}, {
  "volumes": {
    "id": "volumes",
    "title": "Volumes: onde o dado sobrevive",
    "summary": "Por que o sistema de arquivos do contêiner é descartável e o que cada tipo de volume promete sobre a vida do dado.",
    "minutes": 8,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["containers", "volumes", "ephemeral"],
    "legend": [
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "c1", "label": "Contêiner", "color": "var(--sand)" },
      { "id": "vol", "label": "Volume", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "Por que o dado do contêiner se perde", "step": 1 },
      { "text": "O que o emptyDir garante", "step": 3 },
      { "text": "Por que hostPath é uma armadilha", "step": 4 },
      { "text": "Quando o volume é a resposta errada", "step": 6 }
    ],
    "world": {
      "pod": { "type": "node", "x": 0, "y": -3, "label": "Pod", "tone": "green" },
      "c1": { "type": "pod", "x": -3, "y": 2, "label": "app", "tone": "sand" },
      "c2": { "type": "pod", "x": 3, "y": 2, "label": "log", "tone": "sand" },
      "vol": { "type": "db", "x": 0, "y": 4, "label": "volume", "tone": "violet" }
    },
    "links": {
      "pod-c1": { "from": "pod", "to": "c1", "label": "", "style": "dashed" },
      "pod-c2": { "from": "pod", "to": "c2", "label": "", "style": "dashed" },
      "c1-vol": { "from": "c1", "to": "vol", "label": "monta", "style": "solid" },
      "c2-vol": { "from": "c2", "to": "vol", "label": "monta", "style": "solid" }
    },
    "steps": [
      {
        "id": "efemero",
        "short": "efemero",
        "chapter": "setup",
        "title": "O disco do contêiner é descartável",
        "body": [
          "Cada contêiner tem a própria camada de escrita, e ela morre com o contêiner. Reiniciar o processo apaga o que estava em <code>/app/dados</code>.",
          "Volume é a declaração de que aquele caminho não pertence ao contêiner. Ele pertence ao Pod."
        ],
        "changes": ["+ volume declarado no Pod"],
        "sources": [
          { "label": "Volumes", "url": "https://kubernetes.io/docs/concepts/storage/volumes/" }
        ],
        "metrics": { "containers": 1, "volumes": 1, "ephemeral": 0 },
        "scene": {
          "visible": ["pod", "c1", "vol"],
          "links": ["pod-c1", "c1-vol"],
          "flows": [],
          "status": { "c1": "ready" },
          "alt": "O contêiner monta um volume que pertence ao Pod."
        }
      },
      {
        "id": "ciclo",
        "short": "ciclo",
        "chapter": "technique",
        "title": "Vive enquanto o Pod vive",
        "body": [
          "O volume é do Pod. Reiniciar o contêiner mantém o dado; apagar o Pod leva o volume junto.",
          "Essa é a fronteira que muita gente erra: volume não é persistência entre Pods, a não ser que venha de fora do cluster."
        ],
        "changes": ["+ ciclo do volume"],
        "sources": [
          { "label": "Volumes", "url": "https://kubernetes.io/docs/concepts/storage/volumes/" }
        ],
        "metrics": { "containers": 1, "volumes": 1, "ephemeral": 0 },
        "scene": {
          "visible": ["pod", "c1", "vol"],
          "links": ["pod-c1", "c1-vol"],
          "flows": [],
          "status": { "c1": "new" },
          "alt": "O contêiner reinicia e o volume do Pod continua no lugar."
        }
      },
      {
        "id": "emptydir",
        "short": "emptydir",
        "chapter": "technique",
        "title": "emptyDir: dois contêineres, um diretório",
        "body": [
          "<code>emptyDir</code> nasce vazio junto com o Pod e serve para trocar arquivo entre contêineres: log, cache, arquivo de trabalho.",
          "É o volume mais comum e o mais confundido com persistência. Ele desaparece com o Pod e não protege nada."
        ],
        "changes": ["+ emptyDir compartilhado"],
        "sources": [
          { "label": "Volumes", "url": "https://kubernetes.io/docs/concepts/storage/volumes/" }
        ],
        "metrics": { "containers": 2, "volumes": 1, "ephemeral": 1 },
        "scene": {
          "visible": ["pod", "c1", "c2", "vol"],
          "links": ["pod-c1", "pod-c2", "c1-vol", "c2-vol"],
          "flows": [{ "link": "c1-vol", "kind": "write", "rate": 0.4 }],
          "status": { "c1": "ready", "c2": "ready" },
          "alt": "Dois contêineres gravam e leem o mesmo emptyDir."
        }
      },
      {
        "id": "hostpath",
        "short": "hostpath",
        "chapter": "problem",
        "title": "hostPath amarra ao nó",
        "body": [
          "<code>hostPath</code> monta um diretório da máquina. O dado sobrevive ao Pod, mas só existe naquele nó.",
          "O Pod é reagendado para outro nó e o dado simplesmente não está lá. Funciona em cluster de um nó, engana em produção."
        ],
        "changes": ["! dado preso a um nó"],
        "sources": [
          { "label": "Volumes", "url": "https://kubernetes.io/docs/concepts/storage/volumes/" }
        ],
        "metrics": { "containers": 1, "volumes": 1, "ephemeral": 0 },
        "scene": {
          "visible": ["pod", "c1", "vol"],
          "links": ["pod-c1", "c1-vol"],
          "flows": [],
          "status": { "c1": "crashed" },
          "alt": "O Pod mudou de nó e o diretório local não existe mais."
        }
      },
      {
        "id": "tipos",
        "short": "tipos",
        "chapter": "technique",
        "title": "Quem monta o quê",
        "body": [
          "ConfigMap e Secret também são volumes: arquivos montados em vez de variáveis. <code>projected</code> junta várias fontes em um diretório.",
          "O tipo do volume decide quem escreve: o cluster, o provedor de nuvem ou um driver externo."
        ],
        "changes": ["+ fontes de volume"],
        "sources": [
          { "label": "Volumes projetados", "url": "https://kubernetes.io/docs/concepts/storage/projected-volumes/" }
        ],
        "metrics": { "containers": 2, "volumes": 2, "ephemeral": 1 },
        "scene": {
          "visible": ["pod", "c1", "c2", "vol"],
          "links": ["pod-c1", "pod-c2", "c1-vol", "c2-vol"],
          "flows": [],
          "status": { "c1": "ready", "c2": "ready" },
          "alt": "ConfigMap e Secret chegam ao contêiner como arquivos montados."
        }
      },
      {
        "id": "nao-resolve",
        "short": "nao-resolve",
        "chapter": "insight",
        "title": "Volume não é backup",
        "body": [
          "Um volume persistente protege contra reinício de Pod, não contra <code>kubectl delete pvc</code>, corrupção ou erro humano.",
          "Backup é cópia em outro lugar. O volume é o lugar onde o dado mora agora."
        ],
        "changes": ["+ limite do volume"],
        "sources": [
          { "label": "Volumes", "url": "https://kubernetes.io/docs/concepts/storage/volumes/" }
        ],
        "metrics": { "containers": 1, "volumes": 1, "ephemeral": 0 },
        "scene": {
          "visible": ["pod", "c1", "vol"],
          "links": ["pod-c1", "c1-vol"],
          "flows": [],
          "status": { "vol": "crashed" },
          "alt": "O volume foi apagado e o dado se foi com ele."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O sistema de arquivos do contêiner é descartável. Volume pertence ao Pod e sobrevive ao reinício do processo.",
          "emptyDir troca arquivo dentro do Pod, hostPath amarra ao nó. Persistência de verdade vem de fora, com PV e PVC."
        ],
        "changes": ["+ volumes entendidos"],
        "sources": [
          { "label": "Volumes", "url": "https://kubernetes.io/docs/concepts/storage/volumes/" }
        ],
        "metrics": { "containers": 2, "volumes": 1, "ephemeral": 1 },
        "scene": {
          "visible": ["pod", "c1", "c2", "vol"],
          "links": ["pod-c1", "pod-c2", "c1-vol", "c2-vol"],
          "flows": [],
          "status": { "c1": "ready", "c2": "ready" },
          "alt": "A cena final: Pod, dois contêineres e o volume compartilhado."
        }
      }
    ]
  },

  "pv-pvc": {
    "id": "pv-pvc",
    "title": "PV e PVC: oferta e pedido",
    "summary": "O objeto que representa o disco e o objeto que representa a necessidade, e como os dois se encontram.",
    "minutes": 9,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["claims", "volumes", "bound"],
    "legend": [
      { "id": "pvc", "label": "PVC", "color": "var(--sand)" },
      { "id": "pv", "label": "PV", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Por que existem dois objetos", "step": 1 },
      { "text": "Como o binding escolhe um PV", "step": 3 },
      { "text": "O que os modos de acesso significam", "step": 4 },
      { "text": "O que acontece ao apagar o PVC", "step": 6 }
    ],
    "world": {
      "pod": { "type": "pod", "x": -5, "y": 3, "label": "app", "tone": "green" },
      "pvc": { "type": "node", "x": -1, "y": 0, "label": "PVC 10Gi", "tone": "sand" },
      "pv": { "type": "db", "x": 4, "y": -2, "label": "PV 20Gi", "tone": "violet" },
      "pv2": { "type": "db", "x": 5, "y": 4, "label": "PV 5Gi", "tone": "rust" }
    },
    "links": {
      "pod-pvc": { "from": "pod", "to": "pvc", "label": "usa", "style": "solid" },
      "pvc-pv": { "from": "pvc", "to": "pv", "label": "bound", "style": "solid" },
      "pvc-pv2": { "from": "pvc", "to": "pv2", "label": "não cabe", "style": "dashed" }
    },
    "steps": [
      {
        "id": "dois",
        "short": "dois",
        "chapter": "setup",
        "title": "Quem oferece e quem pede",
        "body": [
          "O PV é a oferta: um pedaço de disco que existe no cluster. O PVC é o pedido: quanto, com que modo de acesso e em qual classe.",
          "Separar os dois permite que o time de plataforma cuide do disco e o time de aplicação cuide da necessidade."
        ],
        "changes": ["+ oferta e pedido"],
        "sources": [
          { "label": "Volumes persistentes", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/" }
        ],
        "metrics": { "claims": 1, "volumes": 1, "bound": 0 },
        "scene": {
          "visible": ["pvc", "pv"],
          "links": [],
          "flows": [],
          "alt": "Um PVC pede 10Gi e um PV oferece 20Gi."
        }
      },
      {
        "id": "bind",
        "short": "bind",
        "chapter": "technique",
        "title": "O binding é um encontro",
        "body": [
          "O controlador procura um PV que atenda ao pedido: capacidade maior ou igual, modo de acesso compatível e mesma classe.",
          "Quando encontra, marca os dois como <code>Bound</code> e o vínculo passa a ser exclusivo. Nenhum outro PVC usa aquele PV."
        ],
        "changes": ["+ PVC vinculado"],
        "sources": [
          { "label": "Volumes persistentes", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/" }
        ],
        "metrics": { "claims": 1, "volumes": 2, "bound": 1 },
        "scene": {
          "visible": ["pvc", "pv", "pv2"],
          "links": ["pvc-pv", "pvc-pv2"],
          "flows": [],
          "status": { "pvc": "ready", "pv": "ready", "pv2": "new" },
          "alt": "O PVC encontra o PV de 20Gi e ignora o de 5Gi."
        }
      },
      {
        "id": "pod",
        "short": "pod",
        "chapter": "technique",
        "title": "O Pod pede o PVC",
        "body": [
          "O Pod não conhece PV. Ele declara um <code>persistentVolumeClaim</code> pelo nome, e o kubelet monta o que estiver vinculado.",
          "É por isso que o PVC precisa existir antes do Pod: sem vínculo, o Pod fica em <code>Pending</code> esperando o disco."
        ],
        "changes": ["+ Pod usando o PVC"],
        "sources": [
          { "label": "Volumes persistentes", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/" }
        ],
        "metrics": { "claims": 1, "volumes": 2, "bound": 1 },
        "scene": {
          "visible": ["pod", "pvc", "pv"],
          "links": ["pod-pvc", "pvc-pv"],
          "flows": [],
          "status": { "pod": "ready", "pvc": "ready", "pv": "ready" },
          "alt": "O Pod monta o PVC, que está vinculado ao PV."
        }
      },
      {
        "id": "acesso",
        "short": "acesso",
        "chapter": "technique",
        "title": "Modos de acesso",
        "body": [
          "<code>ReadWriteOnce</code> é um nó por vez. <code>ReadOnlyMany</code> e <code>ReadWriteMany</code> permitem vários nós, mas dependem do driver.",
          "Não é o número de Pods: é o número de nós. Dois Pods no mesmo nó podem dividir um RWO."
        ],
        "changes": ["+ modo de acesso escolhido"],
        "sources": [
          { "label": "Modos de acesso", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes" }
        ],
        "metrics": { "claims": 1, "volumes": 2, "bound": 1 },
        "scene": {
          "visible": ["pod", "pvc", "pv"],
          "links": ["pod-pvc", "pvc-pv"],
          "flows": [],
          "status": { "pod": "ready", "pvc": "ready", "pv": "ready" },
          "alt": "O modo de acesso define quantos nós podem montar o mesmo volume."
        }
      },
      {
        "id": "sem-pv",
        "short": "sem-pv",
        "chapter": "problem",
        "title": "Pending para sempre",
        "body": [
          "PVC sem PV compatível fica em <code>Pending</code>, e o Pod que depende dele também. O evento diz que não há volume disponível.",
          "As causas comuns são classe errada, capacidade maior do que qualquer PV e modo de acesso que nenhum PV oferece."
        ],
        "changes": ["! PVC sem vínculo"],
        "sources": [
          { "label": "Volumes persistentes", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/" }
        ],
        "metrics": { "claims": 1, "volumes": 1, "bound": 0 },
        "scene": {
          "visible": ["pod", "pvc", "pv2"],
          "links": ["pod-pvc", "pvc-pv2"],
          "flows": [],
          "status": { "pvc": "crashed", "pod": "new" },
          "alt": "O PVC não cabe no único PV disponível e nada é montado."
        }
      },
      {
        "id": "reclaim",
        "short": "reclaim",
        "chapter": "problem",
        "title": "O que sobra quando você apaga",
        "body": [
          "A <code>reclaimPolicy</code> decide o destino do PV quando o PVC é apagado: <code>Retain</code> mantém, <code>Delete</code> apaga o disco no provedor.",
          "Com <code>Delete</code>, apagar o PVC é apagar o dado. É o padrão do provisionamento dinâmico e a causa de muitos incidentes."
        ],
        "changes": ["! PVC apagado leva o disco"],
        "sources": [
          { "label": "Reclaim policy", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/#reclaiming" }
        ],
        "metrics": { "claims": 0, "volumes": 1, "bound": 0 },
        "scene": {
          "visible": ["pv"],
          "links": [],
          "flows": [],
          "status": { "pv": "crashed" },
          "alt": "O PVC foi apagado e o PV foi removido junto."
        }
      },
      {
        "id": "expandir",
        "short": "expandir",
        "chapter": "insight",
        "title": "Crescer, nunca encolher",
        "body": [
          "Se a classe permite expansão, aumentar o PVC aumenta o PV. Diminuir não é permitido.",
          "Para reduzir, o caminho é copiar o dado para um volume novo. O cluster prefere recusar a mudança a aceitar encolher um disco."
        ],
        "changes": ["+ expansão possível"],
        "sources": [
          { "label": "Expansão de PVC", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/#resizing-persistent-volume-claims" }
        ],
        "metrics": { "claims": 1, "volumes": 1, "bound": 1 },
        "scene": {
          "visible": ["pod", "pvc", "pv"],
          "links": ["pod-pvc", "pvc-pv"],
          "flows": [],
          "status": { "pod": "ready", "pvc": "ready", "pv": "ready" },
          "alt": "O PVC pediu mais espaço e o PV cresceu junto."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "PV é oferta, PVC é pedido. O binding casa os dois por capacidade, modo de acesso e classe, e o vínculo é exclusivo.",
          "A reclaim policy decide se apagar o PVC apaga o disco. Modo de acesso conta nós, não Pods."
        ],
        "changes": ["+ PV e PVC entendidos"],
        "sources": [
          { "label": "Volumes persistentes", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/" }
        ],
        "metrics": { "claims": 1, "volumes": 1, "bound": 1 },
        "scene": {
          "visible": ["pod", "pvc", "pv"],
          "links": ["pod-pvc", "pvc-pv"],
          "flows": [],
          "status": { "pod": "ready", "pvc": "ready", "pv": "ready" },
          "alt": "A cena final: Pod, PVC vinculado e o PV por trás."
        }
      }
    ]
  },

  "storage-class": {
    "id": "storage-class",
    "title": "StorageClass: o molde do disco",
    "summary": "O objeto que descreve como criar um disco, por que ele elimina o PV escrito à mão e o que muda com WaitForFirstConsumer.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["classes", "provisioners", "claims"],
    "legend": [
      { "id": "sc", "label": "StorageClass", "color": "var(--sand)" },
      { "id": "prov", "label": "Provisioner", "color": "var(--violet)" },
      { "id": "pv", "label": "PV", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que a classe descreve", "step": 1 },
      { "text": "Como ela vira um PV", "step": 3 },
      { "text": "O que WaitForFirstConsumer resolve", "step": 4 },
      { "text": "O que é a classe padrão", "step": 6 }
    ],
    "world": {
      "sc": { "type": "node", "x": -3, "y": -4, "label": "StorageClass", "tone": "sand" },
      "prov": { "type": "ring", "x": 2, "y": -1, "label": "provisioner", "tone": "violet" },
      "pv": { "type": "db", "x": 5, "y": 3, "label": "PV", "tone": "green" },
      "pvc": { "type": "node", "x": -4, "y": 3, "label": "PVC", "tone": "sand" }
    },
    "links": {
      "sc-prov": { "from": "sc", "to": "prov", "label": "usa", "style": "solid" },
      "prov-pv": { "from": "prov", "to": "pv", "label": "cria", "style": "solid" },
      "pvc-sc": { "from": "pvc", "to": "sc", "label": "pede", "style": "solid" },
      "pvc-pv": { "from": "pvc", "to": "pv", "label": "recebe", "style": "dashed" }
    },
    "steps": [
      {
        "id": "molde",
        "short": "molde",
        "chapter": "setup",
        "title": "Uma receita, não um disco",
        "body": [
          "A StorageClass não é um disco. É a descrição de como criar um: qual provisioner, qual tipo de mídia, qual política de retenção.",
          "Ela existe para que ninguém precise escrever PV à mão para cada aplicação."
        ],
        "changes": ["+ classe criada"],
        "sources": [
          { "label": "StorageClass", "url": "https://kubernetes.io/docs/concepts/storage/storage-classes/" }
        ],
        "metrics": { "classes": 1, "provisioners": 1, "claims": 0 },
        "scene": {
          "visible": ["sc", "prov"],
          "links": ["sc-prov"],
          "flows": [],
          "alt": "A classe aponta para o provisioner que vai criar o disco."
        }
      },
      {
        "id": "campos",
        "short": "campos",
        "chapter": "technique",
        "title": "O que cabe dentro",
        "body": [
          "<code>provisioner</code>, <code>parameters</code>, <code>reclaimPolicy</code>, <code>volumeBindingMode</code> e <code>allowVolumeExpansion</code>. Cada campo vira uma decisão sobre o disco.",
          "Tipo de mídia, IOPS, zona e criptografia ficam em <code>parameters</code> e são específicos do driver."
        ],
        "changes": ["+ parâmetros definidos"],
        "sources": [
          { "label": "StorageClass", "url": "https://kubernetes.io/docs/concepts/storage/storage-classes/" }
        ],
        "metrics": { "classes": 1, "provisioners": 1, "claims": 0 },
        "scene": {
          "visible": ["sc", "prov"],
          "links": ["sc-prov"],
          "flows": [],
          "status": { "sc": "ready" },
          "alt": "Os parâmetros da classe descrevem o tipo de disco a criar."
        }
      },
      {
        "id": "cria",
        "short": "cria",
        "chapter": "technique",
        "title": "O PVC chama a classe",
        "body": [
          "O PVC declara <code>storageClassName</code>. O provisioner da classe cria o disco e um PV para ele, e o binding acontece.",
          "Ninguém escreve PV. Ele passa a ser um detalhe gerado, com nome derivado do PVC."
        ],
        "changes": ["+ PV criado pela classe"],
        "sources": [
          { "label": "Provisionamento dinâmico", "url": "https://kubernetes.io/docs/concepts/storage/dynamic-provisioning/" }
        ],
        "metrics": { "classes": 1, "provisioners": 1, "claims": 1 },
        "scene": {
          "visible": ["sc", "prov", "pv", "pvc"],
          "links": ["sc-prov", "prov-pv", "pvc-sc", "pvc-pv"],
          "flows": [{ "link": "prov-pv", "kind": "write", "rate": 0.4 }],
          "status": { "pvc": "ready", "pv": "ready" },
          "alt": "O provisioner cria o PV sob demanda quando o PVC aparece."
        }
      },
      {
        "id": "espera",
        "short": "espera",
        "chapter": "technique",
        "title": "Esperar o Pod antes de criar",
        "body": [
          "Com <code>WaitForFirstConsumer</code>, o disco só é criado quando o Pod é agendado. Assim o volume nasce na zona onde o nó está.",
          "Com <code>Immediate</code>, o disco pode nascer em uma zona onde nenhum nó cabe, e o Pod fica <code>Pending</code> para sempre."
        ],
        "changes": ["+ binding adiado"],
        "sources": [
          { "label": "StorageClass", "url": "https://kubernetes.io/docs/concepts/storage/storage-classes/" }
        ],
        "metrics": { "classes": 1, "provisioners": 1, "claims": 1 },
        "scene": {
          "visible": ["sc", "pvc", "prov"],
          "links": ["pvc-sc", "sc-prov"],
          "flows": [],
          "status": { "pvc": "new" },
          "alt": "O PVC espera o Pod ser agendado antes de pedir o disco."
        }
      },
      {
        "id": "padrao",
        "short": "padrao",
        "chapter": "technique",
        "title": "A classe padrão",
        "body": [
          "Uma classe marcada como padrão é usada por PVC que não declara <code>storageClassName</code>. O cluster costuma vir com uma.",
          "Se não houver padrão, o PVC fica sem classe e sem provisioner: <code>Pending</code> até alguém declarar."
        ],
        "changes": ["+ classe padrão conhecida"],
        "sources": [
          { "label": "StorageClass", "url": "https://kubernetes.io/docs/concepts/storage/storage-classes/" }
        ],
        "metrics": { "classes": 2, "provisioners": 2, "claims": 1 },
        "scene": {
          "visible": ["sc", "prov", "pvc", "pv"],
          "links": ["pvc-sc", "sc-prov", "prov-pv"],
          "flows": [],
          "status": { "pvc": "ready", "pv": "ready" },
          "alt": "O PVC sem classe usa a classe padrão do cluster."
        }
      },
      {
        "id": "erro",
        "short": "erro",
        "chapter": "problem",
        "title": "Classe que não existe",
        "body": [
          "PVC apontando para uma classe inexistente fica em <code>Pending</code> sem erro visível no Pod, só no evento do PVC.",
          "Também é comum o provisioner existir e o driver não: o PVC fica pendurado esperando um controlador que nunca foi instalado."
        ],
        "changes": ["! classe inexistente"],
        "sources": [
          { "label": "Provisionamento dinâmico", "url": "https://kubernetes.io/docs/concepts/storage/dynamic-provisioning/" }
        ],
        "metrics": { "classes": 1, "provisioners": 0, "claims": 1 },
        "scene": {
          "visible": ["pvc", "sc"],
          "links": ["pvc-sc"],
          "flows": [],
          "status": { "pvc": "crashed", "sc": "new" },
          "alt": "O PVC aponta para uma classe cujo provisioner não está instalado."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "StorageClass descreve como criar disco. O PVC pede, o provisioner cria o PV, e o binding vem depois.",
          "WaitForFirstConsumer evita disco na zona errada. Classe padrão é conveniência, não garantia."
        ],
        "changes": ["+ StorageClass entendida"],
        "sources": [
          { "label": "StorageClass", "url": "https://kubernetes.io/docs/concepts/storage/storage-classes/" }
        ],
        "metrics": { "classes": 1, "provisioners": 1, "claims": 1 },
        "scene": {
          "visible": ["sc", "prov", "pv", "pvc"],
          "links": ["sc-prov", "prov-pv", "pvc-sc", "pvc-pv"],
          "flows": [],
          "status": { "pvc": "ready", "pv": "ready" },
          "alt": "A cena final: classe, provisioner, PVC e o PV criado."
        }
      }
    ]
  },

  "csi": {
    "id": "csi",
    "title": "CSI: o driver fora do core",
    "summary": "Como o Kubernetes fala com qualquer storage sem embutir código de fornecedor, e quem executa cada parte do driver.",
    "minutes": 9,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["drivers", "volumes", "nodes"],
    "legend": [
      { "id": "ctrl", "label": "Controller", "color": "var(--violet)" },
      { "id": "node", "label": "Nó", "color": "var(--sand)" },
      { "id": "array", "label": "Storage", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que o CSI padroniza", "step": 1 },
      { "text": "Por que o driver tem duas partes", "step": 3 },
      { "text": "Quem faz o attach", "step": 4 },
      { "text": "O que quebra quando o driver cai", "step": 6 }
    ],
    "world": {
      "ctrl": { "type": "node", "x": -4, "y": -4, "label": "controller", "tone": "violet" },
      "node": { "type": "node", "x": 0, "y": -1, "label": "nó", "tone": "sand" },
      "array": { "type": "db", "x": 5, "y": -3, "label": "storage", "tone": "green" },
      "pod": { "type": "pod", "x": 1, "y": 4, "label": "app", "tone": "green" }
    },
    "links": {
      "ctrl-array": { "from": "ctrl", "to": "array", "label": "cria", "style": "solid" },
      "node-array": { "from": "node", "to": "array", "label": "anexa", "style": "solid" },
      "pod-node": { "from": "pod", "to": "node", "label": "monta", "style": "dashed" }
    },
    "steps": [
      {
        "id": "interface",
        "short": "interface",
        "chapter": "setup",
        "title": "Uma interface, muitos fornecedores",
        "body": [
          "CSI é um conjunto de chamadas gRPC que um driver implementa: criar volume, apagar, anexar, montar, tirar snapshot.",
          "O Kubernetes só conhece as chamadas. Quem sabe falar com o storage é o driver, que roda como Pod."
        ],
        "changes": ["+ driver instalado"],
        "sources": [
          { "label": "Volumes CSI", "url": "https://kubernetes.io/docs/concepts/storage/volumes/#csi" }
        ],
        "metrics": { "drivers": 1, "volumes": 0, "nodes": 1 },
        "scene": {
          "visible": ["ctrl", "array"],
          "links": ["ctrl-array"],
          "flows": [],
          "alt": "O driver fala com o storage por uma interface padronizada."
        }
      },
      {
        "id": "objetos",
        "short": "objetos",
        "chapter": "technique",
        "title": "O que o core ainda precisa",
        "body": [
          "O driver não substitui PV e PVC: eles continuam sendo a forma de pedir e representar. O CSI entra na hora de materializar.",
          "Também existem <code>CSIDriver</code> e <code>CSINode</code>, que dizem ao cluster o que aquele driver sabe fazer e onde está."
        ],
        "changes": ["+ objetos do driver"],
        "sources": [
          { "label": "Volumes CSI", "url": "https://kubernetes.io/docs/concepts/storage/volumes/#csi" }
        ],
        "metrics": { "drivers": 1, "volumes": 1, "nodes": 1 },
        "scene": {
          "visible": ["ctrl", "node", "array"],
          "links": ["ctrl-array", "node-array"],
          "flows": [],
          "alt": "O driver se registra no cluster e informa em quais nós existe."
        }
      },
      {
        "id": "duas-partes",
        "short": "duas-partes",
        "chapter": "technique",
        "title": "Duas partes, dois lugares",
        "body": [
          "O componente controller roda uma vez no cluster e cria, apaga e anexa volumes. O componente node roda em cada nó e monta o volume no caminho do Pod.",
          "Separar é o que permite criar disco sem saber em qual máquina ele vai ser usado."
        ],
        "changes": ["+ controller e node"],
        "sources": [
          { "label": "Volumes CSI", "url": "https://kubernetes.io/docs/concepts/storage/volumes/#csi" }
        ],
        "metrics": { "drivers": 1, "volumes": 1, "nodes": 3 },
        "scene": {
          "visible": ["ctrl", "node", "array", "pod"],
          "links": ["ctrl-array", "node-array", "pod-node"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O controller cria o volume e o componente do nó o monta."
        }
      },
      {
        "id": "attach",
        "short": "attach",
        "chapter": "technique",
        "title": "Attach e mount são passos diferentes",
        "body": [
          "Primeiro o volume é anexado ao nó, depois é montado no contêiner. Anexar é operação do provedor; montar é operação local.",
          "Quando o volume está preso em outro nó, o attach falha e o Pod fica <code>ContainerCreating</code> com erro de multi-attach."
        ],
        "changes": ["+ attach concluído"],
        "sources": [
          { "label": "Volumes CSI", "url": "https://kubernetes.io/docs/concepts/storage/volumes/#csi" }
        ],
        "metrics": { "drivers": 1, "volumes": 1, "nodes": 2 },
        "scene": {
          "visible": ["node", "array", "pod"],
          "links": ["node-array", "pod-node"],
          "flows": [{ "link": "node-array", "kind": "write", "rate": 0.4 }],
          "status": { "pod": "ready" },
          "alt": "O nó anexa o volume e só então o monta no Pod."
        }
      },
      {
        "id": "snapshot",
        "short": "snapshot",
        "chapter": "technique",
        "title": "O que mais passa pela interface",
        "body": [
          "Snapshot, clonagem e expansão também são chamadas do driver. Se o driver não implementa, o recurso não existe naquele storage.",
          "É por isso que dois clusters iguais podem ter capacidades diferentes: o driver é quem decide."
        ],
        "changes": ["+ snapshot pelo driver"],
        "sources": [
          { "label": "Volumes CSI", "url": "https://kubernetes.io/docs/concepts/storage/volumes/#csi" }
        ],
        "metrics": { "drivers": 1, "volumes": 2, "nodes": 2 },
        "scene": {
          "visible": ["ctrl", "array"],
          "links": ["ctrl-array"],
          "flows": [],
          "alt": "O snapshot é mais uma chamada da mesma interface."
        }
      },
      {
        "id": "cai",
        "short": "cai",
        "chapter": "problem",
        "title": "Driver fora do ar",
        "body": [
          "Se o componente controller cai, PVC novo fica <code>Pending</code> e volume órfão não é apagado. Se o componente do nó cai, o Pod não monta naquele nó.",
          "O driver é carga crítica. Ele precisa de toleration para nós de control plane quando guarda estado, e de réplicas."
        ],
        "changes": ["! driver indisponível"],
        "sources": [
          { "label": "Volumes CSI", "url": "https://kubernetes.io/docs/concepts/storage/volumes/#csi" }
        ],
        "metrics": { "drivers": 0, "volumes": 1, "nodes": 2 },
        "scene": {
          "visible": ["node", "array", "pod"],
          "links": ["node-array", "pod-node"],
          "flows": [],
          "status": { "pod": "crashed" },
          "alt": "Sem o componente do nó, o volume não é montado."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "CSI padroniza a conversa entre o cluster e qualquer storage. O driver roda como Pod e tem partes de controller e de nó.",
          "PV e PVC continuam sendo a linguagem. Snapshot e expansão só existem se o driver implementar."
        ],
        "changes": ["+ CSI entendido"],
        "sources": [
          { "label": "Volumes CSI", "url": "https://kubernetes.io/docs/concepts/storage/volumes/#csi" }
        ],
        "metrics": { "drivers": 1, "volumes": 1, "nodes": 2 },
        "scene": {
          "visible": ["ctrl", "node", "array", "pod"],
          "links": ["ctrl-array", "node-array", "pod-node"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: controller, nó, storage e o Pod montado."
        }
      }
    ]
  },

  "dynamic-provisioning": {
    "id": "dynamic-provisioning",
    "title": "Provisionamento dinâmico: o disco sob demanda",
    "summary": "O caminho completo de um PVC até o disco existir de verdade, e o que acontece quando o provisioner demora ou falha.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["claims", "provisioned", "pending"],
    "legend": [
      { "id": "pvc", "label": "PVC", "color": "var(--sand)" },
      { "id": "prov", "label": "Provisioner", "color": "var(--violet)" },
      { "id": "pv", "label": "PV", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "A ordem dos eventos", "step": 2 },
      { "text": "Por que o PV nasce com nome derivado", "step": 3 },
      { "text": "O que fica pendente e por quê", "step": 5 },
      { "text": "Quem apaga o disco no final", "step": 6 }
    ],
    "world": {
      "pvc": { "type": "node", "x": -5, "y": 2, "label": "PVC", "tone": "sand" },
      "prov": { "type": "ring", "x": 0, "y": -3, "label": "provisioner", "tone": "violet" },
      "pv": { "type": "db", "x": 5, "y": 2, "label": "PV", "tone": "green" },
      "disk": { "type": "db", "x": 5, "y": -4, "label": "disco", "tone": "rust" }
    },
    "links": {
      "pvc-prov": { "from": "pvc", "to": "prov", "label": "pede", "style": "solid" },
      "prov-pv": { "from": "prov", "to": "pv", "label": "cria", "style": "solid" },
      "prov-disk": { "from": "prov", "to": "disk", "label": "API do provedor", "style": "solid" },
      "pvc-pv": { "from": "pvc", "to": "pv", "label": "bound", "style": "dashed" }
    },
    "steps": [
      {
        "id": "sem-pv",
        "short": "sem-pv",
        "chapter": "setup",
        "title": "Ninguém escreveu o PV",
        "body": [
          "No provisionamento estático, alguém cria PV antes e o PVC só escolhe. No dinâmico, o PV não existe quando o PVC é criado.",
          "O cluster percebe o PVC sem PV compatível e chama o provisioner da classe para fabricar um."
        ],
        "changes": ["+ PVC aguardando provisioner"],
        "sources": [
          { "label": "Provisionamento dinâmico", "url": "https://kubernetes.io/docs/concepts/storage/dynamic-provisioning/" }
        ],
        "metrics": { "claims": 1, "provisioned": 0, "pending": 1 },
        "scene": {
          "visible": ["pvc", "prov"],
          "links": ["pvc-prov"],
          "flows": [],
          "status": { "pvc": "new" },
          "alt": "O PVC aparece sem PV e o provisioner é chamado."
        }
      },
      {
        "id": "ordem",
        "short": "ordem",
        "chapter": "technique",
        "title": "A ordem que importa",
        "body": [
          "O provisioner cria o disco na API do provedor, depois cria o objeto PV e só então o binding acontece.",
          "Se o passo do meio falhar, existe disco sem PV: recurso pago e invisível no cluster."
        ],
        "changes": ["+ disco criado no provedor"],
        "sources": [
          { "label": "Provisionamento dinâmico", "url": "https://kubernetes.io/docs/concepts/storage/dynamic-provisioning/" }
        ],
        "metrics": { "claims": 1, "provisioned": 1, "pending": 1 },
        "scene": {
          "visible": ["pvc", "prov", "disk"],
          "links": ["pvc-prov", "prov-disk"],
          "flows": [{ "link": "prov-disk", "kind": "write", "rate": 0.4 }],
          "status": { "disk": "new" },
          "alt": "O provisioner cria o disco na API do provedor."
        }
      },
      {
        "id": "nome",
        "short": "nome",
        "chapter": "technique",
        "title": "O nome derivado",
        "body": [
          "O PV criado se chama <code>pvc-&lt;uid do PVC&gt;</code>. É a forma de o cluster saber que aquele PV pertence àquele pedido.",
          "Você nunca escreve esse nome. Ele é gerado, e é por isso que apagar o PVC leva o PV junto na política <code>Delete</code>."
        ],
        "changes": ["+ PV criado"],
        "sources": [
          { "label": "Provisionamento dinâmico", "url": "https://kubernetes.io/docs/concepts/storage/dynamic-provisioning/" }
        ],
        "metrics": { "claims": 1, "provisioned": 1, "pending": 0 },
        "scene": {
          "visible": ["pvc", "prov", "pv", "disk"],
          "links": ["pvc-prov", "prov-pv", "prov-disk", "pvc-pv"],
          "flows": [],
          "status": { "pvc": "ready", "pv": "ready", "disk": "ready" },
          "alt": "O PV é criado com nome derivado do PVC e o vínculo fecha."
        }
      },
      {
        "id": "espera",
        "short": "espera",
        "chapter": "technique",
        "title": "Esperar o consumidor",
        "body": [
          "Com <code>WaitForFirstConsumer</code>, o provisioner espera o Pod ser agendado. O disco nasce na zona do nó e o attach não precisa atravessar zona.",
          "Sem isso, o volume pode nascer em uma zona sem nó disponível e o Pod fica preso mesmo com o PVC pronto."
        ],
        "changes": ["+ provisionamento adiado"],
        "sources": [
          { "label": "StorageClass", "url": "https://kubernetes.io/docs/concepts/storage/storage-classes/" }
        ],
        "metrics": { "claims": 1, "provisioned": 1, "pending": 1 },
        "scene": {
          "visible": ["pvc", "prov"],
          "links": ["pvc-prov"],
          "flows": [],
          "status": { "pvc": "new" },
          "alt": "O PVC espera o primeiro consumidor antes do disco ser criado."
        }
      },
      {
        "id": "pendente",
        "short": "pendente",
        "chapter": "problem",
        "title": "Pendente sem motivo aparente",
        "body": [
          "PVC em <code>Pending</code> tem sempre um evento. Provisioner sem permissão, cota de disco esgotada, zona sem capacidade ou driver não instalado.",
          "Ler o evento do PVC é mais rápido do que reiniciar o Pod que está esperando."
        ],
        "changes": ["! provisionamento falhando"],
        "sources": [
          { "label": "Provisionamento dinâmico", "url": "https://kubernetes.io/docs/concepts/storage/dynamic-provisioning/" }
        ],
        "metrics": { "claims": 1, "provisioned": 0, "pending": 1 },
        "scene": {
          "visible": ["pvc", "prov"],
          "links": ["pvc-prov"],
          "flows": [],
          "status": { "pvc": "crashed", "prov": "crashed" },
          "alt": "O provisioner falha e o PVC continua pendente."
        }
      },
      {
        "id": "limpeza",
        "short": "limpeza",
        "chapter": "insight",
        "title": "Quem apaga o disco",
        "body": [
          "Com <code>Delete</code>, apagar o PVC apaga o PV e o disco no provedor. Com <code>Retain</code>, o PV fica em <code>Released</code> e o disco continua existindo.",
          "PV em <code>Released</code> não volta a ser usado por outro PVC sem intervenção. É proteção, não lixo."
        ],
        "changes": ["+ política de retenção"],
        "sources": [
          { "label": "Reclaim policy", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/#reclaiming" }
        ],
        "metrics": { "claims": 0, "provisioned": 1, "pending": 0 },
        "scene": {
          "visible": ["pv", "disk"],
          "links": [],
          "flows": [],
          "status": { "pv": "new", "disk": "ready" },
          "alt": "Com Retain, o disco continua existindo depois que o PVC sumiu."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "O provisionamento dinâmico cria disco e PV sob demanda a partir da classe do PVC. A ordem é disco, PV, binding.",
          "Pending sempre tem evento. A política de retenção decide se apagar o PVC apaga o dado."
        ],
        "changes": ["+ provisionamento entendido"],
        "sources": [
          { "label": "Provisionamento dinâmico", "url": "https://kubernetes.io/docs/concepts/storage/dynamic-provisioning/" }
        ],
        "metrics": { "claims": 1, "provisioned": 1, "pending": 0 },
        "scene": {
          "visible": ["pvc", "prov", "pv", "disk"],
          "links": ["pvc-prov", "prov-pv", "prov-disk", "pvc-pv"],
          "flows": [],
          "status": { "pvc": "ready", "pv": "ready", "disk": "ready" },
          "alt": "A cena final: PVC, provisioner, PV e o disco real."
        }
      }
    ]
  },

  "snapshots": {
    "id": "snapshots",
    "title": "Snapshots: a cópia do disco",
    "summary": "O objeto que pede uma foto do volume, o que ele garante e por que snapshot não é backup completo.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["snapshots", "classes", "gib"],
    "legend": [
      { "id": "sc", "label": "SnapshotClass", "color": "var(--sand)" },
      { "id": "snap", "label": "Snapshot", "color": "var(--violet)" },
      { "id": "vol", "label": "Volume", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que um snapshot contém", "step": 1 },
      { "text": "Como ele é criado", "step": 3 },
      { "text": "Como restaurar", "step": 4 },
      { "text": "Por que ele não substitui backup", "step": 6 }
    ],
    "world": {
      "sc": { "type": "node", "x": -4, "y": -4, "label": "SnapshotClass", "tone": "sand" },
      "snap": { "type": "db", "x": 0, "y": -1, "label": "snapshot", "tone": "violet" },
      "vol": { "type": "db", "x": 5, "y": 2, "label": "volume", "tone": "green" },
      "newvol": { "type": "db", "x": 0, "y": 4, "label": "volume novo", "tone": "green" }
    },
    "links": {
      "sc-snap": { "from": "sc", "to": "snap", "label": "define", "style": "dashed" },
      "vol-snap": { "from": "vol", "to": "snap", "label": "foto", "style": "solid" },
      "snap-newvol": { "from": "snap", "to": "newvol", "label": "restaura", "style": "solid" }
    },
    "steps": [
      {
        "id": "foto",
        "short": "foto",
        "chapter": "setup",
        "title": "Uma foto do instante",
        "body": [
          "Um VolumeSnapshot registra o conteúdo do volume em um ponto no tempo. É um objeto do cluster que pede a operação ao driver.",
          "Como todo objeto, ele é uma intenção: o driver é quem executa e reporta o resultado."
        ],
        "changes": ["+ pedido de snapshot"],
        "sources": [
          { "label": "VolumeSnapshot", "url": "https://kubernetes.io/docs/concepts/storage/volume-snapshots/" }
        ],
        "metrics": { "snapshots": 1, "classes": 0, "gib": 0 },
        "scene": {
          "visible": ["vol", "snap"],
          "links": ["vol-snap"],
          "flows": [],
          "alt": "O snapshot aponta para o volume que será fotografado."
        }
      },
      {
        "id": "classe",
        "short": "classe",
        "chapter": "technique",
        "title": "A classe do snapshot",
        "body": [
          "A <code>VolumeSnapshotClass</code> diz qual driver executa e com quais parâmetros. Sem ela, o snapshot fica sem quem o atenda.",
          "É o mesmo desenho da StorageClass: separa a intenção do mecanismo."
        ],
        "changes": ["+ classe definida"],
        "sources": [
          { "label": "VolumeSnapshotClass", "url": "https://kubernetes.io/docs/concepts/storage/volume-snapshot-classes/" }
        ],
        "metrics": { "snapshots": 1, "classes": 1, "gib": 0 },
        "scene": {
          "visible": ["sc", "snap", "vol"],
          "links": ["sc-snap", "vol-snap"],
          "flows": [],
          "alt": "A classe define qual driver tira a foto."
        }
      },
      {
        "id": "cria",
        "short": "cria",
        "chapter": "technique",
        "title": "A criação é do driver",
        "body": [
          "O controlador do snapshot chama o driver, que tira a foto no storage. Depois o objeto recebe <code>readyToUse: true</code>.",
          "Enquanto não está pronto, o snapshot existe e não serve para restaurar. É a diferença entre pedido e resultado."
        ],
        "changes": ["+ snapshot pronto"],
        "sources": [
          { "label": "VolumeSnapshot", "url": "https://kubernetes.io/docs/concepts/storage/volume-snapshots/" }
        ],
        "metrics": { "snapshots": 1, "classes": 1, "gib": 10 },
        "scene": {
          "visible": ["sc", "snap", "vol"],
          "links": ["sc-snap", "vol-snap"],
          "flows": [{ "link": "vol-snap", "kind": "write", "rate": 0.4 }],
          "status": { "snap": "ready", "vol": "ready" },
          "alt": "O driver tira a foto e o snapshot fica pronto para uso."
        }
      },
      {
        "id": "restaura",
        "short": "restaura",
        "chapter": "technique",
        "title": "Restaurar é criar outro volume",
        "body": [
          "Para restaurar, você cria um PVC com <code>dataSource</code> apontando para o snapshot. O provisioner cria um volume novo com aquele conteúdo.",
          "O volume original não é alterado. Restaurar é sempre criar, nunca sobrescrever o que está em uso."
        ],
        "changes": ["+ volume restaurado"],
        "sources": [
          { "label": "VolumeSnapshot", "url": "https://kubernetes.io/docs/concepts/storage/volume-snapshots/" }
        ],
        "metrics": { "snapshots": 1, "classes": 1, "gib": 20 },
        "scene": {
          "visible": ["snap", "vol", "newvol"],
          "links": ["vol-snap", "snap-newvol"],
          "flows": [{ "link": "snap-newvol", "kind": "write", "rate": 0.4 }],
          "status": { "snap": "ready", "vol": "ready", "newvol": "ready" },
          "alt": "O snapshot gera um volume novo, sem tocar no original."
        }
      },
      {
        "id": "custo",
        "short": "custo",
        "chapter": "insight",
        "title": "Snapshot não é cópia completa",
        "body": [
          "Muitos drivers fazem snapshot incremental e mantêm referência aos blocos originais. Apagar o volume pode invalidar o snapshot.",
          "O snapshot também vive na mesma conta e na mesma região do volume. Perder a conta ou a região perde os dois."
        ],
        "changes": ["+ dependência do snapshot"],
        "sources": [
          { "label": "VolumeSnapshot", "url": "https://kubernetes.io/docs/concepts/storage/volume-snapshots/" }
        ],
        "metrics": { "snapshots": 1, "classes": 1, "gib": 10 },
        "scene": {
          "visible": ["snap", "vol"],
          "links": ["vol-snap"],
          "flows": [],
          "status": { "vol": "crashed", "snap": "new" },
          "alt": "O volume original foi apagado e o snapshot perdeu a base."
        }
      },
      {
        "id": "backup",
        "short": "backup",
        "chapter": "problem",
        "title": "O que ainda falta",
        "body": [
          "Snapshot cobre o disco, não o resto. Não guarda manifesto, Secret, PVC nem o estado do banco em memória.",
          "Backup de aplicação com estado precisa de consistência: quiesce, snapshot, verificação de restauração. Sem teste de restauração, você tem esperança, não backup."
        ],
        "changes": ["! backup incompleto"],
        "sources": [
          { "label": "VolumeSnapshot", "url": "https://kubernetes.io/docs/concepts/storage/volume-snapshots/" }
        ],
        "metrics": { "snapshots": 2, "classes": 1, "gib": 10 },
        "scene": {
          "visible": ["sc", "snap"],
          "links": ["sc-snap"],
          "flows": [],
          "status": { "snap": "new" },
          "alt": "O snapshot existe, mas o manifesto e os Secrets ficaram de fora."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Snapshot é um objeto que pede ao driver uma foto do volume. Restaurar cria um volume novo a partir dele.",
          "Ele depende da classe, do driver e do volume original. Backup completo inclui manifesto e teste de restauração."
        ],
        "changes": ["+ snapshots entendidos"],
        "sources": [
          { "label": "VolumeSnapshot", "url": "https://kubernetes.io/docs/concepts/storage/volume-snapshots/" }
        ],
        "metrics": { "snapshots": 1, "classes": 1, "gib": 10 },
        "scene": {
          "visible": ["sc", "snap", "vol", "newvol"],
          "links": ["sc-snap", "vol-snap", "snap-newvol"],
          "flows": [],
          "status": { "snap": "ready", "vol": "ready", "newvol": "ready" },
          "alt": "A cena final: volume, snapshot e o volume restaurado."
        }
      }
    ]
  }
});
