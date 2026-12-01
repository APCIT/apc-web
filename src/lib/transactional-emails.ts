import { escapeHtml } from "@/lib/html";
import {
  apcEmailLogoAttachment,
  emailFieldRow,
  emailHeading,
  emailParagraph,
  wrapApcEmail,
} from "@/lib/email-layout";
import { isMailConfigured, sendMail } from "@/lib/mail";
import { getPublicSiteUrl } from "@/lib/site-url";

function loginUrl(): string {
  return `${getPublicSiteUrl()}/Account/Login`;
}

/** Applicant confirmation after submitting /Apply. Best-effort; does not throw. */
export async function sendApplicationReceivedEmail(options: {
  to: string;
  firstName: string;
}): Promise<{ sent: boolean; error?: string }> {
  if (!(await isMailConfigured())) {
    return { sent: false, error: "Email is not configured" };
  }

  const name = options.firstName.trim() || "there";
  const body = [
    emailParagraph(`Hi ${escapeHtml(name)},`),
    emailParagraph(
      "Thank you for applying to the Alabama Productivity Center Internship Program. We have received your application and will review it soon."
    ),
    emailParagraph(
      "If we need anything else, we will follow up using this email address."
    ),
  ].join("");

  try {
    await sendMail({
      to: options.to,
      subject: "APC Internship Application Received",
      html: wrapApcEmail(body),
      attachments: [apcEmailLogoAttachment()],
    });
    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send email";
    console.error("[transactional-emails] application received:", err);
    return { sent: false, error: message };
  }
}

/** Credentials email after promoting an applicant to intern. Best-effort; does not throw. */
export async function sendInternWelcomeEmail(options: {
  to: string;
  firstName: string;
  companyName: string;
  userName: string;
  temporaryPassword: string;
}): Promise<{ sent: boolean; error?: string }> {
  if (!(await isMailConfigured())) {
    return { sent: false, error: "Email is not configured" };
  }

  const name = options.firstName.trim() || "there";
  const company = options.companyName.trim() || "your host company";
  const site = getPublicSiteUrl();
  const siteLabel = site.replace(/^https?:\/\//, "");
  const login = loginUrl();

  const body = [
    emailParagraph(`Hi ${escapeHtml(name)},`),
    emailHeading("Congratulations!"),
    emailParagraph(
      `You have been accepted as an intern at <strong>${escapeHtml(company)}</strong> through the Alabama Productivity Center.`
    ),
    emailParagraph(
      "One of our employees will be reaching out soon with more details. In the meantime, you can log in to your account and update your information."
    ),
    emailParagraph("<strong>How to get started</strong>"),
    `<ol style="margin:0 0 16px;padding-left:22px;font-size:15px;line-height:1.55;color:#35363B;">
  <li style="margin-bottom:6px;">Go to <a href="${escapeHtml(site)}" style="color:#9E1B32;font-weight:600;">${escapeHtml(siteLabel)}</a></li>
  <li style="margin-bottom:6px;">Select <strong>Login</strong></li>
  <li style="margin-bottom:6px;">Sign in with the username and temporary password below</li>
  <li style="margin-bottom:6px;">Open <strong>My Account</strong></li>
  <li style="margin-bottom:6px;">Choose <strong>Password</strong> and change it to something you will remember</li>
</ol>`,
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;width:100%;max-width:480px;background:#F2F3F4;border:1px solid #DFE2E5;border-radius:4px;">
  <tr><td style="padding:14px 16px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#35363B;">
    <p style="margin:0 0 8px;"><strong>Username:</strong> ${escapeHtml(options.userName)}</p>
    <p style="margin:0;"><strong>Temporary password:</strong> ${escapeHtml(options.temporaryPassword)}</p>
  </td></tr>
</table>`,
    emailParagraph(
      `Login page: <a href="${escapeHtml(login)}" style="color:#9E1B32;">${escapeHtml(login)}</a>`
    ),
    emailParagraph(
      "Please change your temporary password the first time you log in. Keep this email private."
    ),
  ].join("");

  try {
    await sendMail({
      to: options.to,
      subject: `Welcome to the APC Internship Program - ${company}`,
      html: wrapApcEmail(body),
      attachments: [apcEmailLogoAttachment()],
    });
    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send email";
    console.error("[transactional-emails] intern welcome:", err);
    return { sent: false, error: message };
  }
}
