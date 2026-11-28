export interface WordCardSpec {
  id: string;
  index: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  domain: string;
  etymology: string;
  definition: string;
  example: string;
  synonym: string;
}

export const WORDLIST_CARDS: WordCardSpec[] = [
  {
    id: 'tectonic',
    index: '01',
    word: 'Tectonic',
    phonetic: '/tɛkˈtɒnɪk/',
    partOfSpeech: 'Adjective',
    domain: 'Structural Craft',
    etymology: 'Greek tektonikos · builder',
    definition:
      'Relating to the art of construction and the honest visual expression of load-bearing structure and joinery.',
    example:
      'Every mortise joint in the cedar pavilion carries a clear tectonic honesty.',
    synonym: 'Structural · Constructive',
  },
  {
    id: 'chiaroscuro',
    index: '02',
    word: 'Chiaroscuro',
    phonetic: '/kiˌɑːrəˈskjʊəroʊ/',
    partOfSpeech: 'Noun',
    domain: 'Light & Mass',
    etymology: 'Italian chiaro + scuro · light-dark',
    definition:
      'The intentional contrast between illuminated planes and deep shadow used to reveal volumetric depth.',
    example:
      'Noon sunlight carved sharp chiaroscuro across the helical concrete stairwell.',
    synonym: 'Contrast · Shadow relief',
  },
  {
    id: 'patina',
    index: '03',
    word: 'Patina',
    phonetic: '/ˈpætɪnə/',
    partOfSpeech: 'Noun',
    domain: 'Material Aging',
    etymology: 'Latin patina · shallow dish',
    definition:
      'A nuanced surface sheen acquired naturally over years of weathering, oxidation, and human handling.',
    example:
      'Unsealed limestone acquires a silvery mineral patina after a decade of coastal rain.',
    synonym: 'Weathering · Surface finish',
  },
  {
    id: 'cantilever',
    index: '04',
    word: 'Cantilever',
    phonetic: '/ˈkæntɪliːvər/',
    partOfSpeech: 'Noun',
    domain: 'Equilibrium',
    etymology: '17th c. English · projecting bracket',
    definition:
      'A rigid horizontal member anchored at one end only, extending into space without peripheral support.',
    example:
      'The travertine canopy forms a three-meter cantilever above the still water basin.',
    synonym: 'Overhang · Projection',
  },
  {
    id: 'fenestration',
    index: '05',
    word: 'Fenestration',
    phonetic: '/ˌfɛnɪˈstreɪʃən/',
    partOfSpeech: 'Noun',
    domain: 'Elevation',
    etymology: 'Latin fenestra · window',
    definition:
      'The measured proportion, placement, and cadence of window openings across an architectural facade.',
    example:
      'Deep ceramic reveals modulate the fenestration against low northern sunlight.',
    synonym: 'Aperture rhythm · Glazing grid',
  },
  {
    id: 'liminal',
    index: '06',
    word: 'Liminal',
    phonetic: '/ˈlɪmɪnəl/',
    partOfSpeech: 'Adjective',
    domain: 'Spatial Threshold',
    etymology: 'Latin limen · threshold',
    definition:
      'Occupying a transitional passage or boundary zone situated between two distinct spatial conditions.',
    example:
      'The shaded colonnade acts as a liminal pause between street clamor and gallery silence.',
    synonym: 'Transitional · Threshold',
  },
  {
    id: 'monolith',
    index: '07',
    word: 'Monolith',
    phonetic: '/ˈmɒnəlɪθ/',
    partOfSpeech: 'Noun',
    domain: 'Formwork',
    etymology: 'Greek monos + lithos · single stone',
    definition:
      'A continuous structural mass cast or carved so it reads as one indivisible material body.',
    example:
      'Poured in one continuous lift, the tower stands as a board-formed monolith.',
    synonym: 'Unbroken mass · Stele',
  },
  {
    id: 'clerestory',
    index: '08',
    word: 'Clerestory',
    phonetic: '/ˈklɪərstɔːri/',
    partOfSpeech: 'Noun',
    domain: 'Daylighting',
    etymology: 'Middle English · clear story',
    definition:
      'An upper band of windows placed well above eye level to draw even zenithal daylight deep indoors.',
    example:
      'North-facing clerestory scoops wash the plaster wall in glare-free luminance.',
    synonym: 'High light · Monitor',
  },
  {
    id: 'vernacular',
    index: '09',
    word: 'Vernacular',
    phonetic: '/vərˈnækjʊlər/',
    partOfSpeech: 'Adjective',
    domain: 'Regional Craft',
    etymology: 'Latin vernaculus · native',
    definition:
      'Rooted in local materials, regional climate wisdom, and building traditions handed down through practice.',
    example:
      'Dry-stone courtyard walls reinterpret Mediterranean vernacular construction.',
    synonym: 'Indigenous · Regional',
  },
  {
    id: 'palimpsest',
    index: '10',
    word: 'Palimpsest',
    phonetic: '/ˈpælɪmpsɛst/',
    partOfSpeech: 'Noun',
    domain: 'Archive',
    etymology: 'Greek palimpsestos · scraped again',
    definition:
      'A surface, manuscript, or site retaining legible traces of earlier layers beneath its present form.',
    example:
      'Every renovation turns the city block into a tactile palimpsest of stone and timber.',
    synonym: 'Layered trace · Chronicle',
  },
];
