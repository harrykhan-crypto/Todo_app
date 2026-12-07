"use client";

import { useFormStatus } from "react-dom";

type Props = {
  formAction: (formData: FormData) => Promise<void>;
  className: string;
  children: React.ReactNode;
};

// Disables both buttons and shows a spinner text while Supabase answers.
export function SubmitButton({ formAction, className, children }: Props) {
  const { pending, action } = useFormStatus();
  const isThis = pending && action === formAction;

  return (
    <button
      formAction={formAction}
      disabled={pending}
      aria-busy={isThis}
      className={`${className} disabled:cursor-wait disabled:opacity-60`}
    >
      {isThis ? "Ruk jayein…" : children}
    </button>
  );
}
