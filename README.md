# Cloud Security Dashboard

A frontend dashboard built with React, Vite and Zustand. The initial widget data comes from a JSON file. All security statistics displayed in the dashboard are sample data.

## Run locally

1. Install Node.js 18+.
2. Open a terminal in this folder.
3. Run `npm install`.
4. Run `npm run dev` and open the address shown in the terminal.

For a production build, run `npm run build`. To preview it, run `npm run preview`.

## Features

- Categories and widgets are loaded dynamically from `src/dashboard.json`.
- Add custom widgets with a title and text to any category.
- Remove widgets using the cross button on the card.
- Toggle existing widgets in the Manage widgets panel and apply the changes.
- Search all widgets by name or content, including hidden widgets.
- Widget visibility and newly created widgets persist in local storage.
- Responsive dashboard layout for desktop and mobile.

## Main files

- `src/main.jsx` contains the dashboard, widgets and management panel.
- `src/store.js` contains the Zustand store and widget actions.
- `src/dashboard.json` contains initial category and widget data.
- `src/style.css` contains the layout and styles.

The application uses no backend. The stored data belongs to the current browser.
