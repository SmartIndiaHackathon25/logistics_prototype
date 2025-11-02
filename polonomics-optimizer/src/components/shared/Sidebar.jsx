'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const pathname = usePathname();

  const sections = [
    {
      title: 'Operations',
      items: [
        { name: 'Dashboard', path: '/', icon: '📊' },
        { name: 'Vessels', path: '/vessels', icon: '🚢' },
        { name: 'Ports', path: '/ports', icon: '⚓' },
        { name: 'Railway', path: '/railway', icon: '🚂' },
        { name: 'Plants', path: '/plants', icon: '🏭' },
      ],
    },
    {
      title: 'Planning',
      items: [
        { name: 'Optimizer', path: '/optimizer', icon: '⚡' },
        { name: 'Scenarios', path: '/scenarios', icon: '🎯' },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen">
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-8">SAIL Logistics</h1>
        
        {sections.map((section, sectionIdx) => (
          <div key={sectionIdx} className="mb-6">
            <h2 className="text-xs uppercase tracking-wider text-gray-400 mb-2 px-3">
              {section.title}
            </h2>
            <nav className="space-y-1">
              {section.items.map((item) => {
                const isActive = pathname === item.path || 
                  (item.path !== '/' && pathname.startsWith(item.path));
                
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive
                        ? 'bg-gray-800 text-white'
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    }`}
                  >
                    <span className="mr-3 text-xl">{item.icon}</span>
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>
    </aside>
  );
}