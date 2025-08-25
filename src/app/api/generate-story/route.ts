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

const SHOWCASE_STORIES = {
  'Beneath the Same Sky': {
    content: `They first met on a crowded city train, both reaching for the same overhead strap as the brakes screeched. For a second their hands touched—warm, fleeting, electric. She smiled awkwardly, he looked away, but for days afterward they both rode that same train at the same hour, pretending not to wait for one another.

One summer evening, the city drowned in rain. The train stalled mid-bridge, and the two finally spoke, their voices trembling with the kind of nervousness only strangers feel when they know they'll never be strangers again. In that frozen hour, they shared stories: her dream of becoming a painter, his of leaving the city to see the stars from a mountaintop. They promised—childishly, recklessly—that when the rain ended, they'd watch the night sky together.

But the rain lasted longer than anyone expected. And before it ended, her seat on the train stayed empty. A drunk driver. A siren. A name in the morning news.

Years later, he stood on the mountain alone, telescope in hand. The stars glittered above, sharp and endless. And in that impossible silence, he swore he could hear her voice whisper, "Beautiful, isn't it?" The night wind carried the faint scent of rain.`,
    tags: ['City', 'Train', 'Rain', 'Summer', 'Goodbye', 'Bittersweet', 'Longing'] as StoryTag[]
  },
  'The Last Message': {
    content: `She always left him little notes—on his desk, in his jacket, sometimes slipped inside his books. "Don't forget to smile today." "You're braver than you think." "Let's go see the fireworks next summer." He never replied with notes, only with shy smiles when they met after class, or by walking her halfway home.

She was the type of person who seemed too bright for the world, as if time itself couldn't hold her still.

The accident came in winter. A storm, a frozen road, headlights swallowed by white. For weeks, he couldn't touch her things, couldn't face the silence where her voice should have been.

Until one evening, while cleaning his desk, he found a folded scrap of paper tucked deep inside a book she had once borrowed. It read: "If one day I can't be there anymore, promise me you'll still chase the summer skies for the both of us."

The next summer, standing under the bursting fireworks, the colors bleeding into the night, he finally whispered to the sky: "I kept your promise." And for a second, he swore the fireworks bloomed in her favorite shade of blue.`,
    tags: ['Winter', 'Storm', 'City', 'First Love', 'Goodbye', 'Bittersweet', 'Hopeful'] as StoryTag[]
  }
};

const STORY_TEMPLATES = [
  {
    title: "Whispers of the Heart",
    template: `In the gentle embrace of {season}, two souls found each other in the most unexpected way. The {weather} seemed to stand still as their eyes met across the {location}, and in that instant, everything changed.

The world around them faded into a beautiful blur, leaving only the two of them in a moment of pure {emotion}. It was as if the universe had conspired to bring them together, weaving their destinies into one perfect tapestry of love.

As they walked hand in hand through the {theme} journey of life, every step brought them closer to understanding that true love isn't about finding the perfect person, but about seeing an imperfect person perfectly. Their love story became a testament to the power of connection, proving that sometimes the most beautiful things in life are the ones we never planned for.`
  },
  {
    title: "Eternal Moments",
    template: `The {season} of love arrived like a gentle whisper, carrying with it the promise of something extraordinary. In the midst of {weather}, they discovered that love has a way of finding us when we least expect it.

Their story began in the most ordinary of places - a {location} that would change everything. The {emotion} between them was immediate and undeniable, like two puzzle pieces finally finding their perfect fit.

Through every {theme} and every triumph, their love only grew stronger. They learned that true love isn't about the grand gestures, but about the small moments of tenderness, the quiet understanding, and the unwavering support that carries us through life's beautiful journey.`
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
  
  // Smart tag replacement based on categories
  const replacements: { [key: string]: string } = {
    '{season}': tags.find(t => ['Spring', 'Summer', 'Autumn', 'Winter'].includes(t)) || 'time',
    '{weather}': tags.find(t => ['Rain', 'Snow', 'Sunshine', 'Storm', 'Fog', 'Twilight', 'Dawn', 'Midnight'].includes(t)) || 'moment',
    '{location}': tags.find(t => ['Train', 'Beach', 'City', 'Countryside', 'Mountain', 'Forest', 'Library', 'Cafe', 'School', 'Hospital', 'Airport', 'Bridge'].includes(t)) || 'distance',
    '{emotion}': tags.find(t => ['First Love', 'Goodbye', 'Reunion', 'Longing', 'Meeting', 'Separation', 'Second Chance', 'Farewell'].includes(t)) || 'magic',
    '{theme}': tags.find(t => ['Bittersweet', 'Hopeful', 'Melancholic', 'Joyful', 'Tragic', 'Nostalgic', 'Peaceful', 'Intense'].includes(t)) || 'journey'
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
        console.log(`Using OpenAI API to enhance story with Makoto Shinkai style in ${body.language}...`);
        
        // 🎬 ENHANCED MAKOTO SHINKAI STYLE PROMPT WITH MOOD ANALYSIS
        const moodAnalysis = analyzeMoodFromTags(body.tags || []);
        const makotoShinkaiPrompt = `Write a very short, emotional love story (300–500 words) in the style of Makoto Shinkai films like Your Name, 5 Centimeters per Second, or The Garden of Words. The story should feel poetic, melancholic, and bittersweet. Focus on fleeting moments, missed connections, or love touched by fate, time, or tragedy. Make it vivid, cinematic, and capable of giving goosebumps—something that could be imagined as a scene from an anime film. Keep it realistic but deeply emotional.

IMPORTANT: Write the story in ${body.language} language. If ${body.language} is not English, maintain the same emotional depth and poetic style in that language.

MOOD ANALYSIS: ${moodAnalysis}

Incorporate these themes and elements: ${story.tags.join(', ')}. The story should capture the essence of these themes while maintaining the melancholic, bittersweet tone characteristic of Shinkai's work. The narrative should reflect the ${moodAnalysis.toLowerCase()} mood you've selected.`;

        const completion = await openai.chat.completions.create({
          // 🚀 UPGRADED TO GPT-4o for better quality
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: `You are a masterful storyteller who specializes in creating love stories in the exact style of Makoto Shinkai films. Your stories are poetic, melancholic, bittersweet, and deeply emotional. You focus on fleeting moments, missed connections, and love touched by fate, time, or tragedy. Each story should feel like it could be a scene from Your Name, 5 Centimeters per Second, or The Garden of Words.

IMPORTANT: You must write in the language specified by the user, maintaining the same emotional depth and poetic style in that language. You must also match the specific mood and narrative style requested by the user.`
            },
            {
              role: "user",
              content: makotoShinkaiPrompt
            }
          ],
          // 🚀 OPTIMIZED FOR QUALITY
          max_tokens: 800, // Increased for better storytelling
          temperature: 0.8, // Balanced creativity and consistency
          // 🚀 ENHANCED QUALITY SETTINGS
          presence_penalty: 0.1,
          frequency_penalty: 0.1,
          top_p: 0.9, // Focus on high-quality outputs
        });
        
        if (completion.choices[0]?.message?.content) {
          story.content = completion.choices[0].message.content;
          console.log(`Story enhanced with OpenAI API (GPT-4o) - Makoto Shinkai style in ${body.language} with ${moodAnalysis} mood`);
          
          // Log cost information
          const usage = completion.usage;
          if (usage) {
            console.log(`Tokens used: ${usage.total_tokens} (input: ${usage.prompt_tokens}, output: ${usage.completion_tokens})`);
            // GPT-4o costs: $0.005 per 1K input tokens, $0.015 per 1K output tokens
            const inputCost = (usage.prompt_tokens / 1000) * 0.005;
            const outputCost = (usage.completion_tokens / 1000) * 0.015;
            const totalCost = inputCost + outputCost;
            console.log(`Estimated cost: $${totalCost.toFixed(6)}`);
            console.log(`Quality: Premium GPT-4o with Makoto Shinkai style in ${body.language} - ${moodAnalysis} mood`);
          }
        }
      } catch (error) {
        console.error('OpenAI API error:', error);
        console.log('Falling back to template-generated story');
        // Keep the template-generated story
      }
    } else {
      console.log('OpenAI API key not configured, using template-generated story');
    }
    
    return NextResponse.json({
      success: true,
      story,
      message: openai ? `Story generated with AI enhancement (GPT-4o - Makoto Shinkai style in ${body.language})` : 'Story generated with beautiful templates'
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
