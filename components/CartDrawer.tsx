'use client';

import React from 'react';
import { useCart } from './CartContext';

export default function CartDrawer() {
  const { cart, isOpen, closeCart, removeItem, clearCart, subtotalInCents } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end" aria-modal="true" role="dialog" data-ui>
      <div className="w-full max-w-md bg-paper h-full flex flex-col justify-between shadow-2xl" data-ui>
        
        {/* Drawer Header */}
        <div className="p-6 border-b-2 border-border-subtle flex items-center justify-between">
          <h3 className="font-display font-bold text-2xl text-ink">Pattern Cutting Cart</h3>
          <button
            type="button"
            onClick={closeCart}
            className="text-2xl font-bold p-1 text-ink hover:text-brand-red"
            aria-label="Close Cart"
          >
            &times;
          </button>
        </div>

        {/* Items List */}
        <div className="p-6 flex-grow overflow-y-auto">
          {cart.length === 0 ? (
            <p className="text-ink-secondary text-base">Your pattern cutting cart is currently empty.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {cart.map((item) => (
                <div key={item.id} className="pb-4 border-b-2 border-border-subtle flex items-center justify-between">
                  <div>
                    <h4 className="font-display font-bold text-base text-ink">{item.title}</h4>
                    <p className="text-sm font-medium text-ink-secondary">{item.format}</p>
                    <div className="font-extrabold text-sm mt-1">
                      ${(item.priceInCents / 100).toFixed(2)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-sm font-medium text-brand-red hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-6 border-t-2 border-border-subtle bg-paper-soft">
          <div className="flex items-center justify-between font-display font-extrabold text-2xl text-ink mb-6">
            <span>Subtotal</span>
            <span>${(subtotalInCents / 100).toFixed(2)}</span>
          </div>
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => {
              alert('Hosted Payment Gateway triggered: Simulating Stripe / Lemon Squeezy checkout.');
              clearCart();
              closeCart();
            }}
            className="w-full h-[52px] bg-ink text-white font-body font-bold text-sm tracking-wider uppercase disabled:opacity-50 hover:bg-brand-red transition-colors flex items-center justify-center"
          >
            Proceed to Secure Checkout
          </button>
        </div>

      </div>
      <div className="flex-grow hidden sm:block" onClick={closeCart} />
    </div>
  );
}
