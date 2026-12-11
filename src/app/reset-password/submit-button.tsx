"use client";

import { useFormStatus } from "react-dom";

export default function ResetPasswordSubmitButton() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white disabled:cursor-wait disabled:opacity-70">{pending ? "Updating Password…" : "Update Password"}</button>;
}
