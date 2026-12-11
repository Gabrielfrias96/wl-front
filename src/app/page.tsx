"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Gift, Sparkles, TreePine, ArrowRight, Link2 } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [budgetNote, setBudgetNote] = useState("");
  const [joinInput, setJoinInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, budgetNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No pudimos crear el grupo.");
        return;
      }
      router.push(`/g/${data.group.slug}`);
    } catch {
      setError("Error de conexión. Probá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  function handleJoin(e: FormEvent) {
    e.preventDefault();
    const cleaned = joinInput.trim();
    if (!cleaned) return;
    const match = cleaned.match(/\/g\/([^/?#]+)/);
    const slug = match ? match[1] : cleaned.replace(/^\/+/, "");
    router.push(`/g/${encodeURIComponent(slug)}`);
  }

  return (
    <>
      <header className="hero">
        <div className="hero-logo-wrap">
          <img
            src="/logo.svg"
            alt="Wishlist Navideña"
            width={68}
            height={68}
            className="brand-logo"
          />
        </div>
        <div className="badge">
          <Sparkles size={15} />
          Navidad 2026
        </div>
        <h1>Wishlist Navideña</h1>
        <p>
          Armá un grupo para tu familia o amigos, compartí el link y dejá que cada uno
          cargue su lista de regalos con links directos.
        </p>
      </header>

      <div className="grid-2">
        <section className="card card-gold">
          <h2>
            <TreePine size={20} color="#facc15" />
            Crear un grupo nuevo
          </h2>
          <p className="card-sub">
            Te generamos un link único para mandar por WhatsApp. Sin registro.
          </p>

          {error && <div className="error-box">{error}</div>}

          <form onSubmit={handleCreate}>
            <div className="field">
              <label htmlFor="group-name">Nombre del grupo</label>
              <input
                id="group-name"
                className="input"
                placeholder="Ej: Navidad Familia Frias"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                maxLength={80}
              />
            </div>

            <div className="field">
              <label htmlFor="budget-note">Presupuesto o nota (opcional)</label>
              <input
                id="budget-note"
                className="input"
                placeholder="Ej: Tope $40.000 · Intercambio el 24 a la noche"
                value={budgetNote}
                onChange={(e) => setBudgetNote(e.target.value)}
                maxLength={120}
              />
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              <Gift size={18} />
              {loading ? "Creando grupo..." : "Crear grupo y obtener link"}
            </button>
          </form>
        </section>

        <section className="card">
          <h2>
            <Link2 size={20} color="#facc15" />
            ¿Ya tenés un link?
          </h2>
          <p className="card-sub">
            Pegá el link o el código del grupo para entrar directo y ver las listas.
          </p>

          <form onSubmit={handleJoin}>
            <div className="field">
              <label htmlFor="join-slug">Link o código del grupo</label>
              <input
                id="join-slug"
                className="input"
                placeholder="familia-frias-a1b2c3"
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value)}
                required
              />
            </div>

            <button className="btn btn-ghost" type="submit" style={{ width: "100%" }}>
              Entrar al grupo
              <ArrowRight size={17} />
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
