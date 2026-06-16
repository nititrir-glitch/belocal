import type { Metadata } from "next";
import { MapPin, Phone, Mail } from "lucide-react";
import { CONTACT } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Get in touch with Be Local Travel — office, hotline and email.",
  alternates: { canonical: "/contact" },
};

const OFFICE = CONTACT.office;
const PHONE_DISPLAY = CONTACT.phoneDisplay;
const PHONE_TEL = CONTACT.phoneTel;
const EMAIL = CONTACT.email;
const MAP_QUERY = encodeURIComponent(OFFICE);

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-strong">
        LIÊN HỆ · CONTACT US
      </p>
      <h1 className="mt-2 text-3xl font-bold text-brand-dark">Hãy kết nối với chúng tôi</h1>
      <p className="mt-2 max-w-xl text-gray-600">
        Have a question about a tour, a custom itinerary, or a trade partnership? We&apos;d love to
        hear from you.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        {/* Details */}
        <div className="space-y-4">
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex gap-4 rounded-xl border border-gray-200 p-4 transition hover:border-accent hover:bg-accent-soft"
          >
            <MapPin className="mt-0.5 h-6 w-6 shrink-0 text-accent-strong" />
            <div>
              <div className="font-semibold text-gray-900">Văn phòng / Office</div>
              <p className="mt-0.5 text-gray-600">{OFFICE}</p>
              <span className="mt-1 inline-block text-sm font-medium text-brand">
                Get directions →
              </span>
            </div>
          </a>

          <a
            href={`tel:${PHONE_TEL}`}
            className="flex gap-4 rounded-xl border border-gray-200 p-4 transition hover:border-accent hover:bg-accent-soft"
          >
            <Phone className="mt-0.5 h-6 w-6 shrink-0 text-accent-strong" />
            <div>
              <div className="font-semibold text-gray-900">Hotline</div>
              <p className="mt-0.5 text-gray-600">{PHONE_DISPLAY}</p>
            </div>
          </a>

          <a
            href={`mailto:${EMAIL}`}
            className="flex gap-4 rounded-xl border border-gray-200 p-4 transition hover:border-accent hover:bg-accent-soft"
          >
            <Mail className="mt-0.5 h-6 w-6 shrink-0 text-accent-strong" />
            <div>
              <div className="font-semibold text-gray-900">Email</div>
              <p className="mt-0.5 text-gray-600">{EMAIL}</p>
            </div>
          </a>
        </div>

        {/* Map */}
        <div className="overflow-hidden rounded-xl border border-gray-200">
          <iframe
            title="Be Local Travel office location"
            src={`https://www.google.com/maps?q=${MAP_QUERY}&output=embed`}
            className="h-full min-h-[320px] w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
