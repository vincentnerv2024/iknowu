export type StoryTag =
  // Seasons & Weather (Atmospheric)
  | 'Spring' | 'Summer' | 'Autumn' | 'Winter'
  | 'Rain' | 'Snow' | 'Sunshine' | 'Storm' | 'Fog' | 'Twilight' | 'Dawn' | 'Midnight'
  
  // Locations & Settings (Environmental)
  | 'Train' | 'Beach' | 'City' | 'Countryside' | 'Mountain' | 'Forest' | 'Library' | 'Cafe' | 'School' | 'Hospital' | 'Airport' | 'Bridge'
  | 'Japan' | 'Korea' | 'USA' | 'France' | 'Italy' | 'UK' | 'Germany' | 'Ukraine' | 'Spain'
  
  // Time Periods (Historical Context)
  | '1970s' | '1980s' | '1990s' | '2000s' | '2010s' | '2020s'
  
  // Story Elements (Props & Items)
  | 'Letters' | 'Cellphone' | 'Dog' | 'Cat' | 'Party' | 'Flowers' | 'Perfume' | 'DVD' | 'Cassette Tape' | 'Bicycle' | 'Camera' | 'Book' | 'Music Box' | 'Umbrella'
  
  // Protagonist Focus
  | 'Girl Protagonist' | 'Boy Protagonist'
  
  // Age Groups
  | 'High School Student' | 'University Student' | 'Young Adult' | 'Adult'
  
  // Author/Style Inspirations
  | 'Makoto Shinkai Style' | 'Tony Parsons Style' | 'Haruki Murakami Style' | 'John Green Style' | 'Sally Rooney Style' | 'Jojo Moyes Style' | 'Rainbow Rowell Style' | 'Cecelia Ahern Style' | 'André Aciman Style' | 'Nick Hornby Style'
  
  // Relationship Stages (Narrative Arc)
  | 'First Love' | 'Goodbye' | 'Reunion' | 'Longing' | 'Meeting' | 'Separation' | 'Second Chance' | 'Farewell'
  
  // Emotional Tones (Mood Flavors)
  | 'Bittersweet' | 'Hopeful' | 'Melancholic' | 'Joyful' | 'Tragic' | 'Nostalgic' | 'Peaceful' | 'Intense'
  
  // Story Endings (Resolution Types)
  | 'Open-Ended' | 'Happy Ending' | 'Tragic Ending' | 'Bittersweet Ending' | 'Circular' | 'Unexpected'
  
  // Character Dynamics (Relationship Types)
  | 'Childhood Friends' | 'Strangers' | 'Ex-Lovers' | 'Pen Pals' | 'Neighbors' | 'Classmates' | 'Colleagues' | 'Soulmates'
  
  // Time Elements (Temporal Themes)
  | 'Past' | 'Present' | 'Future' | 'Memory' | 'Dream' | 'Reality' | 'Timeless' | 'Momentary';

export type Language = 
  | 'English' | 'Ukrainian' | 'Russian' | 'Spanish' 
  | 'French' | 'German' | 'Italian' | 'Portuguese'
  | 'Japanese' | 'Korean' | 'Chinese' | 'Arabic';

export const STORY_TAGS: StoryTag[] = [
  // Seasons & Weather
  'Spring', 'Summer', 'Autumn', 'Winter',
  'Rain', 'Snow', 'Sunshine', 'Storm', 'Fog', 'Twilight', 'Dawn', 'Midnight',
  
  // Locations & Settings
  'Train', 'Beach', 'City', 'Countryside', 'Mountain', 'Forest', 'Library', 'Cafe', 'School', 'Hospital', 'Airport', 'Bridge',
  'Japan', 'Korea', 'USA', 'France', 'Italy', 'UK', 'Germany', 'Ukraine', 'Spain',
  
  // Time Periods
  '1970s', '1980s', '1990s', '2000s', '2010s', '2020s',
  
  // Story Elements
  'Letters', 'Cellphone', 'Dog', 'Cat', 'Party', 'Flowers', 'Perfume', 'DVD', 'Cassette Tape', 'Bicycle', 'Camera', 'Book', 'Music Box', 'Umbrella',
  
  // Protagonist Focus
  'Girl Protagonist', 'Boy Protagonist',
  
  // Age Groups
  'High School Student', 'University Student', 'Young Adult', 'Adult',
  
  // Author/Style Inspirations
  'Makoto Shinkai Style', 'Tony Parsons Style', 'Haruki Murakami Style', 'John Green Style', 'Sally Rooney Style', 'Jojo Moyes Style', 'Rainbow Rowell Style', 'Cecelia Ahern Style', 'André Aciman Style', 'Nick Hornby Style',
  
  // Relationship Stages
  'First Love', 'Goodbye', 'Reunion', 'Longing', 'Meeting', 'Separation', 'Second Chance', 'Farewell',
  
  // Emotional Tones
  'Bittersweet', 'Hopeful', 'Melancholic', 'Joyful', 'Tragic', 'Nostalgic', 'Peaceful', 'Intense',
  
  // Story Endings
  'Open-Ended', 'Happy Ending', 'Tragic Ending', 'Bittersweet Ending', 'Circular', 'Unexpected',
  
  // Character Dynamics
  'Childhood Friends', 'Strangers', 'Ex-Lovers', 'Pen Pals', 'Neighbors', 'Classmates', 'Colleagues', 'Soulmates',
  
  // Time Elements
  'Past', 'Present', 'Future', 'Memory', 'Dream', 'Reality', 'Timeless', 'Momentary'
];

export const SUPPORTED_LANGUAGES: Language[] = [
  'English', 'Ukrainian', 'Russian', 'Spanish',
  'French', 'German', 'Italian', 'Portuguese',
  'Japanese', 'Korean', 'Chinese', 'Arabic'
];

// Tag categories for better organization in the UI
export const TAG_CATEGORIES = {
  'Atmosphere': ['Spring', 'Summer', 'Autumn', 'Winter', 'Rain', 'Snow', 'Sunshine', 'Storm', 'Fog', 'Twilight', 'Dawn', 'Midnight'],
  'Setting': ['Train', 'Beach', 'City', 'Countryside', 'Mountain', 'Forest', 'Library', 'Cafe', 'School', 'Hospital', 'Airport', 'Bridge'],
  'Countries': ['Japan', 'Korea', 'USA', 'France', 'Italy', 'UK', 'Germany', 'Ukraine', 'Spain'],
  'Time Period': ['1970s', '1980s', '1990s', '2000s', '2010s', '2020s'],
  'Story Elements': ['Letters', 'Cellphone', 'Dog', 'Cat', 'Party', 'Flowers', 'Perfume', 'DVD', 'Cassette Tape', 'Bicycle', 'Camera', 'Book', 'Music Box', 'Umbrella'],
  'Protagonist': ['Girl Protagonist', 'Boy Protagonist'],
  'Age': ['High School Student', 'University Student', 'Young Adult', 'Adult'],
  'Writing Style': ['Makoto Shinkai Style', 'Tony Parsons Style', 'Haruki Murakami Style', 'John Green Style', 'Sally Rooney Style', 'Jojo Moyes Style', 'Rainbow Rowell Style', 'Cecelia Ahern Style', 'André Aciman Style', 'Nick Hornby Style'],
  'Story Arc': ['First Love', 'Goodbye', 'Reunion', 'Longing', 'Meeting', 'Separation', 'Second Chance', 'Farewell'],
  'Mood': ['Bittersweet', 'Hopeful', 'Melancholic', 'Joyful', 'Tragic', 'Nostalgic', 'Peaceful', 'Intense'],
  'Ending': ['Open-Ended', 'Happy Ending', 'Tragic Ending', 'Bittersweet Ending', 'Circular', 'Unexpected'],
  'Characters': ['Childhood Friends', 'Strangers', 'Ex-Lovers', 'Pen Pals', 'Neighbors', 'Classmates', 'Colleagues', 'Soulmates'],
  'Time': ['Past', 'Present', 'Future', 'Memory', 'Dream', 'Reality', 'Timeless', 'Momentary']
};

export interface Story {
  id: string;
  title: string;
  content: string;
  tags: StoryTag[];
  language: Language;
  createdAt: string;
  isRandom?: boolean;
  coverImage?: string; // Base64 or URL of generated cover image
  coverPrompt?: string; // The prompt used to generate the cover
}

export interface User {
  id: string;
  email: string;
  savedStories: string[];
  createdAt: string;
}

export interface StoryGenerationRequest {
  tags?: StoryTag[];
  random?: boolean;
  language: Language;
  generateCover?: boolean;
  seed?: string;
}

export interface StoryGenerationResponse {
  success: boolean;
  story?: Story;
  message: string;
  coverCost?: number; // Cost in cents
}

export interface CoverGenerationRequest {
  storyId: string;
  title: string;
  content: string;
  tags: StoryTag[];
}

export interface CoverGenerationResponse {
  success: boolean;
  imageUrl?: string;
  cost: number; // Cost in cents
  message: string;
}
