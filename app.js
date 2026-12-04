const progressBar =
document.getElementById("progressBar");

const totalText =
document.getElementById("totalText");

const wbcInput =
document.getElementById("wbcTotal");

const undoBtn =
document.getElementById("undoBtn");

const resetBtn =
document.getElementById("resetBtn");

const shortcuts = {
    "Neutrófilos Seg.": "Q",
    "Linfocitos": "W",
    "Monocitos": "E",
    "Eosinófilos": "R",
    "Basófilos": "A",
    "Baciliformes": "S",
    "Metamielocitos": "D",
    "Mielocitos": "F",
    "Promielocitos": "Z",
    "Blastos": "X",
    "Otros 1": "C",
    "Otros 2": "V",
    "Eritroblastos (nRBC)": "1",
    "Plaquetas": "2",
    "Campos": "3",
    "Reticulocitos": "4"
};

const whiteCells = {
    q: "Neutrófilos Seg.",
    w: "Linfocitos",
    e: "Monocitos",
    r: "Eosinófilos",
    a: "Basófilos",
    s: "Baciliformes",
    d: "Metamielocitos",
    f: "Mielocitos",
    z: "Promielocitos",
    x: "Blastos",
    c: "Otros 1",
    v: "Otros 2"
};

const extraCells = {
    1: "Eritroblastos (nRBC)",
    2: "Plaquetas",
    3: "Campos",
    4: "Reticulocitos"
};

const cellImages = {
    "Neutrófilos Seg.": "imágenes/neutrofilos.png",
    "Linfocitos": "imágenes/linfocitos.png",
    "Monocitos": "imágenes/monocitos.png",
    "Eosinófilos": "imágenes/eosinofilos.png",
    "Basófilos": "imágenes/basofilos.png",
    "Baciliformes": "imágenes/baciliformes.png",
    "Metamielocitos": "imágenes/metamielocitos.png",
    "Mielocitos": "imágenes/mielocitos.png",
    "Promielocitos": "imágenes/promielocitos.png",
    "Blastos": "imágenes/blastos.png",
    "Otros 1": "imágenes/otros-1.png",
    "Otros 2": "imágenes/otros-2.png",

    "Eritroblastos (nRBC)": "imágenes/eritroblastos.png",
    "Plaquetas": "imágenes/plaquetas.png",
    "Campos": "imágenes/campos.png",
    "Reticulocitos": "imágenes/reticulocitos.png"
};

const counts = {};

Object.values(whiteCells).forEach(cell => {
    counts[cell] = 0;
});

Object.values(extraCells).forEach(cell => {
    counts[cell] = 0;
});

let total = 0;

const history = [];

const totalElement = document.getElementById("total");
const whiteCellsContainer =
document.getElementById("whiteCells");

const extraCellsContainer =
document.getElementById("extraCells");

// SONIDO

const clickSound =
new Audio("sonidos/click.mp3");

const undoSound =
new Audio("sonidos/deshacer.mp3");

const finishSound =
new Audio("sonidos/finalizado.mp3");

const soundToggle =
document.getElementById("soundToggle");

const soundLabel =
document.getElementById("soundLabel");

let soundsEnabled = true;

// CONFIGURACIÓN DEL SONIDO

const savedSoundSetting =
localStorage.getItem("soundsEnabled");

if (
    savedSoundSetting !== null &&
    soundToggle
) {
    soundsEnabled =
    savedSoundSetting === "true";

    soundToggle.checked =
    soundsEnabled;
}

function updateSoundLabel() {

    if (!soundLabel)
        return;

    soundLabel.textContent =
    soundsEnabled
    ? "🔊 Sonido"
    : "🔇 Silencio";
}

updateSoundLabel();

if (soundToggle) {

    soundToggle.addEventListener(
        "change",
        () => {

            soundsEnabled =
            soundToggle.checked;

            localStorage.setItem(
                "soundsEnabled",
                soundsEnabled
            );

            updateSoundLabel();
        }
    );
}


// FUNCIÓN DEL SONIDO

function playSound(audio) {

    if (!soundsEnabled)
        return;

    audio.currentTime = 0;

    audio.play()
    .catch(() => {});
}

// LÓGICA

function addCell(cell, countsAsWBC) {

    if (countsAsWBC && total >= 100)
        return;

    counts[cell]++;

    if (countsAsWBC)
        total++;

    history.push({
        cell,
        countsAsWBC
    });

    playSound(clickSound);

    if (countsAsWBC && total === 100) {

        playSound(finishSound);

        alert("Conteo completado: 100 células");
    }

    render();
}


function undo() {

    if (history.length === 0)
        return;

    const lastAction = history.pop();

    counts[lastAction.cell]--;

    if (lastAction.countsAsWBC) {
        total--;
    }

    playSound(undoSound);

    render();
}

function resetCounter() {
    if (!confirm("¿Reiniciar contador?"))
        return;

    for (const cell in counts) {
        counts[cell] = 0;
    }

    total = 0;
    history.length = 0;

    render();
}

if (undoBtn) {
    undoBtn.addEventListener(
        "click",
        undo
    );
}

if (resetBtn) {
    resetBtn.addEventListener(
        "click",
        resetCounter
    );
}

render();

// TECLADO

document.addEventListener("keydown", event => {

    const key = event.key.toLowerCase();

    if (key === "u") {
        undo();
        return;
    }

    if (event.key === "Escape") {
        resetCounter();
        return;
    }

    if (whiteCells[key]) {
        addCell(
            whiteCells[key],
            true
        );
    }

    else if (extraCells[key]) {
        addCell(
            extraCells[key],
            false
        );
    }

});

// INTERFAZ

function render() {

    totalText.textContent =
    `Total leucocitos: ${total} / 100`;

    totalElement.classList.toggle(
        "alert",
        total >= 100
    );

    // Barra de progreso
    progressBar.style.width = `${total}%`;

    whiteCellsContainer.innerHTML = "";
    extraCellsContainer.innerHTML = "";

    for (const cell in counts) {

        const count = counts[cell];

        const isWhiteCell =
        Object.values(whiteCells)
        .includes(cell);

        const totalWBC =
        parseInt(wbcInput.value) || 0;

        const absoluteValue =
        total > 0 &&
        isWhiteCell &&
        totalWBC > 0
        ? Math.round(
            (count / total) *
            totalWBC
        )
        : null;

        const card =
        document.createElement("div");

        card.className = "card";

        card.innerHTML = `
        <div class="icon-container">
            <img
            src="${cellImages[cell]}"
            alt="${cell}"
            class="cell-icon"
            >

            <div class="shortcut-badge">
                ${shortcuts[cell]}
            </div>
        </div>

        <h2>${cell}</h2>

        <div class="count">
        ${count}
        </div>

        ${
            absoluteValue !== null
            ? `
            <div class="absolute">
                ${absoluteValue.toLocaleString()}/µL
            </div>
            `
            : ""
        }
        `;

        // Soporte táctil y mouse
        card.addEventListener("click", () => {
            addCell(cell, isWhiteCell);
        });

        if (isWhiteCell) {
            whiteCellsContainer
            .appendChild(card);
        }
        else {
            extraCellsContainer
            .appendChild(card);
        }
    }

    // Cambio de color de barra
    if (total < 75) {
        progressBar.style.background =
        "#2563eb";
    }
    else if (total < 100) {
        progressBar.style.background =
        "#f59e0b";
    }
    else {
        progressBar.style.background =
        "#16a34a";
    }

}

render();

if (
    "serviceWorker"
    in navigator
) {

    navigator.serviceWorker
    .register("./sw.js")
    .then(() => {

        console.log(
            "Service Worker registrado"
        );
    });
}
