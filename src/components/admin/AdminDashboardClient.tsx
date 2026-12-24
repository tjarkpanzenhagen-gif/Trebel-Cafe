"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import FewoPanel from "@/components/admin/FewoPanel";
import type { Apartment } from "@/lib/fewo-utils";
import type { MenuItem } from "@/lib/menu-store";

type Kategorie = MenuItem["kategorie"];
type TabKey = Kategorie | "fewo";

type FormData = Omit<MenuItem, "id">;

const KATEGORIEN: Record<Kategorie, string> = {
  wochenkarte: "Wochenkarte",
  fruehstueck: "Frühstück",
  fruehstueckExtras: "Frühstücksextras",
  mittagskarte: "Mittagskarte",
  kuchenUndGebaeck: "Kuchen & Gebäck",
  wein: "Wein & Sekt",
  heissgetraenke: "Heißgetränke",
  softgetraenke: "Softgetränke",
  bier: "Bier",
  eisKaltgetraenke: "Eis-Kaltgetränke",
};

const KATEGORIE_ENTRIES = Object.entries(KATEGORIEN) as [Kategorie, string][];
const TABS: [TabKey, string][] = [...KATEGORIE_ENTRIES, ["fewo", "🏠 Ferienwohnungen"]];

const EMPTY_FORM: FormData = {
  name: "",
  description: "",
  price: "",
  vegan: false,
  vegetarisch: false,
  glutenfrei: false,
  kategorie: "wochenkarte",
};

function Badge({ label }: { label: string }) {
  return (
    <span className="inline-block text-xs font-dm px-2 py-0.5 rounded-full bg-sage/20 text-sage border border-sage/30">
      {label}
    </span>
  );
}

function ItemCard({
  item,
  onEdit,
  onDelete,
}: {
  item: MenuItem;
  onEdit: (item: MenuItem) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="border border-sand rounded-xl p-4 bg-white flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-playfair text-espresso text-base truncate">{item.name}</h3>
          <p className="font-dm text-xs text-espresso/50 mt-0.5 line-clamp-2">
            {item.description}
          </p>
        </div>
        <p className="font-playfair text-terracotta text-sm font-semibold whitespace-nowrap">
          {item.price}
        </p>
      </div>
      <div className="flex gap-1 flex-wrap">
        {item.vegan && <Badge label="Vegan" />}
        {item.vegetarisch && <Badge label="Vegetarisch" />}
        {item.glutenfrei && <Badge label="Glutenfrei" />}
      </div>
      <div className="flex gap-2 mt-1">
        <button
          onClick={() => onEdit(item)}
          className="flex-1 text-xs font-dm py-1.5 rounded-lg border border-sand hover:border-terracotta hover:text-terracotta transition-colors"
        >
          Bearbeiten
        </button>
        <button
          onClick={() => onDelete(item.id)}
          className="flex-1 text-xs font-dm py-1.5 rounded-lg border border-sand hover:border-red-400 hover:text-red-500 transition-colors"
        >
          Löschen
        </button>
      </div>
    </div>
  );
}

function openModal(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal();
}

function Dialog({ label, className, onClose, children }: { label: string; className: string; onClose: () => void; children: ReactNode }) {
  return (
    <dialog
      ref={openModal}
      aria-label={label}
      onClose={onClose}
      className={`m-auto w-[calc(100%-2rem)] bg-white rounded-2xl shadow-xl backdrop:bg-espresso/40 backdrop:backdrop-blur-sm ${className}`}
    >
      {children}
    </dialog>
  );
}

function Modal({
  form,
  editingId,
  saving,
  saveError,
  onChange,
  onSave,
  onClose,
}: {
  form: FormData;
  editingId: string | null;
  saving: boolean;
  saveError: string;
  onChange: (form: FormData) => void;
  onSave: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog label={editingId ? "Gericht bearbeiten" : "Neues Gericht"} className="max-w-md" onClose={onClose}>
      <div className="p-6 border-b border-sand">
        <h2 className="font-playfair text-xl text-espresso">
          {editingId ? "Gericht bearbeiten" : "Neues Gericht"}
        </h2>
      </div>
      <div className="p-6 space-y-4">
        <div>
          <label htmlFor="gericht-name" className="block font-dm text-sm text-espresso/70 mb-1">Name *</label>
          <input
            id="gericht-name"
            type="text"
            value={form.name}
            onChange={(e) => onChange({ ...form, name: e.target.value })}
            className="w-full border border-sand rounded-lg px-3 py-2 font-dm text-sm text-espresso focus:outline-none focus:border-terracotta transition-colors"
          />
        </div>
        <div>
          <label htmlFor="gericht-beschreibung" className="block font-dm text-sm text-espresso/70 mb-1">Beschreibung</label>
          <textarea
            id="gericht-beschreibung"
            value={form.description}
            onChange={(e) => onChange({ ...form, description: e.target.value })}
            rows={2}
            className="w-full border border-sand rounded-lg px-3 py-2 font-dm text-sm text-espresso focus:outline-none focus:border-terracotta transition-colors resize-none"
          />
        </div>
        <div>
          <label htmlFor="gericht-preis" className="block font-dm text-sm text-espresso/70 mb-1">Preis *</label>
          <div className="flex items-center border border-sand rounded-lg focus-within:border-terracotta transition-colors">
            <input
              id="gericht-preis"
              type="text"
              value={form.price}
              onChange={(e) => onChange({ ...form, price: e.target.value })}
              placeholder="9,90"
              className="flex-1 px-3 py-2 font-dm text-sm text-espresso focus:outline-none bg-transparent rounded-l-lg"
            />
            <span className="px-3 font-dm text-sm text-espresso/40">€</span>
          </div>
        </div>
        <div>
          <label htmlFor="gericht-kategorie" className="block font-dm text-sm text-espresso/70 mb-2">Kategorie *</label>
          <select
            id="gericht-kategorie"
            value={form.kategorie}
            onChange={(e) =>
              onChange({ ...form, kategorie: e.target.value as Kategorie })
            }
            className="w-full border border-sand rounded-lg px-3 py-2 font-dm text-sm text-espresso focus:outline-none focus:border-terracotta transition-colors bg-white"
          >
            {KATEGORIE_ENTRIES.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="font-dm text-sm text-espresso/70 mb-2">Eigenschaften</p>
          <div className="flex flex-col gap-2">
            {(["vegan", "vegetarisch", "glutenfrei"] as const).map((flag) => (
              <label key={flag} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form[flag]}
                  onChange={(e) => onChange({ ...form, [flag]: e.target.checked })}
                  className="w-4 h-4 accent-terracotta"
                />
                <span className="font-dm text-sm text-espresso capitalize">{flag}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
      <div className="p-6 border-t border-sand flex gap-3 justify-end items-center">
        {saveError && (
          <p role="alert" className="font-dm text-xs text-red-600 mr-auto">{saveError}</p>
        )}
        <button
          onClick={(e) => e.currentTarget.closest("dialog")?.close()}
          className="px-4 py-2 font-dm text-sm text-espresso/60 hover:text-espresso transition-colors"
        >
          Abbrechen
        </button>
        <button
          onClick={onSave}
          disabled={saving}
          className="px-5 py-2 bg-terracotta text-white font-dm text-sm rounded-lg hover:bg-[#7A331A] transition-colors disabled:opacity-50"
        >
          {saving ? "Speichern…" : "Speichern"}
        </button>
      </div>
    </Dialog>
  );
}

export default function AdminDashboardClient({
  initialItems,
  initialFewoApartments,
  initialGlobalBlockedDates,
}: {
  initialItems: MenuItem[];
  initialFewoApartments: Apartment[];
  initialGlobalBlockedDates: string[];
}) {
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [activeTab, setActiveTab] = useState<TabKey>("wochenkarte");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const router = useRouter();

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, kategorie: activeTab === "fewo" ? "wochenkarte" : activeTab });
    setModalOpen(true);
  }

  function openEdit(item: MenuItem) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      price: item.price.replace(/\s*€\s*$/, ""),
      vegan: item.vegan,
      vegetarisch: item.vegetarisch,
      glutenfrei: item.glutenfrei,
      kategorie: item.kategorie,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    const price = form.price.trim();
    if (!form.name.trim() || !price) {
      setSaveError("Bitte Name und Preis angeben.");
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const res = await fetch(editingId ? `/api/menu/${editingId}` : "/api/menu", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, price: price.endsWith("€") ? price : `${price} €` }),
      });
      if (!res.ok) {
        const err: { error?: string } = await res.json().catch(() => ({}));
        setSaveError(`Fehler ${res.status}: ${err.error ?? "Unbekannt"}`);
        return;
      }
      const saved: MenuItem = await res.json();
      setItems((prev) => (editingId ? prev.map((i) => (i.id === editingId ? saved : i)) : [...prev, saved]));
      setActiveTab(saved.kategorie);
      setModalOpen(false);
    } catch {
      setSaveError("Netzwerkfehler. Bitte erneut versuchen.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeleteError("");
    setSaving(true);
    const res = await fetch(`/api/menu/${id}`, { method: "DELETE" }).catch(() => null);
    setSaving(false);
    if (!res?.ok) {
      setDeleteError("Löschen fehlgeschlagen. Bitte erneut versuchen.");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
    setDeleteConfirm(null);
  }

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/admin");
  }

  const isMenuTab = activeTab !== "fewo";
  const tabItems = items.filter((i) => i.kategorie === activeTab);

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-white border-b border-sand px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-5">
          <Link
            href="/"
            target="_blank"
            className="font-dm text-sm text-espresso/50 hover:text-terracotta transition-colors"
          >
            ← Zur Website
          </Link>
          <h1 className="font-playfair text-xl text-espresso">Trebel Café Admin</h1>
        </div>
        <button
          onClick={handleLogout}
          className="font-dm text-sm text-espresso/50 hover:text-espresso transition-colors"
        >
          Abmelden
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-sand mb-8">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              aria-pressed={activeTab === key}
              className={`font-dm text-sm px-4 py-2.5 border-b-2 transition-colors -mb-px ${
                activeTab === key
                  ? "border-terracotta text-terracotta"
                  : "border-transparent text-espresso/50 hover:text-espresso"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Stays mounted: the panel saves whole lists, so it must not fall back to its initial props */}
        <div hidden={isMenuTab}>
          <FewoPanel visible={!isMenuTab} initialApartments={initialFewoApartments} initialGlobalBlockedDates={initialGlobalBlockedDates} />
        </div>

        {/* Menu tab content */}
        {isMenuTab && (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="font-dm text-sm text-espresso/50">
                {tabItems.length} {tabItems.length === 1 ? "Eintrag" : "Einträge"}
              </p>
              <button
                onClick={openCreate}
                className="flex items-center gap-2 px-4 py-2 bg-terracotta text-white font-dm text-sm rounded-lg hover:bg-[#7A331A] transition-colors"
              >
                <span>+</span>
                <span>Neues Gericht</span>
              </button>
            </div>

            {tabItems.length === 0 ? (
              <p className="font-dm text-espresso/40 text-center py-12">
                Noch keine Einträge in dieser Kategorie.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tabItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onEdit={openEdit}
                    onDelete={setDeleteConfirm}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit/Create Modal */}
      {modalOpen && (
        <Modal
          form={form}
          editingId={editingId}
          saving={saving}
          saveError={saveError}
          onChange={setForm}
          onSave={handleSave}
          onClose={() => {
            setModalOpen(false);
            setSaveError("");
          }}
        />
      )}

      {/* Delete confirmation */}
      {deleteConfirm && (
        <Dialog
          label="Gericht löschen?"
          className="p-6 max-w-sm"
          onClose={() => {
            setDeleteConfirm(null);
            setDeleteError("");
          }}
        >
          <h3 className="font-playfair text-lg text-espresso mb-2">Gericht löschen?</h3>
          <p className="font-dm text-sm text-espresso/60 mb-6">
            Diese Aktion kann nicht rückgängig gemacht werden.
          </p>
          {deleteError && <p role="alert" className="font-dm text-xs text-red-600 mb-4">{deleteError}</p>}
          <div className="flex gap-3 justify-end">
            <button
              onClick={(e) => e.currentTarget.closest("dialog")?.close()}
              className="px-4 py-2 font-dm text-sm text-espresso/60 hover:text-espresso transition-colors"
            >
              Abbrechen
            </button>
            <button
              onClick={() => handleDelete(deleteConfirm)}
              disabled={saving}
              className="px-5 py-2 bg-red-500 text-white font-dm text-sm rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
            >
              Löschen
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
