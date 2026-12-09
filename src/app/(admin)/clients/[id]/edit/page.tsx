import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ClientForm } from "@/components/clients/client-form";

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single();

  if (!client || client.is_deleted) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/clients/${client.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Detail Klien
        </Link>
      </div>

      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
          Edit Klien: {client.bride_name} & {client.groom_name}
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Perbarui informasi kontak atau catatan khusus pasangan.
        </p>
      </div>

      <ClientForm initialData={client} />
    </div>
  );
}
