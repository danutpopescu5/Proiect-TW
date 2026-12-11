# StudioDNG - Motorsport Photography & Media

Aplicație web pentru gestionarea ședințelor foto și a proiectelor media din motorsport (Formula Student, Drift, sesiuni private).

## Câmpurile entității

| Câmp | Tip | Descriere | Valori permise / exemple |
| :--- | :--- | :--- | :--- |
| `id` | Number | Identificator unic al proiectului | `1`, `2`, `3` |
| `titlu` | String | Numele evenimentului sau ședinței foto | `"Formula Student Balkans 2026"` |
| `gata` | Boolean | Starea proiectului (finalizat sau activ) | `true` (Gata), `false` (Activ) |
| `eticheta` | String | Categoria proiectului foto | `"Formula Student"`, `"Drift"`, `"Private"` |

## Elemente de test

1. `{ id: 1, titlu: "Formula Student Balkans 2026", gata: false, eticheta: "Formula Student" }`
2. `{ id: 2, titlu: "Autofest Drift", gata: true, eticheta: "Drift" }`
3. `{ id: 3, titlu: "Private Session", gata: false, eticheta: "Private" }`

```json
[
  { "id": 1, "titlu": "Formula Student Balkans 2026", "gata": false, "eticheta": "Formula Student" },
  { "id": 2, "titlu": "Autofest Drift", "gata": true, "eticheta": "Drift" },
  { "id": 3, "titlu": "Private Session", "gata": false, "eticheta": "Private" }
]
```

## Stage 1: Static mockup
Pagina statică (HTML și CSS) cu antet personalizat, variabilă de temă întunecată și lista de proiecte foto se află în folderul `mockup/`.

## Stage 2: JavaScript data logic
Operațiile imutabile pe array-ul de obiecte (citire, filtrare, adăugare, comutare stare, ștergere și validare) sunt implementate în `mockup/proiecte.js`.

## Stage 3: Vite and React project
Aplicația se află acum în `frontend/`, construită cu Vite. Datele din etapa 2 au fost mutate în componenta principală; lista este încă afișată brut.

## Stage 4: components
Lista este randată din date prin intermediul a două componente:
- `ProiectList` primește întregul array și randează câte un card pentru fiecare element
- `ProiectCard` primește un singur element prin props și îl afișează

## Stage 5: local state and events
Lista este păstrată în state-ul React (`useState`). Bifarea și ștergerea funcționează direct din pagină, iar contoarele din antet se actualizează automat. Un buton din antet comută între tema luminoasă și cea întunecată. Modificările se pierd la refresh, problemă rezolvată în etapele 6 și 10.

## Stage 6: data from a mock API
Lista este servită de `json-server` din `db.json`. Aplicația o încarcă la pornire și afișează o stare de încărcare (`loading`) și o stare de eroare (`error`).

```bash
npm run api # terminal 1, http://localhost:3001
npm run dev # terminal 2, http://localhost:5173
```

## Stage 7: form and validation
Proiectele pot fi adăugate direct din pagină. Formularul este controlat și validat, iar fiecare modificare (adăugare, bifare, ștergere) este trimisă la API înainte de a apărea în listă.

## Stage 8: routing and detail page
Trei pagini gestionate cu React Router: lista de proiecte, o pagină de detaliu la `/proiecte/:id` și o pagină „Despre”, plus o pagină 404. Stilurile componentelor au fost mutate în CSS Modules.

## Stage 9: own backend
`json-server` a fost eliminat. API-ul este un server Express 5 în `backend/`, cu rute REST (`/proiecte` și `/proiecte/:id`), validare pe server (`valideazaProiect`, `parseId`), tratare centralizată a erorilor, endpoint `/health` și CORS configurat pentru `http://localhost:5173`. Datele sunt încă păstrate în memorie și se resetează la repornire.

```bash
# Verificare rapidă a API-ului cu curl (cât timp backendul rulează pe portul 3001)
curl -s -w ' -> %{http_code}\n' http://localhost:3001/proiecte
curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/proiecte -H "Content-Type: application/json" -d '{"titlu":"Din curl","eticheta":"Drift"}'
curl -s -w ' -> %{http_code}\n' -X POST http://localhost:3001/proiecte -H "Content-Type: application/json" -d '{"titlu":""}'
curl -s -w ' -> %{http_code}\n' http://localhost:3001/proiecte/999
curl -s -w ' -> %{http_code}\n' -X DELETE http://localhost:3001/proiecte/6
```

## Stage 10: MariaDB and full CRUD
MariaDB rulează în Docker. Datele sunt stocate în trei tabele (`users`, `categorii`, `proiecte`), cu chei străine (`ON DELETE CASCADE` / `ON DELETE SET NULL`), interogări parametrizate și un `LEFT JOIN` care aduce numele categoriei pentru fiecare proiect. CRUD-ul este complet, cu editare și ștergere din pagina de detaliu.

```bash
cp .env.example .env
cp backend/.env.example backend/.env
docker compose up -d
```

## Stage 11: authentication
Înregistrare și autentificare cu parole hash-uite și JWT. Fiecare proiect aparține unui utilizator, iar `user_id` provine întotdeauna din token, niciodată din corpul cererii. Conturi demo: `ana@studiodng.local` și `bogdan@studiodng.local`, parola `parola123`.

### Checklist Etapa 11

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| S11-R1 | înregistrarea creează cont; parola este salvată doar ca hash bcrypt | [`backend/src/routes/auth.js#L26-L54`](https://github.com/danutpopescu5/Proiect-TW/blob/a8297e077035de6e567f627b867bb62887da2fde/backend/src/routes/auth.js#L26-L54) | `SELECT parola_hash FROM users` |
| S11-R2 | autentificarea greșită răspunde `401` cu un mesaj care nu spune ce a fost greșit | [`backend/src/routes/auth.js#L56-L74`](https://github.com/danutpopescu5/Proiect-TW/blob/a8297e077035de6e567f627b867bb62887da2fde/backend/src/routes/auth.js#L56-L74) | parolă greșită, email inexistent |
| S11-R3 | ruta protejată răspunde `401` fără token | [`backend/src/app.js#L24`](https://github.com/danutpopescu5/Proiect-TW/blob/a8297e077035de6e567f627b867bb62887da2fde/backend/src/app.js#L24), [`backend/src/middleware/auth.js#L4-L20`](https://github.com/danutpopescu5/Proiect-TW/blob/a8297e077035de6e567f627b867bb62887da2fde/backend/src/middleware/auth.js#L4-L20) | `curl` fără antet `Authorization` |
| S11-R4 | doi utilizatori văd liste diferite | [`backend/src/routes/proiecte.js#L47-L53`](https://github.com/danutpopescu5/Proiect-TW/blob/a8297e077035de6e567f627b867bb62887da2fde/backend/src/routes/proiecte.js#L47-L53) (`req.user.id`) | autentificare ca Ana, apoi ca Bogdan |
| S11-R5 | elementul altui utilizator răspunde `404` la citire, modificare și ștergere | [`backend/src/routes/proiecte.js#L32-L44`](https://github.com/danutpopescu5/Proiect-TW/blob/a8297e077035de6e567f627b867bb62887da2fde/backend/src/routes/proiecte.js#L32-L44) (`loadProiect`) | `curl` cu token-ul Anei pe id-ul lui Bogdan |
| S11-R6 | `user_id` provine doar din `req.user.id` | [`backend/src/routes/proiecte.js`](https://github.com/danutpopescu5/Proiect-TW/blob/a8297e077035de6e567f627b867bb62887da2fde/backend/src/routes/proiecte.js) | căutare după `DEMO_USER_ID`, `req.body.user_id` |
| S11-R7 | reîncărcarea paginii păstrează sesiunea, butonul `Ieșire` o închide | [`frontend/src/auth/AuthContext.jsx#L11-L25`](https://github.com/danutpopescu5/Proiect-TW/blob/a8297e077035de6e567f627b867bb62887da2fde/frontend/src/auth/AuthContext.jsx#L11-L25) | refresh, apoi `Ieșire` |
| S11-R8 | secțiune Stage 11 în README + jurnal AI | [`README.md#L80-L82`](https://github.com/danutpopescu5/Proiect-TW/blob/a8297e077035de6e567f627b867bb62887da2fde/README.md#L80-L82), [`ai-log/etapa-11.md`](https://github.com/danutpopescu5/Proiect-TW/blob/a8297e077035de6e567f627b867bb62887da2fde/ai-log/etapa-11.md) | citire |
| S11-R9 | commit „Stage 11” publicat | [`commit a8297e0`](https://github.com/danutpopescu5/Proiect-TW/commit/a8297e077035de6e567f627b867bb62887da2fde) | istoric commit-uri |

## Cum se pornește aplicația

```bash
cp .env.example .env                          # rădăcină (MariaDB în Docker)
cp backend/.env.example backend/.env          # credențiale DB pentru backend
docker compose up -d                          # baza de date, port 3306
cd backend && npm install && npm run dev      # terminal 1, http://localhost:3001
cd frontend && npm install && npm run dev     # terminal 2, http://localhost:5173
```

Apoi deschide adresa afișată în terminalul frontend (`http://localhost:5173`).

## Stadiu
- [x] Stage 1: mockup static HTML și CSS
- [x] Stage 2: date și operații imutabile în JavaScript
- [x] Stage 3: proiect Vite și React
- [x] Stage 4: componente randate din date
- [x] Stage 5: state local și evenimente
- [x] Stage 6: date dintr-un mock API
- [x] Stage 7: formular și validare
- [x] Stage 8: rutare și pagină de detaliu
- [x] Stage 9: backend propriu cu Express
- [x] Stage 10: MariaDB și CRUD complet
- [x] Stage 11: autentificare cu JWT
- [ ] Stage 12: Docker Compose

### Checklist Etapa 6

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| S6-R1 | `npm run api` pornește, ruta afișează JSON | `frontend/package.json#L11`, `frontend/db.json` | deschide http://localhost:3001/proiecte |
| S6-R2 | datele nu mai sunt în codul React | `frontend/src/App.jsx#L11` (`useState([])`) | citire cod |
| S6-R3 | mesaj de încărcare în timpul așteptării | `frontend/src/App.jsx#L76` | `--delay 4000` |
| S6-R4 | mesaj de eroare când API-ul este oprit | `frontend/src/App.jsx#L77-L81` | oprește `npm run api`, refresh |
| S6-R5 | `fetch` doar în `api.js`, URL din env | `frontend/src/api.js#L1-L11`, `frontend/.env.example` | căutare după `fetch` |
| S6-R6 | secțiune Stage 6 în README + jurnal AI | `README.md`, `ai-log/etapa-06.md` | citire |
| S6-R7 | commit „Stage 6” publicat | link către commit | istoric commit-uri |

### Checklist Etapa 7

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| S7-R1 | formular controlat: `value` + `onChange` pe fiecare câmp | [`frontend/src/components/ProiectForm.jsx#L50-L75`](https://github.com/danutpopescu5/Proiect-TW/blob/ad3192936247de7472ed5783d51a6fdeec9962ca/frontend/src/components/ProiectForm.jsx#L50-L75) | citire cod |
| S7-R2 | titlu gol afișează eroare, nu se trimite nimic | [`frontend/src/components/ProiectForm.jsx#L18-L26`](https://github.com/danutpopescu5/Proiect-TW/blob/ad3192936247de7472ed5783d51a6fdeec9962ca/frontend/src/components/ProiectForm.jsx#L18-L26) | trimite gol, verifică Network |
| S7-R3 | elementul adăugat apare în listă și rezistă la refresh | [`frontend/src/App.jsx#L44-L47`](https://github.com/danutpopescu5/Proiect-TW/blob/ad3192936247de7472ed5783d51a6fdeec9962ca/frontend/src/App.jsx#L44-L47), [`frontend/src/api.js#L18-L25`](https://github.com/danutpopescu5/Proiect-TW/blob/ad3192936247de7472ed5783d51a6fdeec9962ca/frontend/src/api.js#L18-L25) | adaugă, refresh |
| S7-R4 | bifarea și ștergerea rezistă la refresh | [`frontend/src/App.jsx#L49-L67`](https://github.com/danutpopescu5/Proiect-TW/blob/ad3192936247de7472ed5783d51a6fdeec9962ca/frontend/src/App.jsx#L49-L67) | bifare/ștergere, refresh |
| S7-R5 | buton dezactivat la trimitere, formular golit doar la succes | [`frontend/src/components/ProiectForm.jsx#L28-L46`](https://github.com/danutpopescu5/Proiect-TW/blob/ad3192936247de7472ed5783d51a6fdeec9962ca/frontend/src/components/ProiectForm.jsx#L28-L46) | `--delay 3000`; oprește API și trimite |
| S7-R6 | `tw.json` și atributele `data-testid` din tabelul 7.3 | [`tw.json`](https://github.com/danutpopescu5/Proiect-TW/blob/ad3192936247de7472ed5783d51a6fdeec9962ca/tw.json), [`frontend/src/components/ProiectCard.jsx#L15-L42`](https://github.com/danutpopescu5/Proiect-TW/blob/ad3192936247de7472ed5783d51a6fdeec9962ca/frontend/src/components/ProiectCard.jsx#L15-L42) | `querySelectorAll` în consolă |
| S7-R7 | secțiune Stage 7 în README + jurnal AI | [`README.md`](https://github.com/danutpopescu5/Proiect-TW/blob/ad3192936247de7472ed5783d51a6fdeec9962ca/README.md), [`ai-log/etapa-07.md`](https://github.com/danutpopescu5/Proiect-TW/blob/ad3192936247de7472ed5783d51a6fdeec9962ca/ai-log/etapa-07.md) | citire |
| S7-R8 | commit „Stage 7” publicat | [`commit ad31929`](https://github.com/danutpopescu5/Proiect-TW/commit/ad3192936247de7472ed5783d51a6fdeec9962ca) | istoric commit-uri |

### Checklist Etapa 8

| ID | Cerință | Unde (permalink) | Cum se verifică |
| :--- | :--- | :--- | :--- |
| S8-R1 | navigarea din antet schimbă pagina fără reîncărcare | [`frontend/src/App.jsx#L9-L20`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/App.jsx#L9-L20), [`frontend/src/components/Layout.jsx#L31-L38`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/components/Layout.jsx#L31-L38) | click pe link-uri, verifică Network |
| S8-R2 | click pe un element deschide pagina lui de detaliu | [`frontend/src/components/ProiectCard.jsx#L21-L27`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/components/ProiectCard.jsx#L21-L27), [`frontend/src/pages/ProiectDetaliuPage.jsx#L54-L92`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/pages/ProiectDetaliuPage.jsx#L54-L92) | click pe un titlu |
| S8-R3 | refresh pe URL-ul de detaliu funcționează; id lipsă afișează eroare | [`frontend/src/pages/ProiectDetaliuPage.jsx#L13-L51`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/pages/ProiectDetaliuPage.jsx#L13-L51) | refresh `/proiecte/1`, deschide `/proiecte/999` |
| S8-R4 | URL necunoscut afișează pagina 404 a aplicației | [`frontend/src/App.jsx#L17`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/App.jsx#L17), [`frontend/src/pages/NotFoundPage.jsx#L3-L12`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/pages/NotFoundPage.jsx#L3-L12) | deschide `/ceva` |
| S8-R5 | fiecare componentă are `.module.css`; `index.css` doar stiluri comune | [`frontend/src/components/`](https://github.com/danutpopescu5/Proiect-TW/tree/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/components), [`frontend/src/pages/`](https://github.com/danutpopescu5/Proiect-TW/tree/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/pages), [`frontend/src/index.css`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/index.css) | citire |
| S8-R6 | atribute `data-testid` din tabelele 7.3 și 8.2; rută detaliu `/<resource>/:id` | [`frontend/src/components/Layout.jsx#L31`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/components/Layout.jsx#L31), [`frontend/src/components/ProiectCard.jsx#L7-L41`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/components/ProiectCard.jsx#L7-L41), [`frontend/src/pages/ProiectDetaliuPage.jsx#L54-L60`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/pages/ProiectDetaliuPage.jsx#L54-L60), [`frontend/src/pages/NotFoundPage.jsx#L5`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/frontend/src/pages/NotFoundPage.jsx#L5) | `querySelector` în consolă |
| S8-R7 | secțiune Stage 8 în README + jurnal AI | [`README.md`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/README.md), [`ai-log/etapa-08.md`](https://github.com/danutpopescu5/Proiect-TW/blob/83c6be9f614036556a278287ac73b9d94f116862/ai-log/etapa-08.md) | citire |
| S8-R8 | commit „Stage 8” publicat | [`commit 83c6be9`](https://github.com/danutpopescu5/Proiect-TW/commit/83c6be9f614036556a278287ac73b9d94f116862) | istoric commit-uri |

## Utilizare AI
În dezvoltarea acestui proiect s-au utilizat instrumente AI (Gemini / ChatGPT) pentru asistență la structurarea codului React, depanarea erorilor CSS/JSX și formatarea documentației. Jurnalele detaliate pentru fiecare etapă se găsesc în folderul `ai-log/`:
- [Stage 1 AI Log](ai-log/etapa-01.md)
- [Stage 2 AI Log](ai-log/etapa-02.md)
- [Stage 3 AI Log](ai-log/etapa-03.md)
- [Stage 4 AI Log](ai-log/etapa-04.md)
- [Stage 5 AI Log](ai-log/etapa-05.md)
- [Stage 6 AI Log](ai-log/etapa-06.md)
- [Stage 7 AI Log](ai-log/etapa-07.md)
- [Stage 8 AI Log](ai-log/etapa-08.md)
- [Stage 9 AI Log](ai-log/etapa-09.md)
- [Stage 10 AI Log](ai-log/etapa-10.md)
- [Stage 11 AI Log](ai-log/etapa-11.md)
