import createWildRuneModule from "./wildrune.js";
const SAVE_KEY = "wildrune.grove.save.v1";
const targets = [
    { id: 1, label: "Gather wood" },
    { id: 2, label: "Gather stone" },
    { id: 3, label: "Gather stone" },
    { id: 4, label: "Inspect glyph console" },
    { id: 5, label: "Approach the runestone" }
];
function element(id) {
    const result = document.getElementById(id);
    if (!result)
        throw new Error("Missing required page element: " + id);
    return result;
}
function setTaskComplete(id, complete) {
    const task = element(id);
    task.classList.toggle("complete", complete);
}
async function startGame() {
    const runtimeLabel = element("runtime-state");
    const statusMessage = element("status-message");
    const errorBanner = element("error-banner");
    const interactButton = element("interact-button");
    const glyphControls = element("glyph-controls");
    const pauseButton = element("pause-button");
    const mapSurface = element("map-surface");
    const game = await createWildRuneModule({
        locateFile: (path) => new URL(path, import.meta.url).href
    });
    let paused = false;
    let activeTarget = 0;
    let movementFrame = 0;
    let previousFrameTime = 0;
    let movementX = 0;
    let movementZ = 0;
    function saveProgress() {
        const data = {
            version: 1,
            playerX: game._wr_player_x(),
            playerZ: game._wr_player_z(),
            wood: game._wr_wood(),
            stone: game._wr_stone(),
            collectedMask: game._wr_collected_mask(),
            puzzleStarted: game._wr_puzzle_started() === 1,
            puzzleStep: game._wr_puzzle_step(),
            puzzleSolved: game._wr_puzzle_solved() === 1,
            runestoneRestored: game._wr_runestone_restored() === 1
        };
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        }
        catch {
            statusMessage.textContent = "Local storage is unavailable. This session may not be saved.";
        }
    }
    function loadProgress() {
        let raw = null;
        try {
            raw = localStorage.getItem(SAVE_KEY);
        }
        catch {
            statusMessage.textContent = "Local storage is unavailable. Progress will remain in this session.";
            return false;
        }
        if (!raw)
            return false;
        try {
            const data = JSON.parse(raw);
            const numericValues = [
                data.playerX, data.playerZ, data.wood, data.stone,
                data.collectedMask, data.puzzleStep
            ];
            if (data.version !== 1 ||
                !numericValues.every((value) => typeof value === "number" && Number.isFinite(value)) ||
                typeof data.puzzleStarted !== "boolean" ||
                typeof data.puzzleSolved !== "boolean" ||
                typeof data.runestoneRestored !== "boolean") {
                throw new Error("Save data does not match version 1.");
            }
            return game._wr_load_state(data.playerX, data.playerZ, data.wood, data.stone, data.collectedMask, data.puzzleStarted ? 1 : 0, data.puzzleStep, data.puzzleSolved ? 1 : 0, data.runestoneRestored ? 1 : 0) === 1;
        }
        catch {
            statusMessage.textContent = "The saved grove could not be read. A fresh session has started.";
            return false;
        }
    }
    function pauseGame(value) {
        paused = value;
        if (paused)
            stopWalking(false);
        pauseButton.textContent = paused ? "Resume" : "Pause";
        runtimeLabel.textContent = paused ? "Paused" : "Core connected";
        mapSurface.classList.toggle("paused", paused);
        render();
    }
    function stopWalking(shouldSave = true) {
        if (movementFrame !== 0)
            cancelAnimationFrame(movementFrame);
        movementFrame = 0;
        movementX = 0;
        movementZ = 0;
        previousFrameTime = 0;
        if (shouldSave)
            saveProgress();
    }
    function movementTick(timestamp) {
        if (paused || (movementX === 0 && movementZ === 0)) {
            movementFrame = 0;
            return;
        }
        if (previousFrameTime === 0)
            previousFrameTime = timestamp;
        const delta = Math.min((timestamp - previousFrameTime) / 1000, 0.05);
        previousFrameTime = timestamp;
        game._wr_move(movementX, movementZ, delta);
        game._wr_update(delta);
        render();
        movementFrame = requestAnimationFrame(movementTick);
    }
    function startWalking(axisX, axisZ) {
        if (paused)
            return;
        stopWalking(false);
        movementX = axisX;
        movementZ = axisZ;
        movementFrame = requestAnimationFrame(movementTick);
    }
    function positionPin(id, x, z) {
        const pin = element(id);
        const left = ((x + 10) / 20) * 100;
        const top = ((10 - z) / 20) * 100;
        pin.style.left = left.toFixed(2) + "%";
        pin.style.top = top.toFixed(2) + "%";
    }
    function render() {
        const playerX = game._wr_player_x();
        const playerZ = game._wr_player_z();
        const mask = game._wr_collected_mask();
        const puzzleSolved = game._wr_puzzle_solved() === 1;
        const restored = game._wr_runestone_restored() === 1;
        const wispState = game._wr_wisp_state();
        positionPin("player-marker", playerX, playerZ);
        positionPin("pin-wood", -4.5, 5.5);
        positionPin("pin-stone-one", -1.5, 2.5);
        positionPin("pin-stone-two", 1.5, 0.5);
        positionPin("pin-puzzle", 4.5, -0.5);
        positionPin("pin-runestone", 8, -3);
        positionPin("pin-wisp", game._wr_wisp_x(), game._wr_wisp_z());
        element("pin-wood").hidden = (mask & 1) !== 0;
        element("pin-stone-one").hidden = (mask & 2) !== 0;
        element("pin-stone-two").hidden = (mask & 4) !== 0;
        element("pin-puzzle").hidden = puzzleSolved || restored;
        element("pin-runestone").hidden = restored;
        element("pin-wisp").hidden = wispState === 0;
        element("pin-runestone").classList.toggle("awakened", restored);
        element("player-marker").classList.toggle("paused-marker", paused);
        element("wood-count").textContent = String(game._wr_wood());
        element("stone-count").textContent = String(game._wr_stone());
        element("inventory-total").textContent = String(game._wr_wood() + game._wr_stone());
        element("coordinates").textContent =
            "X " + playerX.toFixed(1) + " / Z " + playerZ.toFixed(1);
        setTaskComplete("task-wood", (mask & 1) !== 0);
        setTaskComplete("task-stone", (mask & 6) === 6);
        setTaskComplete("task-puzzle", puzzleSolved);
        setTaskComplete("task-rune", restored);
        element("wisp-state").textContent =
            wispState === 2 ? "Drifting away" : wispState === 1 ? "Noticed your presence" : "Resting nearby";
        element("objective-title").textContent = restored
            ? "The grove has found its light."
            : puzzleSolved
                ? "The glyphs have answered."
                : "A quiet light waits beyond the trees.";
        element("objective-copy").textContent = restored
            ? "The old runestone is awake. The first stretch of the Veiled Grove is restored."
            : puzzleSolved
                ? "The console is aligned. Carry the gathered materials to the runestone."
                : "Gather one piece of wood and two stones. Find the old glyph console, then restore the runestone.";
        activeTarget = 0;
        const available = targets.find((target) => game._wr_can_interact(target.id) === 1);
        if (available && !paused) {
            activeTarget = available.id;
            interactButton.hidden = false;
            interactButton.textContent = available.label;
        }
        else {
            interactButton.hidden = true;
        }
        const puzzleStarted = game._wr_puzzle_started() === 1;
        glyphControls.hidden = !puzzleStarted || puzzleSolved || paused;
        element("glyph-progress").textContent = puzzleSolved
            ? "The sequence is complete."
            : "Glyph " + String(game._wr_puzzle_step() + 1) + " of 3";
        runtimeLabel.textContent = paused ? "Paused" : "Core connected";
    }
    function showInteractionMessage(result) {
        const messages = {
            1: "Gathered. The material has been added to your pack.",
            2: "The glyph console is open. Read the sequence and choose the three symbols.",
            3: "Runestone restored. The grove has changed.",
            4: "This runestone is already restored.",
            5: "Move closer to the marked place.",
            6: "The glyph console must be solved first.",
            7: "The runestone still needs one wood and two stones.",
            8: "That resource has already been gathered."
        };
        statusMessage.textContent = messages[result] ?? "The place is quiet.";
    }
    interactButton.addEventListener("click", () => {
        if (paused || activeTarget === 0)
            return;
        const result = game._wr_interact(activeTarget);
        showInteractionMessage(result);
        saveProgress();
        render();
    });
    document.querySelectorAll(".glyph-buttons button").forEach((button) => {
        button.addEventListener("click", () => {
            if (paused)
                return;
            const glyph = Number(button.dataset.glyph);
            const result = game._wr_activate_glyph(glyph);
            if (result === 1) {
                statusMessage.textContent = "Correct glyph. Continue the sequence.";
            }
            else if (result === 2) {
                statusMessage.textContent = "The glyph sequence is complete. The runestone can now be restored.";
            }
            else if (result === 3) {
                statusMessage.textContent = "That symbol was not next. The sequence has reset.";
            }
            else {
                statusMessage.textContent = "Inspect the console before entering glyphs.";
            }
            saveProgress();
            render();
        });
    });
    document.querySelectorAll(".direction-button").forEach((button) => {
        const begin = (event) => {
            event.preventDefault();
            try {
                button.setPointerCapture(event.pointerId);
            }
            catch {
                // Pointer capture is optional; the release events still stop movement.
            }
            startWalking(Number(button.dataset.x), Number(button.dataset.z));
        };
        const end = (event) => {
            event.preventDefault();
            stopWalking();
            render();
        };
        button.addEventListener("pointerdown", begin);
        button.addEventListener("pointerup", end);
        button.addEventListener("pointercancel", end);
        button.addEventListener("lostpointercapture", end);
    });
    pauseButton.addEventListener("click", () => pauseGame(!paused));
    element("reset-button").addEventListener("click", () => {
        if (!window.confirm("Restart the Veiled Grove and erase this device's local progress?"))
            return;
        stopWalking(false);
        game._wr_reset();
        try {
            localStorage.removeItem(SAVE_KEY);
        }
        catch {
            // The current in-memory session can still restart without storage access.
        }
        statusMessage.textContent = "A fresh grove is ready.";
        pauseGame(false);
        render();
    });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            saveProgress();
            pauseGame(true);
        }
    });
    window.addEventListener("beforeunload", saveProgress);
    const restoredSave = loadProgress();
    statusMessage.textContent = restoredSave
        ? "Your last saved grove has been restored."
        : "The Veiled Grove is ready. Begin by gathering the nearby wood.";
    render();
}
startGame().catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    const banner = document.getElementById("error-banner");
    if (banner) {
        banner.textContent = "The game core could not start: " + message;
        banner.hidden = false;
    }
    const runtime = document.getElementById("runtime-state");
    if (runtime)
        runtime.textContent = "Core failed to start";
    const status = document.getElementById("status-message");
    if (status)
        status.textContent = "Check the browser network and WebAssembly support, then reload.";
});
