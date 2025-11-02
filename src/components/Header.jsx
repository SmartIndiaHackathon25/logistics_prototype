import React from 'react';

/**
 * A reusable Header component.
 */
export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200/60 bg-white/60 backdrop-blur-md">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-blue-700">
              Polonomics - SAIL Logistics Optimizer
            </h1>
            <p className="text-xs text-gray-500">
              AI-Enabled Logistics Optimizer Prototype
            </p>
          </div>
          {/* We can add nav links here later */}
          <nav>
            {/* Example: <a href="#" className="text-sm font-medium text-gray-600 hover:text-gray-900">Dashboard</a> */}
          </nav>
        </div>
      </div>
    </header>
  );
}
