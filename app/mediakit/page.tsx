import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `Mediakit – pagesandicedcoffee`,
};

export default function MediakitPage() {
  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "var(--font-serif)",
      color: "var(--forest)",
    }}>
      <p style={{ opacity: 0.4, fontSize: "1rem", letterSpacing: "0.08em" }}>
        Mediakit — coming soon
      </p>
    </main>
  );
}
