import React from 'react';

/**
 * A reusable Footer component.
 */
export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="container mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Polonomics. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

