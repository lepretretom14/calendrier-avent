const calendarContainer = document.getElementById("calendar");
const modal = document.getElementById("modal");
const closeBtn = document.getElementById("close-btn");
const stageImage = document.getElementById("stage-image");
const paperStage = document.getElementById("paper-stage");
const instructionText = document.getElementById("instruction-text");
const toast = document.getElementById("toast");
const downloadBtn = document.getElementById("download-btn");

// Configuration des dates (8 au 24 décembre)
const START_DAY = 8;
const END_DAY = 24;
const TARGET_MONTH = 11; // 11 = Décembre en JavaScript

// Images des boules de papier
const IMG_BOULE_1 = "BouleDePapier1.png";
const IMG_BOULE_2 = "BouleDePapier(en 2eme).png";

let currentStep = 0;
let activeCaseNumber = null;

// Récupère les cases déjà ouvertes
let openedCases = JSON.parse(localStorage.getItem("openedAdventCases")) || [];

// Date actuelle
const today = new Date();
const currentMonth = today.getMonth();
const currentDate = today.getDate();

// Générer les cases du 8 au 24 décembre
for (let day = START_DAY; day <= END_DAY; day++) {

    // 8 décembre = caseIndex 1
    // 23 décembre = caseIndex 16
    const caseIndex = day - START_DAY + 1;

    const box = document.createElement("div");
    box.classList.add("day-box");

    const isUnlocked =
        (currentMonth === TARGET_MONTH && day <= currentDate) ||
        (currentMonth > TARGET_MONTH);

    const isToday = (currentMonth === TARGET_MONTH && day === currentDate);

    if (isUnlocked) {
        box.classList.add("unlocked");
        if (isToday) box.classList.add("today");
        if (openedCases.includes(caseIndex)) box.classList.add("opened");
    } else {
        box.classList.add("locked");
    }

    box.innerHTML = `
        <span class="day-number">${day}</span>
        <span class="month-label">Décembre</span>
    `;

    box.addEventListener("click", () => {
        if (!isUnlocked) {
            box.classList.remove("shake");
            void box.offsetWidth;
            box.classList.add("shake");
            showToast(`Patience ! Reviens le ${day} décembre ❤️`);
            return;
        }

        openCase(caseIndex, box);
    });

    calendarContainer.appendChild(box);
}


function openCase(caseIndex, boxElement) {

    // La case du 23 décembre correspond à caseIndex 16
    if (caseIndex === 16) {
        const link = document.createElement("a");
        link.href = "2nd_mounth.pdf";
        link.download = "2nd_mounth.pdf";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        if (!openedCases.includes(caseIndex)) {
            openedCases.push(caseIndex);
            localStorage.setItem("openedAdventCases", JSON.stringify(openedCases));
            boxElement.classList.add("opened");
        }

        return;
    }

    // Fonctionnement normal pour toutes les autres cases
    activeCaseNumber = caseIndex;
    currentStep = 1;

    updateModalStage();
    modal.classList.remove("hidden");

    if (!openedCases.includes(caseIndex)) {
        openedCases.push(caseIndex);
        localStorage.setItem("openedAdventCases", JSON.stringify(openedCases));
        boxElement.classList.add("opened");
    }
}


// Cliquer sur la boule de papier
paperStage.addEventListener("click", () => {
    if (currentStep < 3) {
        currentStep++;
        updateModalStage();
    }
});

function updateModalStage() {

    stageImage.style.animation = "none";
    void stageImage.offsetWidth;
    stageImage.style.animation = "";

    if (currentStep === 1) {
        stageImage.src = IMG_BOULE_1;
        stageImage.classList.remove("final-note");
        instructionText.textContent = "Clique sur la boule de papier pour commencer à la déplier...";

    } else if (currentStep === 2) {
        stageImage.src = IMG_BOULE_2;
        stageImage.classList.remove("final-note");
        instructionText.textContent = "Encore un petit clic pour l'ouvrir complètement...";

    } else if (currentStep === 3) {
        stageImage.src = `case${activeCaseNumber}.png`;
        stageImage.classList.add("final-note");
        instructionText.textContent = "❤️";
        paperStage.style.cursor = "default";
    }

    // Afficher le bouton UNIQUEMENT sur le 23 décembre
    // et uniquement après l'apparition de l'image finale
    downloadBtn.hidden = !(activeCaseNumber === 16 && currentStep === 3);
}

// Aide au diagnostic si une image est introuvable
stageImage.addEventListener("error", () => {
    console.error("Image introuvable :", stageImage.src);
    instructionText.textContent = `Fichier introuvable : ${stageImage.getAttribute("src")}`;
});

// Fermeture de la fenêtre
closeBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
});

function closeModal() {
    modal.classList.add("hidden");
    paperStage.style.cursor = "pointer";
    downloadBtn.hidden = true;
}

// Notification
let toastTimeout;

function showToast(message) {
    toast.textContent = message;
    toast.classList.remove("hidden");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.add("hidden");
    }, 2500);
}
