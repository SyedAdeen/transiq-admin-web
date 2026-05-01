import Link from "next/link";

import { Card } from "@/components/ui/card";
import { getBiltyCompanyName } from "@/features/bilty/utils/bilty-form";

function getPublicBiltyPdfUrl(biltyId: string) {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");

  if (!apiBaseUrl) {
    return null;
  }

  return `${apiBaseUrl}/bilty/${biltyId}/pdf`;
}

export function BiltyPublicPdfPage({ biltyId }: { biltyId: string }) {
  const companyName = getBiltyCompanyName();
  const pdfUrl = getPublicBiltyPdfUrl(biltyId);

  return (
    <main className="min-h-screen bg-[var(--color-canvas)] px-4 py-6 text-[var(--color-foreground)] sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-primary)]">
            Shipment movement
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Bilty PDF</h1>
          <p className="text-sm leading-6 text-slate-600">
            Public shipment document for {companyName}. Bilty ID: {biltyId}
          </p>
        </div>

        <Card className="p-0 overflow-hidden">
          {pdfUrl ? (
            <div className="space-y-4 p-4">
              <iframe
                src={pdfUrl}
                title={`Bilty PDF ${biltyId}`}
                className="h-[80vh] w-full rounded-2xl border border-[var(--color-border)] bg-white"
              />
              <div className="flex flex-wrap gap-3">
                <Link
                  href={pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-[var(--color-primary)]"
                >
                  Open PDF in new tab
                </Link>
              </div>
            </div>
          ) : (
            <div className="p-6">
              <p className="text-sm leading-6 text-slate-600">
                PDF preview is unavailable because the API base URL is not configured for this deployment.
              </p>
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}
