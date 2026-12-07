
function getRows() {
    if (atmosphereOpen) {
        var cards = document.querySelectorAll(
            ".atmosphere-card"
        );

        var rows = [];
        for (var i = 0; i < cards.length; i += 3) {
            rows.push(Array.prototype.slice.call(cards, i, i + 3));
        }
        rows.push(document.querySelectorAll("#close-atmospheres"));
        return rows;
    }

    if (canvasActive) {
        var rows = [document.querySelectorAll("#canvas-controls .canvas-row:first-child button:not([disabled])")];
        if (!document.getElementById("advanced-controls").hidden) rows.push(document.querySelectorAll("#advanced-controls button:not([disabled])"));
        return rows;
    }

    return [
        document.querySelectorAll(".mode"),
        document.querySelectorAll(".tile"),
        document.querySelectorAll(".footer button")
    ];
}

function navigate(direction) {
    var rows = getRows();
    var current = document.activeElement;
    var row = 0;
    var column = 0;
    var found = false;

    for (var r = 0; r < rows.length; r++) {
        for (var c = 0; c < rows[r].length; c++) {
            if (rows[r][c] === current) {
                row = r;
                column = c;
                found = true;
            }
        }
    }

    if (!found) {
        if (rows[0] && rows[0][0]) rows[0][0].focus();
        return;
    }

    if (direction === "left") {
        column = Math.max(0, column - 1);
    }

    if (direction === "right") {
        column = Math.min(
            rows[row].length - 1, column + 1
        );
    }

    if (direction === "up" || direction === "down") {
        var nextRow = direction === "up"
            ? Math.max(0, row - 1)
            : Math.min(rows.length - 1, row + 1);

        if (nextRow !== row) {
            var currentRect = current.getBoundingClientRect();
            var center = currentRect.left + currentRect.width / 2;

            var closest = 0;
            var distance = Infinity;

            for (var i = 0; i < rows[nextRow].length; i++) {
                var rect = rows[nextRow][i].getBoundingClientRect();
                var target = rect.left + rect.width / 2;
                var difference = Math.abs(center - target);

                if (difference < distance) {
                    closest = i;
                    distance = difference;
                }
            }

            row = nextRow;
            column = closest;
        }
    }

    if (rows[row][column]) {
        rows[row][column].focus();
    }
}

document.addEventListener("keydown", function (event) {
    var key = event.keyCode;

    if (key === 27 && atmosphereOpen) {
    event.preventDefault();
    closeAtmospheres();
    return;
}

if (canvasActive) {
    if (key === 27) {
        event.preventDefault();
        exitCanvas();
        return;
    }

    if (document.getElementById("canvas-controls").hidden) {
        if (key === 13 || (key >= 37 && key <= 40)) {
            event.preventDefault();
            showCanvasControls();
            return;
        }
    }

    resetControlsTimer();
}

    var directions = {
        37: "left",
        38: "up",
        39: "right",
        40: "down"
    };

    if (directions[key]) {
        event.preventDefault();
        event.stopPropagation();
        navigate(directions[key]);
    }

    if (key === 13) {
        var active = document.activeElement;

        if (active && active.tagName === "BUTTON" && !active.disabled) {
            event.preventDefault();

            if (!event.repeat) {
                active.click();
            }
        }
    }

    if (key === 27) {
        event.preventDefault();

        var selected = document.querySelector(".mode.active");

        if (selected) selected.focus();
    }
});
