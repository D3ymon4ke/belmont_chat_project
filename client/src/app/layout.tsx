import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Belmont Realtime Chat',
  description: 'Plataforma de Chat em Tempo Real com Chat Geral, Mensagens Privadas e Perfis',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="bg-dark-950 text-foreground antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
