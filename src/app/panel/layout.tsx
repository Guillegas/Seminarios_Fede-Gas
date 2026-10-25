import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Panel · Fede Gas",
  robots: { index: false, follow: false },
};

export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  return children;
}
