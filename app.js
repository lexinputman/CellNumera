// ======================================================
// CONFIGURACIÓN
// ======================================================

const CELLS = [
    {
        name: "Neutrófilos Seg.",
        key: "q",
        image: "images/neutrofilos.png",
        isWBC: true
    },
{
    name: "Linfocitos",
    key: "w",
    image: "images/linfocitos.png",
    isWBC: true
},
{
    name: "Monocitos",
    key: "e",
    image: "images/monocitos.png",
    isWBC: true
},
{
    name: "Eosinófilos",
    key: "r",
    image: "images/eosinofilos.png",
    isWBC: true
},
{
    name: "Basófilos",
    key: "a",
    image: "images/basofilos.png",
    isWBC: true
},
{
    name: "Baciliformes",
    key: "s",
    image: "images/baciliformes.png",
    isWBC: true
},
{
    name: "Metamielocitos",
    key: "d",
    image: "images/metamielocitos.png",
    isWBC: true
},
{
    name: "Mielocitos",
    key: "f",
    image: "images/mielocitos.png",
    isWBC: true
},
{
    name: "Promielocitos",
    key: "z",
    image: "images/promielocitos.png",
    isWBC: true
},
{
    name: "Blastos",
    key: "x",
    image: "images/blastos.png",
    isWBC: true
},
{
    name: "Otros 1",
    key: "c",
    image: "images/otros-1.png",
    isWBC: true
},
{
    name: "Otros 2",
    key: "v",
    image: "images/otros-2.png",
    isWBC: true
},
{
    name: "Eritroblastos (nRBC)",
    key: "1",
    image: "images/eritroblastos.png",
    isWBC: false
},
{
    name: "Plaquetas",
    key: "2",
    image: "images/plaquetas.png",
    isWBC: false
},
{
    name: "Campos",
    key: "3",
    image: "images/campos.png",
    isWBC: false
},
{
    name: "Reticulocitos",
    key: "4",
    image: "images/reticulocitos.png",
    isWBC: false
}
];

// ======================================================
// ELEMENTOS DEL DOM
// ======================================================

const progressBar = document.getElementById("progressBar");
const totalText = document.getElementById("totalText");
const totalElement = document.getElementById("total");
const wbcInput = document.getElementById("wbcTotal");
const undoBtn = document.getElementById("undoBtn");
const resetBtn = document.getElementById("resetBtn");

const whiteCellsContainer =
document.getElementById("whiteCells");

const extraCellsContainer =
document.getElementById("extraCells");

const soundToggle =
document.getElementById("soundToggle");

const soundLabel =
document.getElementById("soundLabel");

const pdfBtn =
document.getElementById("pdfBtn");

// ======================================================
// ESTADO GLOBAL
// ======================================================

const state = {
    total: 0,
    history: [],
    counts: {},
    soundsEnabled: true
};

const isFirefoxAndroid =
    /Android/i.test(navigator.userAgent) &&
    /Firefox/i.test(navigator.userAgent);

const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (
        navigator.platform === "MacIntel" &&
        navigator.maxTouchPoints > 1
    );

// ======================================================
// ÍNDICES Y CONTADORES
// ======================================================

const cellsByKey = {};

CELLS.forEach(cell => {
    cellsByKey[cell.key] = cell;
    state.counts[cell.name] = 0;
});

// ======================================================
// SONIDOS
// ======================================================

const clickSound =
new Audio("sonidos/click.mp3");

const undoSound =
new Audio("sonidos/deshacer.mp3");

const finishSound =
new Audio("sonidos/finalizado.mp3");

// ======================================================
// FUNCIONES DE SONIDO
// ======================================================

function playSound(audio) {
    if (!state.soundsEnabled)
        return;

    audio.currentTime = 0;
    audio.play().catch(() => {});
}

function updateSoundLabel() {
    if (!soundLabel)
        return;

    soundLabel.textContent =
    state.soundsEnabled
    ? "🔊 Sonido"
    : "🔇 Silencio";
}

// ======================================================
// FUNCIONES DEL CONTADOR
// ======================================================

function addCell(cell) {

    if (
        cell.isWBC &&
        state.total >= 100
    ) {
        return;
    }

    state.counts[cell.name]++;

    if (cell.isWBC) {
        state.total++;
    }

    state.history.push(cell);

    playSound(clickSound);

    if (
        cell.isWBC &&
        state.total === 100
    ) {
        playSound(finishSound);
        alert("Conteo completado: 100 células");
    }
        
    render();
}

function undo() {

    if (!state.history.length)
        return;

    const cell =
    state.history.pop();

    state.counts[cell.name]--;

    if (cell.isWBC) {
        state.total--;
    }

    playSound(undoSound);

    render();
}

function resetCounter() {

    if (!confirm("¿Reiniciar contador?"))
        return;

    Object.keys(state.counts)
    .forEach(key => {
        state.counts[key] = 0;
    });

    state.total = 0;
    state.history = [];

    render();
}

// ======================================================
// FUNCIÓN DEL EXPORTADOR A PDF
// ======================================================

function exportPDF() {

    const totalWBC =
    parseInt(wbcInput.value) || 0;

    const now = new Date();

    const fecha =
    now.toLocaleString(
        "es-CL",
        {
            dateStyle: "full",
            timeStyle: "short"
        }
    );

    const nombreArchivo =
    `CellNumera_${
        now.getFullYear()
    }-${
        String(now.getMonth() + 1).padStart(2,"0")
    }-${
        String(now.getDate()).padStart(2,"0")
    }_${
        String(now.getHours()).padStart(2,"0")
    }-${
        String(now.getMinutes()).padStart(2,"0")
    }.pdf`;

    let filasLeucocitos = "";

    CELLS
    .filter(cell => cell.isWBC)
    .forEach(cell => {

        const count =
        state.counts[cell.name];

        if (count === 0) {
            return;
        }

        const porcentaje =
        (
            (count / state.total) * 100
        ).toFixed(1);

        const absoluto =
        calculateAbsolute(
            count,
            state.total,
            totalWBC
        ) || 0;

        filasLeucocitos += `
        <tr>
        <td>${cell.name}</td>
        <td>${porcentaje}%</td>
        <td>${absoluto.toLocaleString()}/µL</td>
        </tr>
        `;
    });

    const plaquetas =
    state.counts["Plaquetas"] * 2000;

    const reticulocitos =
    (
        state.counts["Reticulocitos"] / 10
    ).toFixed(1);

    const contenido = document.createElement("div");

    contenido.innerHTML = `
    <style>

    body {
        font-family: Arial, sans-serif;
        color: #222;
    }

    h1 {
        text-align: center;
        color: #9E158D;
        margin-bottom: 10px;
    }

    .subtitle {
        text-align: center;
        color: #666;
        margin-bottom: 30px;
    }

    .section {
        margin-top: 25px;
    }

    .section h2 {
        border-bottom: 2px solid #9E158D;
        padding-bottom: 5px;
        color: #9E158D;
    }

    table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 15px;
    }

    th {
        background: #9E158D;
        color: white;
    }

    th, td {
        padding: 10px;
        border: 1px solid #ccc;
        text-align: left;
    }

    .result-box {
        margin-top: 15px;
        padding: 15px;
        background: #f6f6f6;
        border-left: 5px solid #9E158D;
    }

    .ios-last-section {
        margin-bottom: 40px;
    }

    </style>

    <h1>CellNumera</h1>

    <div class="subtitle">
    ${fecha}
    </div>

    <div class="section">
    <h2>Recuento total de leucocitos</h2>

    <div class="result-box">
    ${totalWBC.toLocaleString()}/µL
    </div>
    </div>

    <div class="section">
    <h2>Fórmula leucocitaria</h2>

    <table>
    <thead>
    <tr>
    <th>Célula</th>
    <th>Relativo (%)</th>
    <th>Absoluto (/µL)</th>
    </tr>
    </thead>

    <tbody>
    ${filasLeucocitos}
    </tbody>
    </table>
    </div>

    <div class="section">
    <h2>Recuento plaquetario</h2>

    <div class="result-box">
    ${plaquetas.toLocaleString()}/µL
    </div>
    </div>

    <div class="section ios-last-section">
    <h2>Reticulocitos</h2>
    <div class="result-box">
    ${reticulocitos}%
    </div>
    </div>
    `;

const pdf = html2pdf()
    .set({
        margin: 10,
        filename: nombreArchivo,
        image: {
            type: "jpeg",
            quality: 1
        },
        html2canvas: {
            scale: isIOS ? 1.5 : 2,
            useCORS: true,
            scrollY: 0
        },
        jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "portrait"
        }
    })
    .from(contenido);
    
    if (isFirefoxAndroid || isIOS) {
    pdf.outputPdf("blob").then(blob => {
        const url = URL.createObjectURL(blob);
        window.open(url, "_blank");
    });
} else {
    pdf.save();
}

}

// ======================================================
// CÁLCULOS
// ======================================================

function calculateAbsolute(
    count,
    total,
    totalWBC
) {

    if (
        total <= 0 ||
        totalWBC <= 0
    ) {
        return null;
    }

    return Math.round(
        (count / total) *
        totalWBC
    );
}

// ======================================================
// RENDER
// ======================================================

function render() {

    totalText.textContent =
    `Total leucocitos: ${state.total} / 100`;

    totalElement.classList.toggle(
        "alert",
        state.total >= 100
    );

    progressBar.style.width =
    `${state.total}%`;

    whiteCellsContainer.innerHTML = "";
    extraCellsContainer.innerHTML = "";

    const totalWBC =
    parseInt(wbcInput.value) || 0;

    CELLS.forEach(cell => {

        const count =
        state.counts[cell.name];

        let resultText = null;

        if (cell.isWBC) {

            const absolute =
            calculateAbsolute(
                count,
                state.total,
                totalWBC
            );

            if (absolute !== null) {
                resultText =
                `${absolute.toLocaleString()}/µL`;
            }
        }

        else if (cell.name === "Plaquetas") {

            const platelets =
            count * 2000;

            resultText =
            `${platelets.toLocaleString()}/µL`;
        }

        else if (cell.name === "Reticulocitos") {

            const percentage =
            count / 10;

            resultText =
            `${percentage.toFixed(1)}%`;
        }

        const card =
        document.createElement("div");

        card.className = "card";

        card.innerHTML = `
        <div class="icon-container">
        <img
        src="${cell.image}"
        alt="${cell.name}"
        class="cell-icon"
        >

        <div class="shortcut-badge">
        ${cell.key.toUpperCase()}
        </div>
        </div>

        <h2>${cell.name}</h2>

        <div class="count">
        ${count}
        </div>

        ${
            resultText
            ? `<div class="absolute">
            ${resultText}
            </div>`
            : ""
        }
        `;

        card.addEventListener(
            "click",
            () => addCell(cell)
        );

        (
            cell.isWBC
            ? whiteCellsContainer
            : extraCellsContainer
        ).appendChild(card);

    });

    if (state.total < 75) {

        progressBar.style.background =
        "#2563eb";

    }
    else if (state.total < 100) {

        progressBar.style.background =
        "#f59e0b";

    }
    else {

        progressBar.style.background =
        "#16a34a";

    }
}

// ======================================================
// EVENTOS
// ======================================================

document.addEventListener(
    "keydown",
    event => {

        const key =
        event.key.toLowerCase();

        if (key === "u") {
            undo();
            return;
        }

        if (key === "escape") {
            resetCounter();
            return;
        }

        const cell =
        cellsByKey[key];

        if (cell) {
            addCell(cell);
        }
    }
);

undoBtn?.addEventListener(
    "click",
    undo
);

resetBtn?.addEventListener(
    "click",
    resetCounter
);

pdfBtn?.addEventListener(
    "click",
    exportPDF
);

soundToggle?.addEventListener(
    "change",
    () => {
        state.soundsEnabled =
        soundToggle.checked;

        localStorage.setItem(
            "soundsEnabled",
            state.soundsEnabled
        );

        updateSoundLabel();
    }
);

// ======================================================
// INICIALIZACIÓN
// ======================================================

state.soundsEnabled =
localStorage.getItem(
    "soundsEnabled"
) !== "false";

if (soundToggle) {
    soundToggle.checked =
    state.soundsEnabled;
}

updateSoundLabel();

if (isIOS) {
    document.documentElement.classList.add("ios");
}

render();

if ("serviceWorker" in navigator) {
    navigator.serviceWorker
    .register("./sw.js")
    .then(() => {
        console.log(
            "Service Worker registrado"
        );
    });
}
