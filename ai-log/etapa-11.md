# Stage 11: AI log

## Tools
- Antigravity / Gemini

## Conversations
- Instalarea pachetelor `bcryptjs` și `jsonwebtoken` în `backend/`, configurarea variabilelor `JWT_SECRET` și `JWT_EXPIRES_IN` în `backend/.env` și `backend/.env.example`, plus verificarea la pornire în `backend/src/server.js` (serverul refuză să pornească dacă `JWT_SECRET` lipsește sau are sub 32 de caractere).
- Actualizarea `database/schema.sql` cu doi utilizatori demo (`ana@studiodng.local` și `bogdan@studiodng.local`, parola `parola123` salvată ca hash bcrypt cu cost 10) și împărțirea proiectelor inițiale între cei doi utilizatori pentru demonstrarea separării datelor.
- Crearea rutelor de autentificare în `backend/src/routes/auth.js` (`POST /auth/register`, `POST /auth/login`, `GET /auth/me`), a middleware-ului `requireAuth` în `backend/src/middleware/auth.js`, protejarea rutei `/proiecte` în `backend/src/app.js` și înlocuirea constantei `DEMO_USER_ID` cu `req.user.id` în toate interogările din `backend/src/routes/proiecte.js`.
- Extinderea `frontend/src/api.js` pentru salvarea token-ului în `localStorage`, atașarea automată a antetului `Authorization: Bearer <token>` și delogarea automată la răspuns `401` pe rutele protejate.
- Implementarea contextului `AuthContext.jsx`, a învelișului pentru rute private `ProtectedRoute.jsx`, a paginilor controlate `LoginPage.jsx` și `RegisterPage.jsx` (împreună cu `AuthForm.module.css`) și actualizarea `Layout.jsx` / `Layout.module.css` cu numele utilizatorului autentificat și butonul `Ieșire`.

## Key requests
### 1. Autentificare cu bcrypt și JWT în backend + regula de proprietate
- Asked: Cum implementez înregistrarea, autentificarea și protejarea rutelor `/proiecte` cu JWT astfel încât hash-ul parolei să nu părăsească niciodată serverul și un utilizator să nu poată citi sau modifica proiectele altuia?
- Got: `backend/src/routes/auth.js` cu `bcrypt.hash(parola, 10)`, `bcrypt.compare`, funcția `userPublic` și același mesaj `401` pentru email inexistent sau parolă greșită; `backend/src/middleware/auth.js` care verifică semnătura JWT și populează `req.user`; `backend/src/routes/proiecte.js` fără `DEMO_USER_ID`, filtrând peste tot cu `AND user_id = ?` din `req.user.id` și răspunzând `404` la accesarea proiectului altui utilizator.
- Changed or rejected: Am păstrat câmpurile `nume`, `email`, `parola` pe `/auth/register` și `/auth/login` conform cerințelor de verificare automată și am adaptat ruta protejată la `/proiecte` și conturile demo la domeniul `@studiodng.local`.

### 2. Contextul de autentificare, rutele private și păstrarea sesiunii în React
- Asked: Cum păstrez sesiunea la reîncărcarea paginii, cum redirecționez vizitatorii neautentificați la `/login` cu revenire pe pagina cerută inițial și ce atribute `data-testid` sunt obligatorii?
- Got: `AuthContext.jsx` verifică token-ul salvat la pornire prin `GET /auth/me` și înregistrează `logout` ca handler pentru `401` în `api.js`; `ProtectedRoute.jsx` folosește `<Navigate to="/login" replace state={{ from: location }} />`, iar `LoginPage.jsx` revine la `location.state?.from?.pathname || "/"`.
- Changed or rejected: Am păstrat butonul de comutare a temei luminos/întunecat în `Layout.jsx`, mutând stilul containerului în `Layout.module.css` (`.controls`) și plasând butonul `Ieșire` (`data-testid="logout"`) în interiorul `<nav data-testid="nav">`, alături de atributele `login-email`, `login-password`, `login-submit` și `login-error` în `LoginPage.jsx`.

## What I learned / what did not work
- Am înțeles de ce `user_id` trebuie luat exclusiv din token-ul verificat pe server (`req.user.id`), niciodată din `req.body` sau parametri: orice câmp trimis de client poate fi modificat cu `curl`, pe când semnătura JWT nu poate fi falsificată fără `JWT_SECRET`.
- Am observat de ce la accesarea resursei altui utilizator serverul răspunde cu `404` (prin `WHERE p.id = ? AND p.user_id = ?`), nu cu `403`, pentru a nu confirma existența unor înregistrări private.
- La testarea în PowerShell pe Windows, am văzut că `$env:JWT_SECRET=""` șterge variabila din mediu și lasă `dotenv` să încarce valoarea din `backend/.env`, în timp ce o valoare scurtă (`$env:JWT_SECRET="prea_scurt"`) sau golirea valorii în `.env` declanșează corect oprirea serverului cu cod de ieșire `1`.
