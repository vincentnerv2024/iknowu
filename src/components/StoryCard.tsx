'use client';

import { motion } from 'framer-motion';
import { Heart, Copy, Share2, Download, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Story } from '@/types';
import { useState } from 'react';

interface StoryCardProps {
  story: Story;
  onGenerateCover?: (story: Story) => Promise<void>;
  isGeneratingCover?: boolean;
}

export default function StoryCard({ story, onGenerateCover, isGeneratingCover }: StoryCardProps) {
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(story.content);
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const shareStory = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: story.title,
          text: story.content,
          url: window.location.href
        });
      } catch (err) {
        console.error('Failed to share: ', err);
      }
    } else {
      copyToClipboard();
    }
  };

  const downloadStory = () => {
    const element = document.createElement('a');
    const file = new Blob([story.content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${story.title}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full space-y-6"
    >
      {/* Cover Image */}
      {story.coverImage && (
        <div className="relative rounded-xl overflow-hidden">
          <img 
            src={story.coverImage} 
            alt={`Cover for ${story.title}`}
            className="w-full h-64 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <h3 className="text-2xl font-bold text-white mb-2">{story.title}</h3>
          </div>
        </div>
      )}

      {/* Story Header */}
      {!story.coverImage && (
        <div className="text-center space-y-4">
          <h3 className="text-3xl font-bold text-white">{story.title}</h3>
          <div className="flex flex-wrap justify-center gap-2">
            {story.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-pink-300 rounded-full text-sm border border-pink-400/30"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Tags for stories with covers */}
      {story.coverImage && (
        <div className="flex flex-wrap justify-center gap-2">
          {story.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-pink-300 rounded-full text-sm border border-pink-400/30"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Story Content */}
      <div className="bg-white/5 rounded-xl p-6 border border-white/10">
        <div className="prose prose-invert max-w-none">
          <div className="text-white/90 leading-relaxed whitespace-pre-wrap text-lg">
            {story.content}
          </div>
        </div>
      </div>

      {/* Story Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={copyToClipboard}
          className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:shadow-lg hover:shadow-blue-500/25 transition-all"
        >
          <Copy className="h-5 w-5" />
          <span>Copy Story</span>
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={shareStory}
          className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:shadow-lg hover:shadow-pink-500/25 transition-all"
        >
          <Share2 className="h-5 w-5" />
          <span>Share Story</span>
        </motion.button>

        {/* Generate Cover Button */}
        {!story.coverImage && onGenerateCover && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onGenerateCover(story)}
            disabled={isGeneratingCover}
            className="flex-1 bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 px-6 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:shadow-lg hover:shadow-purple-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGeneratingCover ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ImageIcon className="h-5 w-5" />
            )}
            <span>{isGeneratingCover ? 'Generating...' : 'Add Cover (4¢)'}</span>
          </motion.button>
        )}
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={downloadStory}
          className="flex-1 bg-gradient-to-r from-green-500 to-blue-600 text-white py-3 px-6 rounded-xl font-semibold flex items-center justify-center space-x-2 hover:shadow-lg hover:shadow-green-500/25 transition-all"
        >
          <Download className="h-5 w-5" />
          <span>Download</span>
        </motion.button>
      </div>

      {/* Story Footer */}
      <div className="text-center text-white/60 text-sm">
        <p>Generated on {new Date(story.createdAt).toLocaleDateString()}</p>
        {story.isRandom && (
          <p className="text-pink-400 mt-1">✨ Random story with AI-selected themes</p>
        )}
      </div>
    </motion.div>
  );
}
