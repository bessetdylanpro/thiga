'use client';
// Menu du haut, avec l'onglet de la page courante mis en évidence.
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Pipeline' },
  { href: '/assistant', label: 'Assistant' },
  { href: '/playbook', label: 'Playbook' },
  { href: '/tendances', label: 'Tendances' },
  { href: '/integrations', label: 'Intégrations' },
];

export default function NavLinks() {
  const path = usePathname() ?? '/';
  return (
    <nav>
      {LINKS.map((l) => {
        const active = l.href === '/' ? path === '/' || path.startsWith('/feature') : path.startsWith(l.href);
        return <Link key={l.href} href={l.href} className={active ? 'active' : ''}>{l.label}</Link>;
      })}
    </nav>
  );
}
