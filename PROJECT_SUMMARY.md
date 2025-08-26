# LoveU - AI Love Story Generator

## Project Overview

LoveU is a sophisticated Next.js web application that generates emotionally resonant, cinematic love stories using advanced AI. The app creates unique romantic short stories with optional Makoto Shinkai-style cover art, supporting multiple languages and diverse narrative themes.

## Core Features

### 🎯 Story Generation
- **Advanced AI Storytelling**: Uses GPT-4o with sophisticated prompt engineering (GOOSEBUMP_SYSTEM)
- **Tag-Based Customization**: 80+ story tags across 12 categories
- **Author-Inspired Styles**: Tony Parsons, Haruki Murakami, John Green, Sally Rooney, and more
- **Multi-Language Support**: 12 languages with native language thinking patterns
- **Quality Guardrails**: Eliminates repetitive phrases and clichés

### 🎨 Cover Image Generation
- **Makoto Shinkai Style**: DALL-E 3 powered anime-style illustrations
- **Smart Visual Mapping**: Automatically extracts visual elements from story tags
- **Transparent Pricing**: 4¢ per cover image with upfront cost display
- **Flexible Generation**: Add covers during story creation or afterward

### 🏷️ Comprehensive Tag System
**12 Categories with 80+ Tags:**
- **Atmosphere**: Seasons, weather conditions (Spring, Rain, Twilight)
- **Setting**: Locations (Train, Beach, Library, Mountain)
- **Countries**: Geographic settings (Japan, Ukraine, France)
- **Time Period**: Historical context (1970s-2020s)
- **Story Elements**: Props and items (Letters, Bicycle, Music Box)
- **Characters**: Age groups and protagonist focus
- **Writing Style**: Author-specific narrative styles
- **Story Arc**: Relationship stages (First Love, Reunion, Farewell)
- **Mood**: Emotional tones (Bittersweet, Hopeful, Melancholic)
- **Ending**: Resolution types (Open-Ended, Tragic, Circular)
- **Character Dynamics**: Relationship types (Childhood Friends, Strangers)
- **Time Elements**: Temporal themes (Memory, Dream, Present)

## Technical Architecture

### Frontend
- **Framework**: Next.js 14 with App Router
- **UI Components**: Custom React components with TypeScript
- **Animations**: Framer Motion for smooth interactions
- **Styling**: Tailwind CSS with gradient backgrounds
- **Icons**: Lucide React icon library

### Backend
- **API Routes**: Next.js serverless functions
- **AI Integration**: OpenAI GPT-4o and DALL-E 3
- **Type Safety**: Comprehensive TypeScript interfaces
- **Error Handling**: Robust error management with user feedback

### Key Files
```
src/
├── app/
│   ├── api/
│   │   ├── generate-story/route.ts    # Core story generation
│   │   └── generate-cover/route.ts    # Cover image generation
│   └── page.tsx                       # Main application UI
├── components/
│   ├── StoryCard.tsx                  # Story display with actions
│   └── TagSelector.tsx                # Tag selection interface
└── types/
    └── index.ts                       # TypeScript definitions
```

## Story Generation System

### GOOSEBUMP_SYSTEM
Advanced prompt engineering system with recent enhancements:
- **Language Rules**: Native thinking patterns for each language
- **Japanese Romance Substyles**: Automatic Shōjo/Shōnen detection based on protagonist tags
- **Forbidden Elements**: No character names, banned repetitive phrases
- **Quality Standards**: Emotional depth, unique scenarios, proper pacing
- **Cultural Sensitivity**: Appropriate themes for each geographic setting
- **Length Control**: 350-450 words with proper narrative structure
- **Deterministic Generation**: Seeded RNG for consistent outputs
- **Schema Normalization**: Proper case-insensitive tag matching

### Title Generation System
Implemented dynamic title generation with 20+ templates:
- **Weather-based**: "Beneath the Rain Sky", "When Snow Fell"
- **Location-based**: "Letters from the Train", "The Cafe Promise"
- **Emotion-based**: "The Art of Longing", "Before Goodbye"
- **Season-based**: "Autumn Hearts", "The Last Spring"
- **Generic Poetic**: "Invisible Threads", "Silent Conversations"

### Cover Generation Algorithm
```typescript
function buildCoverPrompt(title: string, _tags: StoryTag[], buckets: ReturnType<typeof bucketizeTags>): string {
  // Extracts visual elements from normalized tag buckets
  const season = buckets.season[0] || 'autumn';
  const weather = buckets.weather[0] || 'rain';
  const location = buckets.location[0] || 'train';
  const mood = buckets.mood[0] || 'bittersweet';
  
  // Builds environment-focused Makoto Shinkai prompt
  return `Makoto Shinkai anime style illustration for love story "${title}". 
          ${season} season, ${weather} weather, ${location} setting, 
          ${mood} mood, cinematic lighting, beautiful anime art style, 
          soft colors, emotional atmosphere, no text, no character faces, 
          focus on environment and mood, 16:9, high quality digital art`;
}
```

## User Experience

### Story Creation Flow
1. **Tag Selection**: Choose from categorized tags or use random generation
2. **Language Selection**: Pick from 12 supported languages
3. **Cover Option**: Optional cover generation with cost display (4¢)
4. **Generation**: AI creates story with optional cover image
5. **Actions**: Copy, share, download, or add cover afterward

### Story Display
- **Responsive Design**: Mobile-first approach with elegant typography
- **Cover Integration**: Full-width cover images with gradient overlays
- **Tag Display**: Visual tag chips showing story themes
- **Action Buttons**: Copy, share, download with smooth animations
- **Cost Transparency**: Clear pricing for cover generation

## Quality Assurance & Recent Bug Fixes

### Content Guidelines
- **No Character Names**: Uses only pronouns and descriptive terms
- **Emotional Authenticity**: Focuses on genuine romantic moments
- **Cultural Appropriateness**: Respects cultural contexts and settings
- **Unique Scenarios**: Avoids clichés and repetitive phrases
- **Proper Length**: Consistent 350-450 word stories
- **Japanese Romance Integration**: Automatic Shōjo/Shōnen style detection

### Technical Reliability & Bug Fixes (Latest Update)
- **✅ Type Safety**: Removed all `any` type casting, proper TypeScript interfaces
- **✅ Title Generation**: Fixed "Untitled" bug, now generates meaningful titles
- **✅ Error Handling**: Improved cover generation failure messaging
- **✅ Billing Logic**: Fixed cost calculation - users charged even on API failures
- **✅ ID Generation**: Switched from timestamp to UUID to prevent collisions
- **✅ Schema Matching**: Fixed case-insensitive tag normalization
- **✅ Protagonist Detection**: Enhanced with synonym mapping (girl/female, boy/male)
- **✅ Cover Transparency**: Clear messaging when cover generation fails but is charged

## Development Evolution

The project has evolved through multiple iterations:
1. **Basic Story Generation**: Initial GPT integration
2. **Quality Enhancement**: GOOSEBUMP_SYSTEM implementation
3. **Language Support**: Multi-language with native thinking
4. **Tag System**: Comprehensive categorization
5. **Author Styles**: Literary style integration
6. **Cover Generation**: DALL-E 3 image creation
7. **UI Polish**: Enhanced user experience
8. **Bug Fix & Enhancement Phase** (Latest):
   - Fixed all TypeScript errors and type safety issues
   - Implemented dynamic title generation system
   - Enhanced error handling and user feedback
   - Added Japanese romance substyles (Shōjo/Shōnen)
   - Improved schema normalization and tag matching
   - Fixed billing transparency and UUID generation

## Supported Languages

English, Ukrainian, Russian, Spanish, French, German, Italian, Portuguese, Japanese, Korean, Chinese, Arabic

## Cost Structure

- **Story Generation**: Uses GPT-4o (variable cost, typically ~1-2¢ per story)
- **Cover Images**: DALL-E 3 standard quality - 4¢ per image (charged even on failures)
- **Transparent Pricing**: All costs displayed to users upfront with clear failure messaging

## Future Enhancements

Potential areas for expansion:
- User accounts and story saving
- Advanced customization options
- Additional art styles beyond Makoto Shinkai
- Social sharing features
- Story collections and themes
- Performance optimizations and caching
- Advanced analytics and usage tracking

## Current Status (Latest Update)

✅ **Production Ready**: All critical bugs fixed, type-safe, proper error handling
✅ **Enhanced Features**: Dynamic titles, Japanese romance substyles, improved UX
✅ **Development Server**: Running on http://localhost:3002
✅ **Code Quality**: Zero TypeScript errors, comprehensive testing-ready

## Personal Touch

LoveU reflects personal experiences with love stories, moving away from generic AI-generated content to create meaningful, emotionally resonant narratives that capture the essence of human connection and romance.