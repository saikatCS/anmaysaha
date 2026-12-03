import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(200),
  service: z.string().trim().min(1).max(100),
  message: z.string().trim().min(1).max(5000),
  source: z.enum(["Anmay Art", "Green Constructions"]).optional().default("Anmay Art"),
  // Honeypot: real users never fill this in.
  website: z.string().max(200).optional().default(""),
});

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Best-effort in-memory throttle (per server instance): 5 messages / 10 min per email.
const hits = new Map<string, number[]>();
function throttled(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= 5) return true;
  recent.push(now);
  hits.set(key, recent);
  return false;
}

export const sendContactMessage = createServerFn({ method: "POST" })
  .validator((data: unknown) => schema.parse(data))
  .handler(async ({ data }) => {
    // Bots: pretend success, send nothing.
    if (data.website) return { ok: true as const };

    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
    const to = process.env.CONTACT_TO_EMAIL || user;
    if (!user || !pass || !to) {
      console.error("[contact] GMAIL_USER / GMAIL_APP_PASSWORD not configured");
      throw new Error("Messaging is not configured yet. Please try again later.");
    }
    if (throttled(data.email.toLowerCase())) {
      throw new Error("Too many messages. Please wait a few minutes and try again.");
    }

    const { default: nodemailer } = await import("nodemailer");
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
    });

    const text = `Website: ${data.source}\nName: ${data.name}\nPhone: ${data.phone}\nEmail: ${data.email}\nService: ${data.service}\n\n${data.message}`;
    const html = `<h2 style="margin:0 0 12px">New ${esc(data.source)} enquiry</h2>
<table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">
<tr><td><b>Name</b></td><td>${esc(data.name)}</td></tr>
<tr><td><b>Phone</b></td><td>${esc(data.phone)}</td></tr>
<tr><td><b>Email</b></td><td>${esc(data.email)}</td></tr>
<tr><td><b>Service</b></td><td>${esc(data.service)}</td></tr></table>
<p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${esc(data.message)}</p>`;

    // 1) Enquiry -> your inbox (this must succeed)
    try {
      await transporter.sendMail({
        from: `"Website Enquiry" <${user}>`,
        to,
        replyTo: `"${data.name.replace(/["\r\n]/g, "")}" <${data.email}>`,
        subject: `${data.source} enquiry — ${data.service}`.replace(/[\r\n]/g, " "),
        text,
        html,
      });
    } catch (err) {
      console.error("[contact] send failed:", err);
      throw new Error("Could not send your message. Please try again or contact me directly.");
    }

    // 2) Auto-reply -> visitor (best effort; never fails the form)
    try {
      const rawFirstName = data.name.split(/\s+/)[0] || "there";
      const firstName = esc(rawFirstName);
      await transporter.sendMail({
        from: `"Anmay Saha" <${user}>`,
        to: data.email,
        replyTo: to,
        subject: `Thank you for contacting ${data.source}`,
        text: `Dear ${rawFirstName},\n\nThank you for reaching out to ${data.source} regarding ${data.service}. I have received your enquiry and truly appreciate your interest.\n\nI will review your requirements and get back to you personally within 24 hours. If your matter is urgent, you are welcome to reply directly to this email.\n\nBest regards,\nAnmay Saha\nCivil Engineer & Building Planner\nhttps://anmayart.com`,
        html: `<div style="background:#f4f3ef;padding:32px 12px;font-family:Georgia,'Times New Roman',serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#5c7a3d;padding:26px 32px;color:#ffffff">
<div style="font-size:22px;font-weight:bold;letter-spacing:.3px">Anmay Saha</div>
<div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;opacity:.9;margin-top:4px;font-family:Arial,sans-serif">Civil Engineer &amp; Building Planner</div>
</td></tr>
<tr><td style="padding:32px;color:#1a1a1a;font-size:15px;line-height:1.7">
<p style="margin:0 0 16px">Dear ${firstName},</p>
<p style="margin:0 0 16px">Thank you for reaching out to <b>${esc(data.source)}</b> regarding <b>${esc(data.service)}</b>. I have received your enquiry and truly appreciate your interest.</p>
<p style="margin:0 0 24px">I will review your requirements and get back to you personally within 24 hours. If your matter is urgent, you are welcome to reply directly to this email.</p>
<p style="margin:0">Best regards,<br><b>Anmay Saha</b><br><span style="color:#666;font-size:13px">Civil Engineer &amp; Building Planner</span><br><a href="https://anmayart.com" style="color:#5c7a3d;text-decoration:none;font-size:13px">anmayart.com</a></p>
</td></tr>
<tr><td style="background:#f4f3ef;padding:14px 32px;font-family:Arial,sans-serif;font-size:11px;color:#888;text-align:center">This is an automatic confirmation. Please reply to this email if you need anything further.</td></tr>
</table></div>`,
      });
    } catch (err) {
      console.error("[contact] auto-reply failed:", err);
    }
    return { ok: true as const };
  });