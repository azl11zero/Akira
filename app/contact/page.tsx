'use client';

import React, { useState } from 'react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <main className="py-16 lg:py-24 bg-paper min-h-[60vh]">
      <div className="max-w-[800px] mx-auto px-6 lg:px-12">
        <h1 className="font-display font-extrabold text-4xl lg:text-5xl text-ink tracking-tight mb-4">
          Commissions &amp; Contact
        </h1>
        <p className="text-ink-secondary text-lg mb-10">
          Inquire about custom armor fabrication, weapon props, or personalized digital vector drafting.
        </p>

        {submitted ? (
          <div className="bg-paper-soft border-2 border-border-strong p-8 text-center">
            <h2 className="font-display font-bold text-2xl mb-2">Inquiry Received</h2>
            <p className="text-ink-secondary">Akira Cozer reviews all commission parameters and replies within 48 hours.</p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="bg-paper p-8 border-2 border-border-strong space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold mb-2">Your Name</label>
                <input id="name" required className="w-full h-12 px-4 border-2 border-border-strong text-base outline-none focus:border-brand-red" />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-semibold mb-2">Email Address</label>
                <input id="email" type="email" required className="w-full h-12 px-4 border-2 border-border-strong text-base outline-none focus:border-brand-red" />
              </div>
            </div>

            <div>
              <label htmlFor="scope" className="block text-sm font-semibold mb-2">Project Scope</label>
              <select id="scope" className="w-full h-12 px-4 border-2 border-border-strong text-base outline-none focus:border-brand-red">
                <option value="full-suit">Complete Armor Mastercraft Suit</option>
                <option value="helmet">Articulated Helmet / Visor Only</option>
                <option value="prop">Custom Weapon / Prop Model</option>
                <option value="digital">Custom Vector Pattern Scaling</option>
              </select>
            </div>

            <div>
              <label htmlFor="details" className="block text-sm font-semibold mb-2">Project Description &amp; Deadline</label>
              <textarea id="details" rows={5} required className="w-full p-4 border-2 border-border-strong text-base outline-none focus:border-brand-red" />
            </div>

            <button
              type="submit"
              className="w-full h-[52px] bg-ink text-white font-body font-bold text-sm tracking-wider uppercase hover:bg-brand-red transition-colors flex items-center justify-center"
            >
              Submit Commission Inquiry
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
