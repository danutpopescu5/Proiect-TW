import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProiectForm from "../components/ProiectForm.jsx";
import {
  deleteProiect,
  fetchCategorii,
  fetchProiect,
  updateProiect,
} from "../api.js";
import { CLASE_BADGE, ETICHETE_PROIECT } from "../constants.js";
import styles from "./ProiectDetaliuPage.module.css";

export default function ProiectDetaliuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [proiect, setProiect] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchProiect(id), fetchCategorii()])
      .then(([dateProiect, dateCategorii]) => {
        if (!ignore) {
          setProiect(dateProiect);
          setCategorii(dateCategorii);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  // „Modifică” din CRUD
  async function handleSave(modificari) {
    const actualizat = await updateProiect(proiect.id, modificari);
    setProiect(actualizat);
    setEditare(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${proiect.titlu}”?`)) return;
    try {
      await deleteProiect(proiect.id);
      navigate("/"); // înapoi la listă după ștergere
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Se încarcă...
      </p>
    );
  }

  if (error && !proiect) {
    return (
      <section className="panel">
        <p className="error" data-testid="error">
          Proiectul nu a putut fi încărcat: {error}
        </p>
        <Link to="/">Înapoi la listă</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        ← Înapoi la listă
      </Link>

      {editare ? (
        <>
          <h2>Editează proiect</h2>
          <ProiectForm
            categorii={categorii}
            initial={proiect}
            onSubmit={handleSave}
            submitLabel="Salvează"
            resetDupaSalvare={false}
            arataStatus
          />
          <button
            type="button"
            className={styles.cancel}
            onClick={() => setEditare(false)}
          >
            Renunță
          </button>
        </>
      ) : (
        <>
          <h2 className={proiect.gata ? styles.done : undefined} data-testid="detail-title">
            {proiect.titlu}
          </h2>
          <dl className={styles.fields}>
            <dt>Etichetă</dt>
            <dd>
              <span className={`badge ${CLASE_BADGE[proiect.eticheta] || "badge-private"}`}>
                {ETICHETE_PROIECT[proiect.eticheta] || proiect.eticheta}
              </span>
            </dd>
            <dt>Categorie</dt>
            <dd>{proiect.categorie_nume ?? "Fără categorie"}</dd>
            <dt>Status</dt>
            <dd>{proiect.gata ? "Gata" : "Activ"}</dd>
            {proiect.created_at && (
              <>
                <dt>Creat la</dt>
                <dd>{new Date(proiect.created_at).toLocaleString("ro-RO")}</dd>
              </>
            )}
            {proiect.descriere && (
              <>
                <dt>Descriere</dt>
                <dd>{proiect.descriere}</dd>
              </>
            )}
            {proiect.locatie && (
              <>
                <dt>Locație</dt>
                <dd>{proiect.locatie}</dd>
              </>
            )}
            {proiect.data && (
              <>
                <dt>Data</dt>
                <dd>{proiect.data}</dd>
              </>
            )}
          </dl>
          {error && (
            <p className="error" data-testid="error">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <button
              className="btn"
              onClick={() => setEditare(true)}
              data-testid="detail-edit"
            >
              Editează
            </button>
            <button
              className="btn-danger"
              onClick={handleDelete}
              data-testid="detail-delete"
            >
              Șterge
            </button>
          </div>
        </>
      )}
    </section>
  );
}
