# Alay-Aq Frontend

HTML, CSS and JavaScript with five application routes and Kazakh/Russian interface localization.

## Run locally

From the repository root:

```bash
python -m http.server 5500 --bind 127.0.0.1 --directory src/frontend
```

Open http://127.0.0.1:5500/. Stop the server with Ctrl+C.

## Structure

- `js/pages/`: page rendering and interactions.
- `js/components/`: reusable interface elements.
- `js/services/`: HTTP transport and assessment contract.
- `js/utils/`: input validation and localized error mapping.
- `js/i18n/`: Kazakh and Russian dictionaries.
- `js/state/`: temporary assessment state.
- `css/pages/`: checker and results styles.

## Implementation status

- ALQ-183: Application shell and navigation.
- ALQ-184: Initial Home layout; verified news and API integration are pending.
- ALQ-185: Text and audio input forms, validation, localization and request states.
- ALQ-187: Initial rendering of assessment responses.
- Learn and Safety Assistant: navigation is available; functionality is pending.

The checker calls the backend API. The proposed localized contract sends `ui_language` separately from the input `language`; mixed text omits `language`. Backend support, response localization and STT quality must be verified before real integration is complete. Audio duration is checked when browser metadata is available; server-side validation is required in every case. Only the interface language preference is saved in browser storage.

## Frontend checks

From the repository root (Node.js 22):

```bash
node --test src/frontend/tests/*.test.mjs
```
