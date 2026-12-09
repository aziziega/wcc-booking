import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ClientForm } from "@/components/clients/client-form";

export default function NewClientPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/clients"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Daftar Klien
        </Link>
      </div>

      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
          Tambah Data Klien Baru
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Catat kontak pasangan yang baru menghubungi studio untuk mempermudah follow-up dan booking.
        </p>
      </div>

      <ClientForm />
    </div>
  );
}
