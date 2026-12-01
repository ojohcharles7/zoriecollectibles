"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/default-products";
import { naira } from "@/lib/format";
import { getBrowserClient } from "@/lib/supabase/client";

type FormState = {
  id?: string;
  name: string;
  cat: string;
  price: string;
  stock: string;
  img: string;
  description: string;
  sizes: string;
  customizable: boolean;
};

const EMPTY: FormState = {
  name: "",
  cat: CATEGORIES[0],
  price: "",
  stock: "10",
  img: "",
  description: "",
  sizes: "One size",
  customizable: false,
};

export function ProductsAdmin({ products }: { products: Product[] }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [busy, setBusy] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  function openNew() {
    setForm({ ...EMPTY });
  }

  function openEdit(product: Product) {
    setForm({
      id: product.id,
      name: product.name,
      cat: product.cat,
      price: String(product.price),
      stock: String(product.stock),
      img: product.img,
      description: product.description,
      sizes: product.sizes.join(", "),
      customizable: product.customizable,
    });
  }

  async function uploadImage(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image is too large — maximum 5MB");
      return;
    }
    setImageBusy(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Could not read image"));
        reader.readAsDataURL(file);
      });

      const resized = await new Promise<string>((resolve) => {
        const image = new Image();
        image.onload = () => {
          const max = 900;
          const ratio = Math.min(1, max / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * ratio));
          canvas.height = Math.max(1, Math.round(image.height * ratio));
          canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        };
        image.src = dataUrl;
      });

      const supabase = getBrowserClient();
      if (!supabase) {
        setForm((current) => (current ? { ...current, img: resized } : current));
        toast.success("Image attached");
        return;
      }

      const blob = await (await fetch(resized)).blob();
      const path = `product-${Date.now()}.jpg`;
      const { error } = await supabase.storage
        .from("product-images")
        .upload(path, blob, { contentType: "image/jpeg", upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      setForm((current) => (current ? { ...current, img: data.publicUrl } : current));
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload image");
    } finally {
      setImageBusy(false);
    }
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!form) return;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id,
          name: form.name,
          cat: form.cat,
          price: Number(form.price),
          stock: Number(form.stock),
          img: form.img,
          description: form.description,
          sizes: form.sizes.split(",").map((size) => size.trim()).filter(Boolean),
          customizable: form.customizable,
          tags: [],
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Could not save product.");
      toast.success("Product saved");
      setForm(null);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save product.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this product?")) return;
    try {
      const response = await fetch("/api/admin/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Could not delete product.");
      toast.success("Product deleted");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete product.");
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="serif text-2xl">Products</h2>
        <button type="button" onClick={openNew} className="btn btn-forest btn-sm">+ Add Product</button>
      </div>

      {form ? (
        <form onSubmit={save} className="bg-surface border border-edge rounded-xl p-5 sm:p-6 grid sm:grid-cols-2 gap-4 shadow-sm mb-8">
          <div>
            <label>Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label>Category</label>
            <select value={form.cat} onChange={(e) => setForm({ ...form, cat: e.target.value })}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Price (₦)</label>
            <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required inputMode="decimal" />
          </div>
          <div>
            <label>Stock</label>
            <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
          </div>
          <div className="sm:col-span-2">
            <label>Product Image</label>
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <div ref={previewRef} className="w-20 h-24 rounded-sm border border-edge overflow-hidden flex-shrink-0">
                {form.img ? <img src={form.img} alt="" className="w-full h-full object-cover" /> : null}
              </div>
              <div className="flex-1">
                <label htmlFor="pf-img-file" className="inline-flex items-center gap-2 cursor-pointer btn btn-outline btn-sm !mb-2">
                  {imageBusy ? "Uploading…" : "Upload Image"}
                </label>
                <input
                  id="pf-img-file"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) uploadImage(file);
                  }}
                />
                <input
                  value={form.img}
                  onChange={(e) => setForm({ ...form, img: e.target.value })}
                  placeholder="Image URL (or upload above)"
                  className="mt-2"
                />
              </div>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label>Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label>Sizes / Options (comma separated)</label>
            <input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <input
              id="pf-custom"
              type="checkbox"
              checked={form.customizable}
              onChange={(e) => setForm({ ...form, customizable: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="pf-custom" className="!mb-0 !text-sm">
              Customizable — allow a name / word personalization at checkout
            </label>
          </div>
          <div className="sm:col-span-2 flex gap-3">
            <button className="btn btn-forest" disabled={busy}>{busy ? "Saving…" : "Save Product"}</button>
            <button type="button" onClick={() => setForm(null)} className="btn btn-outline btn-sm">Cancel</button>
          </div>
        </form>
      ) : null}

      <div className="overflow-x-auto">
        <table className="admin-table w-full min-w-[640px] responsive">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td className="flex items-center gap-3">
                  <img src={product.img} alt="" className="w-10 h-12 object-cover" />
                  {product.name}
                </td>
                <td data-label="Category">{product.cat}</td>
                <td data-label="Price">{naira(product.price)}</td>
                <td data-label="Stock">
                  {product.stock > 0 ? product.stock : <span className="text-red-500">Out of stock</span>}
                </td>
                <td data-label="Actions" className="space-x-3">
                  <button type="button" onClick={() => openEdit(product)} className="text-forest-ink underline text-xs">Edit</button>
                  <button type="button" onClick={() => remove(product.id)} className="text-red-500 underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
            {products.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center text-muted-strong py-8">No products yet.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
