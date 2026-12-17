"use client";

import { useState, useRef, useEffect } from "react";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 rounded-md";

type FormState = "idle" | "submitting" | "success" | "error";

interface ContactFormProps {
  phone: { display: string; e164: string };
  therapists?: { id: string; name: string }[];
}

export function ContactForm({ phone, therapists = [] }: ContactFormProps) {
  const [formState, setFormState] = useState<FormState>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const therapistRef = useRef<HTMLSelectElement>(null);

  // Therapist cards link here with ?terapeut=<id>; preselect that therapist.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("terapeut");
    const match = therapists.find((t) => t.id === id);
    if (match && therapistRef.current) therapistRef.current.value = match.name;
  }, [therapists]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;

    setFormState("submitting");

    const formData = new FormData(form);
    const payload = new URLSearchParams();
    payload.append("form-name", "kontakt-melding");
    formData.forEach((value, key) => {
      if (typeof value === "string") {
        payload.append(key, value);
      }
    });

    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const phoneValue = String(formData.get("phone") ?? "");
    const fodselsdato = String(formData.get("fodselsdato") ?? "");
    const therapist = String(formData.get("therapist") ?? "");
    const message = String(formData.get("message") ?? "");
    const botField = String(formData.get("bot-field") ?? "");

    try {
      // To uavhengige kanaler. Begge forsøkes alltid; skjemaet lykkes hvis én kommer fram.
      const [netlifyResult, resendResult] = await Promise.allSettled([
        fetch("/__forms.html", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: payload.toString(),
        }),
        fetch("/.netlify/functions/send-form-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone: phoneValue, fodselsdato, therapist, message, "bot-field": botField }),
        }),
      ]);

      const delivered =
        (netlifyResult.status === "fulfilled" && netlifyResult.value.ok) ||
        (resendResult.status === "fulfilled" && resendResult.value.ok);

      setFormState(delivered ? "success" : "error");
    } catch {
      setFormState("error");
    }
  };

  const handleReset = () => {
    setFormState("idle");
    formRef.current?.reset();
  };

  if (formState === "success") {
    return (
      <div className="space-y-4">
        <div role="status" className="rounded-lg bg-primary-50 p-4">
          <p className="text-base font-medium text-primary-800">
            Takk! Vi har mottatt henvendelsen din.
          </p>
          <p className="mt-1 text-sm text-primary-700">
            Vi svarer så snart vi kan.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
        >
          Send ny melding
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      name="kontakt-melding"
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <input type="hidden" name="form-name" value="kontakt-melding" />
      {/* Honeypot — skjult for mennesker, boter fyller den ut og blir filtrert bort av Netlify */}
      <p className="hidden">
        <label>
          La dette feltet stå tomt:{" "}
          <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <div>
        <label htmlFor="contact-name" className="block text-sm font-medium text-gray-900">
          Navn <span className="text-red-500">*</span>
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          disabled={formState === "submitting"}
          className={`mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:ring-primary-500 sm:text-sm disabled:opacity-60 ${focusRing}`}
          placeholder="Ditt navn"
        />
      </div>
      <div>
        <label htmlFor="contact-email" className="block text-sm font-medium text-gray-900">
          E-post <span className="text-red-500">*</span>
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          disabled={formState === "submitting"}
          className={`mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:ring-primary-500 sm:text-sm disabled:opacity-60 ${focusRing}`}
          placeholder="din@epost.no"
        />
      </div>
      <div>
        <label htmlFor="contact-phone" className="block text-sm font-medium text-gray-900">
          Telefon <span className="text-red-500">*</span>
        </label>
        <input
          id="contact-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          required
          disabled={formState === "submitting"}
          className={`mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:ring-primary-500 sm:text-sm disabled:opacity-60 ${focusRing}`}
          placeholder="Telefonnummer"
        />
      </div>
      <div>
        <label htmlFor="contact-fodselsdato" className="block text-sm font-medium text-gray-900">
          Fødselsdato <span className="text-red-500">*</span>
        </label>
        <input
          id="contact-fodselsdato"
          name="fodselsdato"
          type="date"
          autoComplete="bday"
          required
          disabled={formState === "submitting"}
          className={`mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 focus:border-primary-500 focus:ring-primary-500 sm:text-sm disabled:opacity-60 ${focusRing}`}
        />
      </div>
      {therapists.length > 0 && (
        <div>
          <label htmlFor="contact-therapist" className="block text-sm font-medium text-gray-900">
            Ønsket terapeut
          </label>
          <select
            id="contact-therapist"
            ref={therapistRef}
            name="therapist"
            disabled={formState === "submitting"}
            className={`mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 focus:border-primary-500 focus:ring-primary-500 sm:text-sm disabled:opacity-60 ${focusRing}`}
          >
            <option value="">Ingen preferanse</option>
            {therapists.map(({ id, name }) => (
              <option key={id} value={name}>{name}</option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium text-gray-900">
          Melding <span className="text-red-500">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={4}
          disabled={formState === "submitting"}
          className={`mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 placeholder-gray-400 focus:border-primary-500 focus:ring-primary-500 sm:text-sm disabled:opacity-60 ${focusRing}`}
          placeholder="Skriv din melding her..."
        />
      </div>
      {formState === "error" && (
        <p role="alert" className="text-sm font-medium text-red-600">
          Noe gikk galt. Prøv igjen, eller ring oss på{" "}
          <a href={`tel:${phone.e164}`} className={`underline ${focusRing}`}>{phone.display}</a>.
        </p>
      )}
      <button
        type="submit"
        disabled={formState === "submitting"}
        className={`inline-flex w-full justify-center rounded-lg bg-primary-600 px-6 py-3 text-base font-semibold text-white transition hover:bg-primary-700 disabled:opacity-60 sm:w-fit ${focusRing}`}
      >
        {formState === "submitting" ? "Sender..." : "Send melding"}
      </button>
    </form>
  );
}
