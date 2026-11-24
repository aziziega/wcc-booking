"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function upsertPackageAction(formData: FormData) {
  const supabase = await createClient();

  const id = formData.get("id")?.toString();
  const name = formData.get("name")?.toString().trim();
  const description = formData.get("description")?.toString().trim();
  const priceRaw = formData.get("price")?.toString().replace(/\D/g, "");
  const includesRaw = formData.get("includes")?.toString() || "";

  if (!name || !priceRaw) {
    return { success: false, error: "Nama paket dan harga wajib diisi." };
  }

  const price = BigInt(priceRaw);
  const includes = includesRaw
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  const payload = {
    name,
    description: description || null,
    price: Number(price), // Supabase JS accepts number or string for bigint
    includes,
    is_active: true,
    updated_at: new Date().toISOString(),
  };

  let error;
  if (id) {
    const res = await supabase.from("packages").update(payload).eq("id", id);
    error = res.error;
  } else {
    const res = await supabase.from("packages").insert([payload]);
    error = res.error;
  }

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/packages");
  revalidatePath("/booking");
  return { success: true };
}

export async function togglePackageStatusAction(id: string, currentStatus: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("packages")
    .update({ is_active: !currentStatus, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/packages");
  revalidatePath("/booking");
  return { success: true };
}
