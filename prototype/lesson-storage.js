window.LESSONS = Object.assign(window.LESSONS || {}, {
  "where-data-lives": {
    "id": "where-data-lives",
    "title": "Onde o dado mora",
    "summary": "Por que o container perde o arquivo, como um PVC vira disco e quem monta o volume no nó.",
    "minutes": 13,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["claims", "mounts", "gib"],
    "legend": [
      { "id": "control", "label": "Control plane", "color": "var(--violet)" },
      { "id": "node", "label": "Nó worker", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "storage", "label": "Armazenamento", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Por que o dado do container some", "step": 2 },
      { "text": "O que um PVC pede e o que um PV entrega", "step": 4 },
      { "text": "Quem cria o disco de verdade", "step": 6 },
      { "text": "O que ReadWriteOnce permite e o que não permite", "step": 8 },
      { "text": "O que acontece com o dado ao apagar o PVC", "step": 9 }
    ],
    "world": {
      "pod": { "type": "pod", "x": -6, "y": 5, "z": 0.85, "label": "", "tone": "green" },
      "node1": { "type": "node", "x": -6, "y": 5, "label": "nó 1", "tone": "sand" },
      "csi": { "type": "node", "x": -2.5, "y": 4, "label": "CSI", "tone": "sand" },
      "ctrl": { "type": "node", "x": -2, "y": -5, "label": "control plane", "tone": "violet" },
      "sc": { "type": "ring", "x": 3.5, "y": -4, "label": "StorageClass", "tone": "rust" },
      "pvc": { "type": "db", "x": 2, "y": -1, "label": "PVC", "tone": "violet" },
      "pv": { "type": "db", "x": 6, "y": 1, "label": "PV", "tone": "sand" },
      "disk": { "type": "db", "x": 7.5, "y": 4.5, "label": "disco", "tone": "rust" }
    },
    "links": {
      "pod-pvc": { "from": "pod", "to": "pvc", "label": "claim", "style": "dashed", "bend": -30 },
      "pod-csi": { "from": "pod", "to": "csi", "label": "mount", "style": "dashed" },
      "csi-pv": { "from": "csi", "to": "pv", "label": "attach", "style": "dashed" },
      "pv-disk": { "from": "pv", "to": "disk", "label": "", "style": "solid" },
      "ctrl-pv": { "from": "ctrl", "to": "pv", "label": "cria", "style": "dashed" },
      "ctrl-pvc": { "from": "ctrl", "to": "pvc", "label": "bind", "style": "dashed" },
      "pvc-pv": { "from": "pvc", "to": "pv", "label": "1:1", "style": "solid" },
      "sc-pvc": { "from": "sc", "to": "pvc", "label": "provisiona", "style": "dashed" }
    },
    "steps": [
      {
        "id": "arquivo",
        "short": "arquivo",
        "chapter": "setup",
        "title": "O arquivo que não pode sumir",
        "body": [
          "A aplicação grava em <code>/data</code>. Enquanto o container está de pé, tudo funciona.",
          "O problema aparece no dia em que ele reinicia. O sistema de arquivos do container é descartável por definição."
        ],
        "changes": ["+ app gravando em /data"],
        "sources": [
          { "label": "Volumes", "url": "https://kubernetes.io/docs/concepts/storage/volumes/" }
        ],
        "metrics": { "claims": 0, "mounts": 0, "gib": 0 },
        "scene": {
          "visible": ["node1", "pod"],
          "links": [],
          "flows": [],
          "card": { "title": "container", "lines": ["app: /data", "volume: nenhum"] },
          "alt": "Um Pod no nó 1 grava um arquivo em /data, sem volume declarado."
        }
      },
      {
        "id": "perda",
        "short": "perda",
        "chapter": "problem",
        "title": "Reiniciou, perdeu",
        "body": [
          "Quando o container reinicia, ele começa de uma imagem limpa. O arquivo não estava em lugar nenhum fora dele.",
          "<code>emptyDir</code> resolve dentro do Pod: o volume nasce com o Pod e morre com ele. Não serve para dado que precisa sobreviver."
        ],
        "changes": ["! dado perdido no restart", "! emptyDir não sobrevive ao Pod"],
        "sources": [
          { "label": "emptyDir", "url": "https://kubernetes.io/docs/concepts/storage/volumes/#emptydir" }
        ],
        "metrics": { "claims": 0, "mounts": 0, "gib": 0 },
        "scene": {
          "visible": ["node1", "pod"],
          "links": [],
          "flows": [],
          "status": { "pod": "crashed" },
          "card": { "title": "emptyDir", "lines": ["vive com o Pod", "morre com o Pod"] },
          "alt": "O Pod reiniciou e o arquivo em /data desapareceu. O emptyDir morre junto com o Pod."
        }
      },
      {
        "id": "volume",
        "short": "volume",
        "chapter": "technique",
        "title": "O Pod declara um volume",
        "body": [
          "O Pod ganha <code>volumes</code> e o container ganha <code>volumeMounts</code>. A partir daí, <code>/data</code> aponta para fora do container.",
          "O Pod sabe montar, mas não sabe onde o volume mora. Quem decide isso é outra camada."
        ],
        "changes": ["+ volume: dados", "+ mountPath: /data"],
        "sources": [
          { "label": "Volumes em Pods", "url": "https://kubernetes.io/docs/concepts/storage/volumes/" }
        ],
        "metrics": { "claims": 0, "mounts": 1, "gib": 0 },
        "scene": {
          "visible": ["node1", "pod", "csi"],
          "links": ["pod-csi"],
          "flows": [{ "link": "pod-csi", "kind": "write", "rate": 0.4 }],
          "card": { "title": "Pod", "lines": ["volumes: dados", "mountPath: /data"] },
          "alt": "O Pod monta o volume dados em /data, através do driver CSI no nó."
        }
      },
      {
        "id": "pvc",
        "short": "PVC",
        "chapter": "technique",
        "title": "O PVC é o pedido de disco",
        "body": [
          "O <b>PersistentVolumeClaim</b> pede tamanho, modo de acesso e classe. O Pod referencia o PVC pelo nome.",
          "Isso separa quem usa de quem fornece: o time da aplicação pede 10 GiB, a infraestrutura decide de onde vem."
        ],
        "changes": ["+ PVC dados: 10Gi, RWO"],
        "sources": [
          { "label": "PersistentVolumeClaim", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/#persistentvolumeclaims" }
        ],
        "metrics": { "claims": 1, "mounts": 1, "gib": 0 },
        "scene": {
          "visible": ["pod", "pvc", "ctrl"],
          "links": ["pod-pvc", "ctrl-pvc"],
          "flows": [{ "link": "pod-pvc", "kind": "request", "rate": 0.4 }],
          "card": { "title": "PVC", "lines": ["storage: 10Gi", "accessModes: RWO", "class: standard"] },
          "alt": "O Pod referencia o PVC dados. O control plane observa o PVC criado."
        }
      },
      {
        "id": "classe",
        "short": "classe",
        "chapter": "technique",
        "title": "A StorageClass escolhe o driver",
        "body": [
          "A <b>StorageClass</b> nomeia o provisioner, ou seja, o driver CSI que cria discos, e os parâmetros dele, como tipo de disco e zona.",
          "Quando o PVC não declara classe, vale a StorageClass marcada como padrão do cluster."
        ],
        "changes": ["+ classe standard: driver CSI"],
        "sources": [
          { "label": "StorageClass", "url": "https://kubernetes.io/docs/concepts/storage/storage-classes/#storageclass" }
        ],
        "metrics": { "claims": 1, "mounts": 1, "gib": 0 },
        "scene": {
          "visible": ["sc", "pvc", "ctrl"],
          "links": ["sc-pvc", "ctrl-pvc"],
          "flows": [{ "link": "sc-pvc", "kind": "bind", "rate": 0.35 }],
          "pulse": ["sc"],
          "card": { "title": "StorageClass", "lines": ["provisioner: csi.exemplo", "tipo: ssd", "padrão: sim"] },
          "alt": "A StorageClass aponta o driver CSI que vai provisionar o volume do PVC."
        }
      },
      {
        "id": "pv",
        "short": "PV",
        "chapter": "technique",
        "title": "O provisioner cria o PV",
        "body": [
          "O driver cria o disco no provedor e o control plane registra um <b>PersistentVolume</b>. O PVC e o PV ficam ligados um para um.",
          "O PV é o objeto do cluster que representa o disco real. O dado vive no disco, não no objeto."
        ],
        "changes": ["+ PV de 10Gi", "+ bind PVC e PV"],
        "sources": [
          { "label": "Provisionamento dinâmico", "url": "https://kubernetes.io/docs/concepts/storage/dynamic-provisioning/" },
          { "label": "Ciclo de vida", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/#lifecycle" }
        ],
        "metrics": { "claims": 1, "mounts": 1, "gib": 10 },
        "scene": {
          "visible": ["ctrl", "pvc", "pv", "sc"],
          "links": ["ctrl-pv", "pvc-pv", "sc-pvc", "ctrl-pvc"],
          "flows": [{ "link": "ctrl-pv", "kind": "write", "rate": 0.4 }],
          "pulse": ["pv"],
          "card": { "title": "PV", "lines": ["capacity: 10Gi", "claim: dados", "reclaim: Delete"] },
          "alt": "O control plane cria o PV e faz o bind com o PVC de 10 GiB."
        }
      },
      {
        "id": "mount",
        "short": "mount",
        "chapter": "technique",
        "title": "O CSI monta no nó",
        "body": [
          "O driver CSI roda no nó, anexa o disco à máquina e monta o sistema de arquivos. Só então o container vê <code>/data</code>.",
          "O Pod não fala com o provedor de nuvem. Ele fala com o kubelet, que delega ao driver."
        ],
        "changes": ["+ disco anexado ao nó", "+ volume montado no Pod"],
        "sources": [
          { "label": "Volumes CSI", "url": "https://kubernetes.io/docs/concepts/storage/volumes/" }
        ],
        "metrics": { "claims": 1, "mounts": 1, "gib": 10 },
        "scene": {
          "visible": ["node1", "pod", "csi", "pv", "disk"],
          "links": ["pod-csi", "csi-pv", "pv-disk"],
          "flows": [
            { "link": "csi-pv", "kind": "bind", "rate": 0.4 },
            { "link": "pod-csi", "kind": "write", "rate": 0.45 }
          ],
          "status": { "pod": "ready" },
          "card": { "title": "CSI no nó", "lines": ["attach: disco", "mount: /data", "pronto para o Pod"] },
          "alt": "O driver CSI anexa o disco ao nó e monta o volume no Pod."
        }
      },
      {
        "id": "acesso",
        "short": "acesso",
        "chapter": "insight",
        "title": "ReadWriteOnce é por nó, não por Pod",
        "body": [
          "<b>RWO</b> permite montagem de leitura e escrita por um nó. Vários Pods no mesmo nó podem usar o mesmo volume.",
          "Para um único Pod, existe <code>ReadWriteOncePod</code>. Para muitos nós, <code>ReadWriteMany</code>, e isso depende do driver suportar."
        ],
        "changes": ["! RWO: um nó por vez"],
        "sources": [
          { "label": "Modos de acesso", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes" }
        ],
        "metrics": { "claims": 1, "mounts": 1, "gib": 10 },
        "scene": {
          "visible": ["node1", "pod", "csi", "pv"],
          "links": ["pod-csi", "csi-pv"],
          "flows": [],
          "status": { "pod": "ready" },
          "card": { "title": "accessModes", "lines": ["RWO: um nó", "RWOP: um Pod", "RWX: muitos nós"] },
          "alt": "O volume está montado no nó 1. O modo RWO permite um nó por vez."
        }
      },
      {
        "id": "reclaim",
        "short": "reclaim",
        "chapter": "tradeoff",
        "title": "Apagou o PVC, e o dado?",
        "body": [
          "Ao apagar o PVC, a política de reclamação do PV decide o destino do dado. <b>Delete</b> remove o volume no provedor.",
          "<b>Retain</b> mantém o PV e o dado, que fica preso até alguém limpar e liberar manualmente. É a escolha segura para banco de dados."
        ],
        "changes": ["! PVC apagado", "! dado depende do reclaim policy"],
        "sources": [
          { "label": "Reclaim policy", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/#reclaiming" }
        ],
        "metrics": { "claims": 0, "mounts": 1, "gib": 10 },
        "scene": {
          "visible": ["ctrl", "pv", "disk"],
          "links": ["ctrl-pv", "pv-disk"],
          "flows": [],
          "pulse": ["pv"],
          "status": { "pv": "new" },
          "card": { "title": "reclaimPolicy", "lines": ["Delete: apaga o disco", "Retain: mantém e trava", "Recycle: obsoleto"] },
          "alt": "O PVC foi apagado. O PV continua com o disco, conforme a política Retain."
        }
      },
      {
        "id": "binding",
        "short": "binding",
        "chapter": "tradeoff",
        "title": "Quando o disco é criado",
        "body": [
          "No modo <b>Immediate</b>, o PV nasce junto com o PVC, sem saber onde o Pod vai cair. Em zona única, isso pode deixar o Pod sem agendamento.",
          "<code>WaitForFirstConsumer</code> adia a criação até existir um Pod, e aí escolhe a topologia certa."
        ],
        "changes": ["+ binding: WaitForFirstConsumer"],
        "sources": [
          { "label": "Volume binding mode", "url": "https://kubernetes.io/docs/concepts/storage/storage-classes/#volume-binding-mode" }
        ],
        "metrics": { "claims": 1, "mounts": 1, "gib": 10 },
        "scene": {
          "visible": ["ctrl", "pvc", "pv", "node1", "pod"],
          "links": ["ctrl-pvc", "pvc-pv"],
          "flows": [],
          "pulse": ["pvc"],
          "card": { "title": "volumeBindingMode", "lines": ["Immediate: cria já", "WaitForFirstConsumer: espera o Pod"] },
          "alt": "O PVC espera o Pod existir antes de o volume ser provisionado na zona certa."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "O dado sobrevive ao Pod",
        "body": [
          "O Pod novo usa o mesmo PVC, o CSI monta o mesmo volume e a aplicação encontra os arquivos. O Pod é descartável; o PVC não.",
          "A ordem para investigar volume que não monta: evento do Pod, status do PVC, classe, driver CSI no nó."
        ],
        "changes": ["+ Pod recriado no mesmo volume"],
        "sources": [
          { "label": "Persistent Volumes", "url": "https://kubernetes.io/docs/concepts/storage/persistent-volumes/" }
        ],
        "metrics": { "claims": 1, "mounts": 1, "gib": 10 },
        "scene": {
          "visible": ["node1", "pod", "csi", "pvc", "pv", "disk"],
          "links": ["pod-pvc", "pod-csi", "csi-pv", "pvc-pv", "pv-disk"],
          "flows": [
            { "link": "pv-disk", "kind": "write", "rate": 0.4 },
            { "link": "csi-pv", "kind": "bind", "rate": 0.4 }
          ],
          "status": { "pod": "ready" },
          "card": { "title": "resumo", "lines": ["PVC: o pedido", "PV: o disco", "CSI: o mount"] },
          "alt": "O Pod novo reutiliza o PVC, o CSI remonta o PV e o dado continua no disco."
        }
      }
    ]
  }
});