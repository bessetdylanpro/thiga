'use client';
// Relit la page toutes les X secondes pour afficher le travail des agents n8n.
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AutoRefresh({ seconds = 4 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(t);
  }, [router, seconds]);
  return null;
}
