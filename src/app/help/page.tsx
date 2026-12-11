import React from "react";
import Link from "next/link";
import { PhoneCall, HelpCircle, ShieldAlert } from "lucide-react";

export default function HelpPage() {
  const helplines = [
    { name: "NALSA Free Legal Aid Helpline", number: "15100", hours: "24x7 National Toll-Free" },
    { name: "Women Helpline (Domestic Violence / Safety)", number: "181", hours: "24x7 Emergency" },
    { name: "Emergency Police / ERSS", number: "112", hours: "24x7 Immediate Dispatch" },
    { name: "National Cyber Crime Helpline", number: "1930", hours: "24x7 Financial Fraud Freeze" },
    { name: "Childline India", number: "1098", hours: "24x7 Child Protection" },
    { name: "National Consumer Helpline", number: "1915", hours: "Mon–Sat Consumer Grievances" },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="border-b border-parchment-300 pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-saffron-600 mb-1">
          Citizen Support &amp; Helplines
        </p>
        <h1 className="font-serif text-3xl font-bold text-navy-900">
          Help &amp; Emergency Legal Directory
        </h1>
        <p className="text-base text-ink-700 mt-2">
          If you are facing an immediate physical threat, active cyber fraud, or
          require free statutory legal aid, use the official helplines below.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {helplines.map((h) => (
          <a
            key={h.number}
            href={`tel:${h.number}`}
            className="bg-parchment-50 border border-parchment-300 hover:border-navy-900 p-5 rounded-sm block transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <PhoneCall className="w-4 h-4 text-saffron-600" aria-hidden="true" />
              <span className="text-xs font-medium text-ink-500">{h.hours}</span>
            </div>
            <div className="text-2xl font-serif font-bold text-navy-900">
              {h.number}
            </div>
            <div className="text-sm font-medium text-ink-700 mt-1">{h.name}</div>
          </a>
        ))}
      </div>

      <div className="bg-parchment-50 border border-parchment-300 p-6 rounded-sm space-y-4">
        <div className="flex items-center gap-2 text-navy-900">
          <HelpCircle className="w-5 h-5 text-saffron-600" aria-hidden="true" />
          <h2 className="font-serif text-xl font-bold">Platform Guidance</h2>
        </div>
        <ul className="space-y-3 text-sm text-ink-700">
          <li>
            <strong>Aadhaar Verification Issues:</strong> For testing this portal,
            enter any 12-digit number and OTP <code className="px-1.5 py-0.5 bg-parchment-200 rounded">123456</code>. Numbers ending in <code className="px-1.5 py-0.5 bg-parchment-200 rounded">0000</code> simulate an under-18 user to demonstrate the statutory age gate.
          </li>
          <li>
            <strong>Consultation Fair-Use Policy:</strong> One session payment covers
            resolution of your stated issue up to 60 minutes. Both parties must
            grant recording consent before the call room opens.
          </li>
          <li>
            <strong>Downloading Consultation Records:</strong> After ending a call,
            your signed PDF record and recording reference are automatically saved
            to <Link href="/profile" className="text-navy-900 underline font-semibold">My Profile</Link>.
          </li>
        </ul>
      </div>

      <div className="bg-maroon-50 border border-maroon-100 p-5 rounded-sm flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-maroon-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-maroon-900">
          <strong>Grievance Redressal:</strong> For billing discrepancies or advocate
          conduct complaints, email{" "}
          <span className="underline">grievance@nyaysakti.in</span> with your
          Consultation Record ID.
        </p>
      </div>
    </div>
  );
}
