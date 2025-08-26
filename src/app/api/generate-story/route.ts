import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { StoryGenerationRequest, StoryGenerationResponse, Story, StoryTag, Language } from '@/types';
import { randomUUID } from 'crypto';

/**
 * ===========================================================
 * GOOSEBUMPS STORY GENERATOR (improved)
 * - Deterministic outputs via optional `seed`
 * - Hard tag schema + normalization
 * - Priority-driven tag selection (no “random wrong slot”)
 * - Beat structure forcing 1 “poster/screenshot” moment
 * - Style presets (Makoto Shinkai, etc.) + JP romance substyles (Shōjo/Shōnen)
 * - Crisp “no names” rule + twist controls
 * - Robust template fallback if OpenAI is unavailable
 * ===========================================================
 */

/* ===================== OpenAI Init ====================== */
let openai: OpenAI | null = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
  openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

/* ===================== Helpers / RNG ====================== */
function xmur3(str: string) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}
function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function seededChoice<T>(rng: () => number, arr: T[], fallback: T): T {
  if (!arr || arr.length === 0) return fallback;
  return arr[Math.floor(rng() * arr.length)];
}

/* ===================== Tag Schema ====================== */
/**
 * We normalize tags (case-insensitive) and slot them into explicit categories.
 * If the user passes e.g. "Tony Parsons Style", we lock the prose voice to that preset.
 */
const SCHEMA = {
  season: ['spring', 'summer', 'autumn', 'fall', 'winter'],
  weather: ['rain', 'snow', 'sunshine', 'storm', 'fog', 'twilight', 'dawn', 'midnight'],
  location: ['train', 'beach', 'city', 'countryside', 'mountain', 'forest', 'library', 'cafe', 'school', 'hospital', 'airport', 'bridge'],
  emotion: ['first love', 'goodbye', 'reunion', 'longing', 'meeting', 'separation', 'second chance', 'farewell'],
  mood: ['bittersweet', 'hopeful', 'melancholic', 'joyful', 'tragic', 'nostalgic', 'peaceful', 'intense'],
  ending: ['open-ended', 'happy ending', 'tragic ending', 'bittersweet ending', 'circular', 'unexpected'],
  relationship: ['childhood friends', 'strangers', 'ex-lovers', 'pen pals', 'neighbors', 'classmates', 'colleagues', 'soulmates'],
  timeplane: ['past', 'present', 'future', 'memory', 'dream', 'reality', 'timeless', 'momentary'],
  props: ['letters', 'cellphone', 'dog', 'cat', 'flowers', 'perfume', 'bicycle', 'camera', 'book', 'music box', 'umbrella'],
  style: [
    'tony parsons style',
    'makoto shinkai style', 
    'haruki murakami style',
    'john green style',
    'sally rooney style',
    'jojo moyes style',
    'rainbow rowell style',
    'cecelia ahern style',
    'andré aciman style',
    'nick hornby style',
    // optional explicit Japanese substyles (not required—GIRL/BOY mapping handles it)
    'shojo style', 'shoujo style', 'shounen style', 'shonen romance style',
  ],
  // Additional mappings for mixed-case StoryTag types
  countries: ['japan', 'korea', 'usa', 'france', 'italy', 'uk', 'germany', 'ukraine', 'spain'],
  timeperiod: ['1970s', '1980s', '1990s', '2000s', '2010s', '2020s'],
  protagonist: [
    'girl protagonist', 'boy protagonist',
    'girl', 'boy', 'female', 'male' // <- synonyms for easy tagging
  ],
  age: ['high school student', 'university student', 'young adult', 'adult'],
  party: ['party'],
  dvd: ['dvd'],
  cassettetape: ['cassette tape'],
} as const;

type Category = keyof typeof SCHEMA;

function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase();
}

/** Map user tags into the schema buckets */
function bucketizeTags(input: StoryTag[] = []) {
  const buckets: Record<Category, string[]> = {
    season: [],
    weather: [],
    location: [],
    emotion: [],
    mood: [],
    ending: [],
    relationship: [],
    timeplane: [],
    props: [],
    style: [],
    countries: [],
    timeperiod: [],
    protagonist: [],
    age: [],
    party: [],
    dvd: [],
    cassettetape: [],
  };

  input.forEach((t) => {
    const n = normalizeTag(String(t));

    // Synonym mapping for protagonist (GIRL/BOY routing)
    if (n === 'girl' || n === 'female') buckets.protagonist.push('girl protagonist');
    if (n === 'boy' || n === 'male')   buckets.protagonist.push('boy protagonist');

    (Object.keys(SCHEMA) as Category[]).forEach((cat) => {
      const schemaArray = SCHEMA[cat] as readonly string[];
      if (schemaArray.includes(n)) {
        buckets[cat].push(n);
      }
    });
  });

  return buckets;
}

/* ======= Defaults / Priority picks to guarantee “right slot” ======= */
const DEFAULTS = {
  season: 'autumn',
  weather: 'rain',
  location: 'train',
  emotion: 'first love',
  mood: 'bittersweet',
  ending: 'bittersweet ending',
  relationship: 'strangers',
  timeplane: 'present',
} as const;

function pickOne(buckets: ReturnType<typeof bucketizeTags>, cat: Category, rng: () => number, fallback?: string) {
  const got = buckets[cat];
  if (got?.length) return got[0]; // first wins (predictable)
  // random fallback within allowed set for variety, else hard default
  const list = SCHEMA[cat] as readonly string[];
  return fallback ?? seededChoice(rng, list as string[], (DEFAULTS as any)[cat] || list[0]);
}

/* ============== Mood & Ending consensus (strict) ================== */
function analyzeMoodFromTagsStrict(buckets: ReturnType<typeof bucketizeTags>) {
  const mood = buckets.mood[0] || DEFAULTS.mood;
  const ending = buckets.ending[0] || DEFAULTS.ending;
  return { mood, ending };
}

/* ============ “Emotional Mode” engine (one clear vector) =========== */
const EMOTIONAL_MODES = [
  'supernatural/magical connection',
  'time manipulation/parallel worlds',
  'memory or dreams blending with reality',
  'technology connecting distant lovers',
  'silent communication/unspoken understanding',
  'missed timing/wrong-moment encounters',
  'childhood friends reconnecting',
  'strangers with a shared secret',
  'art or music as the bridge',
  'letters or messages across time',
] as const;

function chooseMode(buckets: ReturnType<typeof bucketizeTags>, rng: () => number) {
  // Bias mode by relationship / timeplane presence:
  if (buckets.relationship.includes('childhood friends')) return 'childhood friends reconnecting';
  if (buckets.timeplane.includes('memory') || buckets.timeplane.includes('dream'))
    return 'memory or dreams blending with reality';
  if (buckets.props.includes('letters')) return 'letters or messages across time';
  if (buckets.emotion.includes('separation')) return 'missed timing/wrong-moment encounters';
  return seededChoice(rng, [...EMOTIONAL_MODES], 'missed timing/wrong-moment encounters');
}

/* ============== High-impact screenshot moment builder ============== */
function buildScreenshotMoment(season: string, weather: string, location: string, props: string[]) {
  // short, visual, poster-ready
  const prop = props[0];
  const bits = [
    `the ${season} ${weather} beading on a ${location} window`,
    prop ? `a ${prop} held like a promise` : `their hands almost touching`,
    `light pooling like a quiet confession`,
  ];
  return bits.join(', ');
}

/* ===================== Templates (fallback) ====================== */
/** Minimal, but forces beats & a twist; tags are injected deterministically. */
const STORY_TEMPLATES = [
  {
    title: 'Whispers of the Heart',
    template: `During {season}, under {weather}, at the {location}, two {relationship} crossed paths. It felt unimportant until later, when small moments began to line up like stars.

The {emotion} didn’t announce itself; it grew in the quiet. They shared {propsline} and pieces of their {timeplane} until the ordinary turned luminous.

In those {mood} days, they learned love rarely arrives with certainty. It arrives as a choice. In the end—{ending_twist}.`,
  },
  {
    title: 'Eternal Moments',
    template: `It began in {season}, with {weather} veiling the {location}. They were {relationship}, careful with words, careless with time.

The {emotion} took shape slowly. {propsline_cap} became a ritual, a bridge back to the self each had hidden.

Looking back, the world had been tipping toward them all along. The sunrise happened inside them. And then—{ending_twist}.`,
  },
  {
    title: 'Serendipity’s Gift',
    template: `Fate was smaller than they’d imagined: {weather} breath on the {location} glass, a half-smile, a seat not taken.

They learned the texture of {emotion}: patient, precise, tender. They protected it with ordinary kindness and {propsline}.

When the moment finally arrived, it felt like memory. The choice was simple, brave, and—{ending_twist}.`,
  },
] as const;

function fillTemplate(
  tpl: string,
  knobs: {
    season: string;
    weather: string;
    location: string;
    relationship: string;
    emotion: string;
    mood: string;
    timeplane: string;
    props: string[];
    ending_twist: string;
  }
) {
  const propsline =
    knobs.props.length > 0 ? `the ${knobs.props.join(', ')}` : 'shared silences';
  return tpl
    .replaceAll('{season}', knobs.season)
    .replaceAll('{weather}', knobs.weather)
    .replaceAll('{location}', knobs.location)
    .replaceAll('{relationship}', knobs.relationship)
    .replaceAll('{emotion}', knobs.emotion)
    .replaceAll('{mood}', knobs.mood)
    .replaceAll('{timeplane}', knobs.timeplane)
    .replaceAll('{propsline}', propsline)
    .replaceAll('{propsline_cap}', propsline.charAt(0).toUpperCase() + propsline.slice(1))
    .replaceAll('{ending_twist}', knobs.ending_twist);
}

/* =================== Endings (tone-true twists) =================== */
function endingTwistFor(ending: string, mode: string) {
  // concise, tone-aligned, non-cheap
  const map: Record<string, string[]> = {
    'happy ending': [
      'they stayed',
      'they missed the train and found the day instead',
      'the answer was ordinary: keep choosing each other',
    ],
    'tragic ending': [
      'one stayed, one crossed the distance that has no maps',
      'the promise lived on a page they never sent',
      'the door closed softly, like mercy',
    ],
    'bittersweet ending': [
      'they let go, and it kept them',
      'they arrived in different years, waving across the glass',
      'somehow the goodbye felt like a kind of keeping',
    ],
    'open-ended': [
      'they looked up at the same sky and didn’t call it coincidence',
      'the train pulled in; neither moved—for a breath',
      'the page ended mid-sentence, on purpose',
    ],
    'circular': [
      'the moment returned to where it began',
      'they met again, as if remembering forward',
      'the first hello and last goodbye shook hands',
    ],
    'unexpected': [
      'the silence answered yes',
      'the missed chance became the truest one',
      'what they couldn’t say arrived anyway',
    ],
  };

  const pool = map[ending] || map['bittersweet ending'];
  // flavor by mode (light touch)
  if (mode.includes('time')) return pool[1] || pool[0];
  if (mode.includes('letters')) return pool[0];
  return pool[2] || pool[0];
}

/* ============= Cover prompt (environment-forward) ============= */
function buildCoverPrompt(title: string, _tags: StoryTag[], buckets: ReturnType<typeof bucketizeTags>) {
  const cap = (s?: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');
  const season = buckets.season[0] || DEFAULTS.season;
  const weather = buckets.weather[0] || DEFAULTS.weather;
  const loc = buckets.location[0] || DEFAULTS.location;
  const mood = buckets.mood[0] || DEFAULTS.mood;
  const extras = buckets.props.length ? `featuring ${buckets.props.join(' and ')}, ` : '';

  return [
    `Makoto Shinkai anime style illustration for love story "${title}". `,
    `${cap(season)} season, ${weather} weather, ${loc} setting, `,
    `${mood} mood, cinematic lighting, ${extras}`,
    `beautiful anime art style, soft colors, emotional atmosphere, no text,`,
    `no character faces, focus on environment and mood, 16:9, high quality digital art`,
  ].join('');
}

/* ===================== Random Story (fallback) ====================== */
function generateRandomStory(language: Language, rng: () => number): Story {
  // deterministic selection of a template
  const base = STORY_TEMPLATES[Math.floor(rng() * STORY_TEMPLATES.length)];
  const tags: StoryTag[] = [
    'Autumn',
    'Rain',
    'Train',
    'First Love',
    'Bittersweet',
    'Open-Ended',
    'Strangers',
    'Present',
  ];
  const buckets = bucketizeTags(tags);
  const { mood, ending } = analyzeMoodFromTagsStrict(buckets);
  const mode = chooseMode(buckets, rng);
  const endTwist = endingTwistFor(ending, mode);
  const content = fillTemplate(base.template, {
    season: pickOne(buckets, 'season', rng, DEFAULTS.season),
    weather: pickOne(buckets, 'weather', rng, DEFAULTS.weather),
    location: pickOne(buckets, 'location', rng, DEFAULTS.location),
    relationship: pickOne(buckets, 'relationship', rng, DEFAULTS.relationship),
    emotion: pickOne(buckets, 'emotion', rng, DEFAULTS.emotion),
    mood,
    timeplane: pickOne(buckets, 'timeplane', rng, DEFAULTS.timeplane),
    props: buckets.props,
    ending_twist: endTwist,
  });

  return {
    id: Date.now().toString(),
    title: base.title,
    content,
    tags,
    language,
    createdAt: new Date().toISOString(),
    isRandom: true,
  };
}

/* ==================== Style Inspiration Text ==================== */
function stylePreset(styleTag: string | null): string {
  switch (styleTag) {
    case 'tony parsons style':
      return `Tony Parsons style: contemporary, emotionally honest, realistic love/family, tender but unsentimental, bittersweet, missed chances, quiet bravery.`;
    case 'haruki murakami style':
      return `Haruki Murakami style: dreamlike nostalgia, subtle surreal bleed, quiet longing, restrained lyricism.`;
    case 'john green style':
      return `John Green style: witty, young love with intellectual spark, humor braided with pain.`;
    case 'sally rooney style':
      return `Sally Rooney style: intimate realism, unspoken dynamics, modern vulnerability.`;
    case 'jojo moyes style':
      return `Jojo Moyes style: hopeful through sorrow, transformative relationships, earnest warmth.`;
    case 'rainbow rowell style':
      return `Rainbow Rowell style: tender first love, gentle humor, everyday magic.`;
    case 'cecelia ahern style':
      return `Cecelia Ahern style: soft magical realism, healing through love, lifelong ties.`;
    case 'andré aciman style':
      return `André Aciman style: lush sensual memory, summered longing, time-haunted desire.`;
    case 'nick hornby style':
      return `Nick Hornby style: music-tinged self-inventory, sardonic warmth, pop-cultural texture.`;
    default:
      return `Makoto Shinkai style: visual poetry, fate and timing, weather as feeling, luminous stillness.`;
  }
}

/* ==================== Title Generation ==================== */
function generateTitle(buckets: ReturnType<typeof bucketizeTags>, rng: () => number): string {
  const titleTemplates = [
    // Weather-based
    'Beneath the {weather} Sky',
    'When {weather} Fell',
    'The {weather} Between Us',
    
    // Location-based
    'Letters from the {location}',
    'The {location} Promise',
    'Echoes at the {location}',
    
    // Emotion-based
    'The Art of {emotion}',
    'Before {emotion}',
    'After {emotion}',
    
    // Season-based
    '{season} Hearts',
    'The Last {season}',
    'Until {season} Comes',
    
    // Generic poetic
    'Invisible Threads',
    'Silent Conversations',
    'The Space Between',
    'Unspoken Words',
    'Borrowed Time',
    'Tender Distance',
  ];
  
  // Pick template based on available tags
  let template = seededChoice(rng, titleTemplates, 'Whispers of the Heart');
  
  // Fill template with actual tag values
  if (template.includes('{weather}') && buckets.weather.length > 0) {
    const weather = buckets.weather[0].charAt(0).toUpperCase() + buckets.weather[0].slice(1);
    template = template.replace('{weather}', weather);
  } else if (template.includes('{location}') && buckets.location.length > 0) {
    const location = buckets.location[0].charAt(0).toUpperCase() + buckets.location[0].slice(1);
    template = template.replace('{location}', location);
  } else if (template.includes('{emotion}') && buckets.emotion.length > 0) {
    const emotion = buckets.emotion[0].split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    template = template.replace('{emotion}', emotion);
  } else if (template.includes('{season}') && buckets.season.length > 0) {
    const season = buckets.season[0].charAt(0).toUpperCase() + buckets.season[0].slice(1);
    template = template.replace('{season}', season);
  } else {
    // Fallback to generic titles if no matching tags
    const genericTitles = [
      'Invisible Threads',
      'Silent Conversations', 
      'The Space Between',
      'Unspoken Words',
      'Borrowed Time',
      'Tender Distance',
    ];
    template = seededChoice(rng, genericTitles, 'Whispers of the Heart');
  }
  
  return template;
}

/* ==================== JP Romance Substyle (Shōjo/Shōnen) ==================== */
function jpnRomancePreset(language: Language, buckets: ReturnType<typeof bucketizeTags>): string {
  const isUkr = /ukrain/i.test(String(language));
  const hasGirl =
    buckets.protagonist.includes('girl protagonist') ||
    buckets.protagonist.includes('girl') ||
    buckets.protagonist.includes('female');
  const hasBoy =
    buckets.protagonist.includes('boy protagonist') ||
    buckets.protagonist.includes('boy') ||
    buckets.protagonist.includes('male');

  if (hasGirl) {
    // Сёдзё (Shōjo)
    return isUkr
      ? `Сёдзё (Shōjo): інтимний ракурс, м’яка поетичність, увага до дрібних дотиків та жестів, внутрішні переживання, ніжний темп; кульмінація — тихий, але рішучий емоційний вибір.`
      : `Shōjo (Сёдзё): intimate interiority, soft poetic tone, small tactile details, gentle pacing, quiet bravery; climax via a tender, decisive choice.`;
  }
  if (hasBoy) {
    // Сёнэн (Shōnen) romantic tone
    return isUkr
      ? `Сёнэн (Shōnen, романтика): динамічніші дієслова, чіткі дії, дружба/підтримка, пряма емоційність без пафосу; фінал — короткий сміливий жест, що змінює все.`
      : `Shōnen (Сёнэн, romantic): more kinetic verbs, clear actions, camaraderie/support, direct but restrained emotion; ending hinges on a bold, simple gesture.`;
  }
  return ''; // default: no forced JPN substyle
}

/* ==================== Build strong LLM Prompt ==================== */
function buildLLMPrompt(
  language: Language,
  storyTags: StoryTag[] = [],
  rng: () => number
) {
  const buckets = bucketizeTags(storyTags);
  const season = pickOne(buckets, 'season', rng, DEFAULTS.season);
  const weather = pickOne(buckets, 'weather', rng, DEFAULTS.weather);
  const location = pickOne(buckets, 'location', rng, DEFAULTS.location);
  const relationship = pickOne(buckets, 'relationship', rng, DEFAULTS.relationship);
  const emotion = pickOne(buckets, 'emotion', rng, DEFAULTS.emotion);
  const timeplane = pickOne(buckets, 'timeplane', rng, DEFAULTS.timeplane);
  const { mood, ending } = analyzeMoodFromTagsStrict(buckets);
  const mode = chooseMode(buckets, rng);
  const style = buckets.style[0] || null;

  const screenshot = buildScreenshotMoment(season, weather, location, buckets.props);
  const twist = endingTwistFor(ending, mode);

  // Blend author preset with JP substyle determined by GIRL/BOY tags
  const JPN_STYLE = jpnRomancePreset(language, buckets);
  const STYLE = [stylePreset(style), JPN_STYLE].filter(Boolean).join('\n');

  const prompt = `
LANGUAGE: ${language}
SEASON: ${season} | WEATHER: ${weather} | LOCATION: ${location}
RELATIONSHIP: ${relationship} | EMOTION: ${emotion} | TIMEPLANE: ${timeplane}
MOOD: ${mood} | ENDING: ${ending}
MODE: ${mode}
STYLE: ${STYLE}
PROPS: ${buckets.props.join(', ') || 'none'}

GOOSEBUMPS DIRECTIVE:
- Prioritize visceral tenderness + a single unforgettable "poster frame": ${screenshot}.
- Build toward a quiet but decisive twist aligned with ENDING: ${twist}.
- Absolutely NO character names; only pronouns or roles (the girl, the boy, the student, the teacher, they).
- Cinematic texture: sound, light, small tactile details (rain on sleeve, breath on window), no purple prose.

STRUCTURE (350–450 words):
1) HOOK (2–3 sentences): instant ache—stakes in subtext.
2) DEVELOPMENT (2–3 beats): specific actions that reveal yearning/fear.
3) SCREENSHOT MOMENT: freeze-frame image (described once, precisely).
4) RESONANT ENDING LINE(S): execute ${ending} via ${mode}. Twist = ${twist}.

FORBIDDEN:
- No car-crash clichés, no melodramatic sirens, no meta-commentary.
- No "he swore he heard/felt..." phrasing. No names. No moralizing.

OUTPUT:
- Return ONLY the story text in ${language}. No title or headings.
`.trim();

  return { prompt, season, weather, location, mood, ending, style, buckets };
}

/* ===================== POST Handler ====================== */
export async function POST(request: NextRequest): Promise<NextResponse<StoryGenerationResponse>> {
  try {
    const body: StoryGenerationRequest & {
      seed?: string | number;
      goosebump?: boolean;
      generateCover?: boolean;
    } = await request.json();

    if (!body.language) {
      return NextResponse.json(
        { success: false, message: 'Language is required' },
        { status: 400 }
      );
    }

    // deterministic RNG
    const seedStr = String(
      body.seed ??
        (body.tags ? JSON.stringify(body.tags) : '') +
          '|' +
          String(body.language) +
          '|' +
          (body.random ? 'R' : 'T')
    );
    const seed = xmur3(seedStr)();
    const rng = mulberry32(seed);

    let story: Story;

    /* ============== Build request-driven or random story ============== */
    if (body.random) {
      story = generateRandomStory(body.language, rng);
    } else if (body.tags && body.tags.length > 0) {
      // Use LLM path or fallback template with strict tag fidelity
      const { prompt, buckets } = buildLLMPrompt(
        body.language,
        body.tags,
        rng
      );
      
      const generatedTitle = generateTitle(buckets, rng);

      const base: Story = {
        id: randomUUID(),
        title: generatedTitle,
        content: '',
        tags: body.tags,
        language: body.language,
        createdAt: new Date().toISOString(),
        isRandom: false,
      };

      if (openai) {
        try {
          const completion = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
              {
                role: 'system',
                content: `You are a master romantic short-story writer. Output ONLY the story text, nothing else. No names; only pronouns or roles.`,
              },
              { role: 'user', content: prompt },
            ],
            max_tokens: 900,
            temperature: 0.9,
            top_p: 0.9,
            frequency_penalty: 0.6,
            presence_penalty: 0.4,
          });

          base.content = completion.choices[0]?.message?.content?.trim() || '';

          // Optional cover
          if (body.generateCover) {
            try {
              const coverPrompt = buildCoverPrompt(generatedTitle, body.tags, buckets);
              const imageResponse = await openai.images.generate({
                model: 'dall-e-3',
                prompt: coverPrompt,
                size: '1792x1024',
                quality: 'standard',
                n: 1,
              });
              const url = imageResponse.data?.[0]?.url;
              if (url) {
                base.coverImage = url;
                base.coverPrompt = coverPrompt;
              }
            } catch (coverError) {
              console.error('Cover generation failed:', coverError);
              // Cover failed but user will still be charged for the API call
            }
          }

          story = base;
        } catch (e) {
          // fallback to template if LLM fails
          const buckets = bucketizeTags(body.tags);
          const chosen = STORY_TEMPLATES[Math.floor(rng() * STORY_TEMPLATES.length)];
          const mode = chooseMode(buckets, rng);
          const endTwist = endingTwistFor(buckets.ending[0] || DEFAULTS.ending, mode);

          story = {
            id: randomUUID(),
            title: chosen.title,
            content: fillTemplate(chosen.template, {
              season: pickOne(buckets, 'season', rng, DEFAULTS.season),
              weather: pickOne(buckets, 'weather', rng, DEFAULTS.weather),
              location: pickOne(buckets, 'location', rng, DEFAULTS.location),
              relationship: pickOne(buckets, 'relationship', rng, DEFAULTS.relationship),
              emotion: pickOne(buckets, 'emotion', rng, DEFAULTS.emotion),
              mood: buckets.mood[0] || DEFAULTS.mood,
              timeplane: pickOne(buckets, 'timeplane', rng, DEFAULTS.timeplane),
              props: buckets.props,
              ending_twist: endTwist,
            }),
            tags: body.tags,
            language: body.language,
            createdAt: new Date().toISOString(),
            isRandom: false,
          };
        }
      } else {
        // no OpenAI configured → template fallback
        const buckets2 = bucketizeTags(body.tags);
        const chosen = STORY_TEMPLATES[Math.floor(rng() * STORY_TEMPLATES.length)];
        const mode = chooseMode(buckets2, rng);
        const endTwist = endingTwistFor(buckets2.ending[0] || DEFAULTS.ending, mode);

        story = {
          id: randomUUID(),
          title: chosen.title,
          content: fillTemplate(chosen.template, {
            season: pickOne(buckets2, 'season', rng, DEFAULTS.season),
            weather: pickOne(buckets2, 'weather', rng, DEFAULTS.weather),
            location: pickOne(buckets2, 'location', rng, DEFAULTS.location),
            relationship: pickOne(buckets2, 'relationship', rng, DEFAULTS.relationship),
            emotion: pickOne(buckets2, 'emotion', rng, DEFAULTS.emotion),
            mood: buckets2.mood[0] || DEFAULTS.mood,
            timeplane: pickOne(buckets2, 'timeplane', rng, DEFAULTS.timeplane),
            props: buckets2.props,
            ending_twist: endTwist,
          }),
          tags: body.tags,
          language: body.language,
          createdAt: new Date().toISOString(),
          isRandom: false,
        };
      }
    } else {
      return NextResponse.json(
        { success: false, message: 'No tags provided or random flag not set' },
        { status: 400 }
      );
    }

    // Calculate cover cost - user is charged even if generation fails (API limitation)
    const coverCost = body.generateCover ? 4 : 0;

    // Build response message
    let message = openai
      ? `Story crafted (${(story.tags || []).find((t) => String(t).toLowerCase().includes('style')) || 'Mixed Inspirations'}) in ${story.language}`
      : 'Story generated with template fallback';
    
    if (coverCost > 0) {
      if (story.coverImage) {
        message += ` + Cover (${coverCost}¢)`;
      } else {
        message += ` + Cover generation failed (${coverCost}¢ charged)`;
      }
    }

    return NextResponse.json({
      success: true,
      story,
      coverCost,
      message,
    });
  } catch (error) {
    console.error('Story generation error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to generate story' },
      { status: 500 }
    );
  }
}
