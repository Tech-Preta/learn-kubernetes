window.LESSONS = Object.assign(window.LESSONS || {}, {
  "configmap": {
    "id": "configmap",
    "title": "ConfigMap: configuração fora da imagem",
    "summary": "Por que separar configuração de imagem muda o deploy, e o que o ConfigMap realmente guarda.",
    "minutes": 8,
    "level": "beginner",
    "version": "v1.37.4",
    "metrics": ["configmaps", "keys", "consumers"],
    "legend": [
      { "id": "cm", "label": "ConfigMap", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "user", "label": "Você", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "Por que a configuração sai da imagem", "step": 1 },
      { "text": "O que cabe em um ConfigMap", "step": 2 },
      { "text": "Como o Pod consome", "step": 3 },
      { "text": "O que acontece quando falta uma chave", "step": 5 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 3, "label": "você", "tone": "violet" },
      "cm": { "type": "db", "x": -2, "y": -1, "label": "ConfigMap", "tone": "sand" },
      "pod": { "type": "pod", "x": 3, "y": 2, "label": "app", "tone": "green" },
      "img": { "type": "node", "x": 3, "y": -4, "label": "imagem", "tone": "sand2" }
    },
    "links": {
      "user-cm": { "from": "user", "to": "cm", "label": "cria", "style": "solid" },
      "cm-pod": { "from": "cm", "to": "pod", "label": "injeta", "style": "solid" },
      "img-pod": { "from": "img", "to": "pod", "label": "roda", "style": "dashed" }
    },
    "steps": [
      {
        "id": "porque",
        "short": "porque",
        "chapter": "setup",
        "title": "A mesma imagem, dois ambientes",
        "body": [
          "Se a URL do banco está na imagem, você precisa de uma imagem por ambiente. Isso multiplica build, teste e registry.",
          "ConfigMap guarda a configuração fora da imagem, e a mesma imagem roda em dev, staging e prod com valores diferentes."
        ],
        "changes": ["+ configuração separada"],
        "sources": [
          { "label": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }
        ],
        "metrics": { "configmaps": 1, "keys": 0, "consumers": 0 },
        "scene": {
          "visible": ["user", "cm"],
          "links": ["user-cm"],
          "flows": [],
          "alt": "A configuração vira um objeto do cluster, separado da imagem."
        }
      },
      {
        "id": "conteudo",
        "short": "conteudo",
        "chapter": "technique",
        "title": "Chave e valor, sem tipo",
        "body": [
          "Um ConfigMap é um mapa de chaves para strings. Pode vir de um arquivo inteiro, como <code>nginx.conf</code>, ou de pares soltos.",
          "Não há schema, não há validação de conteúdo. Se o valor estiver errado, a aplicação é quem reclama."
        ],
        "changes": ["+ chaves de configuração"],
        "sources": [
          { "label": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }
        ],
        "metrics": { "configmaps": 1, "keys": 3, "consumers": 0 },
        "scene": {
          "visible": ["user", "cm"],
          "links": ["user-cm"],
          "flows": [],
          "status": { "cm": "ready" },
          "alt": "O ConfigMap carrega chaves e valores, sem tipo declarado."
        }
      },
      {
        "id": "consumo",
        "short": "consumo",
        "chapter": "technique",
        "title": "Duas formas de consumir",
        "body": [
          "Como variável de ambiente, com <code>envFrom</code> ou <code>valueFrom</code>. Ou como arquivo, montando o ConfigMap em um volume.",
          "Ambiente é simples e não atualiza. Volume atualiza sozinho no Pod em execução, com atraso."
        ],
        "changes": ["+ consumo por volume"],
        "sources": [
          { "label": "Configurar Pod com ConfigMap", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/" }
        ],
        "metrics": { "configmaps": 1, "keys": 3, "consumers": 1 },
        "scene": {
          "visible": ["cm", "pod", "img"],
          "links": ["cm-pod", "img-pod"],
          "flows": [{ "link": "cm-pod", "kind": "write", "rate": 0.4 }],
          "status": { "pod": "ready" },
          "alt": "O ConfigMap é montado como arquivo dentro do Pod."
        }
      },
      {
        "id": "atualiza",
        "short": "atualiza",
        "chapter": "technique",
        "title": "Volume atualiza, ambiente não",
        "body": [
          "ConfigMap montado como volume é atualizado no Pod depois de um intervalo. A aplicação ainda precisa reler o arquivo.",
          "Variável de ambiente é fixada na criação do contêiner. Para mudar, é preciso reiniciar o Pod."
        ],
        "changes": ["+ atualização em volume"],
        "sources": [
          { "label": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }
        ],
        "metrics": { "configmaps": 1, "keys": 3, "consumers": 1 },
        "scene": {
          "visible": ["cm", "pod"],
          "links": ["cm-pod"],
          "flows": [],
          "status": { "cm": "new", "pod": "ready" },
          "alt": "O arquivo montado muda sem recriar o Pod."
        }
      },
      {
        "id": "faltando",
        "short": "faltando",
        "chapter": "problem",
        "title": "A chave que não existe",
        "body": [
          "Se o ConfigMap não tem a chave pedida e ela não é opcional, o Pod não inicia. O evento fala de <code>CreateContainerConfigError</code>.",
          "ConfigMap inexistente dá o mesmo resultado. Não é erro de imagem: é referência quebrada no manifesto."
        ],
        "changes": ["! referência quebrada"],
        "sources": [
          { "label": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }
        ],
        "metrics": { "configmaps": 0, "keys": 0, "consumers": 1 },
        "scene": {
          "visible": ["pod"],
          "links": [],
          "flows": [],
          "status": { "pod": "crashed" },
          "alt": "Sem o ConfigMap, o contêiner nem chega a ser criado."
        }
      },
      {
        "id": "nao-segredo",
        "short": "nao-segredo",
        "chapter": "insight",
        "title": "Não é lugar de segredo",
        "body": [
          "ConfigMap é legível por quem tem permissão de leitura no namespace, e aparece inteiro em <code>kubectl describe</code>.",
          "Senha, token e chave vão em Secret, que tem tratamento separado e pode ser criptografado no etcd."
        ],
        "changes": ["+ fronteira do ConfigMap"],
        "sources": [
          { "label": "Boas práticas de Secret", "url": "https://kubernetes.io/docs/concepts/security/secrets-good-practices/" }
        ],
        "metrics": { "configmaps": 1, "keys": 3, "consumers": 1 },
        "scene": {
          "visible": ["cm", "pod"],
          "links": ["cm-pod"],
          "flows": [],
          "status": { "cm": "ready", "pod": "ready" },
          "alt": "ConfigMap carrega o que pode ser lido sem consequência."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "ConfigMap separa configuração de imagem. É um mapa de strings sem schema, consumido por ambiente ou volume.",
          "Volume atualiza, ambiente não. Chave ausente impede o Pod de subir, e segredo não mora aqui."
        ],
        "changes": ["+ ConfigMap entendido"],
        "sources": [
          { "label": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }
        ],
        "metrics": { "configmaps": 1, "keys": 3, "consumers": 1 },
        "scene": {
          "visible": ["user", "cm", "pod", "img"],
          "links": ["user-cm", "cm-pod", "img-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: você, o ConfigMap, a imagem e o Pod."
        }
      }
    ]
  },

  "secret": {
    "id": "secret",
    "title": "Secret: o que ele protege e o que não",
    "summary": "Base64 não é criptografia, permissão é o que protege de verdade, e o que muda quando a criptografia em repouso está ligada.",
    "minutes": 9,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["secrets", "keys", "consumers"],
    "legend": [
      { "id": "sec", "label": "Secret", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "etcd", "label": "etcd", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "O que base64 faz e não faz", "step": 2 },
      { "text": "O que realmente protege o segredo", "step": 3 },
      { "text": "Como o Pod recebe", "step": 4 },
      { "text": "O que muda com criptografia em repouso", "step": 5 }
    ],
    "world": {
      "sec": { "type": "db", "x": -2, "y": -1, "label": "Secret", "tone": "sand" },
      "etcd": { "type": "db", "x": -5, "y": -4, "label": "etcd", "tone": "violet" },
      "pod": { "type": "pod", "x": 3, "y": 2, "label": "app", "tone": "green" },
      "rbac": { "type": "ring", "x": 4, "y": -3, "label": "RBAC", "tone": "rust" }
    },
    "links": {
      "etcd-sec": { "from": "etcd", "to": "sec", "label": "guarda", "style": "solid" },
      "sec-pod": { "from": "sec", "to": "pod", "label": "monta", "style": "solid" },
      "rbac-sec": { "from": "rbac", "to": "sec", "label": "protege", "style": "solid" }
    },
    "steps": [
      {
        "id": "mesmo-desenho",
        "short": "mesmo-desenho",
        "chapter": "setup",
        "title": "Parecido com ConfigMap, por um motivo",
        "body": [
          "Secret também é chave e valor, consumido por ambiente ou volume. O que muda é o tratamento: permissões, criptografia e cuidado.",
          "Existe para que segredo não precise estar no manifesto versionado nem na imagem."
        ],
        "changes": ["+ Secret criado"],
        "sources": [
          { "label": "Secret", "url": "https://kubernetes.io/docs/concepts/configuration/secret/" }
        ],
        "metrics": { "secrets": 1, "keys": 0, "consumers": 0 },
        "scene": {
          "visible": ["sec", "etcd"],
          "links": ["etcd-sec"],
          "flows": [],
          "alt": "O Secret é guardado no etcd como qualquer objeto."
        }
      },
      {
        "id": "base64",
        "short": "base64",
        "chapter": "technique",
        "title": "Base64 não é criptografia",
        "body": [
          "O campo <code>data</code> é base64, que é só uma codificação para caber binário em texto. Qualquer um decodifica.",
          "O campo <code>stringData</code> aceita texto puro no manifesto. O servidor converte para base64 ao gravar."
        ],
        "changes": ["+ valor codificado"],
        "sources": [
          { "label": "Secret", "url": "https://kubernetes.io/docs/concepts/configuration/secret/" }
        ],
        "metrics": { "secrets": 1, "keys": 2, "consumers": 0 },
        "scene": {
          "visible": ["sec"],
          "links": [],
          "flows": [],
          "status": { "sec": "ready" },
          "alt": "O valor é codificado em base64, o que não esconde nada."
        }
      },
      {
        "id": "permissoes",
        "short": "permissoes",
        "chapter": "technique",
        "title": "Quem pode ler é o que protege",
        "body": [
          "Quem tem <code>get secrets</code> no namespace lê o valor. RBAC é a proteção real, não o campo do objeto.",
          "Por isso o segredo precisa de namespace e papel restritos, e não de nome difícil de adivinhar."
        ],
        "changes": ["+ acesso restrito"],
        "sources": [
          { "label": "Boas práticas de Secret", "url": "https://kubernetes.io/docs/concepts/security/secrets-good-practices/" }
        ],
        "metrics": { "secrets": 1, "keys": 2, "consumers": 0 },
        "scene": {
          "visible": ["rbac", "sec"],
          "links": ["rbac-sec"],
          "flows": [],
          "status": { "sec": "ready" },
          "alt": "O papel de leitura decide quem consegue ver o valor."
        }
      },
      {
        "id": "pod",
        "short": "pod",
        "chapter": "technique",
        "title": "Como o Pod recebe",
        "body": [
          "Variável de ambiente é simples e fica exposta em <code>kubectl describe pod</code> e no dump do processo.",
          "Volume é o caminho recomendado: arquivo com permissão restrita, e o valor não aparece na descrição do Pod."
        ],
        "changes": ["+ consumo por volume"],
        "sources": [
          { "label": "Secret", "url": "https://kubernetes.io/docs/concepts/configuration/secret/" }
        ],
        "metrics": { "secrets": 1, "keys": 2, "consumers": 1 },
        "scene": {
          "visible": ["sec", "pod"],
          "links": ["sec-pod"],
          "flows": [{ "link": "sec-pod", "kind": "write", "rate": 0.4 }],
          "status": { "pod": "ready" },
          "alt": "O Secret é montado como arquivo no contêiner."
        }
      },
      {
        "id": "repouso",
        "short": "repouso",
        "chapter": "insight",
        "title": "Criptografia em repouso",
        "body": [
          "Por padrão, o Secret é gravado no etcd em texto, só com base64. Quem lê o arquivo do etcd lê o segredo.",
          "Com <code>EncryptionConfiguration</code>, o API server grava o Secret cifrado. O valor em uso continua o mesmo; o que muda é o disco."
        ],
        "changes": ["+ criptografia no etcd"],
        "sources": [
          { "label": "Criptografar dados", "url": "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" }
        ],
        "metrics": { "secrets": 1, "keys": 2, "consumers": 1 },
        "scene": {
          "visible": ["etcd", "sec", "pod"],
          "links": ["etcd-sec", "sec-pod"],
          "flows": [],
          "status": { "etcd": "ready", "pod": "ready" },
          "alt": "O etcd guarda o Secret cifrado e o Pod recebe o valor em claro."
        }
      },
      {
        "id": "vaza",
        "short": "vaza",
        "chapter": "problem",
        "title": "Como um segredo vaza",
        "body": [
          "Commit no git, <code>kubectl describe</code>, log de aplicação, dump de ambiente e imagem construída com o arquivo dentro. Nenhum deles precisa de ataque.",
          "Depois de vazar, o segredo está comprometido mesmo que você apague o objeto. A resposta é rotacionar."
        ],
        "changes": ["! segredo exposto"],
        "sources": [
          { "label": "Boas práticas de Secret", "url": "https://kubernetes.io/docs/concepts/security/secrets-good-practices/" }
        ],
        "metrics": { "secrets": 1, "keys": 2, "consumers": 1 },
        "scene": {
          "visible": ["sec", "pod"],
          "links": ["sec-pod"],
          "flows": [],
          "status": { "sec": "crashed" },
          "alt": "O valor apareceu em um log e deixou de ser segredo."
        }
      },
      {
        "id": "rotacao",
        "short": "rotacao",
        "chapter": "solution",
        "title": "Rotacionar é parte do desenho",
        "body": [
          "Segredo que não pode ser trocado sem parar o serviço é segredo que vai ficar velho. O desenho precisa aceitar dois valores ao mesmo tempo.",
          "Trocar o valor, reiniciar quem lê por volume, e só então revogar o antigo. Sem isso, a rotação vira janela de manutenção."
        ],
        "changes": ["+ rotação planejada"],
        "sources": [
          { "label": "Boas práticas de Secret", "url": "https://kubernetes.io/docs/concepts/security/secrets-good-practices/" }
        ],
        "metrics": { "secrets": 2, "keys": 2, "consumers": 1 },
        "scene": {
          "visible": ["sec", "pod"],
          "links": ["sec-pod"],
          "flows": [],
          "status": { "sec": "ready", "pod": "ready" },
          "alt": "O valor novo entra enquanto o antigo ainda é aceito."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Secret separa segredo do manifesto, mas base64 não protege nada. Quem protege é RBAC e, no disco, criptografia em repouso.",
          "Prefira volume a ambiente, e trate rotação como requisito desde o começo."
        ],
        "changes": ["+ Secret entendido"],
        "sources": [
          { "label": "Secret", "url": "https://kubernetes.io/docs/concepts/configuration/secret/" }
        ],
        "metrics": { "secrets": 1, "keys": 2, "consumers": 1 },
        "scene": {
          "visible": ["rbac", "etcd", "sec", "pod"],
          "links": ["rbac-sec", "etcd-sec", "sec-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: RBAC, etcd, Secret e o Pod consumindo."
        }
      }
    ]
  },

  "config-consumo": {
    "id": "config-consumo",
    "title": "Ambiente contra volume",
    "summary": "A escolha que decide se mudar configuração exige reiniciar o Pod, e por que isso muda o seu tempo de resposta.",
    "minutes": 7,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["keys", "restarts", "consumers"],
    "legend": [
      { "id": "cm", "label": "ConfigMap", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "file", "label": "Arquivo", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "O que cada forma fixa", "step": 1 },
      { "text": "Quando a atualização chega", "step": 3 },
      { "text": "O que a aplicação precisa fazer", "step": 4 },
      { "text": "Como forçar a recarga", "step": 5 }
    ],
    "world": {
      "cm": { "type": "db", "x": -4, "y": -3, "label": "ConfigMap", "tone": "sand" },
      "pod": { "type": "pod", "x": 0, "y": 1, "label": "app", "tone": "green" },
      "file": { "type": "db", "x": 4, "y": 3, "label": "arquivo", "tone": "violet" }
    },
    "links": {
      "cm-pod": { "from": "cm", "to": "pod", "label": "env", "style": "dashed" },
      "cm-file": { "from": "cm", "to": "file", "label": "volume", "style": "solid" },
      "file-pod": { "from": "file", "to": "pod", "label": "lê", "style": "solid" }
    },
    "steps": [
      {
        "id": "fixa",
        "short": "fixa",
        "chapter": "setup",
        "title": "Ambiente é fotografado",
        "body": [
          "Quando o contêiner é criado, o valor da variável é copiado para o processo. Mudar o ConfigMap depois não altera o que já está rodando.",
          "Volume é um ponto de montagem: o arquivo é lido do objeto toda vez que alguém abre."
        ],
        "changes": ["+ forma de consumo escolhida"],
        "sources": [
          { "label": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }
        ],
        "metrics": { "keys": 2, "restarts": 0, "consumers": 1 },
        "scene": {
          "visible": ["cm", "pod"],
          "links": ["cm-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A variável de ambiente é copiada na criação do contêiner."
        }
      },
      {
        "id": "volume",
        "short": "volume",
        "chapter": "technique",
        "title": "O volume é sincronizado",
        "body": [
          "O kubelet atualiza os arquivos montados periodicamente, com atraso de dezenas de segundos. O diretório é trocado de forma atômica.",
          "Quem lê o arquivo em cada requisição vê o valor novo. Quem leu no start continua com o antigo na memória."
        ],
        "changes": ["+ arquivo sincronizado"],
        "sources": [
          { "label": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }
        ],
        "metrics": { "keys": 2, "restarts": 0, "consumers": 1 },
        "scene": {
          "visible": ["cm", "file", "pod"],
          "links": ["cm-file", "file-pod"],
          "flows": [{ "link": "cm-file", "kind": "write", "rate": 0.4 }],
          "status": { "pod": "ready" },
          "alt": "O arquivo montado é atualizado sem recriar o Pod."
        }
      },
      {
        "id": "aplicacao",
        "short": "aplicacao",
        "chapter": "problem",
        "title": "O arquivo muda e nada acontece",
        "body": [
          "A maioria das aplicações lê configuração uma vez, no start. O volume atualiza e o processo continua com o valor velho.",
          "O sintoma é confuso: o arquivo está certo, o comportamento está errado. Não é bug do Kubernetes."
        ],
        "changes": ["! configuração velha em memória"],
        "sources": [
          { "label": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }
        ],
        "metrics": { "keys": 2, "restarts": 0, "consumers": 1 },
        "scene": {
          "visible": ["cm", "file", "pod"],
          "links": ["cm-file", "file-pod"],
          "flows": [],
          "status": { "cm": "new", "pod": "ready" },
          "alt": "O arquivo mudou, mas o processo ainda usa o valor antigo."
        }
      },
      {
        "id": "recarga",
        "short": "recarga",
        "chapter": "solution",
        "title": "Recarregar ou reiniciar",
        "body": [
          "Duas saídas: a aplicação observa o arquivo e recarrega, ou o Pod é reiniciado para reler.",
          "Recarregar é mais rápido e não derruba conexão. Reiniciar é mais simples e funciona com qualquer aplicação."
        ],
        "changes": ["+ recarga definida"],
        "sources": [
          { "label": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }
        ],
        "metrics": { "keys": 2, "restarts": 1, "consumers": 1 },
        "scene": {
          "visible": ["cm", "pod"],
          "links": ["cm-pod"],
          "flows": [],
          "status": { "pod": "new" },
          "alt": "O Pod reinicia para reler a configuração do zero."
        }
      },
      {
        "id": "checksum",
        "short": "checksum",
        "chapter": "technique",
        "title": "O reinício automático",
        "body": [
          "Uma annotation com o hash do ConfigMap no template do Pod faz cada mudança gerar um Pod novo no rollout.",
          "É o truque que transforma mudança de configuração em deploy normal, com histórico e rollback."
        ],
        "changes": ["+ hash no template"],
        "sources": [
          { "label": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }
        ],
        "metrics": { "keys": 2, "restarts": 1, "consumers": 1 },
        "scene": {
          "visible": ["cm", "pod"],
          "links": ["cm-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O hash da configuração força um novo rollout quando muda."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Ambiente é fixado na criação; volume é sincronizado. Nenhum dos dois garante que a aplicação releia.",
          "Recarregar exige código; reiniciar exige hash no template. Escolha uma e saiba qual é."
        ],
        "changes": ["+ consumo entendido"],
        "sources": [
          { "label": "ConfigMap", "url": "https://kubernetes.io/docs/concepts/configuration/configmap/" }
        ],
        "metrics": { "keys": 2, "restarts": 0, "consumers": 1 },
        "scene": {
          "visible": ["cm", "file", "pod"],
          "links": ["cm-file", "file-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: ConfigMap, arquivo e Pod em sincronia."
        }
      }
    ]
  },

  "encryption-at-rest": {
    "id": "encryption-at-rest",
    "title": "Criptografia em repouso no etcd",
    "summary": "O que o etcd grava por padrão, como ligar a criptografia e o que ela não resolve.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["keys", "secrets", "encrypted"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "etcd", "label": "etcd", "color": "var(--sand)" },
      { "id": "disk", "label": "Disco", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "O que fica em claro no etcd", "step": 1 },
      { "text": "Como a configuração funciona", "step": 2 },
      { "text": "Por que só ligar não basta", "step": 4 },
      { "text": "O que a criptografia não protege", "step": 6 }
    ],
    "world": {
      "api": { "type": "node", "x": -4, "y": -3, "label": "API server", "tone": "violet" },
      "etcd": { "type": "db", "x": 0, "y": 0, "label": "etcd", "tone": "sand" },
      "disk": { "type": "db", "x": 4, "y": 3, "label": "disco", "tone": "rust" }
    },
    "links": {
      "api-etcd": { "from": "api", "to": "etcd", "label": "grava", "style": "solid" },
      "etcd-disk": { "from": "etcd", "to": "disk", "label": "persiste", "style": "solid" }
    },
    "steps": [
      {
        "id": "claro",
        "short": "claro",
        "chapter": "setup",
        "title": "Texto no disco",
        "body": [
          "Sem configuração, o etcd grava o objeto inteiro. O Secret fica com o valor em base64, que é reversível em um comando.",
          "Quem tem acesso ao arquivo do etcd ou a um backup dele tem todos os segredos do cluster."
        ],
        "changes": ["+ estado padrão conhecido"],
        "sources": [
          { "label": "Criptografar dados", "url": "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" }
        ],
        "metrics": { "keys": 0, "secrets": 1, "encrypted": 0 },
        "scene": {
          "visible": ["api", "etcd", "disk"],
          "links": ["api-etcd", "etcd-disk"],
          "flows": [],
          "status": { "disk": "new" },
          "alt": "O segredo chega ao disco do etcd sem cifra."
        }
      },
      {
        "id": "config",
        "short": "config",
        "chapter": "technique",
        "title": "A configuração",
        "body": [
          "Um arquivo <code>EncryptionConfiguration</code> declara recursos e provedores: <code>aescbc</code>, <code>aesgcm</code>, <code>secretbox</code> ou <code>kms</code>.",
          "O API server recebe esse arquivo por flag. Ele cifra na escrita e decifra na leitura, sem que o cliente saiba."
        ],
        "changes": ["+ configuração de cifra"],
        "sources": [
          { "label": "Criptografar dados", "url": "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" }
        ],
        "metrics": { "keys": 1, "secrets": 1, "encrypted": 1 },
        "scene": {
          "visible": ["api", "etcd"],
          "links": ["api-etcd"],
          "flows": [],
          "status": { "api": "ready" },
          "alt": "O API server passa a cifrar antes de gravar."
        }
      },
      {
        "id": "ordem",
        "short": "ordem",
        "chapter": "technique",
        "title": "A ordem dos provedores",
        "body": [
          "A lista de provedores tem ordem. O primeiro cifra; os seguintes só decifram, para permitir rotação.",
          "O provedor <code>identity</code> significa texto puro. Se ele estiver primeiro, nada é cifrado."
        ],
        "changes": ["+ ordem definida"],
        "sources": [
          { "label": "Criptografar dados", "url": "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" }
        ],
        "metrics": { "keys": 2, "secrets": 1, "encrypted": 1 },
        "scene": {
          "visible": ["api", "etcd", "disk"],
          "links": ["api-etcd", "etcd-disk"],
          "flows": [],
          "status": { "disk": "ready" },
          "alt": "O primeiro provedor da lista é o que cifra os novos objetos."
        }
      },
      {
        "id": "existentes",
        "short": "existentes",
        "chapter": "problem",
        "title": "O que já estava lá",
        "body": [
          "Ligar a criptografia não reescreve o que já está no etcd. Objetos antigos continuam em texto até serem gravados de novo.",
          "A operação de reescrita é manual, objeto por objeto, ou um comando de reencrypt no etcd."
        ],
        "changes": ["! objetos antigos em claro"],
        "sources": [
          { "label": "Criptografar dados", "url": "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" }
        ],
        "metrics": { "keys": 1, "secrets": 3, "encrypted": 1 },
        "scene": {
          "visible": ["etcd", "disk"],
          "links": ["etcd-disk"],
          "flows": [],
          "status": { "disk": "new" },
          "alt": "Só os objetos regravados depois da mudança estão cifrados."
        }
      },
      {
        "id": "rotacao",
        "short": "rotacao",
        "chapter": "technique",
        "title": "Trocar a chave",
        "body": [
          "Rotacionar é adicionar a chave nova no topo, manter a antiga para leitura e regravar os objetos.",
          "Sem regravar, a chave antiga nunca pode ser removida, e a rotação não terminou."
        ],
        "changes": ["+ chave rotacionada"],
        "sources": [
          { "label": "Criptografar dados", "url": "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" }
        ],
        "metrics": { "keys": 2, "secrets": 3, "encrypted": 3 },
        "scene": {
          "visible": ["api", "etcd", "disk"],
          "links": ["api-etcd", "etcd-disk"],
          "flows": [{ "link": "api-etcd", "kind": "write", "rate": 0.4 }],
          "status": { "disk": "ready" },
          "alt": "Os objetos são regravados com a chave nova."
        }
      },
      {
        "id": "limites",
        "short": "limites",
        "chapter": "insight",
        "title": "O que ela não cobre",
        "body": [
          "Criptografia em repouso protege o arquivo e o backup do etcd. Não protege contra quem tem permissão de ler o Secret pela API.",
          "Também não protege contra pod de debug no nó, nem contra o processo que recebeu o valor em variável de ambiente."
        ],
        "changes": ["+ limites da cifra"],
        "sources": [
          { "label": "Boas práticas de Secret", "url": "https://kubernetes.io/docs/concepts/security/secrets-good-practices/" }
        ],
        "metrics": { "keys": 1, "secrets": 1, "encrypted": 1 },
        "scene": {
          "visible": ["api", "etcd"],
          "links": ["api-etcd"],
          "flows": [],
          "status": { "api": "ready", "etcd": "ready" },
          "alt": "A cifra cobre o disco, não o acesso pela API."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Sem configuração, o etcd grava Secret em texto. A cifra vem de um arquivo de configuração com provedores em ordem.",
          "Ligar não reescreve o passado: é preciso regravar. E cifra de disco não substitui RBAC."
        ],
        "changes": ["+ cifra em repouso entendida"],
        "sources": [
          { "label": "Criptografar dados", "url": "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" }
        ],
        "metrics": { "keys": 1, "secrets": 1, "encrypted": 1 },
        "scene": {
          "visible": ["api", "etcd", "disk"],
          "links": ["api-etcd", "etcd-disk"],
          "flows": [],
          "status": { "disk": "ready" },
          "alt": "A cena final: API server, etcd e o disco cifrado."
        }
      }
    ]
  },

  "kms": {
    "id": "kms",
    "title": "KMS: a chave fora do cluster",
    "summary": "Como cifrar o etcd sem guardar a chave de criptografia junto dele, e o que acontece quando o provedor não responde.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["keys", "encrypted", "calls"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "plugin", "label": "Plugin KMS", "color": "var(--sand)" },
      { "id": "hsm", "label": "KMS externo", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "O problema que o KMS resolve", "step": 1 },
      { "text": "O que o plugin faz", "step": 2 },
      { "text": "O que acontece quando o KMS cai", "step": 4 },
      { "text": "Por que a chave de dados é separada", "step": 5 }
    ],
    "world": {
      "api": { "type": "node", "x": -5, "y": -3, "label": "API server", "tone": "violet" },
      "plugin": { "type": "ring", "x": -1, "y": 0, "label": "plugin", "tone": "sand" },
      "hsm": { "type": "db", "x": 4, "y": -2, "label": "KMS", "tone": "rust" },
      "etcd": { "type": "db", "x": 3, "y": 3, "label": "etcd", "tone": "sand2" }
    },
    "links": {
      "api-plugin": { "from": "api", "to": "plugin", "label": "chama", "style": "solid" },
      "plugin-hsm": { "from": "plugin", "to": "hsm", "label": "decifra chave", "style": "solid" },
      "api-etcd": { "from": "api", "to": "etcd", "label": "grava", "style": "solid" }
    },
    "steps": [
      {
        "id": "problema",
        "short": "problema",
        "chapter": "setup",
        "title": "A chave ao lado do cofre",
        "body": [
          "Com <code>aescbc</code>, a chave que cifra o etcd fica em um arquivo no nó do control plane. Quem lê o arquivo e o backup tem tudo.",
          "O KMS resolve isso mantendo a chave fora do cluster, em um serviço dedicado."
        ],
        "changes": ["+ chave fora do cluster"],
        "sources": [
          { "label": "Provedor KMS", "url": "https://kubernetes.io/docs/tasks/administer-cluster/kms-provider/" }
        ],
        "metrics": { "keys": 1, "encrypted": 1, "calls": 0 },
        "scene": {
          "visible": ["api", "etcd"],
          "links": ["api-etcd"],
          "flows": [],
          "alt": "O API server cifra o que grava no etcd."
        }
      },
      {
        "id": "plugin",
        "short": "plugin",
        "chapter": "technique",
        "title": "O plugin no meio",
        "body": [
          "O API server não fala com o KMS diretamente: ele chama um plugin, que fala o protocolo do provedor.",
          "O plugin roda como processo ou sidecar no control plane e implementa as chamadas de cifrar e decifrar chave."
        ],
        "changes": ["+ plugin conectado"],
        "sources": [
          { "label": "Provedor KMS", "url": "https://kubernetes.io/docs/tasks/administer-cluster/kms-provider/" }
        ],
        "metrics": { "keys": 1, "encrypted": 1, "calls": 1 },
        "scene": {
          "visible": ["api", "plugin", "hsm"],
          "links": ["api-plugin", "plugin-hsm"],
          "flows": [{ "link": "plugin-hsm", "kind": "request", "rate": 0.4 }],
          "alt": "O plugin traduz a chamada do API server para o provedor."
        }
      },
      {
        "id": "envelope",
        "short": "envelope",
        "chapter": "technique",
        "title": "Cifra de envelope",
        "body": [
          "O API server gera uma chave de dados por objeto, cifra o objeto com ela e pede ao KMS para cifrar essa chave.",
          "O etcd guarda o objeto cifrado e a chave cifrada. Só o KMS consegue abrir a chave, e só com a chave de dados o objeto aparece."
        ],
        "changes": ["+ chave de dados por objeto"],
        "sources": [
          { "label": "Provedor KMS", "url": "https://kubernetes.io/docs/tasks/administer-cluster/kms-provider/" }
        ],
        "metrics": { "keys": 2, "encrypted": 2, "calls": 3 },
        "scene": {
          "visible": ["api", "plugin", "hsm", "etcd"],
          "links": ["api-plugin", "plugin-hsm", "api-etcd"],
          "flows": [],
          "status": { "etcd": "ready" },
          "alt": "O objeto e a chave de dados são cifrados separadamente."
        }
      },
      {
        "id": "cai",
        "short": "cai",
        "chapter": "problem",
        "title": "KMS indisponível",
        "body": [
          "Se o provedor não responde, o API server não consegue decifrar os objetos que dependem dele. Leituras falham.",
          "O cluster pode ficar sem iniciar, porque Secrets de bootstrap também estão cifrados. KMS é dependência crítica de disponibilidade."
        ],
        "changes": ["! leitura bloqueada"],
        "sources": [
          { "label": "Provedor KMS", "url": "https://kubernetes.io/docs/tasks/administer-cluster/kms-provider/" }
        ],
        "metrics": { "keys": 1, "encrypted": 1, "calls": 0 },
        "scene": {
          "visible": ["api", "plugin", "hsm"],
          "links": ["api-plugin", "plugin-hsm"],
          "flows": [],
          "status": { "hsm": "crashed", "api": "crashed" },
          "alt": "Sem o KMS, o API server não abre os objetos cifrados."
        }
      },
      {
        "id": "cache",
        "short": "cache",
        "chapter": "insight",
        "title": "O cache alivia, não resolve",
        "body": [
          "O plugin mantém um cache de chaves de dados decifradas, o que reduz chamadas ao provedor e cobre oscilações curtas.",
          "Cache não cobre indisponibilidade longa. Para dependência crítica, o provedor precisa da mesma disponibilidade do control plane."
        ],
        "changes": ["+ cache de chaves"],
        "sources": [
          { "label": "Provedor KMS", "url": "https://kubernetes.io/docs/tasks/administer-cluster/kms-provider/" }
        ],
        "metrics": { "keys": 2, "encrypted": 2, "calls": 1 },
        "scene": {
          "visible": ["api", "plugin", "hsm"],
          "links": ["api-plugin", "plugin-hsm"],
          "flows": [],
          "status": { "plugin": "ready", "hsm": "ready" },
          "alt": "O plugin guarda chaves decifradas para reduzir idas ao KMS."
        }
      },
      {
        "id": "backup",
        "short": "backup",
        "chapter": "insight",
        "title": "Backup sem a chave não volta",
        "body": [
          "Um backup do etcd cifrado por KMS só é restaurável com acesso ao provedor e à chave correta.",
          "Guardar o backup e perder o KMS é o mesmo que não ter backup. Os dois precisam estar no plano de recuperação."
        ],
        "changes": ["+ dependência do backup"],
        "sources": [
          { "label": "Criptografar dados", "url": "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" }
        ],
        "metrics": { "keys": 1, "encrypted": 2, "calls": 1 },
        "scene": {
          "visible": ["etcd", "hsm"],
          "links": [],
          "flows": [],
          "status": { "etcd": "ready", "hsm": "new" },
          "alt": "O backup do etcd depende da chave que está no KMS."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "KMS tira a chave de criptografia de dentro do cluster. O API server usa cifra de envelope: chave de dados por objeto, cifrada pelo provedor.",
          "Em troca, o provedor vira dependência crítica, inclusive para restaurar backup."
        ],
        "changes": ["+ KMS entendido"],
        "sources": [
          { "label": "Provedor KMS", "url": "https://kubernetes.io/docs/tasks/administer-cluster/kms-provider/" }
        ],
        "metrics": { "keys": 1, "encrypted": 2, "calls": 1 },
        "scene": {
          "visible": ["api", "plugin", "hsm", "etcd"],
          "links": ["api-plugin", "plugin-hsm", "api-etcd"],
          "flows": [],
          "status": { "etcd": "ready" },
          "alt": "A cena final: API server, plugin, KMS e o etcd."
        }
      }
    ]
  }
});
