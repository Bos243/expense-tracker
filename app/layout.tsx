import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Behailu Obsa and Friends PS Expense tracking app',
  description: 'Simple, transparent expense tracking for our team',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
