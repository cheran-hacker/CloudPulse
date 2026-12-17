import { useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";
import toast from "react-hot-toast";
import { submitContact } from "../../services/contactService.js";

const initialForm = {
  name: "",
  email: "",
  company: "",
  topic: "General Inquiry",
  message: ""
};

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await submitContact(form);
      setSubmitted(true);
      setForm(initialForm);
      toast.success("Message submitted");
    } catch (requestError) {
      const msg = requestError.response?.data?.message || "Unable to submit your message. Ensure the backend API is running.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="cp-public-page">
      <section className="cp-public-hero-sm">
        <div className="cp-public-container">
          <span className="cp-eyebrow">Contact</span>
          <h1>Get in touch with the CloudPulse team</h1>
          <p>Questions about platform architecture, RBAC, or custom telemetry integrations? Send us a message below.</p>
        </div>
      </section>

      <section className="cp-public-section">
        <div className="cp-public-container cp-contact-wrap">
          <div className="cp-contact-info">
            <span className="cp-feature-icon"><Mail size={20} /></span>
            <h3>Direct Backend Persistence</h3>
            <p>
              Submissions are validated and stored directly in CloudPulse&apos;s MongoDB database via{" "}
              <code>POST /api/contact</code>.
            </p>
            <ul className="cp-check-list">
              <li><CheckCircle2 size={16} /> Server-side express-validator checks</li>
              <li><CheckCircle2 size={16} /> Strict field allow-listing</li>
              <li><CheckCircle2 size={16} /> Rate-limited API protection</li>
            </ul>
          </div>

          <div className="cp-contact-card">
            {submitted ? (
              <div className="cp-contact-success" role="status">
                <CheckCircle2 size={32} />
                <h3>Message received</h3>
                <p>Your inquiry has been saved in the CloudPulse database.</p>
                <button type="button" className="cp-action-button" onClick={() => setSubmitted(false)}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="cp-contact-form">
                {error && <div className="cp-contact-error" role="alert">{error}</div>}
                <div className="cp-contact-row">
                  <label>
                    Full name
                    <input
                      required
                      minLength={2}
                      maxLength={120}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Alex Morgan"
                    />
                  </label>
                  <label>
                    Work email
                    <input
                      required
                      type="email"
                      maxLength={160}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="alex@company.com"
                    />
                  </label>
                </div>
                <div className="cp-contact-row">
                  <label>
                    Company (optional)
                    <input
                      maxLength={160}
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Acme Cloud"
                    />
                  </label>
                  <label>
                    Topic
                    <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Architecture & Demo">Architecture &amp; Demo</option>
                      <option value="Security & RBAC">Security &amp; RBAC</option>
                      <option value="Enterprise Support">Enterprise Support</option>
                    </select>
                  </label>
                </div>
                <label>
                  Message
                  <textarea
                    required
                    minLength={10}
                    maxLength={4000}
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your infrastructure monitoring and incident response needs..."
                  />
                </label>
                <button type="submit" className="cp-action-button cp-btn-lg" disabled={submitting}>
                  <Send size={15} />
                  {submitting ? "Sending..." : "Send message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
