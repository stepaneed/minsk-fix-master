import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ImageEditor } from "./ImageEditor";
import type { ImageEditParams } from "@/lib/image-editor/types";

export type ProductImage = {
  id?: string;
  url: string;
  role: "main" | "top" | "left" | "right" | "other";
  sort_order: number;
  original_url?: string | null;
  edit_params?: ImageEditParams | null;
  alt?: string | null;
};
const ROLE_OPTIONS = [
  { value: "main", label: "Главное" }, { value: "top", label: "Сверху" },
  { value: "left", label: "Слева" }, { value: "right", label: "Справа" }, { value: "other", label: "Прочее" },
];
export function ProductImagesEditor({ value, onChange, formValues = {} }: { productId?: string; value: ProductImage[]; onChange: (v: ProductImage[]) => void; formValues?: Record<string, any> }) {
  const [items, setItems] = useState<ProductImage[]>(value ?? []);
  useEffect(() => setItems(value ?? []), [value]);
  const sync = (next: ProductImage[]) => { setItems(next); onChange(next); };
  return <div className="space-y-3">
    <Label>Изображения товара</Label>
    <ImageEditor value={null} preset="article_cover" formValues={formValues} onChange={image => {
      if (!image.url) return;
      sync([...items, { ...image, url: image.url, role: items.length === 0 ? "main" : "other", sort_order: items.length }]);
    }} />
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((img, i) => <div key={img.id ?? i} className="space-y-2 rounded-lg border bg-card p-3">
        <ImageEditor value={img.url} originalUrl={img.original_url} editParams={img.edit_params} alt={img.alt} preset="article_cover" formValues={formValues} onChange={image => {
          if (!image.url) { sync(items.filter((_, j) => j !== i)); return; }
          sync(items.map((item, j) => j === i ? { ...item, ...image, url: image.url ?? item.url } : item));
        }} />
        <Select value={img.role} onValueChange={role => sync(items.map((item, j) => j === i ? { ...item, role: role as ProductImage["role"] } : item))}>
          <SelectTrigger aria-label="Ракурс изображения" className="h-8 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>{ROLE_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
        </Select>
        <Input type="number" aria-label="Порядок изображения" value={img.sort_order} onChange={e => sync(items.map((item, j) => j === i ? { ...item, sort_order: Number(e.target.value) } : item))} className="h-8 text-xs" />
      </div>)}
    </div>
  </div>;
}
