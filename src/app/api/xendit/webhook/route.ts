import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyWebhookToken, shouldProcessWebhook } from "@/lib/xendit";

export async function POST(req: NextRequest) {
  try {
    const callbackToken = req.headers.get("x-callback-token");
    const secretToken = process.env.XENDIT_CALLBACK_TOKEN || "";

    if (!verifyWebhookToken(callbackToken, secretToken)) {
      return NextResponse.json(
        { error: "Unauthorized: Invalid x-callback-token" },
        { status: 401 }
      );
    }

    const payload = await req.json();
    const {
      external_id: externalId,
      status: incomingStatus,
      paid_at: paidAt,
      payment_method: paymentMethod,
    } = payload;

    if (!externalId || !incomingStatus) {
      return NextResponse.json(
        { error: "external_id or status missing from webhook payload" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    const { data: payment, error: fetchErr } = await admin
      .from("payments")
      .select("id, booking_id, status, payment_type, amount")
      .eq("xendit_external_id", externalId)
      .single();

    if (fetchErr || !payment) {
      // Return 200 so Xendit does not retry unrecognized external_id invoices
      return NextResponse.json({
        received: true,
        message: "Payment record not found for external_id: " + externalId,
      });
    }

    if (!shouldProcessWebhook(payment.status, incomingStatus)) {
      return NextResponse.json({
        received: true,
        message: "Webhook ignored: idempotent duplicate or unsupported status",
      });
    }

    const normalizedIncoming = incomingStatus.toUpperCase();

    if (normalizedIncoming === "EXPIRED") {
      await admin
        .from("payments")
        .update({ status: "expired" })
        .eq("id", payment.id);

      // Release 30-minute holding lock when DP invoice expires
      await admin
        .from("bookings")
        .update({
          holding_expires_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", payment.booking_id)
        .eq("status", "inquiry");

      return NextResponse.json({
        success: true,
        message: "Invoice marked expired and slot hold released",
      });
    }

    const { error: updatePayErr } = await admin
      .from("payments")
      .update({
        status: "verified",
        paid_at: paidAt || new Date().toISOString(),
        payment_method: paymentMethod || "xendit_gateway",
      })
      .eq("id", payment.id);

    if (updatePayErr) {
      return NextResponse.json(
        { error: "Failed to update payment status: " + updatePayErr.message },
        { status: 500 }
      );
    }

    const { data: booking } = await admin
      .from("bookings")
      .select("id, status")
      .eq("id", payment.booking_id)
      .single();

    if (booking && booking.status === "inquiry") {
      await admin
        .from("bookings")
        .update({
          status: "confirmed",
          holding_expires_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", booking.id);
    }

    return NextResponse.json({
      success: true,
      message: "Payment successfully verified and booking confirmed",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Webhook processing error" },
      { status: 500 }
    );
  }
}
