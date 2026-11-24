import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createXenditInvoice } from "@/lib/xendit";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const body = await req.json();
    const { bookingId, paymentType = "dp", customAmount } = body;

    if (!bookingId) {
      return NextResponse.json(
        { error: "Booking ID wajib disertakan." },
        { status: 400 }
      );
    }

    // Ambil detail booking, client, dan pembayaran yang sudah verified
    const { data: bookingData, error: bookingErr } = await supabase
      .from("bookings")
      .select(`
        id,
        event_date,
        total_price,
        dp_amount,
        status,
        client:clients (
          bride_name,
          groom_name,
          email,
          phone
        ),
        payments:payments (
          amount,
          status
        )
      `)
      .eq("id", bookingId)
      .single();

    if (bookingErr || !bookingData) {
      return NextResponse.json(
        { error: "Booking tidak ditemukan." },
        { status: 404 }
      );
    }

    const booking = bookingData as any;

    const clientName = `${booking.client?.bride_name} & ${booking.client?.groom_name}`;
    let invoiceAmount = 0;
    let description = "";

    if (paymentType === "dp") {
      invoiceAmount = customAmount || booking.dp_amount || 2000000;
      description = `DP Booking WCC - ${clientName} (${booking.event_date})`;
    } else if (paymentType === "final") {
      // Hitung sisa tagihan: total - verified
      const verifiedTotal = (booking.payments || [])
        .filter((p: any) => p.status === "verified")
        .reduce((sum: number, p: any) => sum + Number(p.amount), 0);
      
      const remaining = Number(booking.total_price) - verifiedTotal;
      if (remaining <= 0) {
        return NextResponse.json(
          { error: "Tagihan booking ini sudah lunas." },
          { status: 400 }
        );
      }
      invoiceAmount = customAmount || remaining;
      description = `Pelunasan Booking WCC - ${clientName} (${booking.event_date})`;
    } else {
      invoiceAmount = customAmount;
      description = `Pembayaran Termin WCC - ${clientName}`;
    }

    if (!invoiceAmount || invoiceAmount <= 0) {
      return NextResponse.json(
        { error: "Nominal pembayaran tidak valid." },
        { status: 400 }
      );
    }

    const externalId = `WCC-${booking.id.slice(0, 8)}-${paymentType}-${Date.now()}`;
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    // Panggil Xendit Invoice API
    const invoice = await createXenditInvoice({
      externalId,
      amount: invoiceAmount,
      payerEmail: booking.client?.email || undefined,
      description,
      invoiceDuration: 1800, // 30 Menit holding window
      successRedirectUrl: `${baseUrl}/booking/success?bookingId=${booking.id}`,
      failureRedirectUrl: `${baseUrl}/bookings/${booking.id}`,
    });

    // Gunakan admin client untuk insert payment record & update holding
    const admin = createAdminClient();

    const { error: payErr } = await admin.from("payments").insert([
      {
        booking_id: booking.id,
        amount: invoiceAmount,
        payment_type: paymentType,
        source: "xendit",
        status: "pending",
        xendit_invoice_id: invoice.id,
        xendit_invoice_url: invoice.invoiceUrl,
        xendit_external_id: externalId,
      },
    ]);

    if (payErr) {
      return NextResponse.json(
        { error: "Gagal mencatat data payment: " + payErr.message },
        { status: 500 }
      );
    }

    // Set holding timer 30 menit jika status masih inquiry / booking DP
    if (paymentType === "dp" && booking.status === "inquiry") {
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
      await admin
        .from("bookings")
        .update({ holding_expires_at: expiresAt })
        .eq("id", booking.id);
    }

    return NextResponse.json({
      success: true,
      invoiceId: invoice.id,
      invoiceUrl: invoice.invoiceUrl,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
