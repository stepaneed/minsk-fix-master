import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function base64ToBytes(base64: string): Uint8Array {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export const Route = createFileRoute("/api/public/media/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const id = params.id;
        if (!/^[0-9a-fA-F-]{36}$/.test(id)) {
          return new Response("Invalid id", { status: 400 });
        }
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
        const supabasePublic = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: {
            fetch: (input, init) => {
              const h = new Headers(init?.headers);
              if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
              h.set("apikey", key);
              return fetch(input, { ...init, headers: h });
            },
          },
        });
        const { data, error } = await supabasePublic
          .from("media")
          .select("filename, content_type, data")
          .eq("id", id)
          .maybeSingle();
        if (error || !data) return new Response("Not found", { status: 404 });

        const bytes = base64ToBytes(data.data);
        return new Response(bytes.slice().buffer, {
          headers: {
            "Content-Type": data.content_type || "application/octet-stream",
            "Content-Length": String(bytes.length),
            "Cache-Control": "public, max-age=31536000, immutable",
            "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(data.filename)}`,
          },
        });
      },
    },
  },
});
