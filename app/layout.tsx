import './globals.css';
import type { ReactNode } from 'react';
import NavLinks from '@/components/NavLinks';

export const metadata = { title: 'Hub PO · Taskflow' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="topbar">
          <div className="brand"><span className="brand-logo">H</span>Hub PO</div>
          <NavLinks />
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
