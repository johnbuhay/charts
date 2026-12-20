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

## Use the Helm repository

```sh
helm repo add johnbuhay https://johnbuhay.github.io/charts/
helm repo update johnbuhay
helm search repo johnbuhay --versions
helm show values johnbuhay/web
```

## Publish

Put each chart under `charts/<name>/` and bump its Chart.yaml version whenever
packaged files change. Push to main or run **Publish Helm repository** on main.
The workflow tests the chart, retains immutable packages on the gh-pages branch,
and deploys the archives and a fresh index.yaml through GitHub Pages (Actions source).
Reusing a version with changed contents fails the build. Removing a source directory
does not remove previously published versions.

## Chart directory

[Browse charts](https://johnbuhay.github.io/charts/). The Pages job runs
`python3 ci/directory.py site` after Helm generates the index. It copies the
static UI and exports the index entries as JSON, preserving Helm version order.
Only the generated site needs to be served. For a local preview after installing
the test prerequisites, run from the repository root:

```sh
preview=$(mktemp -d)
mkdir "$preview/charts"
for chart in charts/*/Chart.yaml; do helm package "$(dirname "$chart")" -d "$preview/charts"; done
helm repo index "$preview/charts"
python3 ci/directory.py "$preview/charts"
python3 -m http.server 5181 --bind 127.0.0.1 --directory "$preview"
```

Open http://127.0.0.1:5181/charts/. Local previews include only the versions packaged locally.
