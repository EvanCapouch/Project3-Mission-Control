# Mission Control

A responsive, browser-based space mission planner and mission log built with semantic HTML, CSS, and vanilla JavaScript.

## Pages
- **Submit a Mission** (`index.html`): enter a mission name, destination, launch window, and description.
- **Mission Log** (`table.html`): search, filter by destination, sort, highlight a selected row, and delete individual or all records.

## Features
- Responsive mobile, tablet, and desktop layouts.
- Semantic landmarks, skip link, labeled controls, keyboard focus indicators, and live status messages.
- Required-field validation and launch date-range validation with field-level errors.
- Browser local storage under `missionControlMissions`.
- Five original starter records from `space_missions_data.txt`.
- Graceful handling of missing or malformed stored data.
- Shared JavaScript checks page-specific elements before initialization.

## Run locally
Open `index.html` in a modern browser, or use VS Code Live Server.

## Data note
Saved records are local to this browser and device; they do not sync automatically. The supplied text dataset is included as the original starter data reference, and the matching five records initialize local storage on first visit.

## Files
`index.html` — submission form · `table.html` — interactive mission log · `styles.css` — responsive styling · `script.js` — validation, storage, and interactions · `space_missions_data.txt` — starter dataset.
