import type { Metadata } from "next";

// This page's body is a client component, which cannot export metadata itself.
// Without this segment layout it would inherit the root layout's title and
// canonical ("/"), making it a duplicate of the homepage to search engines.
export const metadata: Metadata = {
  title: "Pick Up a Message",
  description: "Enter a pickup code to read a one-time message. Reading it deletes it permanently.",
  alternates: { canonical: "/pickup" },
  // Interactive utility page: keep it usable and linked from the landing
  // pages, but out of the search index.
  robots: { index: false, follow: true },
};

export default function PickupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
