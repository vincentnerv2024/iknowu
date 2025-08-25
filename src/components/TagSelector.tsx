'use client';

import { motion } from 'framer-motion';
import { StoryTag, TAG_CATEGORIES } from '@/types';

interface TagSelectorProps {
  selectedTags: StoryTag[];
  onTagToggle: (tag: StoryTag) => void;
}

export default function TagSelector({ selectedTags, onTagToggle }: TagSelectorProps) {
  return (
    <div className="space-y-6">
      {Object.entries(TAG_CATEGORIES).map(([category, tags]) => (
        <div key={category} className="space-y-3">
          <h4 className="text-lg font-semibold text-white/90 border-b border-white/20 pb-2">
            {category}
          </h4>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <motion.button
                  key={tag}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onTagToggle(tag)}
                  className={`
                    px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                    ${isSelected
                      ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/25'
                      : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white border border-white/20'
                    }
                  `}
                >
                  {tag}
                </motion.button>
              );
            })}
          </div>
        </div>
      ))}
      
      {/* Selected Tags Summary */}
      {selectedTags.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="pt-4 border-t border-white/20"
        >
          <p className="text-sm text-white/60 mb-2">
            Selected: {selectedTags.length} tag{selectedTags.length !== 1 ? 's' : ''}
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedTags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 bg-pink-500/30 text-pink-200 rounded-full text-xs border border-pink-400/50"
              >
                {tag}
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
