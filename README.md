# Charts

[Browse charts](https://johnbuhay.github.io/charts/). The page in `directory/` reads
[the helm-charts index](https://johnbuhay.github.io/helm-charts/index.json) in the browser, so a
release published from [johnbuhay/helm-charts](https://github.com/johnbuhay/helm-charts) appears
without rebuilding this site (GitHub Pages may cache the index for about 10 minutes).

```sh
helm repo add johnbuhay https://johnbuhay.github.io/helm-charts/
helm search repo johnbuhay --versions
```

This repository holds only the site. Chart sources, tests and releases live in
[johnbuhay/helm-charts](https://github.com/johnbuhay/helm-charts).

Push to main or run **Publish chart directory** to deploy changes to the page.

To preview locally, run from the repository root:

```sh
preview=$(mktemp -d)
mkdir "$preview/helm-charts"
cp -R directory "$preview/charts"
curl -fsS https://johnbuhay.github.io/helm-charts/index.json -o "$preview/helm-charts/index.json"
python3 -m http.server 5181 --bind 127.0.0.1 --directory "$preview"
```

Open http://127.0.0.1:5181/charts/.
