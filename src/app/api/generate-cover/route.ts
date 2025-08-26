import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { CoverGenerationRequest, CoverGenerationResponse, StoryTag } from '@/types';

// Initialize OpenAI client only if API key is available
let openai: OpenAI | null = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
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

export async function POST(request: NextRequest): Promise<NextResponse<CoverGenerationResponse>> {
  try {
    if (!openai) {
      return NextResponse.json({
        success: false,
        cost: 0,
        message: 'AI image generation not available'
      }, { status: 503 });
    }

    const body: CoverGenerationRequest = await request.json();
    
    const coverPrompt = buildCoverPrompt(body.title, body.tags, body.content);
    
    console.log('Generating cover with prompt:', coverPrompt);
    
    // Generate image with DALL-E 3
    const imageResponse = await openai.images.generate({
      model: "dall-e-3",
      prompt: coverPrompt,
      size: "1792x1024", // 16:9 aspect ratio
      quality: "standard", // Use standard quality to keep costs down
      n: 1,
    });

    const imageUrl = imageResponse.data[0]?.url;
    
    if (!imageUrl) {
      return NextResponse.json({
        success: false,
        cost: 4, // DALL-E 3 standard cost in cents (approximate)
        message: 'Failed to generate cover image'
      }, { status: 500 });
    }

    // DALL-E 3 pricing: ~$0.04 for standard quality 1792x1024
    const cost = 4; // 4 cents
    
    console.log(`Cover image generated successfully. Cost: ${cost} cents`);

    return NextResponse.json({
      success: true,
      imageUrl,
      cost,
      message: `Cover image generated (${cost}¢)`
    });

  } catch (error) {
    console.error('Cover generation error:', error);
    return NextResponse.json({
      success: false,
      cost: 0,
      message: 'Failed to generate cover image'
    }, { status: 500 });
  }
}