const imageInput = document.getElementById("imageInput");
const browseBtn = document.getElementById("browseBtn");
const dropArea = document.getElementById("dropArea");

const simulationType = document.getElementById("simulationType");
const simulateBtn = document.getElementById("simulateBtn");
const downloadBtn = document.getElementById("downloadBtn");

const originalCanvas = document.getElementById("originalCanvas");
const simulatedCanvas = document.getElementById("simulatedCanvas");

const originalCtx = originalCanvas.getContext("2d");
const simulatedCtx = simulatedCanvas.getContext("2d");

const imageInfo = document.getElementById("imageInfo");

let uploadedImage = new Image();

browseBtn.addEventListener("click", () => {

    imageInput.click();

});

imageInput.addEventListener("change", (event) => {

    const file = event.target.files[0];

    if (!file) return;

    loadImage(file);

});

dropArea.addEventListener("dragover", (event) => {

    event.preventDefault();

    dropArea.style.borderColor = "#60a5fa";

    dropArea.style.background = "rgba(255,255,255,.08)";

});

dropArea.addEventListener("dragleave", () => {

    dropArea.style.borderColor = "rgba(255,255,255,.3)";

    dropArea.style.background = "transparent";

});

dropArea.addEventListener("drop", (event) => {

    event.preventDefault();

    dropArea.style.borderColor = "rgba(255,255,255,.3)";

    dropArea.style.background = "transparent";

    const file = event.dataTransfer.files[0];

    if (!file) return;

    loadImage(file);

});

function loadImage(file){

    const reader = new FileReader();

    reader.onload = function(e){

        uploadedImage.onload = function(){

            drawOriginalImage();

            imageInfo.innerHTML = `
                <strong>Name:</strong> ${file.name}<br>
                <strong>Size:</strong> ${(file.size / 1024).toFixed(1)} KB<br>
                <strong>Resolution:</strong> ${uploadedImage.width} × ${uploadedImage.height}
            `;

        };

        uploadedImage.src = e.target.result;

    };

    reader.readAsDataURL(file);

}

function drawOriginalImage(){

    originalCanvas.width = uploadedImage.width;
    originalCanvas.height = uploadedImage.height;

    simulatedCanvas.width = uploadedImage.width;
    simulatedCanvas.height = uploadedImage.height;

    originalCtx.clearRect(
        0,
        0,
        originalCanvas.width,
        originalCanvas.height
    );

    simulatedCtx.clearRect(
        0,
        0,
        simulatedCanvas.width,
        simulatedCanvas.height
    );

    originalCtx.drawImage(
        uploadedImage,
        0,
        0
    );

    simulatedCtx.drawImage(
        uploadedImage,
        0,
        0
    );

}

simulateBtn.addEventListener("click", () => {

    if (!uploadedImage.src){

        alert("Please upload an image first.");

        return;

    }

    simulateColorBlindness();

});

function simulateColorBlindness() {

    const imageData = simulatedCtx.getImageData(
        0,
        0,
        simulatedCanvas.width,
        simulatedCanvas.height
    );

    const pixels = imageData.data;

    const mode = simulationType.value;

    for (let i = 0; i < pixels.length; i += 4) {

        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];

        let nr = r;
        let ng = g;
        let nb = b;

        switch (mode) {

            case "protanopia":

                nr = 0.567 * r + 0.433 * g;
                ng = 0.558 * r + 0.442 * g;
                nb = 0.242 * g + 0.758 * b;

                break;

            case "deuteranopia":

                nr = 0.625 * r + 0.375 * g;
                ng = 0.700 * r + 0.300 * g;
                nb = 0.300 * g + 0.700 * b;

                break;

            case "tritanopia":

                nr = 0.950 * r + 0.050 * g;
                ng = 0.433 * g + 0.567 * b;
                nb = 0.475 * g + 0.525 * b;

                break;

            case "achromatopsia":

                const gray =
                    0.299 * r +
                    0.587 * g +
                    0.114 * b;

                nr = gray;
                ng = gray;
                nb = gray;

                break;

            default:

                nr = r;
                ng = g;
                nb = b;

        }

        pixels[i] = Math.min(255, nr);
        pixels[i + 1] = Math.min(255, ng);
        pixels[i + 2] = Math.min(255, nb);

    }

    simulatedCtx.putImageData(
        imageData,
        0,
        0
    );

}

simulationType.addEventListener("change", () => {

    if (!uploadedImage.src) return;

    drawOriginalImage();

    simulateColorBlindness();

});

downloadBtn.addEventListener("click", () => {

    if (!uploadedImage.src) {

        alert("Please upload an image first.");

        return;

    }

    const link =
        document.createElement("a");

    link.download =
        `simulation-${simulationType.value}.png`;

    link.href =
        simulatedCanvas.toDataURL("image/png");

    link.click();

});

window.addEventListener("load", () => {

    originalCtx.fillStyle = "#0f172a";

    originalCtx.fillRect(
        0,
        0,
        originalCanvas.width,
        originalCanvas.height
    );

    simulatedCtx.fillStyle = "#0f172a";

    simulatedCtx.fillRect(
        0,
        0,
        simulatedCanvas.width,
        simulatedCanvas.height
    );

});