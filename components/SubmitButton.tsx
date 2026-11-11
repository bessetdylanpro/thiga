'use client';
// Bouton de formulaire qui affiche un état "en cours" pendant l'action.
import { useFormStatus } from 'react-dom';
import type { ReactNode } from 'react';

export default function SubmitButton({
  children, pendingLabel = 'Envoi…', className,
}: { children?: ReactNode; pendingLabel?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
