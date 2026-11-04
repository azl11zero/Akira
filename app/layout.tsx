import type { Metadata } from 'next';
import { Playfair_Display, Schibsted_Grotesk } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/components/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800', '900'],
  variable: '--font-display',
  display: 'swap',
});

const schibsted = Schibsted_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Akira Cozer: Master Armor Blueprints, Cosplay Patterns & Atelier Store',
  description: 'Creator-led cosplay armorer, costume designer, and prop-maker storefront and portfolio. Verified 1:1 true-scale fabrication standards.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${schibsted.variable}`}>
      <body className="bg-paper text-ink min-h-[100dvh] flex flex-col font-body">
        <CartProvider>
          <Header />
          <div className="flex-grow">
            {children}
          </div>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
