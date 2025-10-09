'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';

interface SportsSubmenuProps {
  isOpen: boolean;
  selectedSport: string;
  onSportSelect: (sport: string) => void;
  onClose: () => void;
}

const sports = [
  'All Sports',
  'Football',
  'Basketball',
  'Tennis',
  'Baseball',
  'Hockey',
  'Cricket',
  'Golf',
  'Boxing',
  'MMA',
  'Esports',
  'Rugby',
  'Volleyball',
  'Badminton',
  'Table Tennis',
  'Snooker',
  'Darts',
  'Cycling',
  'Formula 1',
  'MotoGP',
  'American Football',
  'NBA',
  'MLB',
  'NHL'
];

export default function SportsSubmenu({ isOpen, selectedSport, onSportSelect, onClose }: SportsSubmenuProps) {
  console.log('SportsSubmenu render - isOpen:', isOpen);
  
  if (!isOpen) {
    return null;
  }

  console.log('SportsSubmenu: Rendering popup');

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        style={{ zIndex: 9998 }}
      />
      
      {/* Modal */}
      <div 
        className="fixed rounded-xl shadow-2xl" 
        style={{ 
          position: 'fixed',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 9999,
          backgroundColor: '#0A0A14',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          width: '600px',
          maxHeight: '80vh',
          backdropFilter: 'blur(20px)'
        }}
      >
      <div 
        className="p-6" 
        style={{ 
          backgroundColor: 'transparent',
          position: 'relative',
          zIndex: 1
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Select Sport</h2>
            <p className="text-gray-400 text-sm">Choose a sport to filter discussions and content</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <ChevronDown className="w-6 h-6 text-gray-400" />
          </button>
        </div>
        
        <div 
          className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent" 
          style={{ 
            position: 'relative',
            zIndex: 1
          }}
        >
          {sports.map((sport) => (
            <button
              key={sport}
              onClick={() => {
                onSportSelect(sport);
                onClose();
              }}
              className={[
                "w-full text-left px-4 py-4 rounded-xl text-base transition-all duration-200",
                "hover:bg-white/10 hover:scale-105",
                selectedSport === sport
                  ? "bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-white ring-2 ring-blue-500/50 font-semibold shadow-lg"
                  : "text-gray-300 hover:text-white bg-white/5"
              ].join(' ')}
            >
              <div className="flex items-center justify-between">
                <span>{sport}</span>
                {selectedSport === sport && (
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
    </>
  );
}
