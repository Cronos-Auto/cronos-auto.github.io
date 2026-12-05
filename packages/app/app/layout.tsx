import type { Metadata } from "next";
import { Provider } from "../components/provider";
import { Sidebar } from "../components/sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Cronos Auto", template: "%s · Cronos Auto" },
  description: "Folhas de horário da Etec Bento Quirino",
  icons: { icon: "/favicon.ico" },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <Provider>
          <div className="flex min-h-screen">
            <Sidebar />
            <main className="min-w-0 flex-1">{children}</main>
          </div>
        </Provider>
      </body>
    </html>
  );
}
