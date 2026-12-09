export async function sendOtpEmail(email: string, otpCode: string, name: string): Promise<{ sent: boolean; devFallback?: boolean }> {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL || "noreply@sadewo.id";
  const senderName = process.env.BREVO_SENDER_NAME || "SADEWO UMKM";

  if (!apiKey || apiKey.includes("isi_api_key")) {
    console.log(`[SADEWO DEV OTP] Email: ${email} | Kode OTP: ${otpCode}`);
    return { sent: true, devFallback: true };
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email, name }],
      subject: `Kode Verifikasi SADEWO: ${otpCode}`,
      htmlContent: `
        <div style="font-family: sans-serif; max-width: 480px; margin: auto; padding: 24px; background: #F6F4EF; border-radius: 12px; color: #1E2723;">
          <h2 style="margin-top: 0;">Halo ${name},</h2>
          <p>Gunakan kode OTP 6 digit berikut untuk menyelesaikan pendaftaran toko kamu di <strong>SADEWO</strong>:</p>
          <div style="font-size: 32px; font-weight: 800; letter-spacing: 8px; text-align: center; padding: 16px; background: #1E2723; color: #F6F4EF; border-radius: 8px; margin: 20px 0;">
            ${otpCode}
          </div>
          <p style="font-size: 13px; color: #555;">Kode ini berlaku selama 10 menit. Abaikan email ini jika kamu tidak merasa mendaftar.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    console.error("Brevo OTP Error:", res.status, await res.text());
    return { sent: false };
  }
  return { sent: true };
}
