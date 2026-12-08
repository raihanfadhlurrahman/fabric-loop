"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { ImageUploadField } from "@/components/ui/ImageUploadField";
import { REWORK_FORM_CATEGORIES, STYLE_BADGES } from "@/constants/marketplace";

interface ArtisanUploadFormProps {
  busy: boolean;
  onCreate: (payload: {
    title: string;
    category: string;
    styleBadge: string;
    materials: string;
    size: string;
    price: string;
    stock: string;
    ecoImpactKg: string;
    description: string;
    imageUrl: string;
  }) => Promise<boolean>;
}

export function ArtisanUploadForm({ busy, onCreate }: ArtisanUploadFormProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Jaket");
  const [styleBadge, setStyleBadge] = useState<string>("Artisan");
  const [materials, setMaterials] = useState("");
  const [size, setSize] = useState("All Size");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("3");
  const [ecoImpactKg, setEcoImpactKg] = useState("1.8");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await onCreate({
      title,
      category,
      styleBadge,
      materials,
      size,
      price,
      stock,
      ecoImpactKg,
      description,
      imageUrl,
    });
    if (ok) {
      setTitle("");
      setMaterials("");
      setPrice("");
      setDescription("");
      setImageUrl("");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[20px] bg-white border border-[var(--color-border)] p-4 space-y-3"
    >
      <div className="flex items-center gap-2">
        <Sparkles className="w-4.5 h-4.5 text-[var(--color-terracotta-hover)]" />
        <h3 className="font-display text-[16px] font-bold">
          Form Unggah Karya Rework
        </h3>
      </div>

      <div>
        <label className="block text-[12px] font-bold mb-1">
          Nama Produk Rework *
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="cth: Reworked Patchwork Denim Jacket"
          className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[12px] font-bold mb-1">Kategori</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] bg-white"
          >
            {REWORK_FORM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-bold mb-1">
            Style Badge
          </label>
          <select
            value={styleBadge}
            onChange={(e) => setStyleBadge(e.target.value)}
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] bg-white"
          >
            {STYLE_BADGES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[12px] font-bold mb-1">
          Bahan Baku Asal (Transparansi Upcycle) *
        </label>
        <input
          type="text"
          required
          value={materials}
          onChange={(e) => setMaterials(e.target.value)}
          placeholder="cth: Upcycled Export Denim & Katun Perca"
          className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="block text-[12px] font-bold mb-1">Ukuran</label>
          <input
            type="text"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-bold mb-1">Stok *</label>
          <input
            type="number"
            required
            min={1}
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-bold mb-1">
            Eco-Impact (kg)
          </label>
          <input
            type="number"
            step="0.1"
            value={ecoImpactKg}
            onChange={(e) => setEcoImpactKg(e.target.value)}
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
          />
        </div>
      </div>

      <div>
        <label className="block text-[12px] font-bold mb-1">
          Harga Jual (Rp) *
        </label>
        <input
          type="number"
          required
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="285000"
          className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
        />
      </div>

      <ImageUploadField
        label="Foto Karya Rework"
        value={imageUrl}
        onChange={setImageUrl}
      />

      <div>
        <label className="block text-[12px] font-bold mb-1">
          Deskripsi Karya
        </label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ceritakan proses pengerjaan ulang dan keunikan produk..."
          className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
        />
      </div>

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white font-bold text-[14px] py-3 transition disabled:opacity-50"
      >
        {busy ? "Menyimpan..." : "Publikasikan Karya Rework"}
      </button>
    </form>
  );
}
