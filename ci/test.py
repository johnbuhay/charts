"""Run from the repository root with Helm on PATH and PyYAML installed."""
import subprocess
import tempfile

import yaml


def helm(*args):
    return subprocess.check_output(["helm", *args], text=True)


def render(*args):
    result = helm("template", "demo", "charts/web", *args)
    assert result == helm("template", "demo", "charts/web", *args)
    docs = list(yaml.safe_load_all(result))
    assert len(docs) == 3
    resources = {doc["kind"]: doc for doc in docs}
    deployment = resources["Deployment"]["spec"]
    service = resources["Service"]["spec"]
    config = resources["ConfigMap"]
    pod = deployment["template"]
    selector = service["selector"]
    assert selector == deployment["selector"]["matchLabels"]
    assert selector.items() <= pod["metadata"]["labels"].items()
    assert selector["app.kubernetes.io/instance"] == "demo"
    container = pod["spec"]["containers"][0]
    assert service["ports"][0]["targetPort"] == container["ports"][0]["name"]
    assert pod["spec"]["volumes"][0]["configMap"]["name"] == config["metadata"]["name"]
    return (deployment["replicas"], service["ports"][0]["port"],
            config["data"]["index.html"], pod["metadata"]["annotations"]["checksum/config"])


print(helm("version", "--short").strip())
override = ["-f", "ci/override.yaml"]
for flags in ([], override):
    print(helm("lint", "charts/web", "--strict", *flags))
base = render()
assert base[:2] == (1, 80)
updated = render("--is-upgrade", *override)
assert updated[:3] == (0, 9090, "Updated page")
assert base[3] != render("--set-string", "page=Updated page")[3] == updated[3]
for invalid in ("servicePort=65536", "replicaCount=-1", "servicePort=false"):
    failure = subprocess.run(["helm", "template", "demo", "charts/web", "--set", invalid],
                             capture_output=True, text=True)
    assert failure.returncode and invalid.split("=")[0] in failure.stderr, failure.stderr
with tempfile.TemporaryDirectory() as directory:
    package = helm("package", "charts/web", "-d", directory).strip().split(": ", 1)[-1]
    assert helm("template", "demo", package) == helm("template", "demo", "charts/web")
print("Chart checks passed")
