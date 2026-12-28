"use client";

import { useState } from "react";
import { web3formsKey } from "@/data/site";

const input =
  "block h-[43px] w-full rounded-[3px] border border-black/25 bg-white px-[14px] text-[16px] leading-[19px] text-black/70 outline-none transition-shadow placeholder:text-black/35 focus:border-[#066aab] focus:shadow-[0_0_0_1px_#066aab]";

// Enquiry form (home "Get in touch", contact page, popup). Submits straight to Web3Forms from the
// browser; `source` tells you in the email which form was used.
// `detailed` (contact page) asks for company, required machine and production capacity too;
// `machineOptions` are the product names for its "Required Machine" dropdown.
const buttons = {
  // home form picks up the theme button style, contact page keeps the form's own blue button
  theme: "min-h-10 rounded-[3px] bg-brand px-5 py-[5px] text-[15px] font-medium text-white transition-colors hover:bg-brand-light",
  blue: "h-[41px] rounded-[3px] bg-[#066aab] px-[15px] text-[17px] leading-none font-medium text-white transition-colors hover:bg-[#055080]",
};

export default function EnquiryForm({
  spacing = "pt-[30px]",
  textareaHeight = "h-[120px]",
  button = "theme",
  source = "Website",
  defaultMessage,
  detailed = false,
  machineOptions = [],
  onSuccess,
}) {
  const [status, setStatus] = useState("idle");

  async function onSubmit(e) {
    e.preventDefault();
    setStatus("sending");
    const form = Object.fromEntries(new FormData(e.currentTarget));
    const name = detailed ? form.name.trim() : `${form.firstName} ${form.lastName}`.trim();
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject: `New enquiry from ${name} (${source})`,
          from_name: "Safcon Website",
          name,
          ...(detailed && {
            company: form.company || "-",
            required_machine: form.machine,
            required_capacity: form.capacity || "-",
          }),
          email: form.email,
          phone: form.mobile,
          message: form.message || "-",
          form: source,
          page: window.location.href,
          botcheck: form.botcheck,
        }),
      });
      const json = await res.json().catch(() => ({}));
      const ok = res.ok && json.success;
      setStatus(ok ? "sent" : "error");
      if (ok) onSuccess?.();
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-[3px] border border-[#b4d39b] bg-[#e0ffc7] px-5 py-[15px] text-[16px] text-black/70">
        Thanks for contacting us! We will be in touch with you shortly.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full">
      {/* spam honeypot — real visitors never see or fill this */}
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" />
      {detailed ? (
        <>
          <div className="grid gap-5 pt-[15px] md:grid-cols-2">
            <input name="name" required autoComplete="name" placeholder="Name *" aria-label="Name" className={input} />
            <input name="company" autoComplete="organization" placeholder="Company Name" aria-label="Company Name" className={input} />
          </div>
          <div className={`grid gap-5 md:grid-cols-2 ${spacing}`}>
            <input
              type="tel"
              name="mobile"
              required
              autoComplete="tel"
              inputMode="tel"
              pattern="[0-9+ ()-]{10,16}"
              title="Enter a valid phone number"
              placeholder="Phone Number *"
              aria-label="Phone Number"
              className={input}
            />
            <input type="email" name="email" required autoComplete="email" placeholder="Email *" aria-label="Email" className={input} />
          </div>
          <div className={`grid gap-5 md:grid-cols-2 ${spacing}`}>
            <select name="machine" required defaultValue="" aria-label="Required Machine" className={`${input} invalid:text-black/35`}>
              <option value="" disabled>
                Required Machine *
              </option>
              {machineOptions.map((m) => (
                <option key={m} value={m} className="text-black">
                  {m}
                </option>
              ))}
              <option value="Other / Not sure" className="text-black">
                Other / Not sure
              </option>
            </select>
            <input
              name="capacity"
              placeholder="Required Production Capacity"
              aria-label="Required Production Capacity"
              className={input}
            />
          </div>
        </>
      ) : (
        <>
          <fieldset className="flex gap-5 pt-[15px]">
            <legend className="sr-only">Name</legend>
            <input name="firstName" required placeholder="First Name" aria-label="First Name" className={input} />
            <input name="lastName" required placeholder="Last Name" aria-label="Last Name" className={input} />
          </fieldset>
          <div className={spacing}>
            <input type="email" name="email" required placeholder="Email" aria-label="Email" className={input} />
          </div>
          <div className={spacing}>
            <input type="number" name="mobile" required placeholder="Mobile" aria-label="Mobile" className={input} />
          </div>
        </>
      )}
      <div className={spacing}>
        <textarea
          name="message"
          defaultValue={defaultMessage}
          placeholder={detailed ? "Message / Requirement" : "Message"}
          aria-label={detailed ? "Message / Requirement" : "Message"}
          className={`${input} ${textareaHeight} max-w-full resize-y py-[10px]`}
        />
      </div>
      <div className="pt-[25px]">
        <button
          type="submit"
          disabled={status === "sending"}
          className={`${buttons[button]} disabled:opacity-70`}
        >
          {status === "sending" ? "Sending..." : "Submit"}
        </button>
        {status === "error" && <p className="mt-2.5 text-[14px] text-[#d63637]">Something went wrong. Please try again.</p>}
      </div>
    </form>
  );
}
