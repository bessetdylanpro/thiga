import './globals.css';
import Link from 'next/link';
import type { ReactNode } from 'react';

export const metadata = { title: 'Hub PO · Taskflow' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="topbar">
          <strong>Hub PO</strong>
          <nav>
            <Link href="/">Pipeline</Link>
            <Link href="/assistant">Assistant</Link>
            <Link href="/playbook">Playbook</Link>
            <Link href="/tendances">Tendances</Link>
            <Link href="/integrations">Intégrations</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
