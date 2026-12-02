import { NextResponse } from "next/server";
import { escapeHtml } from "@/lib/html";
import {
  apcEmailLogoAttachment,
  emailFieldRow,
  emailHeading,
  emailParagraph,
  wrapApcEmail,
} from "@/lib/email-layout";
import { getMailProvider, isMailConfigured, sendMail } from "@/lib/mail";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Default staff recipients for public website contact forms. */
const DEFAULT_CONTACT_TO = [
  "ben.baxter@ua.edu",
  "morgan.harrison@ua.edu",
  "susan.maples@ua.edu",
];

function getContactRecipients(): string[] {
  const fromEnv = process.env.CONTACT_FORM_TO_EMAILS?.trim();
  if (!fromEnv) return DEFAULT_CONTACT_TO;
  const list = fromEnv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length > 0 ? list : DEFAULT_CONTACT_TO;
}

function formatSubjectDate(d: Date) {
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const y = d.getFullYear();
  return `${m.toString().padStart(2, "0")}/${day.toString().padStart(2, "0")}/${y}`;
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * POST: public website contact form.
 * Body: { name?, firstName?, lastName?, email, phone?, company?, services?, message, source? }
 * Emails configured staff (Ben, Morgan, Susan by default). Does not store in DB.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const firstName = str(body.firstName);
    const lastName = str(body.lastName);
    const nameFromParts = [firstName, lastName].filter(Boolean).join(" ");
    const name = str(body.name) || nameFromParts;
    const email = str(body.email);
    const phone = str(body.phone);
    const company = str(body.company);
    const services = str(body.services);
    const message = str(body.message);
    const source = str(body.source) || "website";

    if (!name) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }
    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    if (!(await isMailConfigured())) {
      console.warn("[contact] Email not configured / Outlook not connected.");
      return NextResponse.json(
        {
          error:
            "Email is not configured. Connect Outlook under Manage → Outlook Mail, or set RESEND_API_KEY.",
        },
        { status: 500 }
      );
    }

    const to = getContactRecipients();
    const sourceLabel =
      source === "internships"
        ? "Internships"
        : source === "expanded-services"
          ? "Expanded Services"
          : source === "services"
            ? "Professional Services"
            : source;

    const subject = `APC Website Contact (${sourceLabel}) - ${name} ${formatSubjectDate(new Date())}`;
    const rows: Array<[string, string]> = [
      ["From", `${escapeHtml(name)} (${escapeHtml(email)})`],
      ["Source", escapeHtml(sourceLabel)],
    ];
    if (phone) rows.push(["Phone", escapeHtml(phone)]);
    if (company) rows.push(["Company", escapeHtml(company)]);
    if (services) rows.push(["Services requested", escapeHtml(services)]);

    const htmlBody = [
      emailHeading("New website contact form submission"),
      ...rows.map(([label, value]) => emailFieldRow(label, value)),
      emailParagraph("<strong>Message</strong>"),
      emailParagraph(escapeHtml(message).replace(/\n/g, "<br>")),
    ].join("");

    try {
      await sendMail({
        to,
        subject,
        html: wrapApcEmail(htmlBody),
        replyTo: email,
        attachments: [apcEmailLogoAttachment()],
      });
    } catch (err) {
      const provider = await getMailProvider();
      console.error(`[contact] Failed to send email via ${provider}:`, err);
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "Failed to send email. Check Outlook connection or Resend config.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, name });
  } catch (e) {
    console.error("[contact]", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
