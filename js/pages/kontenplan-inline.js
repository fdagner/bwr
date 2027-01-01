"use strict";
/**
 * @file Inline-Logik des Kontenplan-Tools (kontenplan.html): Kontenliste, Auswahl und Zuordnung.
 */
// Zentrale Kontenliste aus js/helpers/utils.js
const myList2 = KONTENPLAN.map((k) => kontoLangBez(k.nr)); // zentrale Quelle: js/helpers/utils.js

/**
 * Filtert eine Kontenliste auf Einträge, die mit der angegebenen Ziffer beginnen.
 */
function filterListByFirstDigit(list, digit) {
  const filteredList = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i][0] === digit.toString()) {
      filteredList.push(list[i]);
    }
  }
  return filteredList;
}

/**
 * Zeigt in der Listenansicht nur die Konten an, die mit der gewählten Ziffer beginnen.
 */
function filterListByDigit(digit) {
  const filteredList = filterListByFirstDigit(myList2, digit);
  const listContainer = document.getElementById("list-container");
  listContainer.innerHTML = "";
  for (let i = 0; i < filteredList.length; i++) {
    const listItem = document.createElement("li");
    listItem.textContent = filteredList[i];
    listContainer.appendChild(listItem);
  }
}

/**
 * Zeigt alle Konten der jeweiligen Kontenliste in der Listenansicht an.
 */
function showAllAccounts() {
  const listContainer = document.getElementById("list-container");
  listContainer.innerHTML = "";
  for (let i = 0; i < myList2.length; i++) {
    const listItem = document.createElement("li");
    listItem.textContent = myList2[i];
    listContainer.appendChild(listItem);
  }
}

/**
 * Wertet die Kontenplan-Auswahl aus und zeigt alle oder nur passende Konten an.
 */
function handleDropdownChange() {
  const selectedValue = document.getElementById("kontenplan-dropdown").value;

  if (selectedValue === "all") {
    showAllAccounts();
  } else {
    filterListByDigit(parseInt(selectedValue, 10));
  }
}

/**
 * Filtert die Kontenliste anhand des Suchtexts und aktualisiert die Anzeige.
 */
function handleSearchInput() {
  const searchValue = document
    .getElementById("search-input")
    .value.toLowerCase();
  const filteredList = myList2.filter((item) =>
    item.toLowerCase().includes(searchValue),
  );
  const listContainer = document.getElementById("list-container");
  listContainer.innerHTML = "";
  for (let i = 0; i < filteredList.length; i++) {
    const listItem = document.createElement("li");
    listItem.textContent = filteredList[i];
    listContainer.appendChild(listItem);
  }
}
