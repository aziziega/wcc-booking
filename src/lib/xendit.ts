/**
 * Modul Integrasi Xendit Invoice API v2 & Webhook Guard
 */

export interface CreateInvoiceParams {
  externalId: string;
  amount: number;
  payerEmail?: string;
  description: string;
  invoiceDuration?: number; // dalam detik (default: 1800s / 30 menit)
  successRedirectUrl?: string;
  failureRedirectUrl?: string;
}

export interface XenditInvoiceResponse {
  id: string;
  invoiceUrl: string;
  status: string;
  expiryDate: string;
}

/**
 * Validasi token header x-callback-token dari webhook Xendit
 */
export function verifyWebhookToken(
  headerToken: string | null | undefined,
  secretToken: string
): boolean {
  if (!headerToken || !secretToken) return false;
  return headerToken.trim() === secretToken.trim();
}

/**
 * Idempotency check: pastikan webhook belum pernah diproses
 */
export function shouldProcessWebhook(
  currentStatus: string,
  incomingStatus: string
): boolean {
  if (currentStatus === "verified") return false;
  return incomingStatus.toUpperCase() === "PAID";
}

/**
 * Memanggil API Xendit untuk membuat invoice pembayaran (DP / Pelunasan)
 */
export async function createXenditInvoice(
  params: CreateInvoiceParams
): Promise<XenditInvoiceResponse> {
  const secretKey = process.env.XENDIT_SECRET_KEY;
  if (!secretKey) {
    throw new Error("XENDIT_SECRET_KEY belum dikonfigurasi di environment.");
  }

  const basicAuth = Buffer.from(`${secretKey}:`).toString("base64");

  const response = await fetch("https://api.xendit.co/v2/invoices", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${basicAuth}`,
    },
    body: JSON.stringify({
      external_id: params.externalId,
      amount: params.amount,
      payer_email: params.payerEmail || undefined,
      description: params.description,
      invoice_duration: params.invoiceDuration ?? 1800, // 30 menit holding lock
      success_redirect_url: params.successRedirectUrl || undefined,
      failure_redirect_url: params.failureRedirectUrl || undefined,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `Gagal membuat invoice Xendit (HTTP ${response.status})`
    );
  }

  const data = await response.json();
  return {
    id: data.id,
    invoiceUrl: data.invoice_url,
    status: data.status,
    expiryDate: data.expiry_date,
  };
}
