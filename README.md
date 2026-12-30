# আমার কাগজপত্র

A small Bangla web app that tracks when papers expire in Bangladesh: tax token, fitness, advance income tax, insurance, driving licence, passport, national ID and anything else you name.

- Bangla by default, with an English switch in the header. `/?lang=en` opens it in English.
- No database, login or server. Each person's entries and photos stay in their own browser.
- "ব্যাকআপ নিন" saves everything to one file; "ব্যাকআপ ফেরান" loads it on another device.
- GoatCounter counts visits through one image request. It gets no entries or photos.
- Reminders go through Google Calendar or a calendar file (.ics).

Never commit a backup file here: it holds personal papers.

Plain HTML, CSS and JavaScript with no build step. To run locally: `python3 -m http.server`, then open http://localhost:8000.
