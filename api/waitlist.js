// Server-side fallback for the homepage waitlist form. The browser normally
// talks to Mailchimp directly (JSONP), but ad blockers and company networks
// often block list-manage.com; this sends the same signup from our own domain.
const FORM_URL =
  "https://eurekamicroscope.us9.list-manage.com/subscribe/post-json?u=e7f115b3a98f6f65868f62df1&id=f4f1018dd3&f_id=00eb22e1f0";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
    const email = typeof body?.email === "string" ? body.email.trim().slice(0, 254) : "";
    if (!EMAIL.test(email)) {
      res.status(400).json({ error: "Please enter a valid email address." });
      return;
    }
    const response = await fetch(`${FORM_URL}&EMAIL=${encodeURIComponent(email)}&c=cb`);
    const raw = await response.text();
    const json = raw.slice(raw.indexOf("(") + 1, raw.lastIndexOf(")"));
    const data = JSON.parse(json);
    if (data.result === "success" || /already subscribed/i.test(data.msg || "")) {
      res.status(200).json({ ok: true });
      return;
    }
    console.error("Mailchimp waitlist signup refused", data.msg);
    res.status(502).json({ error: String(data.msg || "Mailchimp refused the signup.").replace(/<[^>]+>/g, "") });
  } catch (error) {
    console.error("Mailchimp waitlist signup failed", error);
    res.status(500).json({ error: "Signup failed." });
  }
}
