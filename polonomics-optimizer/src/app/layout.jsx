import './globals.css';
import Navbar from '../components/shared/Navbar';

export const metadata = {
  title: 'SAIL Logistics Optimizer',
  description: 'Integrated logistics planning and optimization system for steel plants',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <Navbar />
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}