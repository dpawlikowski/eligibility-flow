import type { Metadata } from "next";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Eligibility Flow",
  description:
    "Passkey-protected eligibility and product recommendation journey.",
};

/**
 * Root layout — a Server Component. It renders the html/body shell and wraps
 * everything in the (client) Chakra Providers. No data fetching here.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
