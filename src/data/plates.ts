export interface PlateSpec {
  id: string;
  number: string;
  chapter: string;
  title: string;
  subtitle: string;
  location: string;
  year: string;
  architect: string;
  material: string;
  dimensions: string;
  imageUrl?: string;
  diagramType?: 'proportion' | 'section' | 'colophon-grid';
  lead: string;
  versoHeading: string;
  versoNotes: string;
  versoQuote: string;
  versoSpecs: Array<{ label: string; value: string }>;
}

export const MONOGRAPH_PLATES: PlateSpec[] = [
  {
    id: 'timber-joinery',
    number: '01',
    chapter: 'Timber',
    title: 'Interlocking Cedar Frame',
    subtitle: 'Friction-fit post-and-beam assembly without metal fasteners',
    location: 'Kyoto, Japan',
    year: '1974',
    architect: 'K. Takahashi Workshop',
    material: 'Kiln-dried Yoshino Cedar',
    dimensions: '420 × 310 × 280 cm',
    imageUrl: '/src/assets/images/plate_timber_joinery_1795844115962.jpg',
    lead: 'Hand-scribed mortise and wedged tenons allow seasonal movement while carrying clear roof spans.',
    versoHeading: 'Structural Joinery & Grain Orientation',
    versoNotes:
      'Heartwood columns orient north-facing growth rings inward to limit radial checking across seasonal humidity cycles. Dry dovetail keys swell slightly to lock the frame.',
    versoQuote:
      'A joint that can be dismantled without splitting the beam remembers the hand of the carpenter.',
    versoSpecs: [
      { label: 'Timber Species', value: 'Cryptomeria japonica' },
      { label: 'Joint Tolerance', value: '0.35 mm hand-planed' },
      { label: 'Moisture Content', value: '12.4% equilibrium' },
      { label: 'Span Ratio', value: '1 : 14.5 clear bay' },
    ],
  },
  {
    id: 'concrete-stair',
    number: '02',
    chapter: 'Concrete',
    title: 'Helical Board-Formed Gallery',
    subtitle: 'Monolithic cast concrete imprinted with rough-sawn pine formwork',
    location: 'Basel, Switzerland',
    year: '1968',
    architect: 'atelier V. Keller',
    material: 'Pozzolanic Concrete',
    dimensions: '1,180 × 840 × 620 cm',
    imageUrl: '/src/assets/images/plate_concrete_brutalism_1795844116078.jpg',
    lead: 'Raking clerestory daylight reveals every pine plank seam of the mold in the permanent stone skin.',
    versoHeading: 'Formwork Sequence & Cantilever Equilibrium',
    versoNotes:
      'Poured in one continuous fourteen-hour lift to avoid cold joints along the soffit. Unplaned fir planks drew water from the slurry, leaving a matte mineral relief.',
    versoQuote:
      'Shadow is the true finish of raw concrete; without oblique light the mass remains silent.',
    versoSpecs: [
      { label: 'Formwork Timber', value: 'Rough-sawn 120 mm pine' },
      { label: 'Aggregate', value: 'Crushed Rhine river gravel' },
      { label: 'Lift Height', value: '1,400 mm per tie row' },
      { label: 'Surface Finish', value: 'Unsealed architectural raw' },
    ],
  },
  {
    id: 'harmonic-grid',
    number: '03',
    chapter: 'Proportion',
    title: 'Modulor Bay Cadence',
    subtitle: 'Geometric elevation study across three structural intervals',
    location: 'Zurich Archive',
    year: '1971',
    architect: 'E. Vogt Studio',
    material: 'Ink on Cotton Rag',
    dimensions: '297 × 420 mm Folio',
    diagramType: 'proportion',
    lead: 'Primary columns align to a 1 : √2 harmonic progression, regulating window mullions, lintel depths, and floor plinths.',
    versoHeading: 'Proportional Ratios & Elevation Rules',
    versoNotes:
      'By anchoring the datum at eye level (1,580 mm) and subdividing upward in diminishing ratios, tall gallery rooms preserve human intimacy without lowering ceiling height.',
    versoQuote:
      'Order is never an ornament applied after construction; it is the silent grammar of span and weight.',
    versoSpecs: [
      { label: 'Base Module', value: '900 mm structural grid' },
      { label: 'Primary Ratio', value: '1 : 1.414 (DIN A)' },
      { label: 'Datum Height', value: '1,580 mm eye horizon' },
      { label: 'Drawing Scale', value: '1 : 50 archival ink' },
    ],
  },
  {
    id: 'travertine-pavilion',
    number: '04',
    chapter: 'Stone',
    title: 'Honed Limestone Courtyard',
    subtitle: 'Still reflecting basin paired with thin-flange blackened steel columns',
    location: 'Palma, Spain',
    year: '2019',
    architect: 'Estudio Marés',
    material: 'Unfilled Roman Travertine',
    dimensions: '1,800 × 1,240 × 340 cm',
    imageUrl: '/src/assets/images/plate_travertine_courtyard_1795844116377.jpg',
    lead: 'A shallow water film doubles sky luminance beneath the stone canopy while cooling prevailing breezes.',
    versoHeading: 'Water Plane & Thermal Mass Behavior',
    versoNotes:
      'Blocks are cut along the natural bedding plane so fossilized pores lie horizontal. Unsealed stone darkens with morning dew and dries to pale bone by noon.',
    versoQuote:
      'Water turns the stone roof into weightless light by reflecting the overcast sky upward.',
    versoSpecs: [
      { label: 'Stone Cut', value: 'Vein-cut honed limestone' },
      { label: 'Basin Depth', value: '45 mm black slate liner' },
      { label: 'Column Profile', value: '140 × 140 mm cruciform' },
      { label: 'Canopy Overhang', value: '3,200 mm cantilevered' },
    ],
  },
  {
    id: 'zenith-section',
    number: '05',
    chapter: 'Section',
    title: 'North-Light Sawtooth Section',
    subtitle: 'Baffled ceiling profile eliminating direct solar glare on exhibits',
    location: 'Humlebæk, Denmark',
    year: '1982',
    architect: 'Nordic Civic Works',
    material: 'Plaster & Laminated Fir',
    dimensions: '640 cm bay depth',
    diagramType: 'section',
    lead: 'Curved plaster scoops bounce northern sky luminance across walls at 420 lux without UV glare.',
    versoHeading: 'Daylight Diffusion & Baffle Geometry',
    versoNotes:
      'Each reflector rib sits 18° off vertical to block summer noon rays while admitting low winter sun. Supply plenums tuck neatly behind the acoustic shadow gap.',
    versoQuote:
      'Museum light should change with the passing cloud, reminding the visitor of time outside.',
    versoSpecs: [
      { label: 'Reflectance', value: '86% matte lime plaster' },
      { label: 'Baffle Angle', value: '18° solar cutoff' },
      { label: 'Target Illuminance', value: '380–450 lux diffused' },
      { label: 'Roof Pitch', value: '32° north orientation' },
    ],
  },
  {
    id: 'glass-atrium',
    number: '06',
    chapter: 'Light',
    title: 'Fluted Glass Sky-Hall',
    subtitle: 'Translucent reeded glazing suspended inside a welded steel truss',
    location: 'Antwerp, Belgium',
    year: '2022',
    architect: 'Van Der Berg & Partners',
    material: 'Low-Iron Reeded Glass',
    dimensions: '3,400 × 920 × 1,150 cm',
    imageUrl: '/src/assets/images/plate_glass_atrium_1795844116674.jpg',
    lead: 'Vertical glass flutes scatter sharp sunlight into luminous haze, softening shadows along upper walks.',
    versoHeading: 'Glazing Flutes & Steel Truss Tolerance',
    versoNotes:
      'Low-iron annealed glass avoids green tint distortion so concrete walls retain neutral warmth. Structural glazing recesses cleanly behind matte steel flanges.',
    versoQuote:
      'When structure repeats with quiet precision, the eye reads the daylight instead of the steel.',
    versoSpecs: [
      { label: 'Glazing Type', value: '12 mm low-iron fluted' },
      { label: 'Light Transmission', value: '74% diffused visible' },
      { label: 'Mullion Spacing', value: '1,200 mm on center' },
      { label: 'Steel Coating', value: 'Micaceous iron oxide' },
    ],
  },
  {
    id: 'ceramic-facade',
    number: '07',
    chapter: 'Envelope',
    title: 'Fluted Stoneware Rainscreen',
    subtitle: 'Extruded matte clay profiles calibrated for afternoon shadow relief',
    location: 'Oslo, Norway',
    year: '2024',
    architect: 'Fjord Material Lab',
    material: 'High-Fired Slate Clay',
    dimensions: '180 × 900 mm per tile',
    imageUrl: '/src/assets/images/plate_ceramic_facade_1795844118940.jpg',
    lead: 'As solar azimuth shifts west, vertical ceramic ridges turn a flat facade into a rhythmic gradient.',
    versoHeading: 'Extrusion Profile & Rainscreen Ventilation',
    versoNotes:
      'Fired at 1,240°C for under 1.2% water absorption and frost resilience. Open vertical shadow joints shed rain rapidly while venting the mineral wool cavity.',
    versoQuote:
      'A facade made from fired earth asks the sun to draw its ornament anew every hour.',
    versoSpecs: [
      { label: 'Firing Temp', value: '1,240°C reduction kiln' },
      { label: 'Porosity', value: '< 1.2% frost-proof' },
      { label: 'Flute Pitch', value: '45 mm sinusoidal' },
      { label: 'Cavity Depth', value: '38 mm ventilated gap' },
    ],
  },
  {
    id: 'index-colophon',
    number: '08',
    chapter: 'Colophon',
    title: 'Archive Typographic Index',
    subtitle: 'Binding specification, paper grain direction, and folio ledger',
    location: 'Edition IV',
    year: '2026',
    architect: 'Folia Press',
    material: '320 gsm Cotton Rag',
    dimensions: '540 × 340 mm Open',
    diagramType: 'colophon-grid',
    lead: 'Top-hinged plates turn around one stationary spine axis, keeping horizon alignment crisp across spreads.',
    versoHeading: 'Folio Binding & Archival Specification',
    versoNotes:
      'Printed on acid-free cotton rag with grain parallel to the top hinge so each leaf lifts cleanly from its bottom edge and settles without curl or lateral twist.',
    versoQuote:
      'A well-bound leaf offers just enough resistance to honor the act of turning.',
    versoSpecs: [
      { label: 'Paper Stock', value: '320 gsm mould-made cotton' },
      { label: 'Grain Axis', value: 'Parallel to top spine' },
      { label: 'Binding Method', value: 'Flush linen lay-flat hinge' },
      { label: 'Edition Run', value: 'Plates 01 — 08 Complete' },
    ],
  },
];
