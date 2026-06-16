"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/slug";
import { PRODUCT_TYPES, PRODUCT_STATUSES } from "@/lib/enums";
import { saveProduct, type ProductInput } from "@/app/admin/(panel)/products/actions";

const TYPE_LABELS: Record<string, string> = {
  TOUR: "Tour",
  ATTRACTION: "Attraction",
  TRANSPORT: "Transportation",
  THING_TO_DO: "Thing to do",
};

interface OptionRow {
  id?: string;
  name: string;
  retail: string;
  netStandard: string;
  netGold: string;
  netPlatinum: string;
}

export interface ProductFormInitial {
  id?: string;
  title: string;
  slug: string;
  cityId: string;
  categoryId: string;
  type: string;
  summary: string;
  descriptionRich: string;
  durationMins: string;
  status: string;
  capacity: string;
  images: string[];
  options: OptionRow[];
}

const labelCls = "block text-sm font-medium text-gray-700";
const inputCls = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm";

export function ProductForm({
  initial,
  cities,
  categories,
}: {
  initial: ProductFormInitial;
  cities: { id: string; name: string }[];
  categories: { id: string; name: string }[];
}) {
  const router = useRouter();
  const isEdit = Boolean(initial.id);

  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugEdited, setSlugEdited] = useState(isEdit);
  const [cityId, setCityId] = useState(initial.cityId);
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const [type, setType] = useState(initial.type);
  const [status, setStatus] = useState(initial.status);
  const [summary, setSummary] = useState(initial.summary);
  const [description, setDescription] = useState(initial.descriptionRich);
  const [duration, setDuration] = useState(initial.durationMins);
  const [capacity, setCapacity] = useState(initial.capacity);
  const [images, setImages] = useState<string[]>(initial.images);
  const [options, setOptions] = useState<OptionRow[]>(initial.options);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onTitle(v: string) {
    setTitle(v);
    if (!slugEdited) setSlug(slugify(v));
  }

  function setOpt(i: number, patch: Partial<OptionRow>) {
    setOptions((prev) => prev.map((o, idx) => (idx === i ? { ...o, ...patch } : o)));
  }
  function addOption() {
    setOptions((p) => [...p, { name: "", retail: "", netStandard: "", netGold: "", netPlatinum: "" }]);
  }
  function removeOption(i: number) {
    setOptions((p) => p.filter((_, idx) => idx !== i));
  }

  async function uploadFile(file: File) {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      setImages((p) => [...p, data.url]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function submit() {
    setError(null);
    const payload: ProductInput = {
      id: initial.id,
      title,
      slug,
      cityId,
      categoryId,
      type: type as ProductInput["type"],
      status: status as ProductInput["status"],
      summary,
      descriptionRich: description,
      durationMins: duration ? parseInt(duration, 10) : null,
      capacity: parseInt(capacity, 10) || 20,
      images,
      options: options.map((o) => ({
        id: o.id,
        name: o.name,
        retail: parseInt(o.retail, 10) || 0,
        netStandard: o.netStandard ? parseInt(o.netStandard, 10) : null,
        netGold: o.netGold ? parseInt(o.netGold, 10) : null,
        netPlatinum: o.netPlatinum ? parseInt(o.netPlatinum, 10) : null,
      })),
    };
    startTransition(async () => {
      const res = await saveProduct(payload);
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div className="max-w-3xl space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Basics */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-gray-900">Basics</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelCls}>Title</label>
            <input className={inputCls} value={title} onChange={(e) => onTitle(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>URL slug</label>
            <input
              className={inputCls}
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugEdited(true);
              }}
            />
            <p className="mt-1 text-xs text-gray-400">/products/{slug || "…"}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>City</label>
              <select className={inputCls} value={cityId} onChange={(e) => setCityId(e.target.value)}>
                <option value="">Select…</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select
                className={inputCls}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Select…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Type</label>
              <select className={inputCls} value={type} onChange={(e) => setType(e.target.value)}>
                {PRODUCT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Status</label>
              <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
                {PRODUCT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Duration (minutes)</label>
              <input
                className={inputCls}
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 180"
              />
            </div>
            <div>
              <label className={labelCls}>Daily capacity</label>
              <input
                className={inputCls}
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Summary</label>
            <textarea
              className={inputCls}
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short one-line description shown on cards"
            />
          </div>
          <div>
            <label className={labelCls}>Description</label>
            <textarea
              className={inputCls}
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Full description shown on the product page"
            />
          </div>
        </div>
      </section>

      {/* Images */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-gray-900">Photos</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {images.map((url, i) => (
            <div key={url + i} className="relative h-24 w-32 overflow-hidden rounded-lg border border-gray-200">
              <Image src={url} alt="" fill className="object-cover" sizes="128px" />
              <button
                type="button"
                onClick={() => setImages((p) => p.filter((_, idx) => idx !== i))}
                className="absolute right-1 top-1 rounded-full bg-black/60 px-1.5 text-xs text-white"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="cursor-pointer rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            {uploading ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadFile(f);
                e.target.value = "";
              }}
            />
          </label>
          <span className="text-sm text-gray-400">or</span>
          <input
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder="Paste an image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <button
            type="button"
            onClick={() => {
              if (imageUrl.trim()) {
                setImages((p) => [...p, imageUrl.trim()]);
                setImageUrl("");
              }
            }}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Add URL
          </button>
        </div>
      </section>

      {/* Options & pricing */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Options &amp; pricing (VND)</h2>
          <button
            type="button"
            onClick={addOption}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            + Add option
          </button>
        </div>
        <p className="mt-1 text-xs text-gray-400">
          Retail is the public price. Net prices (per agent tier) are optional and used by the B2B
          portal.
        </p>
        <div className="mt-4 space-y-4">
          {options.map((o, i) => (
            <div key={i} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
              <div className="flex items-center gap-3">
                <input
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  placeholder="Option name (e.g. Adult, Private car)"
                  value={o.name}
                  onChange={(e) => setOpt(i, { name: e.target.value })}
                />
                {options.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeOption(i)}
                    className="text-gray-300 hover:text-red-500"
                    aria-label="Remove option"
                  >
                    ✕
                  </button>
                )}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <PriceField label="Retail" value={o.retail} onChange={(v) => setOpt(i, { retail: v })} required />
                <PriceField label="Net · Standard" value={o.netStandard} onChange={(v) => setOpt(i, { netStandard: v })} />
                <PriceField label="Net · Gold" value={o.netGold} onChange={(v) => setOpt(i, { netGold: v })} />
                <PriceField label="Net · Platinum" value={o.netPlatinum} onChange={(v) => setOpt(i, { netPlatinum: v })} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={pending}
          className="rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? "Saving…" : isEdit ? "Save changes" : "Create product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function PriceField({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500">
        {label}
        {required && <span className="text-red-400"> *</span>}
      </label>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
        placeholder="—"
      />
    </div>
  );
}
