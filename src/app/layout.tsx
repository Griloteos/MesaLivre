import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Header } from "@/components/layout/header";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "MesaLivre — Plataforma Digital de Jogos de Tabuleiro",
  description:
    "Jogue jogos de tabuleiro, cartas e estratégia direto no navegador. Localmente no mesmo aparelho, pela rede Wi-Fi ou online sem cadastro.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`${jakarta.variable} ${inter.variable} min-h-screen flex flex-col font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
        >
          <Header />
          <main className="flex-1">{children}</main>
          <footer className="w-full py-8 border-t-2 border-[#E6E1D6] dark:border-[#292E3E] text-center text-xs text-neutral-500 dark:text-neutral-400">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span>
                🎲 <strong>MesaLivre</strong> — Jogos de Tabuleiro 100% Web.
                Feito para reunir pessoas.
              </span>
              <span>Sem cadastro • Gratuito • Responsivo</span>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
