window.LESSONS = Object.assign(window.LESSONS || {}, {
  "authentication": {
    "id": "authentication",
    "title": "Autenticação: quem é você",
    "summary": "Toda requisição chega com uma identidade ou com nenhuma. O que o API server aceita como prova e o que ele devolve depois.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["identities", "requests", "denied"],
    "legend": [
      { "id": "user", "label": "Cliente", "color": "var(--sand)" },
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "idp", "label": "Provedor", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Por que autenticar vem antes de autorizar", "step": 1 },
      { "text": "As formas de provar identidade", "step": 2 },
      { "text": "O que acontece sem credencial", "step": 5 },
      { "text": "O que a autenticação devolve", "step": 6 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 2, "label": "cliente", "tone": "sand" },
      "api": { "type": "node", "x": -1, "y": -2, "label": "API server", "tone": "violet" },
      "idp": { "type": "ring", "x": 3, "y": -4, "label": "provedor OIDC", "tone": "green" },
      "token": { "type": "db", "x": 4, "y": 3, "label": "token", "tone": "sand2" }
    },
    "links": {
      "user-api": { "from": "user", "to": "api", "label": "credencial", "style": "solid" },
      "api-idp": { "from": "api", "to": "idp", "label": "valida", "style": "solid" },
      "idp-token": { "from": "idp", "to": "token", "label": "emite", "style": "solid" }
    },
    "steps": [
      {
        "id": "porta",
        "short": "porta",
        "chapter": "setup",
        "title": "A primeira pergunta",
        "body": [
          "Antes de olhar permissão, o API server precisa saber com quem está falando. Sem identidade, não existe autorização possível.",
          "Toda requisição, de <code>kubectl</code> ou de um Pod, chega com uma credencial ou chega anônima."
        ],
        "changes": ["+ credencial na requisição"],
        "sources": [
          { "label": "Autenticação", "url": "https://kubernetes.io/docs/reference/access-authn-authz/authentication/" }
        ],
        "metrics": { "identities": 1, "requests": 1, "denied": 0 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "alt": "O cliente envia a credencial junto com a requisição."
        }
      },
      {
        "id": "tipos",
        "short": "tipos",
        "chapter": "technique",
        "title": "Como provar quem você é",
        "body": [
          "Certificado de cliente, token estático, token de service account, OIDC e webhook de autenticação. Cada um vira um método de autenticação do API server.",
          "O cluster pode ter vários ligados ao mesmo tempo. Ele tenta cada um até um reconhecer a credencial."
        ],
        "changes": ["+ métodos disponíveis"],
        "sources": [
          { "label": "Autenticação", "url": "https://kubernetes.io/docs/reference/access-authn-authz/authentication/" }
        ],
        "metrics": { "identities": 1, "requests": 1, "denied": 0 },
        "scene": {
          "visible": ["user", "api", "idp"],
          "links": ["user-api", "api-idp"],
          "flows": [],
          "alt": "O API server consulta um provedor externo para validar o token."
        }
      },
      {
        "id": "certificado",
        "short": "certificado",
        "chapter": "technique",
        "title": "Certificado: o mais comum no cluster",
        "body": [
          "O certificado de cliente carrega o nome no campo <code>CN</code> e os grupos em <code>O</code>. É o que o kubeadm gera para os componentes.",
          "Não há revogação simples: certificado emitido vale até expirar. Por isso a rotação é parte da operação."
        ],
        "changes": ["+ identidade por certificado"],
        "sources": [
          { "label": "Autenticação", "url": "https://kubernetes.io/docs/reference/access-authn-authz/authentication/" }
        ],
        "metrics": { "identities": 1, "requests": 1, "denied": 0 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "status": { "api": "ready" },
          "alt": "O certificado identifica o cliente pelo nome e pelos grupos."
        }
      },
      {
        "id": "token",
        "short": "token",
        "chapter": "technique",
        "title": "Token e OIDC",
        "body": [
          "Com OIDC, o API server não guarda usuário nenhum: ele valida a assinatura do token contra o provedor e lê as claims.",
          "É o caminho para reaproveitar o login corporativo sem criar conta no cluster para cada pessoa."
        ],
        "changes": ["+ token emitido por provedor"],
        "sources": [
          { "label": "Autenticação", "url": "https://kubernetes.io/docs/reference/access-authn-authz/authentication/" }
        ],
        "metrics": { "identities": 2, "requests": 2, "denied": 0 },
        "scene": {
          "visible": ["user", "api", "idp", "token"],
          "links": ["user-api", "api-idp", "idp-token"],
          "flows": [{ "link": "idp-token", "kind": "write", "rate": 0.4 }],
          "status": { "token": "ready" },
          "alt": "O provedor emite o token que o cliente apresenta ao API server."
        }
      },
      {
        "id": "anonimo",
        "short": "anonimo",
        "chapter": "problem",
        "title": "Sem credencial, 401",
        "body": [
          "Requisição sem credencial reconhecida recebe <code>401 Unauthorized</code>. O usuário aparece como <code>system:anonymous</code> e o grupo como <code>system:unauthenticated</code>.",
          "Isso é diferente de 403: 401 é não sei quem você é, 403 é sei e não deixo."
        ],
        "changes": ["! requisição anônima"],
        "sources": [
          { "label": "Autenticação", "url": "https://kubernetes.io/docs/reference/access-authn-authz/authentication/" }
        ],
        "metrics": { "identities": 0, "requests": 1, "denied": 1 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "status": { "user": "crashed" },
          "alt": "Sem credencial válida a requisição é recusada na porta."
        }
      },
      {
        "id": "devolve",
        "short": "devolve",
        "chapter": "insight",
        "title": "O que sobra depois",
        "body": [
          "Autenticação produz três coisas: usuário, grupos e informações extras. Só isso chega à autorização.",
          "Não existe objeto de usuário no cluster. Você não cria, lista ou apaga usuários: eles vêm da credencial."
        ],
        "changes": ["+ identidade resolvida"],
        "sources": [
          { "label": "Autenticação", "url": "https://kubernetes.io/docs/reference/access-authn-authz/authentication/" }
        ],
        "metrics": { "identities": 1, "requests": 1, "denied": 0 },
        "scene": {
          "visible": ["user", "api", "idp"],
          "links": ["user-api", "api-idp"],
          "flows": [],
          "status": { "api": "ready" },
          "alt": "O API server resolve usuário e grupos antes de olhar permissões."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Autenticação responde quem é você e vem antes de qualquer permissão. Certificado, token e OIDC são os caminhos comuns.",
          "401 é identidade não reconhecida; 403 é permissão negada. Usuário não é objeto do cluster."
        ],
        "changes": ["+ autenticação entendida"],
        "sources": [
          { "label": "Autenticação", "url": "https://kubernetes.io/docs/reference/access-authn-authz/authentication/" }
        ],
        "metrics": { "identities": 1, "requests": 1, "denied": 0 },
        "scene": {
          "visible": ["user", "api", "idp", "token"],
          "links": ["user-api", "api-idp", "idp-token"],
          "flows": [],
          "status": { "api": "ready", "token": "ready" },
          "alt": "A cena final: cliente, API server e o provedor que valida a identidade."
        }
      }
    ]
  },

  "rbac": {
    "id": "rbac",
    "title": "RBAC: quem pode o quê",
    "summary": "Role, ClusterRole, binding e o verbo: como o cluster decide se aquele usuário pode listar aquele recurso naquele namespace.",
    "minutes": 9,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["roles", "bindings", "verbs"],
    "legend": [
      { "id": "user", "label": "Sujeito", "color": "var(--sand)" },
      { "id": "role", "label": "Role", "color": "var(--green)" },
      { "id": "binding", "label": "Binding", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "A diferença entre autenticar e autorizar", "step": 1 },
      { "text": "O que uma regra declara", "step": 2 },
      { "text": "Role contra ClusterRole", "step": 4 },
      { "text": "O que é excesso de permissão", "step": 7 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 3, "label": "ana", "tone": "sand" },
      "binding": { "type": "ring", "x": -2, "y": 0, "label": "RoleBinding", "tone": "violet" },
      "role": { "type": "node", "x": 3, "y": -3, "label": "Role", "tone": "green" },
      "api": { "type": "node", "x": 5, "y": 3, "label": "recurso", "tone": "sand2" }
    },
    "links": {
      "user-api": { "from": "user", "to": "api", "label": "requisição", "style": "dashed" },
      "user-binding": { "from": "user", "to": "binding", "label": "sujeito", "style": "solid" },
      "binding-role": { "from": "binding", "to": "role", "label": "concede", "style": "solid" },
      "role-api": { "from": "role", "to": "api", "label": "verbos", "style": "solid" }
    },
    "steps": [
      {
        "id": "dois-passos",
        "short": "dois-passos",
        "chapter": "setup",
        "title": "Saber quem é não basta",
        "body": [
          "Depois de autenticar, o API server consulta a autorização para cada requisição. Saber que é a Ana não diz o que a Ana pode fazer.",
          "RBAC é o modo padrão e o mais usado. Ele responde sim ou não, sem meio termo."
        ],
        "changes": ["+ autorização consultada"],
        "sources": [
          { "label": "Autorização", "url": "https://kubernetes.io/docs/reference/access-authn-authz/authorization/" }
        ],
        "metrics": { "roles": 0, "bindings": 0, "verbs": 0 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "alt": "A requisição chega identificada e precisa ser autorizada."
        }
      },
      {
        "id": "regra",
        "short": "regra",
        "chapter": "technique",
        "title": "A regra tem três eixos",
        "body": [
          "Uma regra declara <code>apiGroups</code>, <code>resources</code> e <code>verbs</code>. Verbo é ação: <code>get</code>, <code>list</code>, <code>watch</code>, <code>create</code>, <code>update</code>, <code>delete</code>.",
          "Ela não diz quem: diz o que. Quem recebe é papel do binding."
        ],
        "changes": ["+ regra definida"],
        "sources": [
          { "label": "RBAC", "url": "https://kubernetes.io/docs/reference/access-authn-authz/rbac/" }
        ],
        "metrics": { "roles": 1, "bindings": 0, "verbs": 3 },
        "scene": {
          "visible": ["role", "api"],
          "links": ["role-api"],
          "flows": [],
          "status": { "role": "ready" },
          "alt": "A regra lista grupos de API, recursos e verbos permitidos."
        }
      },
      {
        "id": "binding",
        "short": "binding",
        "chapter": "technique",
        "title": "O binding liga os dois",
        "body": [
          "O <code>RoleBinding</code> tem uma lista de sujeitos: <code>User</code>, <code>Group</code> ou <code>ServiceAccount</code>. E uma referência a uma Role.",
          "Sem binding, a regra existe e não vale para ninguém. É o erro mais comum de quem está começando."
        ],
        "changes": ["+ sujeito vinculado"],
        "sources": [
          { "label": "RBAC", "url": "https://kubernetes.io/docs/reference/access-authn-authz/rbac/" }
        ],
        "metrics": { "roles": 1, "bindings": 1, "verbs": 3 },
        "scene": {
          "visible": ["user", "binding", "role"],
          "links": ["user-binding", "binding-role"],
          "flows": [],
          "status": { "binding": "ready" },
          "alt": "O binding concede a Role ao sujeito."
        }
      },
      {
        "id": "escopo",
        "short": "escopo",
        "chapter": "technique",
        "title": "Namespaced e global",
        "body": [
          "Role e RoleBinding vivem em um namespace. ClusterRole e ClusterRoleBinding valem em todos.",
          "Um RoleBinding também pode apontar para uma ClusterRole: a permissão é global, mas o efeito fica só naquele namespace."
        ],
        "changes": ["+ escopo escolhido"],
        "sources": [
          { "label": "RBAC", "url": "https://kubernetes.io/docs/reference/access-authn-authz/rbac/" }
        ],
        "metrics": { "roles": 2, "bindings": 1, "verbs": 3 },
        "scene": {
          "visible": ["binding", "role", "api"],
          "links": ["binding-role", "role-api"],
          "flows": [],
          "status": { "binding": "ready", "role": "ready" },
          "alt": "O mesmo binding vale dentro de um namespace ou em todo o cluster."
        }
      },
      {
        "id": "negado",
        "short": "negado",
        "chapter": "problem",
        "title": "403 sem explicação",
        "body": [
          "Sem permissão, a resposta é <code>403 Forbidden</code> com a mensagem <code>cannot list resource</code>. O erro não diz qual binding falta.",
          "O caminho é <code>kubectl auth can-i --as</code> e <code>kubectl auth can-i --list</code> para ver o que aquele sujeito realmente pode."
        ],
        "changes": ["! permissão ausente"],
        "sources": [
          { "label": "RBAC", "url": "https://kubernetes.io/docs/reference/access-authn-authz/rbac/" }
        ],
        "metrics": { "roles": 1, "bindings": 0, "verbs": 0 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "status": { "user": "crashed" },
          "alt": "Sem binding o sujeito recebe 403 ao tentar ler o recurso."
        }
      },
      {
        "id": "menor",
        "short": "menor",
        "chapter": "technique",
        "title": "Menor privilégio na prática",
        "body": [
          "Conceda verbos específicos e, quando precisar, restrinja por <code>resourceNames</code>. <code>get</code> em um ConfigMap não é <code>list</code> em todos.",
          "Também vale separar leitura de escrita: quem só consulta não precisa de <code>patch</code>."
        ],
        "changes": ["+ permissão mínima"],
        "sources": [
          { "label": "Boas práticas de RBAC", "url": "https://kubernetes.io/docs/concepts/security/rbac-good-practices/" }
        ],
        "metrics": { "roles": 1, "bindings": 1, "verbs": 2 },
        "scene": {
          "visible": ["user", "binding", "role"],
          "links": ["user-binding", "binding-role"],
          "flows": [],
          "status": { "user": "ready", "role": "ready" },
          "alt": "O sujeito recebe apenas os verbos de que precisa."
        }
      },
      {
        "id": "armadilha",
        "short": "armadilha",
        "chapter": "problem",
        "title": "cluster-admin para o app",
        "body": [
          "Dar <code>cluster-admin</code> à service account de uma aplicação resolve o sintoma e cria um caminho de escalada: o Pod comprometido passa a controlar o cluster.",
          "O sintoma clássico é um app que lista Secrets sem precisar. Ele só precisa porque alguém concedeu tudo."
        ],
        "changes": ["! permissão excessiva"],
        "sources": [
          { "label": "Boas práticas de RBAC", "url": "https://kubernetes.io/docs/concepts/security/rbac-good-practices/" }
        ],
        "metrics": { "roles": 1, "bindings": 1, "verbs": 8 },
        "scene": {
          "visible": ["user", "binding", "role", "api"],
          "links": ["user-binding", "binding-role", "role-api"],
          "flows": [],
          "status": { "role": "crashed" },
          "alt": "O binding concede tudo e a aplicação herda o cluster inteiro."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "RBAC separa a regra (Role) do sujeito (RoleBinding). A regra declara grupo de API, recurso e verbo.",
          "Escopo muda com ClusterRole. Sem binding nada acontece, e com binding amplo o problema deixa de ser permissão e vira superfície de ataque."
        ],
        "changes": ["+ RBAC entendido"],
        "sources": [
          { "label": "RBAC", "url": "https://kubernetes.io/docs/reference/access-authn-authz/rbac/" }
        ],
        "metrics": { "roles": 1, "bindings": 1, "verbs": 3 },
        "scene": {
          "visible": ["user", "binding", "role", "api"],
          "links": ["user-binding", "binding-role", "role-api"],
          "flows": [],
          "status": { "role": "ready" },
          "alt": "A cena final: sujeito, binding, regra e o recurso permitido."
        }
      }
    ]
  },

  "serviceaccounts": {
    "id": "serviceaccounts",
    "title": "ServiceAccount: a identidade do Pod",
    "summary": "Todo Pod roda com uma identidade própria, recebe um token e pode chamar a API. O que isso abre e como fechar.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["accounts", "tokens", "pods"],
    "legend": [
      { "id": "sa", "label": "ServiceAccount", "color": "var(--sand)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "api", "label": "API server", "color": "var(--violet)" }
    ],
    "goals": [
      { "text": "Por que o Pod precisa de identidade", "step": 1 },
      { "text": "O que a conta default significa", "step": 2 },
      { "text": "Como o token é entregue", "step": 3 },
      { "text": "Como desligar o que não é usado", "step": 6 }
    ],
    "world": {
      "sa": { "type": "node", "x": -4, "y": -3, "label": "ServiceAccount", "tone": "sand" },
      "pod": { "type": "pod", "x": 0, "y": 2, "label": "app", "tone": "green" },
      "token": { "type": "db", "x": 4, "y": -2, "label": "token", "tone": "violet" },
      "api": { "type": "node", "x": 5, "y": 4, "label": "API server", "tone": "sand2" }
    },
    "links": {
      "sa-pod": { "from": "sa", "to": "pod", "label": "identidade", "style": "solid" },
      "sa-token": { "from": "sa", "to": "token", "label": "projeta", "style": "solid" },
      "pod-api": { "from": "pod", "to": "api", "label": "chama", "style": "dashed" },
      "token-api": { "from": "token", "to": "api", "label": "bearer", "style": "solid" }
    },
    "steps": [
      {
        "id": "identidade",
        "short": "identidade",
        "chapter": "setup",
        "title": "O Pod também é um sujeito",
        "body": [
          "Aplicação que lista Pods, lê ConfigMap ou fala com o API server precisa de identidade. No Kubernetes, essa identidade é a ServiceAccount.",
          "Todo Pod roda com uma. Se você não escolhe, ele usa a <code>default</code> do namespace."
        ],
        "changes": ["+ ServiceAccount associada"],
        "sources": [
          { "label": "ServiceAccounts", "url": "https://kubernetes.io/docs/concepts/security/service-accounts/" }
        ],
        "metrics": { "accounts": 1, "tokens": 0, "pods": 1 },
        "scene": {
          "visible": ["sa", "pod"],
          "links": ["sa-pod"],
          "flows": [],
          "alt": "O Pod recebe a identidade da ServiceAccount do namespace."
        }
      },
      {
        "id": "default",
        "short": "default",
        "chapter": "technique",
        "title": "A conta default",
        "body": [
          "Cada namespace nasce com uma ServiceAccount chamada <code>default</code>. Ela costuma não ter permissão nenhuma além do que os grupos automáticos dão.",
          "Usar a default em tudo significa que qualquer Pod do namespace tem a mesma identidade. Não dá para distinguir app de app."
        ],
        "changes": ["+ conta default usada"],
        "sources": [
          { "label": "ServiceAccounts", "url": "https://kubernetes.io/docs/concepts/security/service-accounts/" }
        ],
        "metrics": { "accounts": 1, "tokens": 1, "pods": 1 },
        "scene": {
          "visible": ["sa", "pod", "token"],
          "links": ["sa-pod", "sa-token"],
          "flows": [],
          "status": { "token": "new" },
          "alt": "A conta default projeta um token para todos os Pods do namespace."
        }
      },
      {
        "id": "token",
        "short": "token",
        "chapter": "technique",
        "title": "O token é projetado",
        "body": [
          "O kubelet monta um token com audiência, expiração e vínculo com o Pod. Ele é renovado sozinho enquanto o Pod vive.",
          "O token fica em um volume e aparece em <code>/var/run/secrets/kubernetes.io/serviceaccount</code>."
        ],
        "changes": ["+ token projetado"],
        "sources": [
          { "label": "Configurar ServiceAccount", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/" }
        ],
        "metrics": { "accounts": 1, "tokens": 1, "pods": 1 },
        "scene": {
          "visible": ["sa", "pod", "token"],
          "links": ["sa-pod", "sa-token"],
          "flows": [{ "link": "sa-token", "kind": "write", "rate": 0.4 }],
          "status": { "token": "ready" },
          "alt": "O token é montado no Pod com prazo de validade."
        }
      },
      {
        "id": "chama",
        "short": "chama",
        "chapter": "technique",
        "title": "A chamada à API",
        "body": [
          "O cliente dentro do Pod lê o token e o envia no cabeçalho <code>Authorization</code>. O API server autentica como <code>system:serviceaccount:namespace:nome</code>.",
          "Daí em diante é RBAC normal: a conta precisa de binding para fazer qualquer coisa."
        ],
        "changes": ["+ chamada autenticada"],
        "sources": [
          { "label": "ServiceAccounts", "url": "https://kubernetes.io/docs/concepts/security/service-accounts/" }
        ],
        "metrics": { "accounts": 1, "tokens": 1, "pods": 1 },
        "scene": {
          "visible": ["pod", "token", "api"],
          "links": ["pod-api", "token-api"],
          "flows": [],
          "status": { "api": "ready" },
          "alt": "O Pod apresenta o token ao API server."
        }
      },
      {
        "id": "sem-permissao",
        "short": "sem-permissao",
        "chapter": "problem",
        "title": "Token válido, permissão nenhuma",
        "body": [
          "A conta existe e o token é válido, mas sem binding a resposta é <code>403</code>. Autenticar não é autorizar.",
          "O outro extremo é pior: dar <code>cluster-admin</code> para a conta da aplicação e transformar um Pod comprometido em controle do cluster."
        ],
        "changes": ["! permissão desalinhada"],
        "sources": [
          { "label": "Boas práticas de RBAC", "url": "https://kubernetes.io/docs/concepts/security/rbac-good-practices/" }
        ],
        "metrics": { "accounts": 1, "tokens": 1, "pods": 1 },
        "scene": {
          "visible": ["sa", "pod", "api"],
          "links": ["sa-pod", "pod-api"],
          "flows": [],
          "status": { "pod": "crashed" },
          "alt": "O Pod tem identidade, mas a chamada é negada."
        }
      },
      {
        "id": "desligar",
        "short": "desligar",
        "chapter": "solution",
        "title": "Desligar o que não é usado",
        "body": [
          "<code>automountServiceAccountToken: false</code> no Pod, ou na ServiceAccount, evita montar o token em quem não chama a API.",
          "Aplicação que não fala com o API server não precisa de credencial nenhuma. Menos token montado é menos caminho de escalada."
        ],
        "changes": ["+ token desmontado"],
        "sources": [
          { "label": "Configurar ServiceAccount", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/configure-service-account/" }
        ],
        "metrics": { "accounts": 1, "tokens": 0, "pods": 1 },
        "scene": {
          "visible": ["sa", "pod"],
          "links": ["sa-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O Pod mantém a identidade, mas sem token montado."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "ServiceAccount é a identidade do Pod. O token é projetado, expira e é renovado, e a autorização continua sendo RBAC.",
          "Crie uma conta por aplicação, não use a default em tudo e desligue o automount quando não há chamada à API."
        ],
        "changes": ["+ ServiceAccount entendida"],
        "sources": [
          { "label": "ServiceAccounts", "url": "https://kubernetes.io/docs/concepts/security/service-accounts/" }
        ],
        "metrics": { "accounts": 1, "tokens": 1, "pods": 1 },
        "scene": {
          "visible": ["sa", "pod", "token", "api"],
          "links": ["sa-pod", "sa-token", "pod-api", "token-api"],
          "flows": [],
          "status": { "token": "ready", "api": "ready" },
          "alt": "A cena final: conta, token, Pod e a chamada autorizada."
        }
      }
    ]
  },

  "admission": {
    "id": "admission",
    "title": "Admissão: o que entra no cluster",
    "summary": "Depois da autorização e antes do etcd, uma cadeia de plugins pode alterar ou recusar o objeto. É ali que a política mora.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["webhooks", "plugins", "rejected"],
    "legend": [
      { "id": "api", "label": "API server", "color": "var(--violet)" },
      { "id": "mut", "label": "Mutating", "color": "var(--sand)" },
      { "id": "val", "label": "Validating", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "A ordem da cadeia", "step": 1 },
      { "text": "Mutar contra validar", "step": 2 },
      { "text": "O que quebra quando o webhook cai", "step": 5 },
      { "text": "Onde o erro aparece", "step": 6 }
    ],
    "world": {
      "user": { "type": "user", "x": -7, "y": 3, "label": "kubectl", "tone": "sand" },
      "api": { "type": "node", "x": -2, "y": -2, "label": "API server", "tone": "violet" },
      "mut": { "type": "ring", "x": 2, "y": -4, "label": "mutating", "tone": "sand" },
      "val": { "type": "ring", "x": 4, "y": 0, "label": "validating", "tone": "rust" },
      "etcd": { "type": "db", "x": 3, "y": 4, "label": "etcd", "tone": "green" }
    },
    "links": {
      "user-api": { "from": "user", "to": "api", "label": "envia", "style": "solid" },
      "api-mut": { "from": "api", "to": "mut", "label": "muta", "style": "solid" },
      "api-val": { "from": "api", "to": "val", "label": "valida", "style": "solid" },
      "mut-val": { "from": "mut", "to": "val", "label": "depois", "style": "dashed" },
      "val-etcd": { "from": "val", "to": "etcd", "label": "grava", "style": "solid" }
    },
    "steps": [
      {
        "id": "cadeia",
        "short": "cadeia",
        "chapter": "setup",
        "title": "A ordem da porta",
        "body": [
          "Autenticação, autorização, admissão, gravação. A admissão é a última chance de recusar ou corrigir o objeto antes do etcd.",
          "Ela roda para criação, atualização e, em alguns casos, leitura e remoção. Não é só validação de schema."
        ],
        "changes": ["+ admissão no caminho"],
        "sources": [
          { "label": "Admission controllers", "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" }
        ],
        "metrics": { "webhooks": 0, "plugins": 0, "rejected": 0 },
        "scene": {
          "visible": ["user", "api"],
          "links": ["user-api"],
          "flows": [],
          "alt": "A requisição entra pelo API server antes de chegar ao etcd."
        }
      },
      {
        "id": "mutar",
        "short": "mutar",
        "chapter": "technique",
        "title": "Mutar é corrigir",
        "body": [
          "O plugin mutante pode alterar o objeto: preencher default, adicionar toleration, injetar sidecar, colocar label.",
          "É o que faz o sidecar do service mesh aparecer sem estar no manifesto e o que aplica limites padrão."
        ],
        "changes": ["+ objeto alterado"],
        "sources": [
          { "label": "Admission controllers", "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" }
        ],
        "metrics": { "webhooks": 1, "plugins": 1, "rejected": 0 },
        "scene": {
          "visible": ["api", "mut"],
          "links": ["api-mut"],
          "flows": [{ "link": "api-mut", "kind": "write", "rate": 0.4 }],
          "status": { "mut": "ready" },
          "alt": "O plugin mutante altera o objeto antes de seguir."
        }
      },
      {
        "id": "validar",
        "short": "validar",
        "chapter": "technique",
        "title": "Validar é decidir",
        "body": [
          "O plugin validador só aceita ou recusa. Ele nunca altera o objeto, e por isso roda depois dos mutantes.",
          "É aqui que entram política de imagem, exigência de label e limite de recurso obrigatório."
        ],
        "changes": ["+ política aplicada"],
        "sources": [
          { "label": "Admission controllers", "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" }
        ],
        "metrics": { "webhooks": 2, "plugins": 2, "rejected": 0 },
        "scene": {
          "visible": ["api", "mut", "val"],
          "links": ["api-mut", "api-val", "mut-val"],
          "flows": [],
          "status": { "val": "ready" },
          "alt": "Depois da mutação, o validador decide se o objeto passa."
        }
      },
      {
        "id": "plugins",
        "short": "plugins",
        "chapter": "technique",
        "title": "Os que já vêm ligados",
        "body": [
          "<code>LimitRanger</code>, <code>ResourceQuota</code>, <code>PodSecurity</code> e <code>ServiceAccount</code> são plugins do próprio API server, sem webhook.",
          "Eles já aplicam política no cluster padrão. Não é preciso instalar nada para ter quota e admissão de segurança de Pod."
        ],
        "changes": ["+ plugins nativos"],
        "sources": [
          { "label": "Admission controllers", "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" }
        ],
        "metrics": { "webhooks": 0, "plugins": 4, "rejected": 0 },
        "scene": {
          "visible": ["api", "val", "etcd"],
          "links": ["api-val", "val-etcd"],
          "flows": [],
          "status": { "etcd": "ready" },
          "alt": "Os plugins internos validam e só então o objeto é gravado."
        }
      },
      {
        "id": "webhook-cai",
        "short": "webhook-cai",
        "chapter": "problem",
        "title": "Webhook indisponível",
        "body": [
          "Com <code>failurePolicy: Fail</code>, se o webhook não responde, a criação falha. Com <code>Ignore</code>, o objeto passa sem a verificação.",
          "Webhook de validação é dependência de disponibilidade: ele no caminho de todo <code>apply</code> do cluster."
        ],
        "changes": ["! admissão bloqueada"],
        "sources": [
          { "label": "Admission controllers", "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" }
        ],
        "metrics": { "webhooks": 1, "plugins": 0, "rejected": 1 },
        "scene": {
          "visible": ["api", "val"],
          "links": ["api-val"],
          "flows": [],
          "status": { "val": "crashed", "api": "new" },
          "alt": "O webhook fora do ar impede a criação do objeto."
        }
      },
      {
        "id": "erro",
        "short": "erro",
        "chapter": "insight",
        "title": "O erro aparece no apply",
        "body": [
          "Recusa de admissão aparece na resposta do <code>kubectl apply</code>, com o nome do plugin ou do webhook. O Pod nem chega a existir.",
          "Por isso procurar o Pod com <code>kubectl get pods</code> não mostra nada: ele nunca foi criado."
        ],
        "changes": ["+ erro localizado"],
        "sources": [
          { "label": "Admission controllers", "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" }
        ],
        "metrics": { "webhooks": 1, "plugins": 1, "rejected": 1 },
        "scene": {
          "visible": ["user", "api", "val"],
          "links": ["user-api", "api-val"],
          "flows": [],
          "status": { "user": "crashed", "val": "ready" },
          "alt": "O cliente recebe a recusa diretamente na resposta."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Admissão roda depois da autorização e antes do etcd. Mutantes alteram, validadores decidem.",
          "Plugins nativos cobrem quota e segurança de Pod. Webhooks externos ampliam a política e viram dependência de disponibilidade."
        ],
        "changes": ["+ admissão entendida"],
        "sources": [
          { "label": "Admission controllers", "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" }
        ],
        "metrics": { "webhooks": 1, "plugins": 2, "rejected": 0 },
        "scene": {
          "visible": ["user", "api", "mut", "val", "etcd"],
          "links": ["user-api", "api-mut", "api-val", "mut-val", "val-etcd"],
          "flows": [],
          "status": { "etcd": "ready" },
          "alt": "A cena final: a cadeia completa até a gravação."
        }
      }
    ]
  },

  "pod-security": {
    "id": "pod-security",
    "title": "Pod Security: três níveis de exigência",
    "summary": "Privileged, baseline e restricted: o que cada nível proíbe e como aplicar sem quebrar o cluster inteiro.",
    "minutes": 8,
    "level": "intermediate",
    "version": "v1.37.4",
    "metrics": ["levels", "violations", "namespaces"],
    "legend": [
      { "id": "ns", "label": "Namespace", "color": "var(--sand)" },
      { "id": "psa", "label": "PSA", "color": "var(--rust)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "O que cada nível permite", "step": 1 },
      { "text": "O que o restricted exige", "step": 3 },
      { "text": "Como aplicar sem quebrar tudo", "step": 4 },
      { "text": "Como ler a recusa", "step": 5 }
    ],
    "world": {
      "ns": { "type": "node", "x": -5, "y": -2, "label": "namespace", "tone": "sand" },
      "psa": { "type": "ring", "x": 0, "y": -4, "label": "PSA", "tone": "rust" },
      "api": { "type": "node", "x": 4, "y": -2, "label": "API server", "tone": "violet" },
      "pod": { "type": "pod", "x": 0, "y": 3, "label": "app", "tone": "green" }
    },
    "links": {
      "ns-pod": { "from": "ns", "to": "pod", "label": "contém", "style": "solid" },
      "api-psa": { "from": "api", "to": "psa", "label": "consulta", "style": "solid" },
      "psa-pod": { "from": "psa", "to": "pod", "label": "avalia", "style": "solid" }
    },
    "steps": [
      {
        "id": "niveis",
        "short": "niveis",
        "chapter": "setup",
        "title": "Três degraus",
        "body": [
          "<code>privileged</code> não restringe nada. <code>baseline</code> impede o pior. <code>restricted</code> aplica as boas práticas de endurecimento.",
          "O nível é declarado no namespace, não no Pod. Quem cria Pod é avaliado contra o nível do namespace onde ele vai nascer."
        ],
        "changes": ["+ nível escolhido"],
        "sources": [
          { "label": "Padrões de segurança de Pod", "url": "https://kubernetes.io/docs/concepts/security/pod-security-standards/" }
        ],
        "metrics": { "levels": 3, "violations": 0, "namespaces": 1 },
        "scene": {
          "visible": ["ns", "pod"],
          "links": ["ns-pod"],
          "flows": [],
          "alt": "O namespace define o nível e o Pod é avaliado contra ele."
        }
      },
      {
        "id": "baseline",
        "short": "baseline",
        "chapter": "technique",
        "title": "O que o baseline barra",
        "body": [
          "<code>hostNetwork</code>, <code>hostPID</code>, <code>hostPath</code>, contêiner privilegiado, adição de capabilities além do padrão e elevação de privilégio.",
          "É o mínimo para um Pod não conseguir tocar o nó diretamente. Quase tudo que é comum em app passa."
        ],
        "changes": ["+ baseline aplicado"],
        "sources": [
          { "label": "Padrões de segurança de Pod", "url": "https://kubernetes.io/docs/concepts/security/pod-security-standards/" }
        ],
        "metrics": { "levels": 1, "violations": 0, "namespaces": 1 },
        "scene": {
          "visible": ["api", "psa", "pod"],
          "links": ["api-psa", "psa-pod"],
          "flows": [],
          "status": { "psa": "ready" },
          "alt": "O PSA avalia o Pod e barra acesso direto ao nó."
        }
      },
      {
        "id": "restricted",
        "short": "restricted",
        "chapter": "technique",
        "title": "O que o restricted exige",
        "body": [
          "Exige <code>runAsNonRoot</code>, <code>seccompProfile</code> definido, <code>allowPrivilegeEscalation: false</code>, capabilities caindo para <code>ALL</code> e volume apenas dos tipos permitidos.",
          "É o nível para aplicação nova. Aplicação legada raramente passa sem mudança de imagem ou de manifesto."
        ],
        "changes": ["+ restricted exigido"],
        "sources": [
          { "label": "Padrões de segurança de Pod", "url": "https://kubernetes.io/docs/concepts/security/pod-security-standards/" }
        ],
        "metrics": { "levels": 1, "violations": 1, "namespaces": 1 },
        "scene": {
          "visible": ["ns", "psa", "pod"],
          "links": ["ns-pod", "psa-pod"],
          "flows": [],
          "status": { "psa": "ready", "pod": "new" },
          "alt": "O Pod precisa cumprir todas as exigências do restricted."
        }
      },
      {
        "id": "aplicar",
        "short": "aplicar",
        "chapter": "technique",
        "title": "Enforce, audit e warn",
        "body": [
          "São três modos independentes por nível: <code>enforce</code> bloqueia, <code>audit</code> registra em evento de auditoria e <code>warn</code> devolve aviso ao cliente.",
          "O caminho seguro é ligar <code>warn</code> e <code>audit</code> primeiro, ver o que quebra, e só depois virar <code>enforce</code>."
        ],
        "changes": ["+ modo configurado"],
        "sources": [
          { "label": "Pod Security Admission", "url": "https://kubernetes.io/docs/concepts/security/pod-security-admission/" }
        ],
        "metrics": { "levels": 2, "violations": 0, "namespaces": 1 },
        "scene": {
          "visible": ["ns", "api", "psa"],
          "links": ["api-psa"],
          "flows": [],
          "status": { "ns": "ready" },
          "alt": "O namespace declara modo e nível em rótulos."
        }
      },
      {
        "id": "violacao",
        "short": "violacao",
        "chapter": "problem",
        "title": "A recusa nomeia o campo",
        "body": [
          "A mensagem traz <code>violates PodSecurity</code> e o campo exato, como <code>allowPrivilegeEscalation != false</code>.",
          "O Pod é rejeitado na criação: não existe Pod em <code>Pending</code>, o <code>apply</code> falha."
        ],
        "changes": ["! Pod rejeitado"],
        "sources": [
          { "label": "Pod Security Admission", "url": "https://kubernetes.io/docs/concepts/security/pod-security-admission/" }
        ],
        "metrics": { "levels": 1, "violations": 2, "namespaces": 1 },
        "scene": {
          "visible": ["psa", "pod", "ns"],
          "links": ["psa-pod", "ns-pod"],
          "flows": [],
          "status": { "pod": "crashed" },
          "alt": "O Pod viola o nível e é recusado antes de existir."
        }
      },
      {
        "id": "migrar",
        "short": "migrar",
        "chapter": "solution",
        "title": "Migrar sem parar o time",
        "body": [
          "Comece com <code>warn</code> no nível desejado, corrija os manifestos que aparecem no aviso, depois ligue <code>enforce</code>.",
          "Namespaces de sistema precisam de exceção: <code>privileged</code> ou isenção por usuário, senão o CNI e o CSI param de subir."
        ],
        "changes": ["+ migração gradual"],
        "sources": [
          { "label": "Pod Security Admission", "url": "https://kubernetes.io/docs/concepts/security/pod-security-admission/" }
        ],
        "metrics": { "levels": 2, "violations": 0, "namespaces": 3 },
        "scene": {
          "visible": ["ns", "psa", "pod"],
          "links": ["ns-pod", "psa-pod"],
          "flows": [],
          "status": { "pod": "ready", "psa": "ready" },
          "alt": "O namespace de sistema mantém nível mais permissivo."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Os níveis são privileged, baseline e restricted, declarados no namespace e avaliados na criação do Pod.",
          "Enforce bloqueia, audit registra e warn avisa. Migre com warn antes de virar enforce e isente os namespaces de sistema."
        ],
        "changes": ["+ Pod Security entendido"],
        "sources": [
          { "label": "Padrões de segurança de Pod", "url": "https://kubernetes.io/docs/concepts/security/pod-security-standards/" }
        ],
        "metrics": { "levels": 3, "violations": 0, "namespaces": 2 },
        "scene": {
          "visible": ["ns", "api", "psa", "pod"],
          "links": ["ns-pod", "api-psa", "psa-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: namespace, PSA, API server e o Pod aprovado."
        }
      }
    ]
  },

  "security-context": {
    "id": "security-context",
    "title": "securityContext: o que o processo pode",
    "summary": "Usuário, filesystem, capabilities e seccomp: os campos que decidem o estrago possível se o contêiner for comprometido.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["caps", "uids", "pods"],
    "legend": [
      { "id": "pod", "label": "Pod", "color": "var(--green)" },
      { "id": "proc", "label": "Processo", "color": "var(--sand)" },
      { "id": "host", "label": "Nó", "color": "var(--rust)" }
    ],
    "goals": [
      { "text": "Pod e contêiner têm contextos diferentes", "step": 1 },
      { "text": "Por que rodar como root importa", "step": 2 },
      { "text": "O que capabilities permitem", "step": 4 },
      { "text": "Por que privileged é acesso ao nó", "step": 5 }
    ],
    "world": {
      "pod": { "type": "pod", "x": -4, "y": 3, "label": "Pod", "tone": "green" },
      "proc": { "type": "node", "x": 0, "y": -1, "label": "processo", "tone": "sand" },
      "cap": { "type": "ring", "x": 3, "y": -4, "label": "capabilities", "tone": "sand2" },
      "host": { "type": "node", "x": 5, "y": 3, "label": "nó", "tone": "rust" }
    },
    "links": {
      "pod-proc": { "from": "pod", "to": "proc", "label": "define", "style": "solid" },
      "proc-host": { "from": "proc", "to": "host", "label": "alcança", "style": "dashed" },
      "pod-cap": { "from": "pod", "to": "cap", "label": "limita", "style": "solid" }
    },
    "steps": [
      {
        "id": "contexto",
        "short": "contexto",
        "chapter": "setup",
        "title": "Dois níveis de contexto",
        "body": [
          "O <code>securityContext</code> existe no Pod e em cada contêiner. O do contêiner vence quando o campo existe nos dois.",
          "É o objeto que descreve com que identidade, com quais capabilities e com qual política de seccomp o processo roda."
        ],
        "changes": ["+ contexto definido"],
        "sources": [
          { "label": "Security context", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/" }
        ],
        "metrics": { "caps": 0, "uids": 1, "pods": 1 },
        "scene": {
          "visible": ["pod", "proc"],
          "links": ["pod-proc"],
          "flows": [],
          "alt": "O contexto do Pod define como o processo é executado."
        }
      },
      {
        "id": "usuario",
        "short": "usuario",
        "chapter": "technique",
        "title": "Root no contêiner",
        "body": [
          "<code>runAsUser</code> e <code>runAsNonRoot</code> definem a identidade do processo. Sem user namespace, UID 0 no contêiner é UID 0 no nó.",
          "Com <code>runAsNonRoot: true</code> o kubelet recusa a imagem que declara root, o que pega o erro cedo."
        ],
        "changes": ["+ usuário não-root"],
        "sources": [
          { "label": "Security context", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/" }
        ],
        "metrics": { "caps": 0, "uids": 1, "pods": 1 },
        "scene": {
          "visible": ["pod", "proc", "host"],
          "links": ["pod-proc", "proc-host"],
          "flows": [],
          "status": { "proc": "ready" },
          "alt": "O processo roda com um UID sem privilégio no nó."
        }
      },
      {
        "id": "filesystem",
        "short": "filesystem",
        "chapter": "technique",
        "title": "Filesystem e escalada",
        "body": [
          "<code>readOnlyRootFilesystem: true</code> impede escrever na camada da imagem, e <code>allowPrivilegeEscalation: false</code> bloqueia ganho de privilégio via setuid.",
          "Para escrita, monte um volume. O root filesystem imutável é uma das defesas mais baratas que existem."
        ],
        "changes": ["+ filesystem imutável"],
        "sources": [
          { "label": "Security context", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/" }
        ],
        "metrics": { "caps": 0, "uids": 1, "pods": 1 },
        "scene": {
          "visible": ["pod", "proc"],
          "links": ["pod-proc"],
          "flows": [],
          "status": { "proc": "ready" },
          "alt": "O processo escreve só nos volumes montados."
        }
      },
      {
        "id": "caps",
        "short": "caps",
        "chapter": "technique",
        "title": "Capabilities, não root",
        "body": [
          "Capabilities quebram o privilégio de root em pedaços. <code>NET_BIND_SERVICE</code> permite porta baixa sem ser root.",
          "O padrão seguro é <code>drop: [ALL]</code> e adicionar só o que a aplicação comprovadamente precisa."
        ],
        "changes": ["+ capabilities reduzidas"],
        "sources": [
          { "label": "Security context", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/" }
        ],
        "metrics": { "caps": 1, "uids": 1, "pods": 1 },
        "scene": {
          "visible": ["pod", "proc", "cap"],
          "links": ["pod-proc", "pod-cap"],
          "flows": [],
          "status": { "cap": "ready" },
          "alt": "O contêiner mantém apenas a capability necessária."
        }
      },
      {
        "id": "privileged",
        "short": "privileged",
        "chapter": "problem",
        "title": "privileged é o nó",
        "body": [
          "Com <code>privileged: true</code> o contêiner recebe todos os dispositivos e capabilities. Montar o filesystem do nó passa a ser possível.",
          "Não existe isolamento nesse modo. Um processo comprometido ali é equivalente a acesso root na máquina."
        ],
        "changes": ["! isolamento removido"],
        "sources": [
          { "label": "Security context", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/" }
        ],
        "metrics": { "caps": 8, "uids": 1, "pods": 1 },
        "scene": {
          "visible": ["pod", "proc", "host"],
          "links": ["pod-proc", "proc-host"],
          "flows": [],
          "status": { "host": "crashed" },
          "alt": "O contêiner privilegiado alcança o nó inteiro."
        }
      },
      {
        "id": "seccomp",
        "short": "seccomp",
        "chapter": "solution",
        "title": "Filtrar syscalls",
        "body": [
          "<code>seccompProfile: RuntimeDefault</code> aplica o perfil padrão do runtime, que já bloqueia syscalls perigosas.",
          "É uma linha no manifesto e reduz muito a superfície de um processo comprometido. O restricted exige esse campo."
        ],
        "changes": ["+ seccomp ativo"],
        "sources": [
          { "label": "Security context", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/" }
        ],
        "metrics": { "caps": 1, "uids": 1, "pods": 1 },
        "scene": {
          "visible": ["pod", "proc"],
          "links": ["pod-proc"],
          "flows": [],
          "status": { "proc": "ready" },
          "alt": "O runtime aplica o perfil seccomp padrão ao processo."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "securityContext define usuário, filesystem, capabilities e seccomp do processo. O do contêiner vence o do Pod.",
          "Non-root, root filesystem somente leitura, capabilities mínimas e seccomp padrão são o conjunto básico. privileged remove todo o isolamento."
        ],
        "changes": ["+ securityContext entendido"],
        "sources": [
          { "label": "Security context", "url": "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/" }
        ],
        "metrics": { "caps": 1, "uids": 1, "pods": 1 },
        "scene": {
          "visible": ["pod", "proc", "cap", "host"],
          "links": ["pod-proc", "pod-cap", "proc-host"],
          "flows": [],
          "status": { "proc": "ready", "host": "ready" },
          "alt": "A cena final: o processo sem privilégio e o nó isolado."
        }
      }
    ]
  },

  "supply-chain": {
    "id": "supply-chain",
    "title": "A imagem que você roda",
    "summary": "Tag mutável, digest imutável, assinatura e verificação: como saber que a imagem em produção é a que você construiu.",
    "minutes": 8,
    "level": "advanced",
    "version": "v1.37.4",
    "metrics": ["images", "digests", "signatures"],
    "legend": [
      { "id": "dev", "label": "Build", "color": "var(--sand)" },
      { "id": "reg", "label": "Registry", "color": "var(--violet)" },
      { "id": "pod", "label": "Pod", "color": "var(--green)" }
    ],
    "goals": [
      { "text": "Por que a tag não identifica a imagem", "step": 2 },
      { "text": "O que o digest garante", "step": 3 },
      { "text": "Como a assinatura entra na admissão", "step": 4 },
      { "text": "O que fazer quando o pull falha", "step": 6 }
    ],
    "world": {
      "dev": { "type": "user", "x": -7, "y": 2, "label": "build", "tone": "sand" },
      "img": { "type": "db", "x": -2, "y": -3, "label": "imagem", "tone": "sand2" },
      "reg": { "type": "db", "x": 3, "y": -1, "label": "registry", "tone": "violet" },
      "adm": { "type": "ring", "x": 2, "y": 4, "label": "verificação", "tone": "rust" },
      "pod": { "type": "pod", "x": 6, "y": 3, "label": "app", "tone": "green" }
    },
    "links": {
      "dev-img": { "from": "dev", "to": "img", "label": "constrói", "style": "solid" },
      "img-reg": { "from": "img", "to": "reg", "label": "publica", "style": "solid" },
      "reg-pod": { "from": "reg", "to": "pod", "label": "puxa", "style": "solid" },
      "adm-img": { "from": "adm", "to": "img", "label": "verifica", "style": "dashed" },
      "adm-pod": { "from": "adm", "to": "pod", "label": "admite", "style": "solid" }
    },
    "steps": [
      {
        "id": "cadeia",
        "short": "cadeia",
        "chapter": "setup",
        "title": "Da máquina de build ao nó",
        "body": [
          "Alguém constrói a imagem, publica em um registry e o kubelet puxa na hora de criar o contêiner. Cada salto é uma chance de trocar o conteúdo.",
          "Segurança de cadeia é saber que o último salto entrega o que o primeiro produziu."
        ],
        "changes": ["+ cadeia mapeada"],
        "sources": [
          { "label": "Imagens", "url": "https://kubernetes.io/docs/concepts/containers/images/" }
        ],
        "metrics": { "images": 1, "digests": 0, "signatures": 0 },
        "scene": {
          "visible": ["dev", "img", "reg", "pod"],
          "links": ["dev-img", "img-reg", "reg-pod"],
          "flows": [],
          "alt": "A imagem vai do build ao registry e chega ao Pod."
        }
      },
      {
        "id": "tag",
        "short": "tag",
        "chapter": "problem",
        "title": "Tag é ponteiro",
        "body": [
          "Tag é um nome que aponta para um conteúdo, e o registry pode reapontar a qualquer momento. <code>latest</code> é o caso extremo: muda sem mudar o manifesto.",
          "Dois nós podem puxar conteúdos diferentes com a mesma tag. O manifesto diz uma coisa e o cluster roda outra."
        ],
        "changes": ["! tag mutável"],
        "sources": [
          { "label": "Imagens", "url": "https://kubernetes.io/docs/concepts/containers/images/" }
        ],
        "metrics": { "images": 1, "digests": 0, "signatures": 0 },
        "scene": {
          "visible": ["img", "reg"],
          "links": ["img-reg"],
          "flows": [],
          "status": { "reg": "crashed" },
          "alt": "A tag foi reapontada e o conteúdo da imagem mudou."
        }
      },
      {
        "id": "digest",
        "short": "digest",
        "chapter": "technique",
        "title": "O digest é o conteúdo",
        "body": [
          "O digest é o hash do manifesto da imagem. Referenciar por digest garante que aquele conteúdo exato é o que vai rodar.",
          "<code>imagePullPolicy: IfNotPresent</code> com tag é o que deixa a divergência acontecer sem ninguém notar."
        ],
        "changes": ["+ referência por digest"],
        "sources": [
          { "label": "Imagens", "url": "https://kubernetes.io/docs/concepts/containers/images/" }
        ],
        "metrics": { "images": 1, "digests": 1, "signatures": 0 },
        "scene": {
          "visible": ["img", "reg", "pod"],
          "links": ["img-reg", "reg-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "O Pod referencia a imagem pelo digest imutável."
        }
      },
      {
        "id": "assinatura",
        "short": "assinatura",
        "chapter": "technique",
        "title": "Assinar e verificar",
        "body": [
          "Assinatura liga o digest a uma identidade de build. A verificação pode rodar na admissão e recusar imagem sem assinatura válida.",
          "Sem verificação no caminho de criação, a assinatura é só um registro: nada impede o Pod de rodar a imagem não assinada."
        ],
        "changes": ["+ assinatura verificada"],
        "sources": [
          { "label": "Admission controllers", "url": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" }
        ],
        "metrics": { "images": 1, "digests": 1, "signatures": 1 },
        "scene": {
          "visible": ["img", "adm", "pod"],
          "links": ["adm-img", "adm-pod"],
          "flows": [{ "link": "adm-img", "kind": "request", "rate": 0.4 }],
          "status": { "adm": "ready", "pod": "ready" },
          "alt": "A verificação consulta a assinatura antes de admitir o Pod."
        }
      },
      {
        "id": "scan",
        "short": "scan",
        "chapter": "insight",
        "title": "Scan não bloqueia nada",
        "body": [
          "Escanear vulnerabilidade produz relatório. Quem impede a execução é política: admissão que consulta o relatório e recusa.",
          "E relatório de ontem não vale para a imagem de hoje. Scan tem que acompanhar o digest, não a tag."
        ],
        "changes": ["+ scan sem bloqueio"],
        "sources": [
          { "label": "Imagens", "url": "https://kubernetes.io/docs/concepts/containers/images/" }
        ],
        "metrics": { "images": 1, "digests": 1, "signatures": 1 },
        "scene": {
          "visible": ["img", "adm"],
          "links": ["adm-img"],
          "flows": [],
          "status": { "adm": "ready" },
          "alt": "O relatório de scan só vira bloqueio se a política usar."
        }
      },
      {
        "id": "pull",
        "short": "pull",
        "chapter": "problem",
        "title": "ImagePullBackOff",
        "body": [
          "Credencial de registry ausente, tag que não existe ou limite de pull atingido. O Pod fica em <code>ImagePullBackOff</code> e o evento traz o erro do registry.",
          "O <code>imagePullSecret</code> precisa existir no namespace do Pod, e a service account usada por ele precisa referenciar o secret."
        ],
        "changes": ["! pull falhando"],
        "sources": [
          { "label": "Imagens", "url": "https://kubernetes.io/docs/concepts/containers/images/" }
        ],
        "metrics": { "images": 1, "digests": 1, "signatures": 0 },
        "scene": {
          "visible": ["reg", "pod"],
          "links": ["reg-pod"],
          "flows": [],
          "status": { "pod": "crashed" },
          "alt": "O kubelet não consegue puxar a imagem e o Pod não sobe."
        }
      },
      {
        "id": "recap",
        "short": "recap",
        "chapter": "recap",
        "title": "Resumo da lição",
        "body": [
          "Tag é ponteiro mutável; digest é o conteúdo. Referencie por digest para garantir que o que roda é o que foi construído.",
          "Assinatura e scan só mudam algo quando a admissão usa. Pull que falha tem credencial ou tag como causa."
        ],
        "changes": ["+ cadeia entendida"],
        "sources": [
          { "label": "Imagens", "url": "https://kubernetes.io/docs/concepts/containers/images/" }
        ],
        "metrics": { "images": 1, "digests": 1, "signatures": 1 },
        "scene": {
          "visible": ["dev", "img", "reg", "adm", "pod"],
          "links": ["dev-img", "img-reg", "reg-pod", "adm-img", "adm-pod"],
          "flows": [],
          "status": { "pod": "ready" },
          "alt": "A cena final: build, registry, verificação e o Pod admitido."
        }
      }
    ]
  }
});
