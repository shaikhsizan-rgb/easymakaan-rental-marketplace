import { Router } from "express";
import nodemailer from "nodemailer";

const router = Router();

const ADMIN_EMAIL = "easymakaan@gmail.com";

function createTransporter() {
  const pass = process.env["GMAIL_APP_PASSWORD"];
  if (!pass) return null;
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user: ADMIN_EMAIL, pass },
  });
}

// POST /api/notify/contact
router.post("/notify/contact", async (req, res) => {
  const { name, email, phone, subject, message } = req.body ?? {};

  if (!name || !email || !message) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const transporter = createTransporter();
  if (!transporter) {
    // Not configured — silently succeed so the form still works
    res.json({ ok: true, skipped: true });
    return;
  }

  try {
    await transporter.verify();
    await transporter.sendMail({
      from: `"EasyMakaan" <${ADMIN_EMAIL}>`,
      to: ADMIN_EMAIL,
      subject: `📩 New contact message: ${subject ?? "General inquiry"}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a">
          <div style="background:#0f766e;padding:24px 32px;border-radius:8px 8px 0 0">
            <h1 style="color:#fff;margin:0;font-size:20px">New Contact Message</h1>
            <p style="color:#99f6e4;margin:4px 0 0;font-size:14px">Via EasyMakaan Contact Form</p>
          </div>
          <div style="border:1px solid #e5e7eb;border-top:none;padding:32px;border-radius:0 0 8px 8px">
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:8px 0;font-weight:600;width:120px;color:#6b7280;font-size:14px">Name</td><td style="padding:8px 0;font-size:15px">${name}</td></tr>
              <tr><td style="padding:8px 0;font-weight:600;color:#6b7280;font-size:14px">Email</td><td style="padding:8px 0;font-size:15px"><a href="mailto:${email}" style="color:#0f766e">${email}</a></td></tr>
              ${phone ? `<tr><td style="padding:8px 0;font-weight:600;color:#6b7280;font-size:14px">Phone</td><td style="padding:8px 0;font-size:15px"><a href="tel:${phone}" style="color:#0f766e">${phone}</a></td></tr>` : ""}
              <tr><td style="padding:8px 0;font-weight:600;color:#6b7280;font-size:14px">Subject</td><td style="padding:8px 0;font-size:15px">${subject ?? "—"}</td></tr>
            </table>
            <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0">
            <p style="font-weight:600;color:#6b7280;font-size:14px;margin:0 0 8px">Message</p>
            <p style="font-size:15px;line-height:1.7;white-space:pre-wrap;margin:0">${message}</p>
            <div style="margin-top:28px;padding:16px;background:#f0fdf4;border-radius:6px;font-size:13px;color:#166534">
              Reply directly to this email to respond to ${name}.
            </div>
          </div>
        </div>
      `,
      replyTo: email,
    });

    res.json({ ok: true });
  } catch (err) {
    req.log?.error({ err }, "Failed to send contact notification email");
    res.status(500).json({ error: "Failed to send email" });
  }
});

// POST /api/notify/inquiry
router.post("/notify/inquiry", async (req, res) => {
  const { renterName, renterEmail, renterPhone, propertyTitle, propertyCity, message, propertyId } =
    req.body ?? {};

  if (!renterEmail || !propertyTitle || !message) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const transporter = createTransporter();
  if (!transporter) {
    res.json({ ok: true, skipped: true });
    return;
  }

  try {
    await transporter.sendMail({
      from: `"EasyMakaan" <${ADMIN_EMAIL}>`,
      to: ADMIN_EMAIL,
      subject: `🏠 New property inquiry: ${propertyTitle}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a">
          <div style="background:#0f766e;padding:24px 32px;border-radius:8px 8px 0 0">
            <h1 style="color:#fff;margin:0;font-size:20px">New Property Inquiry</h1>
            <p style="color:#99f6e4;margin:4px 0 0;font-size:14px">Via EasyMakaan</p>
          </div>
          <div style="border:1px solid #e5e7eb;border-top:none;padding:32px;border-radius:0 0 8px 8px">
            <p style="font-weight:600;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:.05em;margin:0 0 12px">Property</p>
            <div style="background:#f9fafb;border-radius:8px;padding:16px;margin-bottom:24px">
              <p style="font-size:16px;font-weight:600;margin:0">${propertyTitle}</p>
              ${propertyCity ? `<p style="color:#6b7280;font-size:14px;margin:4px 0 0">📍 ${propertyCity}</p>` : ""}
            </div>
            <p style="font-weight:600;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:.05em;margin:0 0 12px">From</p>
            <table style="width:100%;border-collapse:collapse;margin-bottom:20px">
              <tr><td style="padding:6px 0;font-weight:600;width:120px;color:#6b7280;font-size:14px">Name</td><td style="padding:6px 0;font-size:15px">${renterName ?? "—"}</td></tr>
              <tr><td style="padding:6px 0;font-weight:600;color:#6b7280;font-size:14px">Email</td><td style="padding:6px 0;font-size:15px"><a href="mailto:${renterEmail}" style="color:#0f766e">${renterEmail}</a></td></tr>
              ${renterPhone ? `<tr><td style="padding:6px 0;font-weight:600;color:#6b7280;font-size:14px">Phone</td><td style="padding:6px 0;font-size:15px"><a href="tel:${renterPhone}" style="color:#0f766e">${renterPhone}</a></td></tr>` : ""}
            </table>
            <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 20px">
            <p style="font-weight:600;color:#6b7280;font-size:14px;margin:0 0 8px">Message</p>
            <p style="font-size:15px;line-height:1.7;white-space:pre-wrap;margin:0">${message}</p>
            <div style="margin-top:28px;padding:16px;background:#f0fdf4;border-radius:6px;font-size:13px;color:#166534">
              Reply directly to this email to respond to the tenant.
            </div>
          </div>
        </div>
      `,
      replyTo: renterEmail,
    });

    res.json({ ok: true });
  } catch (err) {
    req.log?.error({ err }, "Failed to send inquiry notification email");
    res.status(500).json({ error: "Failed to send email" });
  }
});

// POST /api/notify/inquiry-reply
router.post("/notify/inquiry-reply", async (req, res) => {
  const { renterEmail, renterName, ownerName, propertyTitle, propertyCity, reply } =
    req.body ?? {};

  if (!renterEmail || !reply || !propertyTitle) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const transporter = createTransporter();
  if (!transporter) {
    res.json({ ok: true, skipped: true });
    return;
  }

  try {
    await transporter.sendMail({
      from: `"EasyMakaan" <${ADMIN_EMAIL}>`,
      to: renterEmail,
      subject: `💬 Reply to your inquiry: ${propertyTitle}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1a1a1a">
          <div style="background:#0f766e;padding:24px 32px;border-radius:8px 8px 0 0">
            <h1 style="color:#fff;margin:0;font-size:20px">Owner replied to your inquiry</h1>
            <p style="color:#99f6e4;margin:4px 0 0;font-size:14px">Via EasyMakaan</p>
          </div>
          <div style="border:1px solid #e5e7eb;border-top:none;padding:32px;border-radius:0 0 8px 8px">
            <p style="margin:0 0 4px;font-size:14px;color:#6b7280">Hi ${renterName ?? "there"},</p>
            <p style="margin:0 0 24px;font-size:15px">${ownerName ?? "The owner"} has replied to your inquiry about:</p>
            <div style="background:#f9fafb;border-radius:8px;padding:16px;margin-bottom:24px">
              <p style="font-size:16px;font-weight:600;margin:0">${propertyTitle}</p>
              ${propertyCity ? `<p style="color:#6b7280;font-size:14px;margin:4px 0 0">📍 ${propertyCity}</p>` : ""}
            </div>
            <p style="font-weight:600;color:#6b7280;font-size:14px;margin:0 0 8px">Their reply</p>
            <p style="font-size:15px;line-height:1.7;white-space:pre-wrap;margin:0;background:#f0fdf4;border-left:3px solid #0f766e;padding:16px;border-radius:0 6px 6px 0">${reply}</p>
            <div style="margin-top:28px;padding:16px;background:#f9fafb;border-radius:6px;font-size:13px;color:#6b7280">
              To view the property, visit <a href="https://easymakaan.replit.app" style="color:#0f766e">EasyMakaan</a>. Reply to this email if you have further questions.
            </div>
          </div>
        </div>
      `,
      replyTo: ADMIN_EMAIL,
    });

    res.json({ ok: true });
  } catch (err) {
    req.log?.error({ err }, "Failed to send inquiry reply email");
    res.status(500).json({ error: "Failed to send email" });
  }
});

export default router;
