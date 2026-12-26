import type { Metadata } from "next";

// This page's body is a client component, which cannot export metadata itself.
// Without this segment layout it would inherit the root layout's title and
// canonical ("/"), making it a duplicate of the homepage to search engines.
export const metadata: Metadata = {
  title: "Send a Message",
  description: "Create a one-time message with a pickup code. The message is deleted the moment it is read.",
  alternates: { canonical: "/send" },
  // Interactive utility page: keep it usable and linked from the landing
  // pages, but out of the search index.
  robots: { index: false, follow: true },
};

export default function SendLayout({ children }: { children: React.ReactNode }) {
  return children;
}
