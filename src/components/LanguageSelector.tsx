'use client';

import { motion } from 'framer-motion';
import { Globe, ChevronDown } from 'lucide-react';
import { Language, SUPPORTED_LANGUAGES } from '@/types';
import { useState } from 'react';

interface LanguageSelectorProps {
  selectedLanguage: Language;
  onLanguageChange: (language: Language) => void;
}

const LANGUAGE_NAMES: Record<Language, string> = {
  'English': 'English',
  'Ukrainian': 'Українська',
  'Russian': 'Русский',
  'Spanish': 'Español',
  'French': 'Français',
  'German': 'Deutsch',
  'Italian': 'Italiano',
  'Portuguese': 'Português',
  'Japanese': '日本語',
  'Korean': '한국어',
  'Chinese': '中文',
  'Arabic': 'العربية'
};

const LANGUAGE_FLAGS: Record<Language, string> = {
  'English': '🇺🇸',
  'Ukrainian': '🇺🇦',
  'Russian': '🇷🇺',
  'Spanish': '🇪🇸',
  'French': '🇫🇷',
  'German': '🇩🇪',
  'Italian': '🇮🇹',
  'Portuguese': '🇵🇹',
  'Japanese': '🇯🇵',
  'Korean': '🇰🇷',
  'Chinese': '🇨🇳',
  'Arabic': '🇸🇦'
};

export default function LanguageSelector({ selectedLanguage, onLanguageChange }: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => setIsOpen(!isOpen);
  const closeDropdown = () => setIsOpen(false);

  const handleLanguageSelect = (language: Language) => {
    onLanguageChange(language);
    closeDropdown();
  };

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={toggleDropdown}
        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white border-2 border-purple-500 rounded-xl px-4 py-3 text-white flex items-center justify-between hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg"
      >
        <div className="flex items-center space-x-3">
          <Globe className="h-5 w-5 text-white" />
          <span className="text-lg font-bold text-white">
            {LANGUAGE_FLAGS[selectedLanguage]} {LANGUAGE_NAMES[selectedLanguage]}
          </span>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="h-5 w-5 text-white" />
        </motion.div>
      </motion.button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="absolute top-full left-0 right-0 mt-2 bg-gray-800 border-2 border-purple-500 rounded-xl overflow-hidden z-50 max-h-60 overflow-y-auto shadow-2xl"
        >
          {SUPPORTED_LANGUAGES.map((language) => (
            <motion.button
              key={language}
              whileHover={{ backgroundColor: 'rgb(147, 51, 234)' }}
              onClick={() => handleLanguageSelect(language)}
              className={`w-full px-4 py-3 text-left flex items-center space-x-3 transition-colors ${
                selectedLanguage === language 
                  ? 'bg-purple-600 text-white border-l-4 border-pink-400' 
                  : 'text-white hover:bg-purple-700'
              }`}
            >
              <span className="text-lg">{LANGUAGE_FLAGS[language]}</span>
              <span className="font-medium">{LANGUAGE_NAMES[language]}</span>
              {selectedLanguage === language && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="ml-auto w-2 h-2 bg-pink-400 rounded-full"
                />
              )}
            </motion.button>
          ))}
        </motion.div>
      )}

      {/* Backdrop to close dropdown when clicking outside */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={closeDropdown}
        />
      )}
    </div>
  );
}
