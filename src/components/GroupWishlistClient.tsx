"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Gift,
  Plus,
  Search,
  Trash2,
  TreePine,
  X,
} from "lucide-react";
import { getMercadoLibreSearchUrl, getStorePreview } from "@/lib/storePreview";
import { avatarStyle } from "@/lib/avatar";

interface WishlistItem {
  id: string;
  participant_id: string;
  title: string;
  url: string;
  price: string | null;
  note: string | null;
  image_url: string | null;
  reserved: boolean;
  created_at: string;
}

interface Participant {
  id: string;
  name: string;
  items: WishlistItem[];
}

interface Group {
  id: string;
  slug: string;
  name: string;
  budget_note: string | null;
}

export default function GroupWishlistClient({ slug }: { slug: string }) {
  const [group, setGroup] = useState<Group | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [search, setSearch] = useState("");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [personName, setPersonName] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadGroup = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/groups/${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No pudimos cargar este grupo.");
        return;
      }
      setGroup(data.group);
      setParticipants(data.participants);
    } catch {
      setError("Error de conexión al cargar el grupo.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadGroup();
  }, [loadGroup]);

  async function copyLink() {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copiá el link del grupo:", shareUrl);
    }
  }

  async function handleAddItem(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/groups/${encodeURIComponent(slug)}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personName, title, url, price, note }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "No pudimos agregar el regalo.");
        return;
      }
      setTitle("");
      setUrl("");
      setPrice("");
      setNote("");
      setModalOpen(false);
      await loadGroup();
    } catch {
      setFormError("Error de conexión. Probá de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteItem(id: string) {
    const res = await fetch(`/api/items/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadGroup();
    }
  }

  function togglePerson(id: string) {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const filtered = participants.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.items.some((i) => i.title.toLowerCase().includes(q))
    );
  });

  if (loading) {
    return (
      <div className="empty-state">
        <TreePine size={36} color="#facc15" />
        <h3>Cargando lista navideña...</h3>
      </div>
    );
  }

  if (error || !group) {
    return (
      <div className="card empty-state">
        <Gift size={38} color="#facc15" />
        <h3>{error || "Grupo no encontrado"}</h3>
        <p style={{ marginBottom: 18 }}>
          Verificá que el link esté completo o creá un grupo nuevo.
        </p>
        <Link href="/" className="btn btn-gold">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return (
    <>
      <Link href="/" className="back-link">
        <ArrowLeft size={16} />
        Crear otro grupo
      </Link>

      <header className="group-header">
        <div className="group-title">
          <h1>
            <img
              src="/logo.svg"
              alt="Wishlist Navideña"
              width={40}
              height={40}
              className="brand-logo-sm"
            />
            {group.name}
          </h1>
          {group.budget_note && <p className="group-meta">{group.budget_note}</p>}
        </div>

        <div className="actions-row">
          <button className="btn btn-ghost" onClick={copyLink} type="button">
            {copied ? <Check size={17} /> : <Copy size={17} />}
            {copied ? "¡Link copiado!" : "Copiar link"}
          </button>
          <button
            className="btn btn-gold"
            onClick={() => setModalOpen(true)}
            type="button"
          >
            <Plus size={18} />
            Cargar mi wishlist
          </button>
        </div>
      </header>

      <div className="toolbar">
        <div className="search-wrap">
          <Search size={17} className="search-icon" />
          <input
            className="input search-input"
            placeholder="Buscar a alguien por nombre o regalo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-state">
          <Gift size={40} color="#facc15" />
          <h3>
            {participants.length === 0
              ? "Todavía nadie cargó su wishlist"
              : "No encontramos coincidencias"}
          </h3>
          <p style={{ marginBottom: 18 }}>
            {participants.length === 0
              ? "Sé el primero en sumar tus regalos con links y compartí el grupo."
              : `No hay nadie que coincida con "${search}".`}
          </p>
          {participants.length === 0 && (
            <button
              className="btn btn-gold"
              onClick={() => setModalOpen(true)}
              type="button"
            >
              <Plus size={18} />
              Cargar mi primer deseo
            </button>
          )}
        </div>
      ) : (
        <div className="participants-grid">
          {filtered.map((person, index) => {
            const q = search.trim().toLowerCase();
            const matchesItem =
              Boolean(q) &&
              person.items.some((i) => i.title.toLowerCase().includes(q));
            const isOpen =
              openIds[person.id] !== undefined
                ? openIds[person.id]
                : filtered.length === 1 || matchesItem;

            return (
              <article
                key={person.id}
                className={`person-card ${isOpen ? "is-open" : ""}`}
                style={{ animationDelay: `${Math.min(index * 45, 280)}ms` }}
              >
                <div
                  className="person-head"
                  role="button"
                  tabIndex={0}
                  aria-expanded={isOpen}
                  onClick={() => togglePerson(person.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      togglePerson(person.id);
                    }
                  }}
                >
                  <div className="person-name">
                    <div className="avatar" style={avatarStyle(person.name)}>
                      {person.name.slice(0, 1).toUpperCase()}
                    </div>
                    <span>{person.name}</span>
                  </div>
                  <div className="actions-row" style={{ alignItems: "center" }}>
                    <span className="count-pill">
                      {person.items.length}{" "}
                      {person.items.length === 1 ? "deseo" : "deseos"}
                    </span>
                    <button
                      className="btn btn-ghost btn-sm"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPersonName(person.name);
                        setModalOpen(true);
                      }}
                    >
                      <Plus size={14} />
                      Sumar
                    </button>
                    <ChevronDown
                      size={18}
                      className={`person-chevron ${isOpen ? "rotated" : ""}`}
                    />
                  </div>
                </div>

                <div className={`person-collapse ${isOpen ? "open" : ""}`}>
                  <div className="person-collapse-inner">
                    <div
                      className={`items-list ${person.items.length > 1 ? "items-grid" : "items-single"}`}
                    >
                      {person.items.map((item) => {
                        const hasUrl = Boolean(item.url?.trim());
                        const preview = hasUrl ? getStorePreview(item.url) : null;
                        const actionHref = hasUrl
                          ? item.url
                          : getMercadoLibreSearchUrl(item.title);
                        return (
                          <div key={item.id} className="wish-card">
                            {item.image_url ? (
                              <a
                                href={actionHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="wish-cover-wrap"
                              >
                                <img
                                  src={item.image_url}
                                  alt={item.title}
                                  className="wish-cover"
                                  loading="lazy"
                                />
                                {preview && (
                                  <span className="wish-cover-badge">
                                    <img
                                      src={preview.faviconUrl}
                                      alt=""
                                      width={14}
                                      height={14}
                                      className="store-favicon"
                                    />
                                    {preview.storeName}
                                  </span>
                                )}
                              </a>
                            ) : (
                              <div className="wish-banner">
                                {preview ? (
                                  <>
                                    <img
                                      src={preview.faviconUrl}
                                      alt=""
                                      width={16}
                                      height={16}
                                      className="store-favicon"
                                    />
                                    <span className="store-host">{preview.host}</span>
                                  </>
                                ) : (
                                  <>
                                    <Gift size={15} color="#facc15" />
                                    <span className="store-host">Sin link directo</span>
                                  </>
                                )}
                              </div>
                            )}

                            <div className="wish-body">
                              <a
                                href={actionHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="wish-title"
                              >
                                {item.title}
                              </a>

                              {(item.price || item.note) && (
                                <div className="wish-meta">
                                  {item.price && (
                                    <span className="wish-price">{item.price}</span>
                                  )}
                                  {item.note && (
                                    <span className="wish-note">{item.note}</span>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="wish-footer">
                              <a
                                href={actionHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`btn btn-sm wish-cta btn-store-${preview ? preview.variant : "ml"}`}
                              >
                                {preview ? (
                                  <>
                                    {preview.ctaLabel}
                                    <ExternalLink size={13} />
                                  </>
                                ) : (
                                  <>
                                    <Search size={13} />
                                    Buscar en Mercado Libre
                                  </>
                                )}
                              </a>
                              <button
                                className="btn btn-ghost btn-sm icon-only-btn"
                                type="button"
                                title="Eliminar regalo"
                                aria-label="Eliminar regalo"
                                onClick={() => deleteItem(item.id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="modal" role="dialog" aria-modal="true">
            <div className="sheet-handle" aria-hidden="true" />
            <div className="modal-head">
              <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Gift size={20} color="#facc15" />
                Agregar a mi wishlist
              </h2>
              <button
                className="btn btn-ghost btn-sm icon-only-btn"
                type="button"
                aria-label="Cerrar"
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {formError && <div className="error-box">{formError}</div>}

            <form onSubmit={handleAddItem}>
              <div className="field">
                <label htmlFor="person-name">Tu nombre</label>
                <input
                  id="person-name"
                  className="input"
                  placeholder="Ej: Gabriel"
                  autoComplete="given-name"
                  enterKeyHint="next"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={60}
                />
              </div>

              <div className="field">
                <label htmlFor="item-title">¿Qué regalo querés?</label>
                <input
                  id="item-title"
                  className="input"
                  placeholder="Ej: Camiseta titular talle M"
                  enterKeyHint="next"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  minLength={2}
                  maxLength={120}
                />
              </div>

              <div className="field">
                <label htmlFor="item-url">Link del producto (opcional)</label>
                <input
                  id="item-url"
                  className="input"
                  type="url"
                  inputMode="url"
                  autoCapitalize="none"
                  autoCorrect="off"
                  enterKeyHint="next"
                  placeholder="https://articulo.mercadolibre.com.ar/..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>

              <div className="form-row-2">
                <div className="field">
                  <label htmlFor="item-price">Precio aprox. (opcional)</label>
                  <input
                    id="item-price"
                    className="input"
                    placeholder="Ej: $35.000"
                    enterKeyHint="next"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    maxLength={40}
                  />
                </div>

                <div className="field">
                  <label htmlFor="item-note">Color / talle (opcional)</label>
                  <input
                    id="item-note"
                    className="input"
                    placeholder="Ej: Verde, talle M"
                    enterKeyHint="done"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={140}
                  />
                </div>
              </div>

              <button
                className="btn btn-primary"
                type="submit"
                disabled={submitting}
              >
                <Gift size={18} />
                {submitting ? "Guardando..." : "Guardar en mi wishlist"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
