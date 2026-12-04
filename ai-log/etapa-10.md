# Stage 10: AI log

## Tools
- Antigravity / Gemini

## Conversations
- Configurarea mediului MariaDB în Docker prin `docker-compose.yml` (imagine `mariadb:11.4`, volum persistent `db_data`, healthcheck și montarea `database/schema.sql`), alături de `.env.example` și `.gitignore` la rădăcina repository-ului.
- Definirea schemei relaționale în `database/schema.sql` cu `SET NAMES utf8mb4`, trei tabele (`users`, `categorii`, `proiecte`), chei primare și chei străine (`ON DELETE CASCADE` pe `user_id`, `ON DELETE SET NULL` pe `categorie_id`), `ENUM('Formula Student', 'Drift', 'Private')`, `BOOLEAN` și date inițiale de test.
- Conectarea backendului Express 5 la MariaDB prin `mysql2` și `dotenv` (`backend/src/db.js`, `backend/src/server.js` cu `SELECT 1` la pornire și `backend/.env.example`), rescrierea rutelor `backend/src/routes/proiecte.js` cu interogări parametrizate (`?`) și `LEFT JOIN categorii`, plus ruta `GET /categorii` în `backend/src/routes/categorii.js`.
- Extinderea validării în `backend/src/validation.js` pentru `categorie_id` (`null` sau întreg pozitiv) și tratarea erorii de cheie străină `ER_NO_REFERENCED_ROW_2` ca `400` în `backend/src/app.js`.
- Actualizarea frontendului pentru CRUD complet și categorii: `fetchCategorii` în `frontend/src/api.js`, refolosirea `ProiectForm.jsx` pentru adăugare și editare (cu `select` de categorie și bifă `Finalizat`), afișarea categoriei pe `ProiectCard.jsx`, încărcarea în paralel cu `Promise.all` în `ProiectePage.jsx`, respectiv editare (`PATCH`) și ștergere (`DELETE` cu confirmare) în `ProiectDetaliuPage.jsx`.

## Key requests
### 1. Schema bazei de date și Docker Compose adaptate la tema StudioDNG
- Asked: Cum adaptez schema din Etapa 10 (tabelele `users`, `categorii`, `proiecte`) pentru proiectul StudioDNG fără a pierde câmpurile existente și respectând verificarea automată?
- Got: `database/schema.sql` cu `users`, `categorii` și `proiecte` (păstrând `eticheta` ca `ENUM` sincronizat cu `validation.js`/`constants.js` și câmpurile opționale `descriere`, `locatie`, `data` nullable), plus `docker-compose.yml` și `.env.example` configurate pentru o clonă curată.
- Changed or rejected: Am păstrat `categorii` și ruta `/categorii` conform `tw.json` (`"categories": "categorii"`), cu categorii specifice motorsport (`Competiții`, `Comercial`, `Portofoliu`).

### 2. Interogări parametrizate, `LEFT JOIN` și tratarea erorii de cheie străină
- Asked: Cum rescriu rutele din `backend/src/routes/proiecte.js` pentru MariaDB astfel încât să evit SQL injection, să returnez numele categoriei și să transform erorile de cheie străină în `400`?
- Got: Toate valorile trimise de client trec prin parametri `?` în `pool.query`, `SELECT_PROIECT` folosește `LEFT JOIN categorii`, `mapProiect` convertește `gata` cu `Boolean(row.gata)`, iar handler-ul de erori din `app.js` interceptează `ER_NO_REFERENCED_ROW_2` și răspunde cu `400`.
- Changed or rejected: La `PATCH /proiecte/:id`, coloanele actualizate sunt preluate exclusiv din cheile validate de `valideazaProiect`.

### 3. Formular refolosibil și editare/ștergere în pagina de detaliu
- Asked: Cum refolosesc `ProiectForm.jsx` pentru adăugare și editare, și cum adaug modurile de afișare/editare și ștergere în `ProiectDetaliuPage.jsx`?
- Got: `ProiectForm` primește `categorii`, `initial`, `onSubmit`, `submitLabel`, `resetDupaSalvare` și `arataStatus`; `ProiectDetaliuPage` încarcă proiectul și categoriile cu `Promise.all` și comută între afișare și formular prin state-ul `editare`.
- Changed or rejected: Am etichetat câmpul `eticheta` ca „Etichetă” și câmpul `categorie_id` ca „Categorie” pentru claritate în formular, păstrând atributele `data-testid` existente și adăugând `form-categorie_id`, `form-gata`, `detail-edit`, `detail-delete`.

## What I learned / what did not work
- Am înțeles diferența dintre interpolarea valorilor în SQL (vulnerabilă la SQL injection) și interogările parametrizate cu `?`, unde driverul `mysql2` trimite valorile separat de comanda SQL.
- Am văzut că MariaDB întoarce tipul `BOOLEAN` ca `0` sau `1`, fiind necesară conversia explicită cu `Boolean(row.gata)` pentru consistența cu interfața React.
- Am înțeles că scriptul din `/docker-entrypoint-initdb.d` rulează doar când volumul `db_data` este gol, iar resetarea bazei de date la datele inițiale se face cu `docker compose down -v` urmat de `docker compose up -d`.
