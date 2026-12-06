'use client';

import { useEffect, useRef, useState } from 'react';

export default function ContactForm() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitMessage, setSubmitMessage] = useState('');
    const messageRef = useRef(null);

    // Move focus to the outcome so keyboard and screen reader users notice it.
    useEffect(() => {
        if (submitMessage) messageRef.current?.focus();
    }, [submitMessage]);

    async function handleSubmit(e) {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitMessage('');

        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    access_key: process.env.NEXT_PUBLIC_WEB3FORMS_KEY,
                    subject: "Contact from submission - PoliTOcean",
                    from_name: "PoliTOcean Website",
                    replyto: data.email,
                    name: data['pers-info'],
                    email: data.email,
                    is_company: data.is_company ? "Yes" : "No",
                    message: data.message,
                }),
            });

            if (response.ok) {
                setSubmitMessage('Message sent successfully!');
                e.target.reset();
            }
            else {
                setSubmitMessage('Failed to send message. Please try again later.');
            }
        }
        catch (error) {
            setSubmitMessage('An error occurred. Please try again later.');
        }
        finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="bg-white border border-white/10 rounded-2xl p-4 sm:p-8 md:p-10 flex flex-col gap-6">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <FormField id="pers-info" label="Your Name and Surname" type="text" name="pers-info" placeholder="Your Name and Surname" required />
                <FormField id="email" label="Your E-mail" type="email" name="email" placeholder="Your Email" required />

                <label className="flex items-center gap-3 cursor-pointer group">
                    <input type="checkbox" name="is_company" className="w-4 h-4 accent-ocean-dark rounded" />
                    <span className="text-sm text-ocean-dark/80 group-hover:text-ocean-dark transition-colors">
                        I&apos;m a Company, Public Entity or Institution
                    </span>
                </label>

                <FormField  id="message" label="Your Message" type="textarea" name="message" placeholder="Write something you would like to ask us" required />

                <label className="flex items-center gap-3 cursor-pointer group">
                    <input type="checkbox" name="privacy" className="w-4 h-4 accent-ocean-dark rounded" required />
                    <span className="text-sm text-ocean-dark/80 transition-colors">
                        I agree to the processing of my personal data in accordance with the{' '}
                        <a href="/privacy-policy" className="text-night underline underline-offset-2 hover:text-blue-deep transition-colors">
                            Privacy Policy
                        </a>
                        .
                    </span>
                </label>

                <button type="submit" disabled={isSubmitting} className="mt-2 w-full backdrop-blur-sm bg-blue-deep border border-white/20 disabled:opacity-50 text-white font-bold text-base min-h-12 py-3.5 rounded-full transition-colors duration-200 hover:bg-ocean-dark" >
                    {isSubmitting ? 'Sending...' : 'Send Request'}
                </button>

                {submitMessage && <p ref={messageRef} tabIndex={-1} role="alert" className="text-ocean-dark text-sm text-center font-semibold">{submitMessage}</p>}
            </form>
        </div>
    );
}

function FormField({ id, label, type = "text", ...props }) {
    const inputClasses = "w-full bg-transparent border border-ocean-dark/60 rounded-xl px-4 py-3 text-ocean-dark placeholder-ocean-dark/60 focus:border-blue-deep transition-colors";

    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-xs uppercase tracking-widest text-ocean-dark/80 font-semibold">
                {label}
            </label>
            {type === 'textarea' ? (
                <textarea id={id} rows={5} className={`${inputClasses} resize-none`} {...props} />
            ) : (
                <input id={id} type={type} className={inputClasses} {...props} />
            )}
        </div>
    )
}