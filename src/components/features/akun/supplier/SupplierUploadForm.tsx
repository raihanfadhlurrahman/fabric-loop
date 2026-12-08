"use client";

import { useState } from "react";
import { PackagePlus } from "lucide-react";
import { FABRIC_GRADES, FABRIC_TYPES } from "@/constants/marketplace";
import { ImageUploadField } from "@/components/ui/ImageUploadField";

interface SupplierUploadFormProps {
  defaultCity: string;
  busy: boolean;
  onSubmit: (payload: Record<string, unknown>) => Promise<boolean>;
}

export function SupplierUploadForm({
  defaultCity,
  busy,
  onSubmit,
}: SupplierUploadFormProps) {
  const [title, setTitle] = useState("");
  const [fabricType, setFabricType] = useState("Katun");
  const [composition, setComposition] = useState("");
  const [color, setColor] = useState("");
  const [widthCm, setWidthCm] = useState("150");
  const [weightOrLength, setWeightOrLength] = useState("");
  const [unit, setUnit] = useState<"kg" | "m">("kg");
  const [grade, setGrade] = useState("Grade A - Export");
  const [defectNote, setDefectNote] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [city, setCity] = useState(defaultCity);
  const [imageUrl, setImageUrl] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ok = await onSubmit({
      title,
      fabricType,
      composition: composition || `100% ${fabricType}`,
      color: color || "Natural",
      widthCm,
      weightOrLength,
      unit,
      grade,
      defectNote,
      price,
      stock,
      city,
      imageUrl,
    });
    if (ok) {
      setTitle("");
      setComposition("");
      setColor("");
      setWeightOrLength("");
      setDefectNote("");
      setPrice("");
      setStock("10");
      setImageUrl("");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[20px] bg-white border border-[var(--color-border)] p-4 space-y-3"
    >
      <div className="flex items-center gap-2">
        <PackagePlus className="w-4.5 h-4.5 text-[var(--color-indigo)]" />
        <h3 className="font-display text-[16px] font-bold">
          Form Unggah Kain Sisa
        </h3>
      </div>

      <div>
        <label className="block text-[12px] font-bold mb-1">
          Nama Lot Kain *
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="cth: Export Denim Scraps Indigo 12oz"
          className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[12px] font-bold mb-1">Jenis Kain</label>
          <select
            value={fabricType}
            onChange={(e) => setFabricType(e.target.value)}
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] bg-white"
          >
            {FABRIC_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-bold mb-1">
            Kondisi / Grade
          </label>
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] bg-white"
          >
            {FABRIC_GRADES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[12px] font-bold mb-1">
            Komposisi Serat *
          </label>
          <input
            type="text"
            required
            value={composition}
            onChange={(e) => setComposition(e.target.value)}
            placeholder="cth: 80% Cotton, 20% Linen"
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-bold mb-1">Warna *</label>
          <input
            type="text"
            required
            value={color}
            onChange={(e) => setColor(e.target.value)}
            placeholder="cth: Indigo Denim"
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="block text-[12px] font-bold mb-1">Lebar (cm)</label>
          <input
            type="number"
            value={widthCm}
            onChange={(e) => setWidthCm(e.target.value)}
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-bold mb-1">
            Ukuran/Berat
          </label>
          <input
            type="text"
            value={weightOrLength}
            onChange={(e) => setWeightOrLength(e.target.value)}
            placeholder="cth: 1.5kg"
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-bold mb-1">Satuan</label>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as "kg" | "m")}
            className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] bg-white"
          >
            <option value="kg">per kg</option>
            <option value="m">per meter</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="col-span-2">
          <label className="block text-[12px] font-bold mb-1">
            Harga (Rp/{unit}) *
          </label>
          <input
            type="number"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="45000"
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
      </div>

      <div>
        <label className="block text-[12px] font-bold mb-1">Kota Asal *</label>
        <input
          type="text"
          required
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
        />
      </div>

      <ImageUploadField
        label="Foto Kain Sisa"
        value={imageUrl}
        onChange={setImageUrl}
      />

      <div>
        <label className="block text-[12px] font-bold mb-1">
          Catatan Kondisi / Cacat (Wajib Jujur)
        </label>
        <textarea
          rows={2}
          value={defectNote}
          onChange={(e) => setDefectNote(e.target.value)}
          placeholder="cth: Potongan sisa ujung gulungan 1-2m, bersih, bebas noda"
          className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
        />
      </div>

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white font-bold text-[14px] py-3 transition disabled:opacity-50"
      >
        {busy ? "Menyimpan..." : "Publikasikan Listing Kain"}
      </button>
    </form>
  );
}
