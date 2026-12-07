
var APP_VERSION = "0.5.1";

var scenes = ["forest", "rain", "ember", "midnight"];
var sceneIndex = 0;

var modes = {
    watch: {
        title: "Make yourself at home.",
        subtitle: "A little less noise. A little more you.",
        heading: "Your favourites",
        tiles: [
            ["Tubi", "Movies & TV", "https://tubitv.com/"],
            ["Prime Video", "Movies & series", "https://www.primevideo.com/"],
            ["YouTube", "Watch & explore", "https://www.youtube.com/tv"],
            ["Stremio", "Discover", "https://web.stremio.com/"],
            ["Plex", "Your library", "https://app.plex.tv/"],
            ["RTÉ Player", "Closer to home", "https://www.rte.ie/player/"]
        ]
    },

    focus: {
        title: "Find your quiet.",
        subtitle: "Make a little room for concentration.",
        heading: "Set the atmosphere",
        tiles: [
            ["Rain", "Soft & steady", "scene:rain"],
            ["Forest", "Natural calm", "scene:forest"],
            ["Midnight", "Minimal distraction", "scene:midnight"],
            ["YouTube", "Study & exercise", "https://www.youtube.com/tv"]
        ]
    },

    unwind: {
        title: "Nothing to rush for.",
        subtitle: "The rest of the evening is yours.",
        heading: "Choose your surroundings",
        tiles: [
            ["Embers", "Warm & cosy", "scene:ember"],
            ["Rainy evening", "Perfect for reading", "scene:rain"],
            ["Forest retreat", "Somewhere peaceful", "scene:forest"],
            ["Night sky", "Lights down", "scene:midnight"]
        ]
    }
};

function savePreference(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {}
}

function getPreference(key, fallback) {
    try {
        return localStorage.getItem(key) || fallback;
    } catch (error) {
        return fallback;
    }
}

function refreshApp() {
    var url = window.location.href
        .split("#")[0]
        .split("?")[0];

    window.location.replace(
        url + "?v=" + new Date().getTime()
    );
}

function updateClock() {
    var now = new Date();
    var hours = ("0" + now.getHours()).slice(-2);
    var minutes = ("0" + now.getMinutes()).slice(-2);

    document.getElementById("clock").textContent =
        hours + ":" + minutes;

    var days = [
        "Sunday", "Monday", "Tuesday",
        "Wednesday", "Thursday", "Friday", "Saturday"
    ];

    var months = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    document.getElementById("date").textContent =
        days[now.getDay()] + ", " +
        now.getDate() + " " +
        months[now.getMonth()];
}

function setScene(scene, restoring) {
    document.body.classList.remove("custom-atmosphere");

    document.body.setAttribute("data-scene", scene);

    sceneIndex = scenes.indexOf(scene);

    savePreference("still-scene", scene);
    if (!restoring) savePreference("still-atmosphere", "");

    if (typeof activeAtmosphere !== "undefined") {
        activeAtmosphere = null;
    }
}

function changeAtmosphere() {
    openAtmospheres();
}

function openTile(action) {
    if (action.indexOf("scene:") === 0) {
        var scene = action.split(":")[1];
        var mood = {rain:"somewhere-else", forest:"nostalgia", ember:"december", midnight:"after-dark"};
        if (mood[scene]) { selectAtmosphere(mood[scene]); enterCanvas(); }
        else setScene(scene);
        return;
    }

    window.location.href = action;
}

function createTile(item) {
    var button = document.createElement("button");
    button.className = "tile";
    button.textContent = item[0];

    var description = document.createElement("small");
    description.textContent = item[1];
    button.appendChild(description);

    button.addEventListener("click", function () {
        openTile(item[2]);
    });

    return button;
}

function setMode(mode) {
    var config = modes[mode];

    if (!config) return;

    document.getElementById("greeting").textContent =
        config.title;

    document.getElementById("subtitle").textContent =
        config.subtitle;

    document.getElementById("dock-title").textContent =
        config.heading;

    var buttons = document.querySelectorAll(".mode");

    for (var i = 0; i < buttons.length; i++) {
        var selected =
            buttons[i].getAttribute("data-mode") === mode;

        buttons[i].className =
            selected ? "mode active" : "mode";

        buttons[i].setAttribute(
            "aria-pressed", selected ? "true" : "false"
        );
    }

    var container = document.getElementById("tiles");
    container.innerHTML = "";

    for (var j = 0; j < config.tiles.length; j++) {
        container.appendChild(
            createTile(config.tiles[j])
        );
    }

    savePreference("still-mode", mode);
}

function initialiseApp() {
    updateClock();
    setInterval(updateClock, 1000);

    document.getElementById("version").textContent =
        "v" + APP_VERSION;

    document.getElementById("refresh")
        .addEventListener("click", refreshApp);

    document.getElementById("atmosphere")
        .addEventListener("click", changeAtmosphere);

    document.getElementById("diagnostics")
        .addEventListener("click", function () {
            window.location.href = "diagnostics.html";
        });

    var buttons = document.querySelectorAll(".mode");

    for (var i = 0; i < buttons.length; i++) {
        buttons[i].addEventListener("click", function () {
            setMode(this.getAttribute("data-mode"));
        });
    }

    setScene(getPreference("still-scene", "forest"), true);
    setMode(getPreference("still-mode", "watch"));

    document.querySelector(".mode.active").focus();
}

document.addEventListener(
    "DOMContentLoaded", initialiseApp
);
