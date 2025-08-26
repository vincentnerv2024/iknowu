'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, BookOpen, Zap, Star, ArrowRight, CheckCircle, AlertCircle, Globe } from 'lucide-react';
import TagSelector from '@/components/TagSelector';
import StoryCard from '@/components/StoryCard';
import LanguageSelector from '@/components/LanguageSelector';
import { Story, StoryTag, Language } from '@/types';

interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export default function Home() {
  const [selectedTags, setSelectedTags] = useState<StoryTag[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('English');
  const [generatedStory, setGeneratedStory] = useState<Story | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingCover, setIsGeneratingCover] = useState(false);
  const [generateCoverWithStory, setGenerateCoverWithStory] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, type, message }]);
    
    // Auto-remove notification after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const handleTagToggle = (tag: StoryTag) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const generateStory = async () => {
    if (selectedTags.length === 0) {
      addNotification('error', 'Please select at least one tag to generate a story.');
      return;
    }
    
    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          tags: selectedTags,
          language: selectedLanguage,
          generateCover: generateCoverWithStory
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setGeneratedStory(result.story);
          let message = result.message || 'Story generated successfully!';
          if (result.coverCost > 0) {
            message += ` (Cover generation cost: ${result.coverCost}¢)`;
          }
          addNotification('success', message);
        } else {
          addNotification('error', result.message || 'Failed to generate story');
        }
      } else {
        const errorData = await response.json();
        addNotification('error', errorData.message || 'Failed to generate story');
      }
    } catch (error) {
      console.error('Failed to generate story:', error);
      addNotification('error', 'Network error. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateCoverForStory = async (story: Story) => {
    setIsGeneratingCover(true);
    
    try {
      const response = await fetch('/api/generate-cover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storyId: story.id,
          title: story.title,
          content: story.content,
          tags: story.tags
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.imageUrl) {
          // Update the story with the cover image
          const updatedStory = {
            ...story,
            coverImage: result.imageUrl
          };
          setGeneratedStory(updatedStory);
          addNotification('success', `Cover generated! Cost: ${result.cost}¢`);
        } else {
          addNotification('error', result.message || 'Failed to generate cover');
        }
      } else {
        const errorData = await response.json();
        addNotification('error', errorData.message || 'Failed to generate cover');
      }
    } catch (error) {
      console.error('Failed to generate cover:', error);
      addNotification('error', 'Network error. Please try again.');
    } finally {
      setIsGeneratingCover(false);
    }
  };

  const generateRandomStory = async () => {
    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          random: true,
          language: selectedLanguage
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setGeneratedStory(result.story);
          setSelectedTags(result.story.tags);
          addNotification('success', result.message || 'Random story generated!');
        } else {
          addNotification('error', result.message || 'Failed to generate random story');
        }
      } else {
        const errorData = await response.json();
        addNotification('error', errorData.message || 'Failed to generate random story');
      }
    } catch (error) {
      console.error('Failed to generate random story:', error);
      addNotification('error', 'Network error. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      {/* Notifications */}
      <div className="fixed top-20 right-4 z-50 space-y-2">
        {notifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className={`
              flex items-center space-x-3 p-4 rounded-lg shadow-lg backdrop-blur-xl border
              ${notification.type === 'success' 
                ? 'bg-green-500/20 border-green-400/30 text-green-100' 
                : notification.type === 'error'
                ? 'bg-red-500/20 border-red-400/30 text-red-100'
                : 'bg-blue-500/20 border-blue-400/30 text-blue-100'
              }
            `}
          >
            {notification.type === 'success' ? (
              <CheckCircle className="h-5 w-5 text-green-400" />
            ) : notification.type === 'error' ? (
              <AlertCircle className="h-5 w-5 text-red-400" />
            ) : (
              <AlertCircle className="h-5 w-5 text-blue-400" />
            )}
            <span className="font-medium">{notification.message}</span>
          </motion.div>
        ))}
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Heart className="h-8 w-8 text-pink-400 animate-pulse" />
              <span className="text-2xl font-bold text-white">LoveU</span>
            </div>
            <div className="hidden md:flex space-x-8">
              <a href="#home" className="text-white/80 hover:text-white transition-colors">Home</a>
              <a href="#showcase" className="text-white/80 hover:text-white transition-colors">Showcase</a>
              <a href="#create" className="text-white/80 hover:text-white transition-colors">Create</a>
              <a href="#about" className="text-white/80 hover:text-white transition-colors">About</a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="pt-24 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                Create Beautiful
              </span>
              <br />
              Love Stories
            </h1>
            <p className="text-xl md:text-2xl text-white/80 max-w-3xl mx-auto mb-12 leading-relaxed">
              Born from real love stories and experiences, crafted by someone who understands the depths of human emotion. 
              Create cinematic tales that capture the beauty, pain, and hope of love in all its forms.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-8 py-4 rounded-full text-lg font-semibold flex items-center justify-center space-x-2 hover:shadow-lg hover:shadow-pink-500/25 transition-all"
              >
                <BookOpen className="h-5 w-5" />
                <span>Read Showcase Stories</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => document.getElementById('create')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-full text-lg font-semibold flex items-center justify-center space-x-2 hover:shadow-lg hover:shadow-blue-500/25 transition-all"
              >
                <Sparkles className="h-5 w-5" />
                <span>Start Creating</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Showcase Stories Section */}
      <section id="showcase" className="py-16 px-4 bg-black/20">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 flex items-center justify-center space-x-3">
              <Star className="h-10 w-10 text-pink-400" />
              <span>Showcase Stories</span>
            </h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Experience the melancholic beauty of Makoto Shinkai-style storytelling
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8">
            {[
              {
                title: "Beneath the Same Sky",
                content: `They first met on a crowded city train, both reaching for the same overhead strap as the brakes screeched. For a second their hands touched—warm, fleeting, electric. She smiled awkwardly, he looked away, but for days afterward they both rode that same train at the same hour, pretending not to wait for one another.

One summer evening, the city drowned in rain. The train stalled mid-bridge, and the two finally spoke, their voices trembling with the kind of nervousness only strangers feel when they know they'll never be strangers again. In that frozen hour, they shared stories: her dream of becoming a painter, his of leaving the city to see the stars from a mountaintop. They promised—childishly, recklessly—that when the rain ended, they'd watch the night sky together.

But the rain lasted longer than anyone expected. And before it ended, her seat on the train stayed empty. A drunk driver. A siren. A name in the morning news.

Years later, he stood on the mountain alone, telescope in hand. The stars glittered above, sharp and endless. And in that impossible silence, he swore he could hear her voice whisper, "Beautiful, isn't it?" The night wind carried the faint scent of rain.`,
                tags: ['City', 'Train', 'Rain', 'Summer', 'Goodbye', 'Bittersweet', 'Longing'] as StoryTag[]
              },
              {
                title: "The Last Message",
                content: `She always left him little notes—on his desk, in his jacket, sometimes slipped inside his books. "Don't forget to smile today." "You're braver than you think." "Let's go see the fireworks next summer." He never replied with notes, only with shy smiles when they met after class, or by walking her halfway home.

She was the type of person who seemed too bright for the world, as if time itself couldn't hold her still.

The accident came in winter. A storm, a frozen road, headlights swallowed by white. For weeks, he couldn't touch her things, couldn't face the silence where her voice should have been.

Until one evening, while cleaning his desk, he found a folded scrap of paper tucked deep inside a book she had once borrowed. It read: "If one day I can't be there anymore, promise me you'll still chase the summer skies for the both of us."

The next summer, standing under the bursting fireworks, the colors bleeding into the night, he finally whispered to the sky: "I kept your promise." And for a second, he swore the fireworks bloomed in her favorite shade of blue.`,
                tags: ['Winter', 'Storm', 'City', 'First Love', 'Goodbye', 'Bittersweet', 'Hopeful'] as StoryTag[]
              }
            ].map((showcaseStory, index) => (
              <motion.div
                key={showcaseStory.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10"
              >
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-white mb-4">{showcaseStory.title}</h3>
                  <div className="flex flex-wrap gap-2">
                    {showcaseStory.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-pink-500/20 text-pink-200 rounded-full text-sm border border-pink-400/30"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-white/80 leading-relaxed space-y-4">
                  {showcaseStory.content.split('\n\n').map((paragraph, pIndex) => (
                    <p key={pIndex} className="text-justify">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Create Story Section */}
      <section id="create" className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 flex items-center justify-center space-x-3">
              <Zap className="h-10 w-10 text-pink-400" />
              <span>Create Your Story</span>
            </h2>
            <p className="text-xl text-white/80 max-w-3xl mx-auto">
              Craft your perfect love story with our AI-powered system. Choose from different moods, themes, 
              and languages to create emotionally resonant stories that capture the beauty of human connection.
            </p>
            
            {/* Mood Flavor Guide */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              viewport={{ once: true }}
              className="mt-8 grid md:grid-cols-3 gap-4 max-w-4xl mx-auto"
            >
              {[
                {
                  title: "Tragic & Bittersweet",
                  description: "Stories of love lost, missed connections, and beautiful sorrow",
                  examples: "Goodbye + Rain + City + Tragic Ending"
                },
                {
                  title: "Hopeful & Nostalgic", 
                  description: "Tales of second chances, memories, and renewed love",
                  examples: "Reunion + Spring + Mountain + Hopeful"
                },
                {
                  title: "Open-Ended & Melancholic",
                  description: "Ambiguous endings that leave you thinking and feeling",
                  examples: "Strangers + Twilight + Bridge + Open-Ended"
                }
              ].map((flavor, index) => (
                <motion.div
                  key={flavor.title}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10 text-center"
                >
                  <h4 className="text-lg font-semibold text-white mb-2">{flavor.title}</h4>
                  <p className="text-white/70 text-sm mb-3">{flavor.description}</p>
                  <p className="text-pink-300 text-xs font-mono">{flavor.examples}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Tag Selector */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
              className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 space-y-6"
            >
              {/* Language Selector */}
              <div>
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
                  <Globe className="h-5 w-5 text-pink-400" />
                  <span>Select Language</span>
                </h3>
                <LanguageSelector
                  selectedLanguage={selectedLanguage}
                  onLanguageChange={setSelectedLanguage}
                />
              </div>

              {/* Tag Selector */}
              <div>
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-pink-400" />
                  <span>Choose Your Mood & Themes</span>
                </h3>
                <p className="text-white/60 text-sm mb-4">
                  Mix tags from different categories to create unique emotional experiences. 
                  Select 3-6 tags for the best results.
                </p>
                <TagSelector 
                  selectedTags={selectedTags}
                  onTagToggle={handleTagToggle}
                />
              </div>
              
              {/* Cover Generation Option */}
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={generateCoverWithStory}
                    onChange={(e) => setGenerateCoverWithStory(e.target.checked)}
                    className="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 rounded focus:ring-pink-500 focus:ring-2"
                  />
                  <span className="text-white text-sm">
                    Generate Makoto Shinkai-style cover image <span className="text-pink-400">(+4¢)</span>
                  </span>
                </label>
                <p className="text-white/60 text-xs mt-2 ml-7">
                  Beautiful anime-style cover art based on your story tags and mood
                </p>
              </div>

              <div className="space-y-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={selectedTags.length === 0 || isGenerating}
                  onClick={generateStory}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-xl text-lg font-semibold flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-pink-500/25 transition-all"
                >
                  {isGenerating ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  ) : (
                    <BookOpen className="h-5 w-5" />
                  )}
                  <span>
                    {isGenerating ? 'Creating Your Story...' : `Generate Story${generateCoverWithStory ? ' + Cover' : ''}`}
                  </span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isGenerating}
                  onClick={generateRandomStory}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-xl text-lg font-semibold flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-blue-500/25 transition-all"
                >
                  {isGenerating ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  ) : (
                    <Zap className="h-5 w-5" />
                  )}
                  <span>
                    {isGenerating ? 'Creating Your Story...' : 'Surprise Me (Random)'}
                  </span>
                </motion.button>
              </div>
            </motion.div>

            {/* Story Display */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              viewport={{ once: true }}
              className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 min-h-[400px] flex items-center justify-center"
            >
              {generatedStory ? (
                <StoryCard 
                  story={generatedStory} 
                  onGenerateCover={generateCoverForStory}
                  isGeneratingCover={isGeneratingCover}
                />
              ) : (
                <div className="text-center text-white/60">
                  <Heart className="h-16 w-16 mx-auto mb-4 text-pink-400" />
                  <h3 className="text-2xl font-semibold mb-2">Your Story Awaits</h3>
                  <p className="text-lg">Select your language, choose some tags, and click generate to create your melancholic love story!</p>
                  <div className="mt-4 p-4 bg-white/5 rounded-lg">
                    <p className="text-sm text-white/50">
                      💡 <strong>Pro tip:</strong> Try combining different categories like "Rain + City + Strangers + Open-Ended" 
                      for a melancholic urban romance, or "Spring + Mountain + Reunion + Hopeful" for a story of renewal.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-black/20">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 flex items-center justify-center space-x-3">
              <Star className="h-10 w-10 text-pink-400" />
              <span>Why LoveU?</span>
            </h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Experience AI-powered storytelling professionally tailored by creators who know love like you do
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Sparkles,
                title: 'AI-Powered Excellence',
                description: 'Advanced AI technology creates emotionally resonant stories crafted with deep understanding of human connection'
              },
              {
                icon: Globe,
                title: 'Multi-Language',
                description: 'Generate beautiful stories in 12 languages while maintaining the same emotional depth and poetic style'
              },
              {
                icon: Heart,
                title: 'Mood-Based Stories',
                description: 'Choose from 7 emotional tones and 6 ending types to create exactly the mood you want'
              },
              {
                icon: BookOpen,
                title: 'Cinematic Quality',
                description: 'Stories so vivid and emotional they feel like scenes from your favorite films, designed to give you goosebumps'
              },
              {
                icon: Star,
                title: 'Showcase Stories',
                description: 'Read our curated collection of melancholic love stories to experience the quality firsthand'
              },
              {
                icon: Zap,
                title: 'Smart Tag System',
                description: 'Mix and match 50+ tags across 7 categories to create unique emotional experiences'
              }
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 text-center hover:bg-white/10 transition-all group"
              >
                <feature.icon className="h-16 w-16 mx-auto mb-6 text-pink-400 group-hover:scale-110 transition-transform" />
                <h3 className="text-2xl font-bold text-white mb-4">{feature.title}</h3>
                <p className="text-white/80 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Create Your Love Story?
            </h2>
            <p className="text-xl text-white/80 mb-8">
              Experience beautifully crafted storytelling with AI-powered creation in your preferred language
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => document.getElementById('create')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-10 py-4 rounded-full text-xl font-semibold flex items-center justify-center space-x-3 mx-auto hover:shadow-lg hover:shadow-pink-500/25 transition-all"
            >
              <span>Start Creating Now</span>
              <ArrowRight className="h-5 w-5" />
            </motion.button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
