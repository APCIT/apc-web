import { readFileSync } from "fs";
import path from "path";
import { escapeHtml } from "@/lib/html";
import type { MailAttachment } from "@/lib/mail";
import { getPublicSiteUrl } from "@/lib/site-url";

const CRIMSON = "#9E1B32";
const TEXT = "#35363B";
const MUTED = "#4A4C54";
const BORDER = "#DFE2E5";
const BG = "#F2F3F4";

/** Content-ID for the inline signature mark (pair with apcEmailLogoAttachment). */
export const APC_EMAIL_LOGO_CID = "apc-logo";

/** Public fallback URL if the mark is not attached inline. */
export function apcEmailLogoUrl(): string {
  return `${getPublicSiteUrl()}/images/APCLogoMark.png`;
}

/** Inline logo attachment so the mark renders without relying on a public fetch. */
export function apcEmailLogoAttachment(): MailAttachment {
  const filePath = path.join(process.cwd(), "public", "images", "APCLogoMark.png");
  return {
    filename: "APCLogoMark.png",
    content: readFileSync(filePath),
    contentType: "image/png",
    contentId: APC_EMAIL_LOGO_CID,
    isInline: true,
  };
}

/** Shared APC footer / signature for outbound app emails. */
export function apcEmailSignature(): string {
  const site = getPublicSiteUrl();
  const siteLabel = site.replace(/^https?:\/\//, "");
  const logoUrl = `cid:${APC_EMAIL_LOGO_CID}`;
  return `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;border-top:1px solid ${BORDER};padding-top:16px;width:100%;max-width:560px;font-family:Arial,Helvetica,sans-serif;">
  <tr>
    <td valign="middle" style="padding:0 16px 0 0;width:96px;">
      <a href="${escapeHtml(site)}" style="text-decoration:none;">
        <img
          src="${logoUrl}"
          alt="Alabama Productivity Center"
          width="80"
          height="80"
          style="display:block;width:80px;max-width:80px;height:auto;border:0;"
        />
      </a>
    </td>
    <td valign="middle" style="padding:0;">
      <p style="margin:0 0 4px;font-size:15px;line-height:1.4;color:${CRIMSON};font-weight:700;">
        Alabama Productivity Center
      </p>
      <p style="margin:0 0 2px;font-size:13px;line-height:1.45;color:${MUTED};">
        Culverhouse College of Business<br/>
        The University of Alabama
      </p>
      <p style="margin:8px 0 0;font-size:13px;line-height:1.45;color:${MUTED};">
        <a href="tel:2053488956" style="color:${MUTED};text-decoration:none;">(205) 348-8956</a>
        &nbsp;|&nbsp;
        <a href="mailto:culverhouse-apcstaff@ua.edu" style="color:${MUTED};text-decoration:none;">culverhouse-apcstaff@ua.edu</a>
      </p>
      <p style="margin:6px 0 0;font-size:13px;line-height:1.45;">
        <a href="${escapeHtml(site)}" style="color:${CRIMSON};text-decoration:none;font-weight:600;">${escapeHtml(siteLabel)}</a>
      </p>
    </td>
  </tr>
</table>`.trim();
}

/** Wrap body HTML in a simple, client-friendly email shell with APC signature. */
export function wrapApcEmail(bodyHtml: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
<body style="margin:0;padding:0;background:${BG};">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${BG};">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;background:#ffffff;border:1px solid ${BORDER};border-radius:4px;">
          <tr>
            <td style="height:6px;background:${CRIMSON};font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:28px 28px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:${TEXT};">
              ${bodyHtml}
              ${apcEmailSignature()}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
}

export function emailParagraph(text: string): string {
  return `<p style="margin:0 0 14px;font-size:15px;line-height:1.55;color:${TEXT};">${text}</p>`;
}

export function emailHeading(text: string): string {
  return `<p style="margin:0 0 12px;font-size:18px;line-height:1.35;color:${CRIMSON};font-weight:700;">${text}</p>`;
}

export function emailFieldRow(label: string, value: string): string {
  return `<p style="margin:0 0 8px;font-size:15px;line-height:1.5;color:${TEXT};"><strong style="color:${MUTED};">${escapeHtml(label)}:</strong> ${value}</p>`;
}
