export type StoryTag =
  // Seasons & Weather (Atmospheric)
  | 'Spring' | 'Summer' | 'Autumn' | 'Winter'
  | 'Rain' | 'Snow' | 'Sunshine' | 'Storm' | 'Fog' | 'Twilight' | 'Dawn' | 'Midnight'
  
  // Locations & Settings (Environmental)
  | 'Train' | 'Beach' | 'City' | 'Countryside' | 'Mountain' | 'Forest' | 'Library' | 'Cafe' | 'School' | 'Hospital' | 'Airport' | 'Bridge'
  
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
}

export interface StoryGenerationResponse {
  success: boolean;
  story?: Story;
  message: string;
}
