window.LESSONS = Object.assign(window.LESSONS || {}, {
  "one-server": {
    "id": "one-server",
    "title": "Um servidor, um deploy manual",
    "summary": "O ponto de partida: uma máquina, um processo e um deploy que depende de alguém lembrar. É daqui que o problema nasce.",
    "minutes": 9,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["servers", "manualSteps", "restarts"],
    "legend": [
      { "id": "people", "label": "Pessoa", "color": "var(--sand)" },
      { "id": "machine", "label": "Servidor", "color": "var(--sand2)" },
      { "id": "app", "label": "Processo", "color": "var(--green)" },
      { "id": "loop", "label": "Vigia", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Por que o deploy manual não é repetível", "step": 2 },
      { "text": "O que ninguém percebe às três da manhã", "step": 3 },
      { "text": "Por que uma máquina só é um risco", "step": 4 },
      { "text": "Como duas máquinas viram duas verdades", "step": 5 },
      { "text": "O que um vigia faria no seu lugar", "step": 7 }
    ],
    "world": {
      "user": { "type": "user", "x": -6, "y": -5, "label": "você", "tone": "sand" },
      "srv1": { "type": "node", "x": -3, "y": 2, "label": "servidor 1", "tone": "sand" },
      "app1": { "type": "pod", "x": -3, "y": 2, "z": 0.85, "label": "app", "tone": "green" },
      "srv2": { "type": "node", "x": 3, "y": 2, "label": "servidor 2", "tone": "sand" },
      "app2": { "type": "pod", "x": 3, "y": 2, "z": 0.85, "label": "app", "tone": "green" },
      "loop": { "type": "ring", "x": 4, "y": -4, "label": "vigia", "tone": "rust" }
    },
    "links": {
      "user-srv1": { "from": "user", "to": "srv1", "label": "ssh", "style": "solid" },
      "srv1-app1": { "from": "srv1", "to": "app1", "label": "", "style": "dashed" },
      "srv2-app2": { "from": "srv2", "to": "app2", "label": "", "style": "dashed" },
      "srv1-srv2": { "from": "srv1", "to": "srv2", "label": "compara", "style": "dashed" },
      "loop-srv1": { "from": "loop", "to": "srv1", "label": "olha", "style": "dashed" },
      "loop-srv2": { "from": "loop", "to": "srv2", "label": "olha", "style": "dashed" }
    },
    "steps": [
      {
        "id": "inicio",
        "short": "inicio",
        "chapter": "setup",
        "title": "Uma máquina, um processo",
        "body": [
          "Você tem um servidor e uma aplicação. Alguém entra por <code>ssh</code>, atualiza o código e reinicia o processo.",
          "Funciona. Para um servidor e uma pessoa, funciona bem."
        ],
        "changes": ["+ 1 servidor", "+ 1 processo rodando"],
        "sources": [
          { "label": "Visão geral do Kubernetes", "url": "https://kubernetes.io/docs/concepts/overview/" }
        ],
        "metrics": { "servers": 1, "manualSteps": 3, "restarts": 0 },
        "scene": {
          "visible": ["user", "srv1", "app1"],
          "links": ["user-srv1", "srv1-app1"],
          "flows": [{ "link": "user-srv1", "kind": "request", "rate": 0.45 }],
          "status": { "app1": "ready" },
          "card": { "title": "deploy", "lines": ["ssh servidor", "git pull", "reiniciar"] },
          "alt": "Uma pessoa entra no servidor por ssh e mantém um processo rodando dentro dele."
        }
      },
      {
        "id": "sequencia",
        "short": "sequencia",
        "chapter": "problem",
        "title": "O deploy é uma sequência de mãos",
        "body": [
          "O deploy não é um objeto que existe. É uma lista de passos que alguém executa de memória ou lê de um documento.",
          "Cada passo é uma chance de erro: a ordem trocada, o arquivo de configuração esquecido, a versão errada da imagem."
        ],
        "changes": ["! quatro passos manuais por deploy"],
        "sources": [
          { "label": "Gerenciamento declarativo", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/" }
        ],
        "metrics": { "servers": 1, "manualSteps": 4, "restarts": 0 },
        "scene": {
          "visible": ["user", "srv1", "app1"],
          "links": ["user-srv1", "srv1-app1"],
          "flows": [{ "link": "user-srv1", "kind": "write", "rate": 0.4 }],
          "pulse": ["srv1"],
          "card": { "title": "checklist", "lines": ["1. build da imagem", "2. copiar o arquivo", "3. parar o processo", "4. subir de novo"] },
          "alt": "A pessoa executa quatro passos manuais no servidor para publicar uma versão."
        }
      },
      {
        "id": "tres-horas",
        "short": "tres-horas",
        "chapter": "problem",
        "title": "Ninguém está de plantão às três da manhã",
        "body": [
          "O processo morre. O sistema operacional não sobe de novo sozinho, porque ninguém escreveu essa regra.",
          "O serviço fica fora até alguém abrir o alerta, entrar no servidor e digitar o comando. O tempo de queda é o tempo de uma pessoa acordar."
        ],
        "changes": ["! processo morto", "! ninguém repõe"],
        "sources": [
          { "label": "Pods", "url": "https://kubernetes.io/docs/concepts/workloads/pods/" }
        ],
        "metrics": { "servers": 1, "manualSteps": 4, "restarts": 0 },
        "scene": {
          "visible": ["srv1", "app1"],
          "links": ["srv1-app1"],
          "flows": [],
          "status": { "app1": "crashed" },
          "card": { "title": "estado", "lines": ["processo: morto", "quem sobe de novo?", "ninguém"] },
          "alt": "O processo dentro do servidor morreu. Nada no sistema o reinicia."
        }
      },
      {
        "id": "ponto-unico",
        "short": "ponto-unico",
        "chapter": "problem",
        "title": "Uma máquina é um ponto único",
        "body": [
          "Disco cheio, memória, atualização do sistema, queda da rede: qualquer um deles derruba tudo junto.",
          "Enquanto o processo e a máquina forem a mesma coisa, não existe cópia para assumir o trabalho."
        ],
        "changes": ["! servidor fora", "! zero processos"],
        "sources": [
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "servers": 0, "manualSteps": 4, "restarts": 0 },
        "scene": {
          "visible": ["srv1", "app1"],
          "links": ["srv1-app1"],
          "flows": [],
          "status": { "srv1": "crashed", "app1": "crashed" },
          "card": { "title": "queda", "lines": ["máquina: fora", "processo: junto", "cópia: nenhuma"] },
          "alt": "O servidor sai do ar e leva o processo com ele. Não há outra máquina para assumir."
        }
      },
      {
        "id": "deriva",
        "short": "deriva",
        "chapter": "problem",
        "title": "Duas máquinas, duas verdades",
        "body": [
          "A solução óbvia é pôr um segundo servidor. Aí aparece o próximo problema: as máquinas deixam de ser iguais.",
          "Uma recebeu a correção na terça, a outra não. Uma tem a variável de ambiente antiga. Ninguém sabe qual das duas está certa."
        ],
        "changes": ["+ servidor 2", "! configurações divergentes"],
        "sources": [
          { "label": "Boas práticas de configuração", "url": "https://kubernetes.io/docs/concepts/configuration/overview/" }
        ],
        "metrics": { "servers": 2, "manualSteps": 6, "restarts": 0 },
        "scene": {
          "visible": ["user", "srv1", "app1", "srv2", "app2"],
          "links": ["srv1-srv2", "srv1-app1", "srv2-app2"],
          "flows": [],
          "status": { "app1": "ready", "app2": "crashed" },
          "card": { "title": "divergência", "lines": ["srv 1: versão 1.4", "srv 2: versão 1.2", "qual é a certa?"] },
          "alt": "Dois servidores rodam versões diferentes da mesma aplicação. Não existe uma versão de referência."
        }
      },
      {
        "id": "falta",
        "short": "falta",
        "chapter": "insight",
        "title": "Falta alguém vigiando",
        "body": [
          "O que faltou não foi software novo. Faltou uma entidade que olhe o sistema de fora e reponha o que sumiu.",
          "Hoje essa entidade é você, com um celular no bolso e um alerta."
        ],
        "changes": ["+ um vigia imaginário"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "servers": 2, "manualSteps": 6, "restarts": 0 },
        "scene": {
          "visible": ["user", "srv1", "app1", "srv2", "loop"],
          "links": ["loop-srv1", "loop-srv2", "srv1-app1"],
          "flows": [{ "link": "loop-srv1", "kind": "request", "rate": 0.4 }],
          "pulse": ["loop"],
          "card": { "title": "o vigia", "lines": ["observa o servidor", "compara com o esperado", "age quando difere"] },
          "alt": "Um vigia, à direita, observa os servidores e compara o que existe com o que deveria existir."
        }
      },
      {
        "id": "laco",
        "short": "laco",
        "chapter": "solution",
        "title": "Observar, comparar, agir",
        "body": [
          "Um <b>laço de controle</b> repete três passos sem parar: lê o estado real, compara com o desejado e corrige a diferença.",
          "É o mesmo desenho de um termostato. A diferença é que o alvo é uma lista de processos e a correção é criar ou remover."
        ],
        "changes": ["+ laço observando", "+ processo reposto"],
        "sources": [
          { "label": "Laço de reconciliação", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "servers": 2, "manualSteps": 2, "restarts": 1 },
        "scene": {
          "visible": ["srv1", "app1", "loop"],
          "links": ["loop-srv1", "srv1-app1"],
          "flows": [{ "link": "loop-srv1", "kind": "ready", "rate": 0.5 }],
          "status": { "app1": "new" },
          "card": { "title": "laço", "lines": ["1. observar", "2. comparar", "3. corrigir"] },
          "alt": "O laço observa o servidor, vê o processo faltando e cria outro no lugar."
        }
      },
      {
        "id": "custo",
        "short": "custo",
        "chapter": "tradeoff",
        "title": "O laço também precisa de memória",
        "body": [
          "Para corrigir, o vigia precisa saber o que deveria existir. Isso exige um lugar confiável para guardar o desejo.",
          "E precisa de regras claras: o que ele pode apagar, o que ele deve recriar, o que ele não deve tocar. Sem isso, o vigia vira o novo problema."
        ],
        "changes": ["+ estado guardado", "! regras explícitas"],
        "sources": [
          { "label": "Objetos", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/" }
        ],
        "metrics": { "servers": 2, "manualSteps": 2, "restarts": 1 },
        "scene": {
          "visible": ["loop", "srv1", "app1", "srv2", "app2"],
          "links": ["loop-srv1", "loop-srv2", "srv1-app1", "srv2-app2"],
          "flows": [{ "link": "loop-srv2", "kind": "request", "rate": 0.35 }],
          "card": { "title": "o que guardar", "lines": ["o que deve existir", "quantas cópias", "quem pode mudar"] },
          "alt": "O laço cuida dos dois servidores, mas só funciona se souber o estado desejado e os limites da correção."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "O problema nunca foi o Kubernetes",
        "body": [
          "O problema é operar por memória: passos manuais, máquinas divergentes e ninguém vigiando.",
          "O Kubernetes é uma resposta a esse problema, não uma tecnologia que apareceu por moda. As próximas lições mostram o que acontece quando são dez servidores."
        ],
        "changes": ["+ problema nomeado"],
        "sources": [
          { "label": "Por que o Kubernetes", "url": "https://kubernetes.io/docs/concepts/overview/" }
        ],
        "metrics": { "servers": 2, "manualSteps": 2, "restarts": 1 },
        "scene": {
          "visible": ["user", "srv1", "app1", "srv2", "app2", "loop"],
          "links": ["user-srv1", "loop-srv1", "loop-srv2", "srv1-app1", "srv2-app2"],
          "flows": [],
          "status": { "app1": "ready", "app2": "ready" },
          "alt": "A cena inicial, agora com um vigia cuidando dos dois servidores."
        }
      }
    ]
  },

  "ten-servers": {
    "id": "ten-servers",
    "title": "O que quebra quando são dez",
    "summary": "Dez servidores não são dez vezes o primeiro. São um problema de coordenação, e é aí que o deploy manual para de funcionar.",
    "minutes": 10,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["servers", "healthy", "configs"],
    "legend": [
      { "id": "people", "label": "Pessoa", "color": "var(--sand)" },
      { "id": "machine", "label": "Servidor", "color": "var(--sand2)" },
      { "id": "app", "label": "Processo", "color": "var(--green)" },
      { "id": "balance", "label": "Entrada", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Por que o servidor esquecido é o pior", "step": 2 },
      { "text": "Quem decide para onde vai o tráfego", "step": 3 },
      { "text": "Por que a lista de IPs envelhece", "step": 4 },
      { "text": "O que escala junto com o número de máquinas", "step": 6 },
      { "text": "O que precisa virar API", "step": 8 }
    ],
    "world": {
      "user": { "type": "user", "x": -8, "y": -6, "label": "cliente", "tone": "sand" },
      "lb": { "type": "ring", "x": -1, "y": -2, "label": "entrada", "tone": "rust" },
      "n1": { "type": "node", "x": -8, "y": 2, "label": "srv 1", "tone": "sand" },
      "n2": { "type": "node", "x": -4, "y": 2, "label": "srv 2", "tone": "sand" },
      "n3": { "type": "node", "x": 0, "y": 2, "label": "srv 3", "tone": "sand" },
      "n4": { "type": "node", "x": 4, "y": 2, "label": "srv 4", "tone": "sand" },
      "n5": { "type": "node", "x": -6, "y": -5, "label": "srv 7", "tone": "sand" },
      "n6": { "type": "node", "x": 3, "y": -5, "label": "srv 10", "tone": "sand" },
      "p1": { "type": "pod", "x": -8, "y": 2, "z": 0.85, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": -4, "y": 2, "z": 0.85, "label": "", "tone": "green" },
      "p3": { "type": "pod", "x": 0, "y": 2, "z": 0.85, "label": "", "tone": "green" },
      "p4": { "type": "pod", "x": 4, "y": 2, "z": 0.85, "label": "", "tone": "green" },
      "p5": { "type": "pod", "x": -6, "y": -5, "z": 0.85, "label": "", "tone": "green" },
      "p6": { "type": "pod", "x": 3, "y": -5, "z": 0.85, "label": "", "tone": "green" }
    },
    "links": {
      "user-lb": { "from": "user", "to": "lb", "label": "HTTPS", "style": "solid" },
      "lb-n1": { "from": "lb", "to": "n1", "label": "", "style": "solid" },
      "lb-n2": { "from": "lb", "to": "n2", "label": "", "style": "solid" },
      "lb-n3": { "from": "lb", "to": "n3", "label": "", "style": "solid" },
      "lb-n4": { "from": "lb", "to": "n4", "label": "", "style": "solid" },
      "lb-n5": { "from": "lb", "to": "n5", "label": "", "style": "dashed" },
      "lb-n6": { "from": "lb", "to": "n6", "label": "", "style": "dashed" },
      "n1-p1": { "from": "n1", "to": "p1", "label": "", "style": "dashed" },
      "n2-p2": { "from": "n2", "to": "p2", "label": "", "style": "dashed" },
      "n3-p3": { "from": "n3", "to": "p3", "label": "", "style": "dashed" },
      "n4-p4": { "from": "n4", "to": "p4", "label": "", "style": "dashed" },
      "n5-p5": { "from": "n5", "to": "p5", "label": "", "style": "dashed" },
      "n6-p6": { "from": "n6", "to": "p6", "label": "", "style": "dashed" }
    },
    "steps": [
      {
        "id": "dez",
        "short": "dez",
        "chapter": "setup",
        "title": "Dez servidores, dez vezes o mesmo deploy",
        "body": [
          "Uma máquina só não aguenta o tráfego. A resposta natural é repetir o servidor até a carga caber.",
          "Agora o mesmo deploy precisa acontecer dez vezes. Na cena, seis dos dez aparecem: os outros seguem o mesmo padrão."
        ],
        "changes": ["+ 10 servidores", "+ 10 processos"],
        "sources": [
          { "label": "Visão geral", "url": "https://kubernetes.io/docs/concepts/overview/" }
        ],
        "metrics": { "servers": 10, "healthy": 10, "configs": 1 },
        "scene": {
          "visible": ["user", "lb", "n1", "n2", "n3", "n4", "n5", "n6", "p1", "p2", "p3", "p4", "p5", "p6"],
          "links": ["user-lb", "lb-n1", "lb-n2", "lb-n3", "lb-n4", "lb-n5", "lb-n6", "n1-p1", "n2-p2", "n3-p3", "n4-p4", "n5-p5", "n6-p6"],
          "flows": [{ "link": "user-lb", "kind": "request", "rate": 0.45 }],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready", "p4": "ready", "p5": "ready", "p6": "ready" },
          "card": { "title": "frota", "lines": ["10 servidores", "10 cópias do app", "1 entrada"] },
          "alt": "Dez servidores atrás de uma entrada. Seis deles aparecem na cena, todos com o processo rodando."
        }
      },
      {
        "id": "esquecido",
        "short": "esquecido",
        "chapter": "problem",
        "title": "O sétimo ficou para trás",
        "body": [
          "O deploy passou por nove servidores. O sétimo ficou de fora porque alguém pulou uma linha da lista.",
          "Ninguém percebe na hora. O servidor continua respondendo, só que com a versão antiga, e o bug que você acabou de corrigir segue no ar em uma fatia das requisições."
        ],
        "changes": ["! srv 7 com versão antiga"],
        "sources": [
          { "label": "Boas práticas de configuração", "url": "https://kubernetes.io/docs/concepts/configuration/overview/" }
        ],
        "metrics": { "servers": 10, "healthy": 9, "configs": 2 },
        "scene": {
          "visible": ["lb", "n1", "n2", "n3", "n4", "n5", "n6", "p1", "p2", "p3", "p4", "p5", "p6"],
          "links": ["lb-n1", "lb-n2", "lb-n3", "lb-n4", "lb-n5", "lb-n6", "n5-p5"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready", "p4": "ready", "p5": "crashed", "p6": "ready" },
          "card": { "title": "duas versões", "lines": ["9 servidores: 1.4", "1 servidor: 1.2", "tráfego: dividido"] },
          "alt": "O servidor 7, em destaque, ficou com a versão antiga e continua recebendo tráfego."
        }
      },
      {
        "id": "entrada",
        "short": "entrada",
        "chapter": "problem",
        "title": "Alguém precisa saber para onde mandar",
        "body": [
          "Com dez servidores, o cliente não pode escolher. Uma entrada na frente distribui as requisições.",
          "Essa entrada guarda uma lista: endereço de cada servidor e se ele está de pé. A lista é escrita por alguém, e é aí que começa o trabalho."
        ],
        "changes": ["+ balanceador", "+ lista de 10 endereços"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "servers": 10, "healthy": 9, "configs": 2 },
        "scene": {
          "visible": ["user", "lb", "n1", "n2", "n3", "n4"],
          "links": ["user-lb", "lb-n1", "lb-n2", "lb-n3", "lb-n4"],
          "flows": [{ "link": "user-lb", "kind": "request", "rate": 0.5 }],
          "card": { "title": "lista (exemplo)", "lines": ["10.0.0.11", "10.0.0.12", "10.0.0.13", "..."] },
          "alt": "O cliente fala com a entrada, que distribui as requisições entre os servidores."
        }
      },
      {
        "id": "lista-velha",
        "short": "lista-velha",
        "chapter": "problem",
        "title": "A lista envelhece mais rápido que você",
        "body": [
          "Um servidor cai e continua na lista. A entrada manda uma em cada dez requisições para o vazio.",
          "O contrário também acontece: um servidor novo entra e ninguém acrescenta o endereço. Capacidade instalada que não recebe tráfego."
        ],
        "changes": ["! endereço morto na lista"],
        "sources": [
          { "label": "Service", "url": "https://kubernetes.io/docs/concepts/services-networking/service/" }
        ],
        "metrics": { "servers": 10, "healthy": 9, "configs": 2 },
        "scene": {
          "visible": ["user", "lb", "n5", "n6", "p5", "p6"],
          "links": ["user-lb", "lb-n5", "lb-n6", "n6-p6"],
          "flows": [{ "link": "lb-n5", "kind": "request", "rate": 0.5 }],
          "status": { "n5": "crashed", "p5": "crashed", "p6": "ready" },
          "card": { "title": "lista", "lines": ["10 endereços", "1 morto", "1 requisição em 10 falha"] },
          "alt": "A entrada ainda envia tráfego para o servidor 7, que está fora do ar."
        }
      },
      {
        "id": "escalar",
        "short": "escalar",
        "chapter": "problem",
        "title": "Escalar é repetir o trabalho",
        "body": [
          "A carga dobrou. Você repete tudo em mais dez servidores e reescreve a lista de endereços.",
          "O tempo de instalar um servidor novo é o tempo de alguém fazer isso. Em pico de tráfego, esse é o pior relógio possível."
        ],
        "changes": ["+ 10 servidores", "! lista reescrita à mão"],
        "sources": [
          { "label": "Nós", "url": "https://kubernetes.io/docs/concepts/architecture/nodes/" }
        ],
        "metrics": { "servers": 20, "healthy": 19, "configs": 2 },
        "scene": {
          "visible": ["lb", "n1", "n2", "n3", "n4", "n5", "n6"],
          "links": ["lb-n1", "lb-n2", "lb-n3", "lb-n4", "lb-n5", "lb-n6"],
          "flows": [],
          "pulse": ["lb"],
          "card": { "title": "escala", "lines": ["10 → 20 servidores", "20 entradas na lista", "tudo na mão"] },
          "alt": "A frota dobra de tamanho e a lista de endereços precisa ser reescrita por uma pessoa."
        }
      },
      {
        "id": "scripts",
        "short": "scripts",
        "chapter": "problem",
        "title": "Cada equipe inventou um script",
        "body": [
          "Para não repetir tudo à mão, cada equipe escreveu o seu script de deploy. Dez scripts, dez formatos de configuração.",
          "Quando um deles falha, o erro aparece no meio de uma saída de terminal que só o autor entende. O conhecimento fica preso na pessoa, não no sistema."
        ],
        "changes": ["! 10 scripts diferentes"],
        "sources": [
          { "label": "Ferramentas de gerenciamento", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/" }
        ],
        "metrics": { "servers": 20, "healthy": 19, "configs": 10 },
        "scene": {
          "visible": ["n1", "n2", "n3", "n4", "n5", "n6", "p1", "p2", "p3", "p4", "p5", "p6"],
          "links": ["n1-p1", "n2-p2", "n3-p3", "n4-p4", "n5-p5", "n6-p6"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "crashed", "p4": "ready", "p5": "ready", "p6": "ready" },
          "card": { "title": "scripts", "lines": ["deploy.sh", "deploy-novo.sh", "deploy-final-v2.sh"] },
          "alt": "Cada servidor recebeu a aplicação por um script diferente. Um deles falhou no meio."
        }
      },
      {
        "id": "insight",
        "short": "insight",
        "chapter": "insight",
        "title": "O problema deixou de ser capacidade",
        "body": [
          "Com dez servidores, a conta de CPU não é o gargalo. O gargalo é saber, a qualquer momento, quantos processos deveriam existir e onde.",
          "Isso não se resolve com mais máquinas nem com um script melhor. Resolve-se com um lugar único que diga o que deve existir."
        ],
        "changes": ["+ pergunta certa"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "servers": 20, "healthy": 19, "configs": 10 },
        "scene": {
          "visible": ["lb", "n1", "n2", "n3", "n4", "n5", "n6"],
          "links": ["lb-n1", "lb-n2", "lb-n3", "lb-n4"],
          "flows": [],
          "card": { "title": "a pergunta", "lines": ["quantos deveriam existir?", "onde?", "com qual versão?"] },
          "alt": "A frota inteira depende de uma resposta que hoje só existe na cabeça das pessoas."
        }
      },
      {
        "id": "api",
        "short": "api",
        "chapter": "technique",
        "title": "O que precisa virar API",
        "body": [
          "A resposta é transformar a intenção em objeto: um registro que diz quantas cópias, qual imagem, quais portas.",
          "Um laço lê esse registro, compara com a frota e corrige a diferença. A lista de endereços deixa de ser editada à mão e passa a ser derivada."
        ],
        "changes": ["+ estado desejado como objeto", "+ laço corrigindo"],
        "sources": [
          { "label": "Objetos do Kubernetes", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/" },
          { "label": "Laço de reconciliação", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" }
        ],
        "metrics": { "servers": 20, "healthy": 20, "configs": 1 },
        "scene": {
          "visible": ["lb", "n1", "n2", "n3", "n4", "n5", "n6"],
          "links": ["lb-n1", "lb-n2", "lb-n3", "lb-n4", "lb-n5", "lb-n6"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "new", "p4": "ready", "p5": "ready", "p6": "ready" },
          "card": { "title": "objeto", "lines": ["réplicas: 20", "imagem: web:1.4", "porta: 8080"] },
          "alt": "Um único objeto declara a frota inteira. O laço repõe o que falta e a entrada acompanha."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Dez é outro problema",
        "body": [
          "Um servidor pede cuidado. Dez pedem coordenação: alguém que saiba o que deveria existir e corrija sem ser chamado.",
          "A próxima lição mostra o formato dessa coordenação: declarar o estado desejado em vez de executar comandos."
        ],
        "changes": ["+ coordenação no lugar de memória"],
        "sources": [
          { "label": "Visão geral", "url": "https://kubernetes.io/docs/concepts/overview/" }
        ],
        "metrics": { "servers": 20, "healthy": 20, "configs": 1 },
        "scene": {
          "visible": ["user", "lb", "n1", "n2", "n3", "n4", "n5", "n6"],
          "links": ["user-lb", "lb-n1", "lb-n2", "lb-n3", "lb-n4", "lb-n5", "lb-n6"],
          "flows": [{ "link": "user-lb", "kind": "request", "rate": 0.45 }],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready", "p4": "ready", "p5": "ready", "p6": "ready" },
          "alt": "A frota inteira coordenada por um único registro do que deve existir."
        }
      }
    ]
  },

  "desired-state": {
    "id": "desired-state",
    "title": "Estado desejado",
    "summary": "Declarar em vez de executar: o que muda quando você entrega a intenção e deixa um laço cuidar do resto.",
    "minutes": 10,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["desired", "observed", "restarts"],
    "legend": [
      { "id": "people", "label": "Pessoa", "color": "var(--sand)" },
      { "id": "control", "label": "Control plane", "color": "var(--violet)" },
      { "id": "app", "label": "Processo", "color": "var(--green)" },
      { "id": "store", "label": "Registro", "color": "var(--violet2)" }
    ],
    "goals": [
      { "text": "Por que um comando não sobrevive a si mesmo", "step": 2 },
      { "text": "O que um arquivo declarativo guarda", "step": 3 },
      { "text": "Como o laço encontra a diferença", "step": 4 },
      { "text": "Por que aplicar duas vezes não duplica nada", "step": 6 },
      { "text": "O que você deixa de controlar", "step": 7 }
    ],
    "world": {
      "user": { "type": "user", "x": -8, "y": 6, "label": "você", "tone": "sand" },
      "api": { "type": "node", "x": -4, "y": -4, "label": "API server", "tone": "violet" },
      "store": { "type": "db", "x": 0, "y": -6, "label": "registro", "tone": "violet" },
      "ctrl": { "type": "node", "x": 2, "y": -2, "label": "controlador", "tone": "violet" },
      "n1": { "type": "node", "x": -6, "y": 2, "label": "nó 1", "tone": "sand" },
      "n2": { "type": "node", "x": 0, "y": 3, "label": "nó 2", "tone": "sand" },
      "n3": { "type": "node", "x": 5, "y": 1, "label": "nó 3", "tone": "sand" },
      "p1": { "type": "pod", "x": -6, "y": 2, "z": 0.85, "label": "", "tone": "green" },
      "p2": { "type": "pod", "x": -1, "y": 3, "z": 0.85, "label": "", "tone": "green" },
      "p3": { "type": "pod", "x": 6, "y": 1, "z": 0.85, "label": "", "tone": "green" }
    },
    "links": {
      "user-api": { "from": "user", "to": "api", "label": "apply", "style": "solid" },
      "api-store": { "from": "api", "to": "store", "label": "grava", "style": "solid" },
      "ctrl-api": { "from": "ctrl", "to": "api", "label": "watch", "style": "dashed" },
      "ctrl-n1": { "from": "ctrl", "to": "n1", "label": "cria", "style": "dashed" },
      "ctrl-n2": { "from": "ctrl", "to": "n2", "label": "cria", "style": "dashed" },
      "ctrl-n3": { "from": "ctrl", "to": "n3", "label": "cria", "style": "dashed" },
      "n1-p1": { "from": "n1", "to": "p1", "label": "", "style": "dashed" },
      "n2-p2": { "from": "n2", "to": "p2", "label": "", "style": "dashed" },
      "n3-p3": { "from": "n3", "to": "p3", "label": "", "style": "dashed" }
    },
    "steps": [
      {
        "id": "ordem",
        "short": "ordem",
        "chapter": "setup",
        "title": "Uma ordem: crie três",
        "body": [
          "O jeito antigo: um comando que cria três processos. Ele executa uma vez e termina.",
          "O comando não deixa registro do que queria. Depois de rodar, o que existe é o resultado, não a intenção."
        ],
        "changes": ["+ comando executado"],
        "sources": [
          { "label": "Gerenciamento imperativo", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/" }
        ],
        "metrics": { "desired": 3, "observed": 0, "restarts": 0 },
        "scene": {
          "visible": ["user", "ctrl"],
          "links": [],
          "flows": [],
          "card": { "title": "comando", "lines": ["crie 3 processos", "execute agora", "fim"] },
          "alt": "Você dá uma ordem direta para criar três processos. Nada é guardado."
        }
      },
      {
        "id": "nao-sobrevive",
        "short": "nao-sobrevive",
        "chapter": "problem",
        "title": "A ordem não sobrevive ao comando",
        "body": [
          "Um dos três processos morre. O comando já terminou; ninguém está olhando.",
          "Para voltar a ter três, alguém precisa lembrar de rodar o comando de novo. A intenção de ter três não existe em lugar nenhum."
        ],
        "changes": ["! um processo morto", "! intenção não registrada"],
        "sources": [
          { "label": "Pods", "url": "https://kubernetes.io/docs/concepts/workloads/pods/" }
        ],
        "metrics": { "desired": 3, "observed": 2, "restarts": 0 },
        "scene": {
          "visible": ["n1", "n2", "n3", "p1", "p2", "p3"],
          "links": ["n1-p1", "n2-p2", "n3-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "crashed", "p3": "ready" },
          "card": { "title": "agora", "lines": ["quer 3", "tem 2", "ninguém sabe"] },
          "alt": "Dois processos continuam rodando e um morreu. Nada no sistema sabe que deveriam ser três."
        }
      },
      {
        "id": "declarar",
        "short": "declarar",
        "chapter": "technique",
        "title": "Declarar: eu quero três",
        "body": [
          "No jeito declarativo, você entrega um objeto: <code>replicas: 3</code> e a imagem. Não é uma ordem, é um retrato do que deve existir.",
          "O objeto é gravado no cluster. A partir daí, a intenção tem endereço, versão e histórico."
        ],
        "changes": ["+ objeto com réplicas: 3"],
        "sources": [
          { "label": "Gerenciamento declarativo", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/" }
        ],
        "metrics": { "desired": 3, "observed": 2, "restarts": 0 },
        "scene": {
          "visible": ["user", "api", "store"],
          "links": ["user-api", "api-store"],
          "flows": [{ "link": "user-api", "kind": "write", "rate": 0.5 }],
          "card": { "title": "objeto", "lines": ["kind: Deployment", "replicas: 3", "image: web:1.4"] },
          "alt": "Você envia um objeto que descreve três réplicas. O API server grava esse objeto no registro."
        }
      },
      {
        "id": "laco",
        "short": "laco",
        "chapter": "technique",
        "title": "O laço compara o quer e o tem",
        "body": [
          "Um controlador observa o registro e a frota. Ele compara o número desejado com o número observado.",
          "A diferença é o trabalho dele. Não importa se o processo morreu, se o nó caiu ou se alguém apagou: o cálculo é sempre o mesmo."
        ],
        "changes": ["+ comparação 3 contra 2"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" },
          { "label": "ReplicaSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/" }
        ],
        "metrics": { "desired": 3, "observed": 2, "restarts": 0 },
        "scene": {
          "visible": ["api", "store", "ctrl", "n1", "n2", "n3", "p1", "p2", "p3"],
          "links": ["api-store", "ctrl-api", "ctrl-n1", "ctrl-n2", "n1-p1", "n2-p2", "n3-p3"],
          "flows": [{ "link": "ctrl-api", "kind": "request", "rate": 0.4 }],
          "status": { "p1": "ready", "p2": "crashed", "p3": "ready" },
          "card": { "title": "diferença", "lines": ["desejado: 3", "observado: 2", "faltam: 1"] },
          "alt": "O controlador lê o registro e a frota, encontra a diferença de um processo e se prepara para agir."
        }
      },
      {
        "id": "agir",
        "short": "agir",
        "chapter": "technique",
        "title": "Diferença é trabalho",
        "body": [
          "O controlador cria o processo que falta. Não pergunta por que faltou: só corrige.",
          "Se sobrar, ele remove. O mesmo laço que repõe também enxuga, e é isso que faz a escala funcionar nos dois sentidos."
        ],
        "changes": ["+ processo reposto"],
        "sources": [
          { "label": "ReplicaSet", "url": "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/" }
        ],
        "metrics": { "desired": 3, "observed": 3, "restarts": 1 },
        "scene": {
          "visible": ["ctrl", "n1", "n2", "n3", "p1", "p2", "p3"],
          "links": ["ctrl-n2", "n1-p1", "n2-p2", "n3-p3"],
          "flows": [{ "link": "ctrl-n2", "kind": "new", "rate": 0.5 }],
          "status": { "p1": "ready", "p2": "new", "p3": "ready" },
          "card": { "title": "ação", "lines": ["cria 1", "nó escolhido", "processo novo"] },
          "alt": "O controlador cria um processo novo no nó 2 e a contagem volta a três."
        }
      },
      {
        "id": "idempotente",
        "short": "idempotente",
        "chapter": "insight",
        "title": "Aplicar duas vezes não duplica",
        "body": [
          "Rodar o mesmo arquivo de novo não cria mais três. O objeto tem nome; o cluster compara com o que já existe e não muda nada.",
          "Isso é <b>idempotência</b>: o resultado de aplicar uma vez é igual ao de aplicar dez. É o que permite automatizar sem medo."
        ],
        "changes": ["+ segunda aplicação sem efeito"],
        "sources": [
          { "label": "Gerenciamento declarativo", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/" }
        ],
        "metrics": { "desired": 3, "observed": 3, "restarts": 1 },
        "scene": {
          "visible": ["user", "api", "store", "n1", "n2", "n3", "p1", "p2", "p3"],
          "links": ["user-api", "api-store", "n1-p1", "n2-p2", "n3-p3"],
          "flows": [{ "link": "user-api", "kind": "write", "rate": 0.45 }],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "card": { "title": "duas aplicações", "lines": ["antes: 3 réplicas", "depois: 3 réplicas", "nada criado"] },
          "alt": "Você aplica o mesmo objeto outra vez. Nada é duplicado, porque o nome do objeto já existe."
        }
      },
      {
        "id": "troca",
        "short": "troca",
        "chapter": "tradeoff",
        "title": "Você entrega o controle",
        "body": [
          "Declarar tem um preço: você deixa de escolher o nó, o momento e a ordem. O controlador decide, com as regras que você deu.",
          "Em troca, ganha repetibilidade. A mesma declaração produz o mesmo resultado em qualquer cluster, e o resultado fica registrado."
        ],
        "changes": ["! escolha passa ao controlador", "+ resultado repetível"],
        "sources": [
          { "label": "Controladores", "url": "https://kubernetes.io/docs/concepts/architecture/controller/" },
          { "label": "Boas práticas", "url": "https://kubernetes.io/docs/concepts/configuration/overview/" }
        ],
        "metrics": { "desired": 3, "observed": 3, "restarts": 1 },
        "scene": {
          "visible": ["user", "api", "store", "ctrl", "n1", "n2", "n3", "p1", "p2", "p3"],
          "links": ["user-api", "api-store", "ctrl-api", "ctrl-n1", "ctrl-n2", "ctrl-n3"],
          "flows": [{ "link": "ctrl-api", "kind": "request", "rate": 0.35 }],
          "card": { "title": "o contrato", "lines": ["você: o quê", "controlador: como", "registro: histórico"] },
          "alt": "A declaração vai para o registro e o controlador decide como cumpri-la."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "A cena que se corrige",
        "body": [
          "Três processos, três nós, um registro. Se um cair, o laço repõe. Se você pedir cinco, ele acrescenta dois.",
          "É esse desenho que sustenta tudo o que vem depois: Pods, Deployments, Services e volumes são objetos no mesmo registro, cuidados por laços diferentes."
        ],
        "changes": ["+ estado desejado cumprido"],
        "sources": [
          { "label": "Objetos", "url": "https://kubernetes.io/docs/concepts/overview/working-with-objects/" }
        ],
        "metrics": { "desired": 3, "observed": 3, "restarts": 1 },
        "scene": {
          "visible": ["user", "api", "store", "ctrl", "n1", "n2", "n3", "p1", "p2", "p3"],
          "links": ["user-api", "api-store", "ctrl-api", "ctrl-n1", "ctrl-n2", "ctrl-n3", "n1-p1", "n2-p2", "n3-p3"],
          "flows": [],
          "status": { "p1": "ready", "p2": "ready", "p3": "ready" },
          "card": { "title": "resumo", "lines": ["declarar", "observar", "corrigir"] },
          "alt": "A cena completa: declaração no registro, controlador comparando e três processos prontos."
        }
      }
    ]
  },

  "what-it-does-not-do": {
    "id": "what-it-does-not-do",
    "title": "O que o Kubernetes não faz",
    "summary": "Os limites do contrato: o que fica com você, o que fica com a sua equipe e por que um cluster pequeno pode custar caro.",
    "minutes": 9,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["expectations", "covered", "gaps"],
    "legend": [
      { "id": "people", "label": "Pessoa", "color": "var(--sand)" },
      { "id": "cluster", "label": "Cluster", "color": "var(--violet)" },
      { "id": "outside", "label": "Fora do cluster", "color": "var(--sand2)" },
      { "id": "data", "label": "Dado", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Quem constrói a imagem", "step": 2 },
      { "text": "O que a aplicação precisa fazer sozinha", "step": 3 },
      { "text": "Por que ele não substitui observabilidade", "step": 4 },
      { "text": "O que nenhum controlador conserta", "step": 5 },
      { "text": "Quando o cluster custa mais do que resolve", "step": 7 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 4, "label": "você", "tone": "sand" },
      "cluster": { "type": "node", "x": -2, "y": -1, "label": "cluster", "tone": "violet" },
      "build": { "type": "node", "x": 3, "y": -5, "label": "build", "tone": "sand" },
      "obs": { "type": "node", "x": 6, "y": 2, "label": "logs", "tone": "sand" },
      "db": { "type": "db", "x": 0, "y": 6, "label": "dado", "tone": "rust" }
    },
    "links": {
      "user-cluster": { "from": "user", "to": "cluster", "label": "apply", "style": "solid" },
      "build-cluster": { "from": "build", "to": "cluster", "label": "imagem", "style": "solid" },
      "cluster-obs": { "from": "cluster", "to": "obs", "label": "eventos", "style": "dashed" },
      "cluster-db": { "from": "cluster", "to": "db", "label": "volume", "style": "dashed" }
    },
    "steps": [
      {
        "id": "promessa",
        "short": "promessa",
        "chapter": "setup",
        "title": "A promessa mal lida",
        "body": [
          "Depois de aprender estado desejado, é fácil concluir que o cluster cuida de tudo. Ele cuida do que foi declarado, e só.",
          "Esta lição é a lista do que fica fora do contrato. Saber onde ele termina evita a decepção mais comum de quem começa."
        ],
        "changes": ["+ contrato delimitado"],
        "sources": [
          { "label": "Visão geral", "url": "https://kubernetes.io/docs/concepts/overview/" }
        ],
        "metrics": { "expectations": 6, "covered": 0, "gaps": 6 },
        "scene": {
          "visible": ["user", "cluster"],
          "links": ["user-cluster"],
          "flows": [],
          "card": { "title": "expectativa", "lines": ["sobe, escala, cura", "faz deploy", "resolve tudo"] },
          "alt": "A expectativa comum: o cluster cuida de tudo o que a aplicação precisa."
        }
      },
      {
        "id": "imagem",
        "short": "imagem",
        "chapter": "problem",
        "title": "Ele não constrói a sua imagem",
        "body": [
          "O cluster baixa uma imagem pronta de um registro. Ele não compila o seu código nem monta a imagem.",
          "Build é seu, com a ferramenta que você escolher. O cluster só sabe puxar o resultado e rodar."
        ],
        "changes": ["! build fica fora"],
        "sources": [
          { "label": "Componentes", "url": "https://kubernetes.io/docs/concepts/overview/components/" }
        ],
        "metrics": { "expectations": 6, "covered": 1, "gaps": 5 },
        "scene": {
          "visible": ["build", "cluster", "user"],
          "links": ["build-cluster", "user-cluster"],
          "flows": [{ "link": "build-cluster", "kind": "request", "rate": 0.45 }],
          "card": { "title": "fora do cluster", "lines": ["git", "build da imagem", "registro"] },
          "alt": "O build, à direita, produz a imagem e a envia ao registro. O cluster apenas a consome."
        }
      },
      {
        "id": "aplicacao",
        "short": "aplicacao",
        "chapter": "problem",
        "title": "Ele não escreve a sua aplicação",
        "body": [
          "O cluster reinicia um processo que morreu, mas não sabe se ele está saudável por dentro. Quem responde isso é a sua aplicação, pelas sondas.",
          "Também não resolve estado em memória: processo que morre perde o que estava na RAM. Se isso importa, o dado precisa sair do processo."
        ],
        "changes": ["! saúde é da aplicação", "! memória não é persistente"],
        "sources": [
          { "label": "Sondas", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }
        ],
        "metrics": { "expectations": 6, "covered": 2, "gaps": 4 },
        "scene": {
          "visible": ["cluster", "db"],
          "links": ["cluster-db"],
          "flows": [],
          "card": { "title": "sua parte", "lines": ["responder /healthz", "gravar fora da RAM", "tratar erro"] },
          "alt": "O cluster pergunta à aplicação se ela está saudável. A resposta e o dado persistente são responsabilidade sua."
        }
      },
      {
        "id": "observar",
        "short": "observar",
        "chapter": "problem",
        "title": "Ele não vê por você",
        "body": [
          "O cluster guarda eventos e métricas de recursos. Ele não sabe o que é um erro de negócio nem por que a fila cresceu.",
          "Logs, métricas de aplicação e rastreamento continuam sendo um sistema à parte. Sem eles, você tem saúde do cluster e nenhuma visão do produto."
        ],
        "changes": ["! observabilidade é outro sistema"],
        "sources": [
          { "label": "Ferramentas de observação", "url": "https://kubernetes.io/docs/concepts/cluster-administration/" }
        ],
        "metrics": { "expectations": 6, "covered": 3, "gaps": 3 },
        "scene": {
          "visible": ["cluster", "obs"],
          "links": ["cluster-obs"],
          "flows": [{ "link": "cluster-obs", "kind": "write", "rate": 0.4 }],
          "card": { "title": "dois mundos", "lines": ["cluster: eventos", "app: logs e métricas", "quem junta é você"] },
          "alt": "O cluster envia eventos para o sistema de logs. As métricas da aplicação vêm de outro lugar."
        }
      },
      {
        "id": "dado",
        "short": "dado",
        "chapter": "problem",
        "title": "Ele não conserta o dado",
        "body": [
          "Um volume mantém o arquivo entre reinícios. Se a aplicação gravar lixo, o volume guarda o lixo com fidelidade.",
          "Backup, retenção e consistência de banco continuam sendo decisões suas. O cluster oferece o encaixe, não a garantia."
        ],
        "changes": ["! backup é seu"],
        "sources": [
          { "label": "Volumes", "url": "https://kubernetes.io/docs/concepts/storage/volumes/" }
        ],
        "metrics": { "expectations": 6, "covered": 3, "gaps": 3 },
        "scene": {
          "visible": ["cluster", "db"],
          "links": ["cluster-db"],
          "flows": [],
          "card": { "title": "persistência", "lines": ["volume: sim", "backup: não", "consistência: não"] },
          "alt": "O cluster liga o volume ao processo. O conteúdo do volume é problema da aplicação e da equipe."
        }
      },
      {
        "id": "seguranca",
        "short": "seguranca",
        "chapter": "problem",
        "title": "Ele não decide o que é seguro",
        "body": [
          "O cluster oferece as peças: contas de serviço, permissões, políticas de admissão, limites de recursos.",
          "Quem escolhe a política é você. Cluster aberto por padrão é cluster aberto até alguém fechar."
        ],
        "changes": ["! política é decisão humana"],
        "sources": [
          { "label": "Segurança no Kubernetes", "url": "https://kubernetes.io/docs/concepts/security/" }
        ],
        "metrics": { "expectations": 6, "covered": 4, "gaps": 2 },
        "scene": {
          "visible": ["user", "cluster"],
          "links": ["user-cluster"],
          "flows": [],
          "card": { "title": "peças", "lines": ["RBAC", "políticas de admissão", "limites", "rede"] },
          "alt": "O cluster fornece as peças de segurança. A política que as combina é uma decisão da equipe."
        }
      },
      {
        "id": "custo",
        "short": "custo",
        "chapter": "tradeoff",
        "title": "Ele não é de graça",
        "body": [
          "Um cluster tem control plane, nós, armazenamento e, principalmente, pessoas que o operam.",
          "Para um serviço pequeno, um servidor e um script bem feito custam menos. O ganho do cluster aparece quando a coordenação passa a ser o problema."
        ],
        "changes": ["! custo fixo maior", "+ ganho só em escala"],
        "sources": [
          { "label": "Administração de cluster", "url": "https://kubernetes.io/docs/concepts/cluster-administration/" }
        ],
        "metrics": { "expectations": 6, "covered": 4, "gaps": 2 },
        "scene": {
          "visible": ["user", "cluster", "build", "obs", "db"],
          "links": ["user-cluster", "build-cluster", "cluster-obs", "cluster-db"],
          "flows": [],
          "card": { "title": "conta", "lines": ["control plane", "nós", "pessoas", "ferramentas"] },
          "alt": "O custo do cluster inclui control plane, nós, pessoas e ferramentas ao redor."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "O contrato, em uma frase",
        "body": [
          "O cluster mantém o estado que você declarou, usando as peças que você escolheu, e nada além disso.",
          "Build, código, dado, observabilidade, política e custo continuam do seu lado. A parte boa é que agora eles têm onde se encaixar."
        ],
        "changes": ["+ limite claro"],
        "sources": [
          { "label": "Visão geral", "url": "https://kubernetes.io/docs/concepts/overview/" }
        ],
        "metrics": { "expectations": 6, "covered": 6, "gaps": 0 },
        "scene": {
          "visible": ["user", "cluster", "build", "obs", "db"],
          "links": ["user-cluster", "build-cluster", "cluster-obs", "cluster-db"],
          "flows": [{ "link": "user-cluster", "kind": "write", "rate": 0.4 }],
          "card": { "title": "contrato", "lines": ["cluster: estado declarado", "você: tudo o resto"] },
          "alt": "As peças ao redor do cluster continuam sendo suas. O cluster mantém apenas o estado declarado."
        }
      }
    ]
  }
});
