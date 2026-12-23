async function connectSpaceMouse() {
    if (!window.WebSocket) return;

    const status = document.getElementById('spacemouse-status');
    let active = true;
    let driver;
    let pivot = null;
    let pointer = [0, 0];
    const listeners = new AbortController();

    function releaseController() {
        const connected = !status.hidden;
        active = false;
        status.hidden = true;
        listeners.abort();
        try {
            if (connected) driver?.delete3dmouse();
            else driver?.close();
        } catch { /* The service may already be gone. */ }
    }

    const options = { signal: listeners.signal };
    window.addEventListener('pagehide', releaseController, options);

    function canNavigate() {
        return active && !status.hidden && !document.hidden && document.hasFocus() &&
            document.activeElement === canvas;
    }

    function viewFrustum() {
        const top = nearClip * Math.tan(fieldOfView / 2);
        const right = top * Math.max(1, canvas.width) / Math.max(1, canvas.height);
        return [-right, right, -top, top, nearClip, farClip];
    }

    try {
        const { _3Dconnexion } = await import('/assets/3dconnexion.module.js');
        if (!active) return;

        driver = new _3Dconnexion({
            onConnect() {
                if (!active) return;
                try {
                    canvas.tabIndex = 0;
                    driver.create3dmouse(canvas, 'Burr');
                } catch {
                    releaseController();
                }
            },
            on3dmouseCreated() {
                if (active) status.hidden = false;
            },
            onDisconnect() {
                status.hidden = true;
                pivot = null;
            },
            getCoordinateSystem: () => Array.from(mat4Identity()),
            getFrontView: () => Array.from(mat4Identity()),
            getModelExtents: () => [...modelExtents],
            getUnitsToMeters: () => unitsToMeters,
            getPerspective: () => true,
            getViewRotatable: () => true,
            getViewFrustum: viewFrustum,
            getFov: () => fieldOfView,
            setFov(value) {
                if (canNavigate() && Number.isFinite(value) && value > 0 && value < Math.PI) {
                    fieldOfView = value;
                }
            },
            getViewMatrix: cameraMatrix,
            setViewMatrix(matrix) {
                if (canNavigate()) setCameraMatrix(matrix);
            },
            getViewTarget: () => [...target],
            getPivotPosition: () => [...(pivot ?? target)],
            setPivotPosition(point) {
                if (Array.isArray(point) && point.length === 3 && point.every(Number.isFinite)) {
                    pivot = [...point];
                }
            },
            getPointerPosition() {
                const camera = cameraMatrix();
                const [, right, , top] = viewFrustum();
                return camera.slice(12, 15).map((position, axis) => position +
                    camera[axis] * pointer[0] * right + camera[4 + axis] * pointer[1] * top -
                    camera[8 + axis] * nearClip);
            },
            getSelectionEmpty: () => true,
            getLookAt: () => null,
        });

        canvas.addEventListener('pointerdown', () => {
            if (!status.hidden) canvas.focus({ preventScroll: true });
        }, options);
        canvas.addEventListener('pointermove', event => {
            const rect = canvas.getBoundingClientRect();
            pointer = [
                2 * (event.clientX - rect.left) / Math.max(1, rect.width) - 1,
                1 - 2 * (event.clientY - rect.top) / Math.max(1, rect.height),
            ];
        }, options);
        await driver.connect();
    } catch {
        releaseController();
    }
}

window.addEventListener('pageshow', event => {
    if (event.persisted) connectSpaceMouse();
});
