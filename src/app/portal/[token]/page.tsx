import { notFound } from "next/navigation";
import PatientPortalClient from "./portal-client";

export const dynamic = "force-dynamic";

export default async function PatientPortalPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) notFound();
  return <PatientPortalClient token={token}/>;
}
