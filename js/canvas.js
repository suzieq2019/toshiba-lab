
var activeAtmosphere = null;
var soundMode = "Silent";
var displayFit = "Fill";
var soundVolume = 0.5;
var audioAttempt = 0;
function settingKey(name) { return "still-" + activeAtmosphere.id + "-" + name; }
function stopAudio() { audioAttempt++; document.getElementById("scene-audio").pause(); }
function applySound() {
    var audio = document.getElementById("scene-audio");
    var video = document.getElementById("scene-video");
    stopAudio();
    video.muted = soundMode !== "Original" || !canvasActive;
    audio.volume = video.volume = soundVolume;
    if (canvasActive && soundMode === "Ambient" && activeAtmosphere.audio) {
        if (audio.getAttribute("src") !== activeAtmosphere.audio) audio.src = activeAtmosphere.audio;
        var attempt = audioAttempt;
        function failed() { if (attempt !== audioAttempt || !canvasActive) return; soundMode = "Silent"; updateCanvasButtons(); }
        try { var result = audio.play(); if (result && result.catch) result.catch(failed); } catch (e) { failed(); }
    }
    updateCanvasButtons();
}
function applyFit() {
    var bg = document.getElementById("scene-background");
    bg.setAttribute("data-fit", displayFit.toLowerCase());
    document.getElementById("scene-video").style.objectFit = displayFit === "Fill" ? "cover" : "contain";
    updateCanvasButtons();
}
function changeVolume(delta) {
    soundVolume = Math.max(0, Math.min(1, Math.round((soundVolume + delta)*10)/10));
    savePreference(settingKey("volume"), String(soundVolume));
    document.getElementById("scene-audio").volume = document.getElementById("scene-video").volume = soundVolume;
    updateCanvasButtons();
}
var canvasActive = false;
var atmosphereOpen = false;
var motionEnabled = false;
var controlsTimer = null;
var hintTimer = null;
var lastMouseX = -1;
var lastMouseY = -1;

function selectAtmosphere(id) {
    activeAtmosphere = null;
    for (var i = 0; i < atmospheres.length; i++) {
        if (atmospheres[i].id === id) {
            activeAtmosphere = atmospheres[i];
            break;
        }
    }

    if (!activeAtmosphere) return;
    stopAudio();
    soundMode = getPreference(settingKey("sound"), "Silent");
    if ((soundMode === "Ambient" && !activeAtmosphere.audio) || (soundMode === "Original" && !activeAtmosphere.video)) soundMode = "Silent";
    displayFit = getPreference(settingKey("fit"), "Fill");
    soundVolume = Math.max(0, Math.min(1, Number(getPreference(settingKey("volume"), "0.5")) || 0));
    applyFit();

    var background =
        document.getElementById("scene-background");

    var video =
        document.getElementById("scene-video");

    video.pause();
    video.muted = true;
    video.removeAttribute("src");
    video.load();
    video.style.display = "none";

    motionEnabled = false;

    background.style.backgroundColor =
        activeAtmosphere.colour;

    background.style.backgroundImage = "linear-gradient(145deg, " + activeAtmosphere.colour + ", #101820)";

    if (activeAtmosphere.image) {
        background.style.backgroundImage =
            'url("' + activeAtmosphere.image + '"), linear-gradient(145deg, ' + activeAtmosphere.colour + ', #101820)';
    }

    document.body.classList.add("custom-atmosphere");

    savePreference(
        "still-atmosphere",
        activeAtmosphere.id
    );

    updateCanvasButtons();
}

function openAtmospheres() {
    atmosphereOpen = true;

    var panel =
        document.getElementById("atmosphere-panel");

    var grid =
        document.getElementById("atmosphere-grid");

    grid.innerHTML = "";

    for (var i = 0; i < atmospheres.length; i++) {
        (function (item) {
            var button = document.createElement("button");

            button.className = "atmosphere-card";
            button.style.backgroundColor = item.colour;

            if (item.image) {
                button.style.backgroundImage =
                    'linear-gradient(transparent, rgba(0,0,0,.85)), url("' +
                    item.image + '")';
            }

            var title = document.createElement("strong");
            title.textContent = item.name;

            var description = document.createElement("small");
            description.textContent = item.description;

            button.appendChild(title);
            button.appendChild(description);

            button.addEventListener("click", function () {
                selectAtmosphere(item.id);
                closeAtmospheres();
            });

            grid.appendChild(button);
        })(atmospheres[i]);
    }

    panel.hidden = false;

    document.querySelector(".dashboard").hidden = true;

    grid.querySelector("button").focus();
}

function closeAtmospheres() {
    atmosphereOpen = false;

    document.getElementById(
        "atmosphere-panel"
    ).hidden = true;

    document.querySelector(".dashboard").hidden = false;

    document.getElementById("atmosphere").focus();
}

function updateCanvasButtons() {
    var video = document.getElementById("scene-video");

    var motion = document.getElementById("toggle-motion");

    motion.textContent = motionEnabled
        ? "Motion off"
        : "Motion on";

    motion.disabled =
        !activeAtmosphere || !activeAtmosphere.video;

    document.getElementById("toggle-sound").disabled = !activeAtmosphere || (!activeAtmosphere.video && !activeAtmosphere.audio);
    document.getElementById("toggle-sound").textContent = "Sound: " + soundMode;
    document.getElementById("display-fit").textContent = "Display: " + displayFit;
    document.getElementById("volume-up").textContent = "Volume + (" + Math.round(soundVolume*100) + "%)";
    document.getElementById("volume-down").textContent = "Volume -";
}

function toggleMotion() {
    if (!activeAtmosphere || !activeAtmosphere.video) {
        return;
    }

    var video = document.getElementById("scene-video");

    if (motionEnabled) {
        showStillImage();
        return;
    }

    if (!video.getAttribute("src")) {
        video.src = activeAtmosphere.video;
    }

    video.style.display = "block";
    video.muted = soundMode !== "Original";
    motionEnabled = true;

    var playback;
    try { playback = video.play(); } catch (error) {
        showStillImage();
        return;
    }

    if (playback && playback.catch) {
        playback.catch(function () {
            showStillImage();
        });
    }

    updateCanvasButtons();
}

function showStillImage() {
    var video = document.getElementById("scene-video");
    video.pause();
    video.style.display = "none";
    video.muted = true;
    motionEnabled = false;
    updateCanvasButtons();
}

function showCanvasControls() {
    if (!canvasActive) return;

    var controls =
        document.getElementById("canvas-controls");

    clearTimeout(hintTimer);
    controls.hidden = false;

    document.getElementById("canvas-hint").hidden = true;

    var first = controls.querySelector(
        "button:not([disabled])"
    );

    if (first) first.focus();

    resetControlsTimer();
}

function hideCanvasControls() {
    if (!canvasActive) return;
    clearTimeout(controlsTimer);
    clearTimeout(hintTimer);
    var controls = document.getElementById("canvas-controls");
    if (controls.contains(document.activeElement)) document.activeElement.blur();
    controls.hidden = true;
    document.getElementById("advanced-controls").hidden = true;
    document.getElementById("canvas-settings").setAttribute("aria-expanded", "false");
    var hint = document.getElementById("canvas-hint");
    hint.textContent = "Press OK to show controls · Esc to return home";
    hint.hidden = false;
    hintTimer = setTimeout(function () { hint.hidden = true; }, 4000);
}

function resetControlsTimer() {
    clearTimeout(controlsTimer);
    if (canvasActive && !document.getElementById("canvas-controls").hidden) {
        controlsTimer = setTimeout(hideCanvasControls, 15000);
    }
}

function enterCanvas() {
    if (!activeAtmosphere) {
        selectAtmosphere("somewhere-else");
    }

    canvasActive = true;
    applyFit();
    applySound();

    document.body.classList.add("canvas-active");

    document.querySelector(".dashboard").hidden = true;

    document.getElementById("canvas-hint").hidden = false;

    document.getElementById("advanced-controls").hidden = true;
    document.getElementById("canvas-settings").setAttribute("aria-expanded", "false");
    if (activeAtmosphere.video) toggleMotion();
    showCanvasControls();
}

function exitCanvas() {
    canvasActive = false;
    stopAudio();

    clearTimeout(controlsTimer);
    clearTimeout(hintTimer);

    var video = document.getElementById("scene-video");

    video.pause();
    video.style.display = "none";
    video.muted = true;

    motionEnabled = false;

    document.body.classList.remove("canvas-active");

    document.getElementById(
        "canvas-controls"
    ).hidden = true;

    document.getElementById(
        "canvas-hint"
    ).hidden = true;

    document.querySelector(".dashboard").hidden = false;

    document.getElementById("canvas").focus();

    updateCanvasButtons();
}

function initialiseCanvas() {
    document.getElementById("hide-controls").addEventListener("click", hideCanvasControls);
    document.addEventListener("mousemove", function (event) {
        if (!canvasActive) return;
        if (event.clientX === lastMouseX && event.clientY === lastMouseY) return;
        lastMouseX = event.clientX;
        lastMouseY = event.clientY;
        if (document.getElementById("canvas-controls").hidden) showCanvasControls();
        else resetControlsTimer();
    });
    document.getElementById("scene-background").addEventListener("click", function () {
        if (canvasActive) showCanvasControls();
    });
    document.getElementById("canvas")
        .addEventListener("click", enterCanvas);

    document.getElementById("close-atmospheres")
        .addEventListener("click", closeAtmospheres);

    document.getElementById("canvas-settings").addEventListener("click", function () {
        var panel = document.getElementById("advanced-controls");
        panel.hidden = !panel.hidden;
        this.setAttribute("aria-expanded", String(!panel.hidden));
        resetControlsTimer();
    });

    document.getElementById("canvas-controls")
        .addEventListener("click", resetControlsTimer);

    document.getElementById("toggle-motion")
        .addEventListener("click", toggleMotion);

    document.getElementById("toggle-sound").addEventListener("click", function () {
        var choices = ["Silent"];
        if (activeAtmosphere.video) choices.push("Original");
        if (activeAtmosphere.audio) choices.push("Ambient");
        soundMode = choices[(choices.indexOf(soundMode)+1)%choices.length];
        savePreference(settingKey("sound"), soundMode);
        applySound();
    });
    document.getElementById("display-fit").addEventListener("click", function () {
        var choices = ["Fill", "Fit", "Ambient"];
        displayFit = choices[(choices.indexOf(displayFit)+1)%choices.length];
        savePreference(settingKey("fit"), displayFit);
        applyFit();
    });
    document.getElementById("volume-down").addEventListener("click", function () { changeVolume(-0.1); });
    document.getElementById("volume-up").addEventListener("click", function () { changeVolume(0.1); });
    document.getElementById("scene-audio").addEventListener("error", function () {
        if (!canvasActive || soundMode !== "Ambient") return;
        stopAudio(); soundMode = "Silent"; updateCanvasButtons();
        showCanvasControls();
        var hint = document.getElementById("canvas-hint"); hint.textContent = "Ambient audio unavailable. Check the audio file."; hint.hidden = false;
    });
    window.addEventListener("pagehide", stopAudio);

    document.getElementById("exit-canvas")
        .addEventListener("click", exitCanvas);

    document.getElementById("scene-video")
        .addEventListener("error", function () {
            showStillImage();
            if (canvasActive) {
                showCanvasControls();
                var hint = document.getElementById("canvas-hint");
                hint.textContent = "Video unavailable. Still image shown.";
                hint.hidden = false;
            }
        });

    var saved = getPreference("still-atmosphere", "");

    if (saved) selectAtmosphere(saved);
}

document.addEventListener(
    "DOMContentLoaded", initialiseCanvas
);
