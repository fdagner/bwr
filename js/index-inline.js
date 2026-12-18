/**
 * @file File-level description.
 *
 * Provides named functions used by the associated HTML page(s).
 */
const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const dropZoneText = document.getElementById("dropZoneText");

// Source-derived values; review when the underlying legal basis changes.
dropZone.addEventListener("click", () => fileInput.click());

// Source-derived values; review when the underlying legal basis changes.
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.style.borderColor = "var(--accent-color)";
  dropZone.style.background = "#f0f8ff";
  dropZoneText.textContent = "Loslassen zum Hochladen";
});

// Source-derived values; review when the underlying legal basis changes.
dropZone.addEventListener("dragleave", () => {
  dropZone.style.borderColor = "#ccc";
  dropZone.style.background = "white";
  dropZoneText.textContent = "Datei hierher ziehen oder klicken";
});

// Source-derived values; review when the underlying legal basis changes.
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.style.borderColor = "#ccc";
  dropZone.style.background = "white";
  dropZoneText.textContent = "Datei hierher ziehen oder klicken";

  const files = e.dataTransfer.files;
  if (files.length > 0) {
    fileInput.files = files;
    handleFileUpload(); // Deine Upload-Funktion aufrufen
    dropZoneText.textContent = "Hochgeladen: " + files[0].name;
  }
});

/**
 * Implements updateLocalStorageStatus.
 *
 * @param {any} status
 * @returns {unknown}
 */
function updateLocalStorageStatus(status) {
  document.getElementById("localStorageStatus").textContent = status;
}

/**
 * Implements loadUploadedDataFromLocalStorage.
 *
 * @returns {unknown}
 */
function loadUploadedDataFromLocalStorage() {
  const uploadedDataJSON = localStorage.getItem("uploadedYamlCompanyData");
  if (uploadedDataJSON) {
    updateLocalStorageStatus("Daten werden aus dem Browserspeicher verwendet.");
    try {
      const uploadedData = JSON.parse(uploadedDataJSON);
      // Source-derived values; review when the underlying legal basis changes.
    } catch (error) {
      console.error("Error parsing uploaded data from Local Storage:", error);
    }
  } else {
    updateLocalStorageStatus("Standarddaten werden verwendet.");
  }
}

// Source-derived values; review when the underlying legal basis changes.
loadUploadedDataFromLocalStorage();
