import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { StoryGenerationRequest, StoryGenerationResponse, Story, StoryTag, Language } from '@/types';

// Initialize OpenAI client only if API key is available
let openai: OpenAI | null = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}


const STORY_TEMPLATES = [
  {
    title: "Whispers of the Heart",
    template: `During {season}, when {weather} painted the world differently, they discovered each other at the {location}. What started as a chance encounter became something that would reshape both their lives.

The {emotion} between them grew slowly, like dawn breaking over a quiet landscape. Each moment they shared felt both ordinary and miraculous, building into something neither had expected to find.

Through the {theme} days that followed, they learned that love isn't always about grand gestures or perfect timing. Sometimes it's about choosing to see beauty in another person's imperfections, and finding courage to be vulnerable when it matters most.`
  },
  {
    title: "Eternal Moments",
    template: `It began in {season}, when the {weather} created the perfect backdrop for an unexpected meeting. At the {location}, their paths crossed in a way that felt both random and inevitable.

The {emotion} they shared wasn't immediate—it built quietly, like music you don't notice until you realize you're humming along. Small conversations became longer ones, casual glances became meaningful exchanges.

Looking back through those {theme} weeks and months, they understood that love often arrives not as lightning but as sunrise—gradual, warm, and impossible to ignore once you finally see it illuminating everything around you.`
  },
  {
    title: "Destiny's Embrace",
    template: `Sometimes love arrives like a {weather} in {season}, soft and unexpected, yet powerful enough to change the course of our lives forever. In the quiet moments between heartbeats, they found something extraordinary at the {location}.

The journey of their love story was written in the stars, each chapter more beautiful than the last. They discovered that love isn't about finding someone to complete us, but about finding someone who inspires us to become the best version of ourselves.

In the embrace of their {emotion}, they found not just happiness, but a profound sense of belonging. Their story became a beautiful reminder that love, in all its forms, is the most precious gift life has to offer.`
  },
  {
    title: "Serendipity's Gift",
    template: `Fate has a way of bringing hearts together in the most magical moments. Under the {weather} sky of {season}, at the {location}, destiny orchestrated a meeting that would change two lives forever.

The {emotion} that blossomed between them was like nothing they had ever experienced before. It was a connection that transcended words, a feeling that spoke directly to their souls.

As they navigated the {theme} journey of love together, they discovered that the greatest adventures aren't found in distant lands, but in the depths of each other's hearts. Their story became a testament to the power of serendipity and the beauty of unexpected encounters.`
  },
  {
    title: "Heart's Melody",
    template: `Love has its own rhythm, its own melody that plays in the hearts of those who are meant to find each other. In the {season} air, beneath the {weather} sky, at the {location}, two hearts began to beat in perfect harmony.

The {emotion} that grew between them was like a beautiful symphony, each note perfectly orchestrated by the universe. They found themselves dancing to a melody only they could hear.

Through the {theme} seasons of their relationship, they learned that love isn't just about the grand moments, but about the quiet interludes, the gentle pauses between heartbeats where true connection lives. Their story became a beautiful composition of love, written in the language of the heart.`
  }
];

function generateStoryFromTemplate(tags: StoryTag[], language: Language): Story {
  const template = STORY_TEMPLATES[Math.floor(Math.random() * STORY_TEMPLATES.length)];
  
  // Fill in template with selected tags
  let content = template.template;
  let title = template.title;
  
  // Smart tag replacement with normalized case-insensitive matching
  const normalizedTags = tags.map(t => t.toLowerCase());
  const replacements: { [key: string]: string } = {
    '{season}': tags.find(t => ['spring', 'summer', 'autumn', 'winter'].includes(t.toLowerCase())) || 'time',
    '{weather}': tags.find(t => ['rain', 'snow', 'sunshine', 'storm', 'fog', 'twilight', 'dawn', 'midnight'].includes(t.toLowerCase())) || 'moment',
    '{location}': tags.find(t => ['train', 'beach', 'city', 'countryside', 'mountain', 'forest', 'library', 'cafe', 'school', 'hospital', 'airport', 'bridge'].includes(t.toLowerCase())) || 'distance',
    '{emotion}': tags.find(t => ['first love', 'goodbye', 'reunion', 'longing', 'meeting', 'separation', 'second chance', 'farewell'].includes(t.toLowerCase())) || 'magic',
    '{theme}': tags.find(t => ['bittersweet', 'hopeful', 'melancholic', 'joyful', 'tragic', 'nostalgic', 'peaceful', 'intense'].includes(t.toLowerCase())) || 'journey'
  };
  
  Object.entries(replacements).forEach(([placeholder, value]) => {
    content = content.replace(new RegExp(placeholder, 'g'), value);
  });
  
  return {
    id: Date.now().toString(),
    title,
    content,
    tags,
    language,
    createdAt: new Date().toISOString(),
    isRandom: false
  };
}

function buildCoverPrompt(title: string, tags: StoryTag[], content: string): string {
  // Extract visual elements from tags
  const visualElements = {
    season: tags.find(t => ['Spring', 'Summer', 'Autumn', 'Winter'].includes(t)) || null,
    weather: tags.find(t => ['Rain', 'Snow', 'Sunshine', 'Storm', 'Fog', 'Twilight', 'Dawn', 'Midnight'].includes(t)) || null,
    location: tags.find(t => ['Train', 'Beach', 'City', 'Countryside', 'Mountain', 'Forest', 'Library', 'Cafe', 'School', 'Hospital', 'Airport', 'Bridge'].includes(t)) || null,
    mood: tags.find(t => ['Bittersweet', 'Hopeful', 'Melancholic', 'Joyful', 'Tragic', 'Nostalgic', 'Peaceful', 'Intense'].includes(t)) || 'Bittersweet',
    elements: tags.filter(t => ['Letters', 'Cellphone', 'Dog', 'Cat', 'Flowers', 'Perfume', 'Bicycle', 'Camera', 'Book', 'Music Box', 'Umbrella'].includes(t))
  };

  // Build the prompt based on available elements
  let prompt = `Makoto Shinkai anime style illustration for love story "${title}". `;
  
  if (visualElements.season) prompt += `${visualElements.season} season, `;
  if (visualElements.weather) prompt += `${visualElements.weather.toLowerCase()} weather, `;
  if (visualElements.location) prompt += `${visualElements.location.toLowerCase()} setting, `;
  
  prompt += `${visualElements.mood.toLowerCase()} mood, cinematic lighting, `;
  
  if (visualElements.elements.length > 0) {
    prompt += `featuring ${visualElements.elements.join(' and ').toLowerCase()}, `;
  }

  // Add style specifications
  prompt += `beautiful anime art style, soft colors, emotional atmosphere, no text, no characters' faces clearly visible, focus on environment and mood, 16:9 aspect ratio, high quality digital art`;

  return prompt;
}

function generateRandomStory(language: Language): Story {
  const allTags: StoryTag[] = [
    'Spring', 'Summer', 'Autumn', 'Winter',
    'Rain', 'Snow', 'Sunshine', 'Storm', 'Fog', 'Twilight', 'Dawn', 'Midnight',
    'Train', 'Beach', 'City', 'Countryside', 'Mountain', 'Forest', 'Library', 'Cafe', 'School', 'Hospital', 'Airport', 'Bridge',
    'First Love', 'Goodbye', 'Reunion', 'Longing', 'Meeting', 'Separation', 'Second Chance', 'Farewell',
    'Bittersweet', 'Hopeful', 'Melancholic', 'Joyful', 'Tragic', 'Nostalgic', 'Peaceful', 'Intense',
    'Open-Ended', 'Happy Ending', 'Tragic Ending', 'Bittersweet Ending', 'Circular', 'Unexpected',
    'Childhood Friends', 'Strangers', 'Ex-Lovers', 'Pen Pals', 'Neighbors', 'Classmates', 'Colleagues', 'Soulmates',
    'Past', 'Present', 'Future', 'Memory', 'Dream', 'Reality', 'Timeless', 'Momentary'
  ];
  
  // Select 4-6 random tags for variety
  const numTags = Math.floor(Math.random() * 3) + 4;
  const shuffled = allTags.sort(() => 0.5 - Math.random());
  const selectedTags = shuffled.slice(0, numTags);
  
  return generateStoryFromTemplate(selectedTags, language);
}

export async function POST(request: NextRequest): Promise<NextResponse<StoryGenerationResponse>> {
  try {
    const body: StoryGenerationRequest = await request.json();
    
    if (!body.language) {
      return NextResponse.json(
        { success: false, message: 'Language is required' },
        { status: 400 }
      );
    }
    
    let story: Story;
    
    if (body.random) {
      // Generate random story
      story = generateRandomStory(body.language);
    } else if (body.tags && body.tags.length > 0) {
      // Generate story with selected tags
      story = generateStoryFromTemplate(body.tags, body.language);
    } else {
      return NextResponse.json(
        { success: false, message: 'No tags provided or random flag not set' },
        { status: 400 }
      );
    }
    
    // Try to enhance with OpenAI if available
    if (openai) {
      try {
        console.log(`Using AI to generate story with professional system in ${body.language}...`);
        
        // 🎬 ENHANCED ROMANTIC STYLE PROMPT WITH AUTHOR-SPECIFIC REFERENCES
        const moodAnalysis = analyzeMoodFromTags(body.tags || []);
        
        // Enhanced flavor control - map mood/ending tags to specific tones
        const endingTags = story.tags.filter(tag => 
          ['happy ending', 'tragic ending', 'bittersweet ending', 'open-ended', 'circular', 'unexpected'].includes(tag.toLowerCase())
        );
        const flavorControl = endingTags.length > 0 ? 
          `End with ${endingTags[0].toLowerCase()} tone.` : 
          `End with ${moodAnalysis.toLowerCase()} emotional resonance.`;
        
        // Check if a specific author/style is selected
        const selectedStyle = story.tags.find(tag => tag.includes('Style'));
        
        let styleInspiration = '';
        if (selectedStyle) {
          // Use specific author style
          switch (selectedStyle) {
            case 'Tony Parsons Style':
              styleInspiration = `Tony Parsons Style: Contemporary, emotionally honest, realistic love/loss. Like "Man and Boy", Blue Valentine, Normal People, About Time. Everyday realism, bittersweet tone, missed chances.`;
              break;
            case 'Haruki Murakami Style':
              styleInspiration = `Murakami Style: Dreamlike, nostalgic, mysterious. Like "Norwegian Wood", "Kafka on the Shore". Melancholic beauty, surreal undertones, jazz-like rhythm.`;
              break;
            case 'John Green Style':
              styleInspiration = `John Green Style: Young love with intellectual depth, witty banter. Like "The Fault in Our Stars". Mix humor with heartbreak, authentic teen voices.`;
              break;
            case 'Sally Rooney Style':
              styleInspiration = `Sally Rooney Style: Intimate, psychological, modern complexity. Like "Normal People". Subtle dynamics, unspoken feelings, deep psychology.`;
              break;
            case 'Jojo Moyes Style':
              styleInspiration = `Jojo Moyes Style: Emotional, uplifting despite tragedy. Like "Me Before You". Transformative relationships, bittersweet hope.`;
              break;
            case 'Rainbow Rowell Style':
              styleInspiration = `Rainbow Rowell Style: Tender, realistic first love, gentle humor. Like "Eleanor & Park". Sweet, genuine emotions, everyday magic.`;
              break;
            case 'Cecelia Ahern Style':
              styleInspiration = `Cecelia Ahern Style: Magical realism, healing through love. Like "Love, Rosie", "P.S. I Love You". Missed chances, lifelong connections.`;
              break;
            case 'André Aciman Style':
              styleInspiration = `André Aciman Style: Poetic, sensual first love. Like "Call Me by Your Name". Lush descriptions, intense longing, memory and desire.`;
              break;
            case 'Nick Hornby Style':
              styleInspiration = `Nick Hornby Style: Music-centered, self-deprecating humor. Like "High Fidelity". Pop culture references, relationship introspection.`;
              break;
            default: // Makoto Shinkai Style
              styleInspiration = `Makoto Shinkai Style: Visual poetry, fate and timing. Like Your Name, Garden of Words. Bittersweet connections, stunning imagery.`;
          }
        } else {
          // Use all references when no specific style is selected
          styleInspiration = `Mixed Inspirations: Your Name, Norwegian Wood, The Fault in Our Stars, Normal People, Call Me by Your Name, Blue Valentine, La La Land, About Time, Your Lie in April.`;
        }
        
        // Build structured user prompt with session controls
        const banPhrases = [
          "years later", "the wind carried", "swore he heard", "swore she heard", 
          "beautiful, isn't it?", "he swore he could", "she swore she could",
          "voice whisper", "scent on the wind", "years later he stood"
        ];

        const bannedMotifs = [
          "car accident", "blue umbrella", "fireworks blooming", 
          "telescope on mountain", "train platform goodbye"
        ];

        const diversitySeed = [
          "wet crosswalk paint", "elevator fog", "vending machine hum", 
          "notification glow", "coffee steam patterns", "escalator rhythms"
        ];

        const romanticStoryPrompt = `
LANGUAGE: ${body.language}
TAGS: ${JSON.stringify(story.tags)}
STYLE: ${styleInspiration}
FLAVOR: ${endingTags.length > 0 ? endingTags[0].toLowerCase().replace(' ending', '') : moodAnalysis.toLowerCase()}
BAN_PHRASES: ${JSON.stringify(banPhrases)}
BANNED_MOTIFS: ${JSON.stringify(bannedMotifs)}
DIVERSITY_SEED: ${JSON.stringify(diversitySeed)}

**CRITICAL REMINDER: NO CHARACTER NAMES. Use only "he/she/they/the girl/the boy/the student" etc.**

Write the story now. Return only the story text in ${body.language}.`.trim();

        const completion = await openai.chat.completions.create({
          // 🚀 UPGRADED TO GPT-4o for better quality
          model: "gpt-4o",
          messages: [
            {
              role: "system", 
              content: `You are a master storyteller crafting unique, emotionally powerful romantic short stories for each request. Output **only the story** (no headings or meta).

LANGUAGE RULES
- If user requests Ukrainian: Think in Ukrainian first, write idiomatic Ukrainian (natural rhythm, cultural nuance). Do **not** translate from English.
- If user requests English: Write in natural, contemporary English.
- The story MUST be in the exact language requested.

LENGTH & FORM
- 350–450 words total.
- Start with an immediate emotional hook (first 2–3 sentences).
- Build toward one precise, unforgettable "screenshot moment."
- End with a resonant impact (quiet twist, soft ache, or gentle lift). No moralizing.

UNIQUENESS MANDATE
- Every story must feel fresh given the tags. Do **not** reuse plot skeletons, meet-cutes, or endings.
- Vary narrative mechanics, pacing, and sentence lengths.
- Avoid recurring props/settings unless present in the tags.

FORBIDDEN
- **NEVER use character names** - refer only to "he/she/they", "the girl/boy", "the student/teacher", etc.
- No phrases like: "he swore he heard/felt/saw…", "the wind carried her scent/voice", "years later…", "beautiful, isn't it?"
- No repeated tragic car accidents or siren-news beats.
- No celebrity likenesses, explicit content, or gore.
- No meta commentary about writing.

EMOTIONAL MODES (pick ONE that best fits the tags)
- Supernatural/magical connection
- Time manipulation/parallel worlds  
- Memory or dreams blending with reality
- Technology connecting distant lovers
- Silent communication/unspoken understanding
- Missed timing/wrong-moment encounters
- Childhood friends reconnecting
- Strangers with a shared secret
- Art or music as the bridge
- Letters or messages across time

CINEMATIC STYLE
- Write like a film scene: specific light, weather, texture, and sound.
- One "screenshot moment" (e.g., a single image a poster could capture).
- Poetic but restrained. Avoid purple prose.

STRUCTURE GUIDANCE
1) Hook: instant emotional tension.
2) Development: deepen character desire/fear with 1–2 concrete beats.
3) Screenshot moment: a single visual/emotional still that crystallizes the theme.
4) Resolution line(s): an image or action that lingers.

TAG FIDELITY
- Respect tags strictly. If a tag is absent, don't invent it.
- If "hopeful/tragic/open-ended" flavor is provided, align the ending tone precisely.

OUTPUT
- Return only the story text in the requested language. No title unless asked.
- **CRITICAL: Use NO character names whatsoever. Only pronouns and descriptions.**`
            },
            {
              role: "user",
              content: romanticStoryPrompt
            }
          ],
          // 🚀 OPTIMIZED FOR UNIQUENESS AND CREATIVITY
          max_tokens: 900, // Allow for full 350-450 word stories
          temperature: 0.9, // High creativity
          top_p: 0.9, // Diverse vocabulary
          frequency_penalty: 0.6, // Strong anti-repetition
          presence_penalty: 0.4, // Encourage new topics
        });
        
        if (completion.choices[0]?.message?.content) {
          story.content = completion.choices[0].message.content;
          
          // Generate cover image if requested
          if (body.generateCover) {
            try {
              console.log('Generating cover image for story...');
              const coverPrompt = buildCoverPrompt(story.title, story.tags, story.content);
              
              const imageResponse = await openai.images.generate({
                model: "dall-e-3",
                prompt: coverPrompt,
                size: "1792x1024",
                quality: "standard",
                n: 1,
              });

              if (imageResponse.data[0]?.url) {
                story.coverImage = imageResponse.data[0].url;
                story.coverPrompt = coverPrompt;
                console.log('Cover image generated successfully');
              }
            } catch (coverError) {
              console.error('Cover generation failed:', coverError);
              // Continue without cover - don't fail the whole request
            }
          }
          
          // Generate contextual title from story tags and mood
          const generateContextualTitle = (tags: StoryTag[], mood: string): string => {
            const seasonWords = tags.filter(t => ['spring', 'summer', 'autumn', 'winter'].includes(t.toLowerCase()));
            const weatherWords = tags.filter(t => ['rain', 'snow', 'storm', 'twilight', 'dawn'].includes(t.toLowerCase()));
            const locationWords = tags.filter(t => ['train', 'beach', 'city', 'school', 'library'].includes(t.toLowerCase()));
            const elementWords = tags.filter(t => ['letters', 'flowers', 'music box', 'bicycle', 'camera'].includes(t.toLowerCase()));
            
            const titleParts: string[] = [];
            if (seasonWords.length > 0) titleParts.push(seasonWords[0]);
            if (weatherWords.length > 0) titleParts.push(weatherWords[0]);
            if (locationWords.length > 0) titleParts.push(locationWords[0]);
            if (elementWords.length > 0) titleParts.push(elementWords[0]);
            
            if (titleParts.length === 0) {
              // Fallback titles based on mood
              const moodTitles: { [key: string]: string[] } = {
                'bittersweet': ['Sweet Sorrow', 'Tender Farewell', 'Gentle Goodbye'],
                'hopeful': ['New Dawn', 'Tomorrow\'s Promise', 'Endless Sky'],
                'melancholic': ['Fading Light', 'Silent Tears', 'Distant Memory'],
                'tragic': ['Last Dance', 'Final Words', 'Broken Dreams'],
                'nostalgic': ['Yesterday\'s Echo', 'Forgotten Song', 'Time\'s Shadow']
              };
              const moodKey = mood.toLowerCase();
              const fallbackTitles = moodTitles[moodKey] || ['Untitled', 'Love Story', 'Heart\'s Journey'];
              return fallbackTitles[Math.floor(Math.random() * fallbackTitles.length)];
            }
            
            return titleParts.slice(0, 2).join(' & ');
          };
          
          story.title = generateContextualTitle(story.tags, moodAnalysis);
          const styleUsed = selectedStyle || 'Mixed Inspirations';
          console.log(`Story generated with AI - ${styleUsed} in ${body.language} with ${moodAnalysis} mood`);
          
          // Log cost information
          const usage = completion.usage;
          if (usage) {
            console.log(`Tokens used: ${usage.total_tokens} (input: ${usage.prompt_tokens}, output: ${usage.completion_tokens})`);
            // AI model costs: $0.005 per 1K input tokens, $0.015 per 1K output tokens
            const inputCost = (usage.prompt_tokens / 1000) * 0.005;
            const outputCost = (usage.completion_tokens / 1000) * 0.015;
            const totalCost = inputCost + outputCost;
            console.log(`Estimated cost: $${totalCost.toFixed(6)}`);
            console.log(`Quality: AI-powered with ${styleUsed} in ${body.language} - ${moodAnalysis} mood`);
          }
        }
      } catch (error) {
        console.error('AI generation error:', error);
        console.log('Falling back to template-generated story');
        // Keep the template-generated story
      }
    } else {
      console.log('AI not configured, using template-generated story');
    }
    
    // Calculate cover cost if generated
    const coverCost = body.generateCover && story.coverImage ? 4 : 0; // 4 cents for DALL-E 3 standard
    
    return NextResponse.json({
      success: true,
      story,
      coverCost,
      message: openai ? 
        `Story crafted with AI-powered system (${story.tags.find(tag => tag.includes('Style')) || 'Mixed Inspirations'} in ${body.language})${coverCost > 0 ? ` + Cover (${coverCost}¢)` : ''}` : 
        'Story generated with beautiful templates'
    });
    
  } catch (error) {
    console.error('Story generation error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to generate story' },
      { status: 500 }
    );
  }
}

// Helper function to analyze mood from selected tags
function analyzeMoodFromTags(tags: StoryTag[]): string {
  const moodTags = tags.filter(tag => 
    ['Bittersweet', 'Hopeful', 'Melancholic', 'Joyful', 'Tragic', 'Nostalgic', 'Peaceful', 'Intense'].includes(tag)
  );
  
  const endingTags = tags.filter(tag => 
    ['Open-Ended', 'Happy Ending', 'Tragic Ending', 'Bittersweet Ending', 'Circular', 'Unexpected'].includes(tag)
  );
  
  if (moodTags.length > 0) {
    return moodTags[0]; // Use the first mood tag
  } else if (endingTags.length > 0) {
    // Map endings to moods
    const endingToMood: Record<string, string> = {
      'Happy Ending': 'Hopeful',
      'Tragic Ending': 'Tragic',
      'Bittersweet Ending': 'Bittersweet',
      'Open-Ended': 'Melancholic',
      'Circular': 'Nostalgic',
      'Unexpected': 'Intense'
    };
    return endingToMood[endingTags[0]] || 'Melancholic';
  }
  
  return 'Melancholic'; // Default mood for Makoto Shinkai style
}
