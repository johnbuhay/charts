# Charts

The [web chart](charts/web) serves a static HTML page through a ClusterIP Service.
It uses unprivileged NGINX on port 8080. Changing the page updates the Pod template checksum.

## Preview

```sh
helm template demo charts/web
helm template demo charts/web --set-file page=index.html --set servicePort=8081
```

Supply your own trusted HTML file for the second example. See [values.yaml](charts/web/values.yaml)
for all settings. Keep credentials out of the page and values. The page is stored in a ConfigMap.

## Test

Run from the repository root with Helm 3 or 4, Python 3 and PyYAML installed.

```sh
python3 ci/test.py
```

The suite checks strict linting, deterministic rendering, upgrade overrides, selectors,
configuration rollouts, invalid inputs and packaged output. It needs no Kubernetes cluster.
The override fixture deliberately scales to zero.
