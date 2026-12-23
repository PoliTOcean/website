"use client";

import { useEffect, useRef, useState } from "react";
import Liquid from "../site/Liquid";

const mail = <a href="mailto:politocean@gmail.com">politocean@gmail.com</a>;

export default function Letter() {
  // "" | "sending" | "sent" | "failed"
  const [state, setState] = useState("");
  const outcome = useRef(null);
  useEffect(() => { if (state === "sent" || state === "failed") outcome.current.focus(); }, [state]);

  async function send(event) {
    event.preventDefault();
    if (state === "sending") return;
    const form = event.currentTarget, data = Object.fromEntries(new FormData(form));
    setState("sending");
    try {
      const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
      if (!key) throw Error("NEXT_PUBLIC_WEB3FORMS_KEY is missing");
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: key, subject: "Contact from submission - PoliTOcean", from_name: "PoliTOcean Website",
          replyto: data.email, name: data.name, email: data.email, is_company: data.company ? "Yes" : "No", message: data.message,
        }),
      });
      if (!response.ok) throw Error("Web3Forms answered " + response.status);
      form.reset();
      setState("sent");
    } catch (error) {
      console.warn(error);
      setState("failed");
    }
  }

  return <form className="c-letter" onSubmit={send}>
    <label>Name and surname<input name="name" autoComplete="name" required /></label>
    <label>Email<input name="email" type="email" autoComplete="email" required /></label>
    <label>Message<textarea name="message" rows={6} required /></label>
    <label className="c-tick"><input type="checkbox" name="company" /><span>I’m writing for a company or an institution</span></label>
    <label className="c-tick"><input type="checkbox" name="privacy" required /><span>I have read the <a href="/privacy">privacy policy</a></span></label>
    <Liquid type="submit" aria-disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send message"}</Liquid>
    <p ref={outcome} tabIndex={-1} role="status">
      {state === "sent" && "Your message has been sent. We’ll reply by email."}
      {state === "failed" && <>Your message wasn’t sent. Try again, or write to {mail}.</>}
    </p>
  </form>;
}
