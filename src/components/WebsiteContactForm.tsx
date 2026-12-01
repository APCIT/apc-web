"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { SUBMIT_CONTACT_API } from "@/lib/api";

type WebsiteContactFormProps = {
  source: "services" | "expanded-services";
  idPrefix: string;
  ariaLabel?: string;
};

export default function WebsiteContactForm({
  source,
  idPrefix,
  ariaLabel = "Request services",
}: WebsiteContactFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();

    setStatus("sending");
    setError(null);

    const res = await SUBMIT_CONTACT_API({
      name,
      email: String(data.get("email") || "").trim(),
      phone: String(data.get("phone") || "").trim() || undefined,
      company: String(data.get("company") || "").trim() || undefined,
      services: String(data.get("services") || "").trim() || undefined,
      message: String(data.get("message") || "").trim(),
      source,
    });

    if (!res.ok) {
      setStatus("error");
      setError(res.error);
      return;
    }

    const params = new URLSearchParams();
    if (name) params.set("name", name);
    router.push(`/Home/Thankyou?${params.toString()}`);
  }

  return (
    <form className="contact-form" aria-label={ariaLabel} onSubmit={onSubmit}>
      {error ? (
        <p role="alert" className="mb-4 text-[#9E1B32]" id={`${idPrefix}-error`}>
          {error}
        </p>
      ) : null}

      <div className="contact-field">
        <label htmlFor={`${idPrefix}-name`} className="contact-label">
          Name
        </label>
        <input
          type="text"
          id={`${idPrefix}-name`}
          name="name"
          required
          aria-required="true"
          autoComplete="name"
          className="contact-input"
          disabled={status === "sending"}
        />
      </div>
      <div className="contact-row">
        <div className="contact-field">
          <label htmlFor={`${idPrefix}-email`} className="contact-label">
            Email
          </label>
          <input
            type="email"
            id={`${idPrefix}-email`}
            name="email"
            required
            aria-required="true"
            autoComplete="email"
            className="contact-input"
            disabled={status === "sending"}
          />
        </div>
        <div className="contact-field">
          <label htmlFor={`${idPrefix}-phone`} className="contact-label">
            Phone
          </label>
          <input
            type="tel"
            id={`${idPrefix}-phone`}
            name="phone"
            autoComplete="tel"
            className="contact-input"
            disabled={status === "sending"}
          />
        </div>
      </div>
      <div className="contact-field">
        <label htmlFor={`${idPrefix}-company`} className="contact-label">
          Company
        </label>
        <input
          type="text"
          id={`${idPrefix}-company`}
          name="company"
          autoComplete="organization"
          className="contact-input"
          disabled={status === "sending"}
        />
      </div>
      <div className="contact-field">
        <label htmlFor={`${idPrefix}-services`} className="contact-label">
          Services requested
        </label>
        <input
          type="text"
          id={`${idPrefix}-services`}
          name="services"
          className="contact-input"
          disabled={status === "sending"}
        />
      </div>
      <div className="contact-field">
        <label htmlFor={`${idPrefix}-message`} className="contact-label">
          Message
        </label>
        <textarea
          id={`${idPrefix}-message`}
          name="message"
          rows={5}
          required
          aria-required="true"
          className="contact-input contact-textarea"
          disabled={status === "sending"}
        />
      </div>
      <button type="submit" className="contact-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send Message →"}
      </button>
    </form>
  );
}
