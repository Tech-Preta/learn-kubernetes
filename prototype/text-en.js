// Tradução só de texto: a cena (world, links, visible) continua no arquivo original.
window.LESSON_TEXT = Object.assign(window.LESSON_TEXT || {}, {
  "en": {
    "apply-lifecycle": {
      "title": "The life of an apply",
      "summary": "From the file on disk to the running process: who validates, who stores, who notices, and where the command has already returned.",
      "legend": { "cli": "kubectl", "api": "API server", "etcd": "etcd", "kubelet": "kubelet" },
      "labels": { "ctrl": "controllers", "sched": "scheduler" },
      "goals": [
        "The gates before the write",
        "Who notices the change",
        "Where a Pod becomes a process",
        "Why the command returns early"
      ],
      "steps": {
        "arquivo": {
          "title": "It all starts in the file",
          "body": [
            "The YAML on disk talks to nobody. It describes the desired state of an object: kind, name, spec.",
            "<code>kubectl apply</code> resolves the type through discovery, reads the current object and works out what has to change."
          ],
          "changes": ["+ intent declared"],
          "sources": ["API concepts"],
          "alt": "kubectl reads the file and talks to the API server."
        },
        "portoes": {
          "title": "The gates before the write",
          "body": [
            "Authentication says who you are. Authorization says whether you may. Mutating admission changes the object, the schema validates the fields, validating admission approves or rejects.",
            "Nothing is stored before all of them pass. An RBAC error shows up here, not in the Pod."
          ],
          "changes": ["+ request authorized"],
          "sources": ["The Kubernetes API"],
          "alt": "The request goes through authentication, authorization and admission."
        },
        "gravado": {
          "title": "Stored, with a version number",
          "body": [
            "The API server writes to etcd and returns the object with a new <code>resourceVersion</code>. From then on the change is visible to everyone watching.",
            "If the write fails, the command returns an error and nothing changed. The write is the point of no return of an apply."
          ],
          "changes": ["+ object persisted"],
          "sources": ["API concepts"],
          "alt": "The object is written to etcd with a new version."
        },
        "controlador": {
          "title": "The controller notices",
          "body": [
            "The controller keeps a watch on the API server. Seeing the new Deployment, it creates the ReplicaSet, which creates the Pods: new objects, each stored the same way.",
            "Nobody called the controller: it was already looking. That is why the architecture survives a component restart."
          ],
          "changes": ["+ Pods created"],
          "sources": ["Controllers"],
          "alt": "The controller watches the API server and creates the child objects."
        },
        "agendamento": {
          "title": "The scheduler picks a node",
          "body": [
            "The Pod is born without <code>nodeName</code>. The scheduler filters the nodes that fit, scores the remaining ones and writes the binding into the object.",
            "With no compatible node, the Pod stays Pending. The apply succeeded; scheduling is what failed."
          ],
          "changes": ["+ Pod bound to a node"],
          "sources": ["kube-scheduler"],
          "alt": "The scheduler writes the node name into the Pod."
        },
        "kubelet": {
          "title": "The kubelet turns it into a process",
          "body": [
            "The kubelet on the node sees the Pod assigned to it, pulls the image, creates the sandbox, mounts volumes and starts the container.",
            "Only here is there a running process. Before this there were just objects in etcd."
          ],
          "changes": ["+ container running"],
          "sources": ["Nodes"],
          "alt": "The kubelet sees the Pod and starts the container on the node."
        },
        "retorno": {
          "title": "The command already returned",
          "body": [
            "An apply finishes when the object is stored, not when the Pod is ready. Status comes back from the kubelet in a separate write.",
            "What waits is <code>kubectl rollout status</code> or a readiness probe. Mixing the two up is assuming a deploy is instant."
          ],
          "changes": ["! apply does not wait for readiness"],
          "sources": ["Pod lifecycle"],
          "alt": "Status comes back from the kubelet after the command has already returned."
        },
        "recap": {
          "title": "Lesson recap",
          "body": [
            "File, gates, etcd, controller, scheduler, kubelet, status. Every stage stores an object or reports state, and all of them go through the API server.",
            "The apply confirms the write. Availability is another process, with another command and another clock."
          ],
          "changes": ["+ apply understood"],
          "sources": ["The Kubernetes API"],
          "alt": "The final scene: every stage of an apply, from file to process."
        }
      }
    },

    "failure-modes": {
      "title": "What breaks, layer by layer",
      "summary": "The same 503 on screen can come from six different places. The symptom does not name the layer; the layer tells you where to look.",
      "legend": { "user": "Client", "svc": "Service", "pod": "Pod" },
      "labels": { "user": "client", "node": "node" },
      "goals": [
        "Why the symptom misleads",
        "Failure before the Pod",
        "Failure in the middle",
        "Failure that blocks the start"
      ],
      "steps": {
        "sintoma": {
          "title": "One error, six origins",
          "body": [
            "The client sees a 503 or a timeout. It can be a name that does not resolve, a Service with no endpoint, a Pod out of the load balancer, an image that will not pull, a request that does not fit or a permission denied at creation.",
            "The symptom looks the same because the surface is the same. Investigating means walking down one layer at a time."
          ],
          "changes": ["+ symptom observed"],
          "sources": ["Debug Services"],
          "alt": "The client gets an error without knowing which layer it came from."
        },
        "dns": {
          "title": "Before the network: the name",
          "body": [
            "If the name does not resolve, the error is <code>no such host</code> and no packet leaves. The culprit is CoreDNS, the wrong namespace or the Service name.",
            "Test it from a throwaway Pod: <code>nslookup</code> of the full name, with the namespace."
          ],
          "changes": ["+ DNS layer checked"],
          "sources": ["Debug Services"],
          "alt": "The Service name does not resolve and the call never starts."
        },
        "endpoints": {
          "title": "In the middle: a Service with nobody",
          "body": [
            "The Service exists and resolves, but the selector matches no ready Pod. The EndpointSlice stays empty and the connection is refused or hangs.",
            "<code>kubectl get endpointslice</code> shows the real list. If it is empty, the problem is a label or readiness."
          ],
          "changes": ["! empty endpoint list"],
          "sources": ["Service"],
          "alt": "The Service has no ready Pod to take the connection."
        },
        "readiness": {
          "title": "Pod up, out of the load balancer",
          "body": [
            "A Pod running with failing readiness leaves the EndpointSlice without restarting. The process exists; traffic does not arrive.",
            "It is the opposite of liveness: restarting does not help here, because the application is alive and simply does not declare itself ready."
          ],
          "changes": ["! Pod out of the load balancer"],
          "sources": ["Pod lifecycle"],
          "alt": "The Pod runs on the node but is not ready to take traffic."
        },
        "imagem": {
          "title": "Before the process: the image",
          "body": [
            "A wrong name, a tag that does not exist or a missing credential gives <code>ImagePullBackOff</code>. The container never starts and the event names the reference that failed.",
            "A mutable tag that vanished from the registry is the case that works today and breaks on the next restart."
          ],
          "changes": ["! image unavailable"],
          "sources": ["Debug Pods"],
          "alt": "The node cannot pull the image and the Pod does not start."
        },
        "recurso": {
          "title": "Never reached the node: no room",
          "body": [
            "A request larger than any node, a taint without toleration or an exhausted namespace quota leave the Pod Pending. No node is chosen.",
            "The Pod event says exactly which filter failed: insufficient resources, taint or quota."
          ],
          "changes": ["! Pod pending"],
          "sources": ["kube-scheduler"],
          "alt": "The Pod fits on no node and stays pending."
        },
        "recap": {
          "title": "Lesson recap",
          "body": [
            "Name, endpoints, readiness, image, resources and permission produce similar symptoms in different layers. The order of investigation goes from cheapest to most expensive.",
            "Always ask: does the object exist, is it ready, does it have somewhere to go, did it manage to start? Four questions separate six layers."
          ],
          "changes": ["+ layers mapped"],
          "sources": ["Debug application"],
          "alt": "The final scene: client, Service, Pod and node, each with its own failure layer."
        }
      }
    },

    "debug-order": {
      "title": "Investigating in the right order",
      "summary": "get, describe, event, log, exec: five commands in order of rising cost, and what each one answers.",
      "legend": { "user": "You", "api": "API server", "pod": "Pod" },
      "labels": { "user": "on call", "logs": "node logs" },
      "goals": [
        "The order and why it exists",
        "What describe gives you",
        "When a log is not enough",
        "What you do not investigate in the cluster"
      ],
      "steps": {
        "ordem": {
          "title": "From cheap to expensive",
          "body": [
            "List, describe, read events, read logs, enter the container. Each step costs more and answers a more specific question.",
            "Starting with exec is the common mistake: you walk into a process that maybe should not exist at all."
          ],
          "changes": ["+ order defined"],
          "sources": ["Debug application"],
          "alt": "The investigation starts with the object, not the process."
        },
        "get": {
          "title": "What exists and in what state",
          "body": [
            "<code>kubectl get</code> answers whether the object exists, how many replicas are ready, how many restarts and how old it is.",
            "That already removes half the hypotheses: nothing created, everything pending, everything restarting."
          ],
          "changes": ["+ state listed"],
          "sources": ["Debug Pods"],
          "alt": "get shows status, restarts and age for each object."
        },
        "describe": {
          "title": "describe tells the story",
          "body": [
            "Conditions, last state, reason for the last exit and the object events in order. It is the command with the best information per second.",
            "<code>kubectl describe pod</code> usually answers the question before any log."
          ],
          "changes": ["+ object events read"],
          "sources": ["Debug Pods"],
          "alt": "describe gathers conditions and events for the Pod."
        },
        "evento": {
          "title": "Events have an expiry",
          "body": [
            "Events live about an hour by default. After that, only what you collected elsewhere still exists.",
            "In a long incident, the event that explained the start has already expired. Collecting events is not a luxury."
          ],
          "changes": ["! short retention"],
          "sources": ["Debug cluster"],
          "alt": "The event disappears after an hour and takes the clue with it."
        },
        "logs": {
          "title": "What the process said",
          "body": [
            "<code>kubectl logs</code> reads the stdout the kubelet kept on the node. <code>--previous</code> shows the container that died, <code>-c</code> picks the container, <code>--tail</code> trims the volume.",
            "A log for a Pod removed from the node no longer exists. If the Pod is gone, the log went with it."
          ],
          "changes": ["+ log read"],
          "sources": ["Debug Pods"],
          "alt": "The log comes from the file the kubelet kept on the node."
        },
        "exec": {
          "title": "Going in when the log is not enough",
          "body": [
            "<code>kubectl exec</code> answers what you can only see from inside: DNS resolves, the port listens, the file exists, the variable arrived.",
            "A Pod that never starts refuses exec. Then the path is <code>kubectl debug</code>, with an ephemeral container beside it."
          ],
          "changes": ["+ process inspected"],
          "sources": ["Debug a running Pod"],
          "alt": "exec enters the container to test from the inside."
        },
        "recap": {
          "title": "Lesson recap",
          "body": [
            "get says whether it exists, describe says what happened, events say what the cluster tried, logs say what the process saw, exec tests from inside.",
            "In that order the expensive step is almost never needed. And events expire: whoever does not collect them loses the clue."
          ],
          "changes": ["+ investigation order"],
          "sources": ["Debug application"],
          "alt": "The final scene: the four places an investigation looks at."
        }
      }
    },

    "scorecard": {
      "title": "The scorecard for a system",
      "summary": "Six layers to check before calling it ready, and what the score does not measure.",
      "legend": { "check": "Checklist", "sys": "System", "doc": "Scorecard" },
      "labels": { "sys": "system", "user": "review" },
      "goals": [
        "Why ready is a checklist",
        "What to check in the workload",
        "What only a rehearsal proves",
        "The limit of the score"
      ],
      "steps": {
        "porque": {
          "title": "Ready is not an opinion",
          "body": [
            "Without a checklist, ready becomes the consensus of whoever is in the room. With one, it is a list of items verifiable layer by layer.",
            "The scorecard does not measure code quality or team maturity. It measures whether the operational decisions were made."
          ],
          "changes": ["+ checklist defined"],
          "sources": ["Debug application"],
          "alt": "The review starts with a list of verifiable items."
        },
        "workload": {
          "title": "Workload",
          "body": [
            "More than one replica, a readiness probe, resource limits, a disruption budget and an image by digest.",
            "Every one of those items already appeared in its own lesson. The scorecard only demands that they exist in the manifest."
          ],
          "changes": ["+ workload checked"],
          "sources": ["Deployment"],
          "alt": "The checklist checks replicas, probe, limits, PDB and digest."
        },
        "rede": {
          "title": "Network",
          "body": [
            "A Service with a real endpoint, declared ingress, an explicit network policy and DNS tested from inside a Pod.",
            "A network without a policy is open by default. Open by default is rarely a conscious decision."
          ],
          "changes": ["+ network checked"],
          "sources": ["Service"],
          "alt": "The checklist checks Service, ingress, policy and DNS."
        },
        "dados": {
          "title": "Data",
          "body": [
            "A PVC with the right StorageClass, a chosen retention policy, a backup outside the cluster and a rehearsed restore.",
            "A backup with no restore test is the item that fails most. The volume comes back; the data, not always."
          ],
          "changes": ["+ data checked"],
          "sources": ["Persistent volumes"],
          "alt": "The checklist checks volume, retention, backup and restore."
        },
        "acesso": {
          "title": "Access",
          "body": [
            "A ServiceAccount per workload, RBAC without <code>cluster-admin</code>, a Secret encrypted at rest and a namespace with a defined security level.",
            "Those four items turn a security incident into a contained incident."
          ],
          "changes": ["+ access checked"],
          "sources": ["RBAC"],
          "alt": "The checklist checks identity, permission, encryption and security level."
        },
        "operacao": {
          "title": "Operations",
          "body": [
            "Metrics collected, alerts on symptoms, centralised logs, a restore runbook and a version upgrade already rehearsed.",
            "It is the layer nobody fills in while in a hurry and the only one that matters at three in the morning."
          ],
          "changes": ["+ operations checked"],
          "sources": ["Observability"],
          "alt": "The checklist checks metrics, alerts, logs, runbook and upgrade."
        },
        "nota": {
          "title": "What the score does not cover",
          "body": [
            "The score measures what was declared, not what was understood. A correct manifest with a team that cannot restore is still fragile.",
            "It also does not cover external dependencies, cost or architecture choices. A scorecard is where the conversation starts, not a certificate."
          ],
          "changes": ["+ limit of the score"],
          "sources": ["Debug cluster"],
          "alt": "The score is recorded, together with what it left out."
        },
        "recap": {
          "title": "Lesson recap",
          "body": [
            "Six layers: workload, network, data, access, operations and the limit of the score itself. Every item is verifiable and points to a lesson in this course.",
            "Ready is what is written and tested, not what was agreed. The rest is conversation: necessary, but not a scorecard."
          ],
          "changes": ["+ scorecard applied"],
          "sources": ["Observability"],
          "alt": "The final scene: checklist, checked system and recorded scorecard."
        }
      }
    }
  }
});
