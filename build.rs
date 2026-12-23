use std::{env, error::Error, fs, path::PathBuf, process::Command};

fn main() -> Result<(), Box<dyn Error>> {
    println!("cargo:rerun-if-changed=package.json");
    println!("cargo:rerun-if-changed=package-lock.json");

    let output = PathBuf::from(env::var_os("OUT_DIR").ok_or("Cargo did not set OUT_DIR")?);
    for manifest in ["package.json", "package-lock.json"] {
        fs::copy(manifest, output.join(manifest))?;
    }

    let npm = if cfg!(windows) { "npm.cmd" } else { "npm" };
    let status = Command::new(npm)
        .current_dir(&output)
        .args([
            "ci",
            "--ignore-scripts",
            "--omit=dev",
            "--no-audit",
            "--no-fund",
        ])
        .status()
        .map_err(|error| format!("Building Burr from source requires Node.js and npm: {error}"))?;
    if !status.success() {
        return Err(format!("Could not install Burr's locked browser dependency: {status}").into());
    }

    fs::copy(
        output.join("node_modules/@3dconnexion/3dconnexionjs/build/3dconnexion.module.min.js"),
        output.join("3dconnexion.module.js"),
    )?;
    Ok(())
}
