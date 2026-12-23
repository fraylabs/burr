# Burr Documentation

Burr is a fast, local browser for STEP, STL, and GLB files with a
geometry-native STEP assembly interference check.

The optional `$burr` agent skill can coordinate source creation through an
independently installed design provider before returning to Burr for local
review. Providers are optional; ordinary `burr .` usage has no CAD or KiCad
skill dependency.

## Quick start

Install Burr (macOS Apple Silicon or Intel, Linux x86-64; no Rust needed):

```bash
curl -fsSL https://raw.githubusercontent.com/fraylabs/burr/main/install.sh | sh
```

x86-64 builds need a CPU with AVX and FMA. To build from source, install
Rust and Node.js 20 or newer with npm:

```bash
cargo install --git https://github.com/fraylabs/burr.git --locked
```

On x86-64, source installs need `RUSTFLAGS="-Ctarget-feature=+avx,+fma"`.

Open a folder containing CAD models:

```bash
cd your-project
burr .
```

The sidebar discovers supported models recursively and refreshes the active
model when its source file changes. Models stay on your machine.

SpaceMouse support through 3DxWare is tested on macOS with Chrome and is
expected, but not yet tested, on Windows. Linux builds of Burr are available,
but this integration has not been verified there. On a supported system, run
3DxWare, open a model, wait for **SpaceMouse connected**, and click the canvas
to give it focus. Allow access to local services if your browser requests
permission.

## Read next

- [How Burr works](how-it-works.md)
- [Performance evidence](performance.md)
- [Project configuration](project-configuration.md)
- [CLI reference](reference/cli.md)
- [Roadmap](roadmap.md)

The [design system](design-system.md) documents the shared visual language of
the Burr shell and Look viewport.
