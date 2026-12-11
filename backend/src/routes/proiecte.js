import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaProiect } from "../validation.js";

const router = Router();

// Regula de proprietate: fiecare interogare filtrează după req.user.id,
// adică după id-ul din token, niciodată după un user_id trimis de client.

// JOIN cu categorii, ca răspunsul să conțină și numele categoriei
const SELECT_PROIECT = `
  SELECT p.id, p.titlu, p.gata, p.eticheta, p.categorie_id,
         c.nume AS categorie_nume, p.descriere, p.locatie, p.data, p.created_at
  FROM proiecte p
  LEFT JOIN categorii c ON c.id = p.categorie_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1
function mapProiect(row) {
  return { ...row, gata: Boolean(row.gata) };
}

async function getProiect(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_PROIECT} WHERE p.id = ? AND p.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapProiect(rows[0]) : null;
}

// Validează :id și încarcă elementul, sau răspunde cu 400 / 404
async function loadProiect(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const proiect = await getProiect(id, req.user.id);
  if (!proiect) {
    res.status(404).json({ error: "Proiectul nu există" });
    return null;
  }
  return proiect;
}

// GET /proiecte
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_PROIECT} WHERE p.user_id = ? ORDER BY p.gata ASC, p.created_at DESC, p.id DESC`,
    [req.user.id]
  );
  res.json(rows.map(mapProiect));
});

// GET /proiecte/:id
router.get("/:id", async (req, res) => {
  const proiect = await loadProiect(req, res);
  if (proiect) res.json(proiect);
});

// POST /proiecte
router.post("/", async (req, res) => {
  const { erori, date } = valideazaProiect(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection
  const [result] = await pool.query(
    `INSERT INTO proiecte (user_id, categorie_id, titlu, gata, eticheta, descriere, locatie, data)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.user.id,
      date.categorie_id,
      date.titlu,
      date.gata,
      date.eticheta,
      date.descriere ?? null,
      date.locatie ?? null,
      date.data ?? null,
    ]
  );
  res.status(201).json(await getProiect(result.insertId, req.user.id));
});

// PATCH /proiecte/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const proiect = await loadProiect(req, res);
  if (!proiect) return;

  const { erori, date } = valideazaProiect(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const coloane = Object.keys(date); // doar câmpurile acceptate de valideazaProiect
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE proiecte SET ${set} WHERE id = ? AND user_id = ?`,
    [...coloane.map((col) => date[col]), proiect.id, req.user.id]
  );
  res.json(await getProiect(proiect.id, req.user.id));
});

// DELETE /proiecte/:id
router.delete("/:id", async (req, res) => {
  const proiect = await loadProiect(req, res);
  if (!proiect) return;

  await pool.query("DELETE FROM proiecte WHERE id = ? AND user_id = ?", [
    proiect.id,
    req.user.id,
  ]);
  res.status(204).end();
});

export default router;
