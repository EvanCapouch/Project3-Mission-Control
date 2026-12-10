(() => {
  "use strict";

  const STORAGE_KEY = "missionControlMissions";
  const starterMissions = [
    { id: "1", missionName: "Artemis Nova", destination: "Moon", launchStart: "2026-03-01", launchEnd: "2026-03-10", description: "Lunar orbit and surface science mission" },
    { id: "2", missionName: "Red Horizon", destination: "Mars", launchStart: "2026-09-15", launchEnd: "2026-10-05", description: "Long-duration research stay at Mars orbital station" },
    { id: "3", missionName: "Station Sentinel", destination: "Space Station", launchStart: "2025-12-01", launchEnd: "2025-12-20", description: "Maintenance and crew rotation to deep-orbit station" },
    { id: "4", missionName: "Europa Quest", destination: "Europa", launchStart: "2027-04-10", launchEnd: "2027-05-01", description: "Ice-penetrating probe deployment and sample analysis" },
    { id: "5", missionName: "Titan Skydancer", destination: "Titan", launchStart: "2027-10-01", launchEnd: "2027-11-01", description: "Atmospheric balloon survey and surface drone landing" }
  ];

  function readMissions() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === null) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(starterMissions));
        return [...starterMissions];
      }
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) throw new Error("Mission data is not an array.");
      return parsed.filter(item => item && typeof item === "object" &&
        ["id", "missionName", "destination", "launchStart", "launchEnd", "description"]
          .every(key => typeof item[key] === "string"));
    } catch (error) {
      console.error("Could not read saved mission data:", error);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(starterMissions)); } catch (storageError) {
        console.error("Could not restore starter mission data:", storageError);
      }
      return [...starterMissions];
    }
  }

  function saveMissions(missions) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(missions));
      return true;
    } catch (error) {
      console.error("Could not save mission data:", error);
      return false;
    }
  }

  function setError(input, message) {
    if (!input) return;
    input.setAttribute("aria-invalid", message ? "true" : "false");
    const errorElement = document.getElementById(input.id + "-error");
    if (errorElement) errorElement.textContent = message;
  }

  function initMissionForm() {
    const form = document.getElementById("mission-form");
    if (!form) return;

    const nameInput = document.getElementById("mission-name");
    const destinationInput = document.getElementById("destination");
    const customField = document.getElementById("custom-destination-field");
    const customInput = document.getElementById("custom-destination");
    const startInput = document.getElementById("launch-start");
    const endInput = document.getElementById("launch-end");
    const descriptionInput = document.getElementById("description");
    const status = document.getElementById("form-status");

    destinationInput.addEventListener("change", () => {
      const showCustom = destinationInput.value === "Other";
      customField.hidden = !showCustom;
      customInput.required = showCustom;
      if (!showCustom) { customInput.value = ""; setError(customInput, ""); }
    });

    form.addEventListener("submit", event => {
      event.preventDefault();
      let valid = true;
      const checks = [
        [nameInput, nameInput.value.trim() ? "" : "Enter a mission name."],
        [destinationInput, destinationInput.value ? "" : "Choose a destination."],
        [customInput, destinationInput.value === "Other" && !customInput.value.trim() ? "Enter the destination." : ""],
        [startInput, startInput.value ? "" : "Choose a launch-window start date."],
        [endInput, endInput.value ? "" : "Choose a launch-window end date."],
        [descriptionInput, descriptionInput.value.trim() ? "" : "Enter a short mission description."]
      ];
      checks.forEach(([input, message]) => { setError(input, message); if (message) valid = false; });
      if (startInput.value && endInput.value && endInput.value < startInput.value) {
        setError(endInput, "The closing date must be on or after the opening date.");
        valid = false;
      }
      if (!valid) {
        status.textContent = "Please correct the highlighted fields and try again.";
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const missions = readMissions();
      const destination = destinationInput.value === "Other" ? customInput.value.trim() : destinationInput.value;
      missions.push({
        id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
        missionName: nameInput.value.trim(),
        destination,
        launchStart: startInput.value,
        launchEnd: endInput.value,
        description: descriptionInput.value.trim()
      });
      if (saveMissions(missions)) {
        form.reset();
        customField.hidden = true;
        customInput.required = false;
        form.querySelectorAll("[aria-invalid]").forEach(input => setError(input, ""));
        status.textContent = "Mission saved. Open the Mission Log to review it.";
      } else {
        status.textContent = "The mission could not be saved. Check your browser storage settings and try again.";
      }
    });
  }

  function initMissionTable() {
    const tableBody = document.getElementById("mission-table-body");
    if (!tableBody) return;

    const searchInput = document.getElementById("mission-search");
    const destinationFilter = document.getElementById("destination-filter");
    const sortSelect = document.getElementById("sort-order");
    const displayedCount = document.getElementById("displayed-count");
    const totalCount = document.getElementById("total-count");
    const destinationCount = document.getElementById("destination-count");
    const tableMessage = document.getElementById("table-message");
    const selectionStatus = document.getElementById("selection-status");
    const clearButton = document.getElementById("clear-all");
    let missions = readMissions();
    let selectedId = null;

    function escapeHTML(value) {
      return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      })[character]);
    }

    function updateFilterOptions() {
      const current = destinationFilter.value;
      const destinations = [...new Set(missions.map(mission => mission.destination))].sort();
      destinationFilter.innerHTML = '<option value="">All destinations</option>' +
        destinations.map(destination => '<option value="' + escapeHTML(destination) + '">' + escapeHTML(destination) + '</option>').join("");
      if (destinations.includes(current)) destinationFilter.value = current;
    }

    function render() {
      updateFilterOptions();
      const query = searchInput.value.trim().toLowerCase();
      let visible = missions.filter(mission => {
        const matchesQuery = [mission.missionName, mission.destination, mission.description].some(value => value.toLowerCase().includes(query));
        return matchesQuery && (!destinationFilter.value || mission.destination === destinationFilter.value);
      });
      const sort = sortSelect.value;
      visible.sort((a, b) => {
        if (sort === "start-desc") return b.launchStart.localeCompare(a.launchStart);
        if (sort === "name-asc") return a.missionName.localeCompare(b.missionName);
        if (sort === "name-desc") return b.missionName.localeCompare(a.missionName);
        return a.launchStart.localeCompare(b.launchStart);
      });

      displayedCount.textContent = String(visible.length);
      totalCount.textContent = String(missions.length);
      destinationCount.textContent = String(new Set(missions.map(mission => mission.destination)).size);

      if (!visible.length) {
        tableBody.innerHTML = '<tr><td colspan="5">No missions match these filters. Try another search or add a mission.</td></tr>';
      } else {
        tableBody.innerHTML = visible.map(mission => `
          <tr data-id="${escapeHTML(mission.id)}" tabindex="0" aria-selected="${mission.id === selectedId ? "true" : "false"}" class="${mission.id === selectedId ? "selected" : ""}">
            <td><span class="mission-name">${escapeHTML(mission.missionName)}</span><span class="mission-id">ID: ${escapeHTML(mission.id)}</span></td>
            <td>${escapeHTML(mission.destination)}</td>
            <td>${escapeHTML(mission.launchStart)}<br>to ${escapeHTML(mission.launchEnd)}</td>
            <td>${escapeHTML(mission.description)}</td>
            <td class="row-actions"><button class="delete-button" type="button" data-delete-id="${escapeHTML(mission.id)}" aria-label="Delete ${escapeHTML(mission.missionName)}">Delete</button></td>
          </tr>`).join("");
      }
      selectionStatus.textContent = selectedId ? "A mission is highlighted. Select another row to change the highlight." : "No mission selected.";
      clearButton.disabled = missions.length === 0;
      clearButton.style.opacity = clearButton.disabled ? ".45" : "1";
    }

    function selectRow(row) {
      selectedId = row.dataset.id;
      render();
      const selected = tableBody.querySelector('[data-id="' + CSS.escape(selectedId) + '"]');
      if (selected) selected.focus();
    }

    tableBody.addEventListener("click", event => {
      const deleteButton = event.target.closest("[data-delete-id]");
      if (deleteButton) {
        event.stopPropagation();
        const id = deleteButton.dataset.deleteId;
        const mission = missions.find(item => item.id === id);
        if (!mission || !window.confirm('Delete "' + mission.missionName + '" from the mission log?')) return;
        missions = missions.filter(item => item.id !== id);
        if (selectedId === id) selectedId = null;
        saveMissions(missions);
        tableMessage.textContent = "Mission deleted.";
        render();
        return;
      }
      const row = event.target.closest("tr[data-id]");
      if (row) selectRow(row);
    });

    tableBody.addEventListener("keydown", event => {
      if ((event.key === "Enter" || event.key === " ") && event.target.matches("tr[data-id]")) {
        event.preventDefault();
        selectRow(event.target);
      }
    });

    [searchInput, destinationFilter, sortSelect].forEach(control => control.addEventListener("input", render));
    clearButton.addEventListener("click", () => {
      if (!missions.length || !window.confirm("Delete every saved mission? This cannot be undone.")) return;
      missions = [];
      selectedId = null;
      saveMissions(missions);
      tableMessage.textContent = "All missions have been cleared.";
      render();
    });
    render();
  }

  // The shared script runs on both pages; each page initializes only the elements it contains.
  initMissionForm();
  initMissionTable();
})();