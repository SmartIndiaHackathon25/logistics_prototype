import './globals.css'; // This imports your fixed globals.css
import { Inter } from 'next/font/google';

// Import our new components
import Header from '../components/Header';
import Footer from '../components/Footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'SAIL Logistics Optimizer',
  description: 'AI-Enabled Logistics Optimizer Prototype',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      {/* We use flex-col and min-h-screen to make sure the footer
        sticks to the bottom of the page, even on short content.
      */}
      <body
        className={`${inter.className} min-h-screen flex flex-col bg-gray-50 text-gray-900`}
      >
        {/* Our reusable Header */}
        <Header />

        {/* Main Content Area
          'flex-grow' tells this element to take up all available
          vertical space, pushing the footer down.
        */}
        <main className="flex-grow container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        {/* Our reusable Footer */}
        <Footer />
      </body>
    </html>
  );
}

