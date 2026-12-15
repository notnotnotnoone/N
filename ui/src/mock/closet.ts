/** Believable fake closet. Real photos arrive in Spike 1; until then each piece is drawn. */

export type Category = 'Tops' | 'Outerwear' | 'Bottoms' | 'Shoes' | 'Extras'
export const CATEGORIES: Category[] = ['Tops', 'Outerwear', 'Bottoms', 'Shoes', 'Extras']

export type GarmentKind =
  | 'tee'
  | 'longsleeve'
  | 'hoodie'
  | 'crew'
  | 'shirt'
  | 'chore'
  | 'bomber'
  | 'overcoat'
  | 'overshirt'
  | 'cargo'
  | 'pleated'
  | 'jeans'
  | 'fatigue'
  | 'skate'
  | 'runner'
  | 'derby'
  | 'beanie'
  | 'cap'

export type Texture = 'fleece' | 'jersey' | 'wool' | 'twill' | 'denim' | 'nylon' | 'cord' | 'canvas' | 'leather'

export interface Spec {
  fit: string
  fabric: string
  color: string
  vibe: string
}

export interface Item {
  id: string
  label: string
  category: Category
  kind: GarmentKind
  texture: Texture
  color: string
  /** Second colour: soles, stripes, buttons. */
  accent?: string
  colorName: string
  spec: Spec
}

export const CLOSET: Item[] = [
  {
    id: 'hoodie-black',
    label: 'Sun-faded black hoodie',
    category: 'Tops',
    kind: 'hoodie',
    texture: 'fleece',
    color: '#35332f',
    colorName: 'Washed black',
    spec: {
      fit: 'Boxy, dropped shoulder, sits at the hip',
      fabric: 'Heavy loopback cotton, stiff, holds its shape',
      color: 'Faded to brown-black, matte',
      vibe: 'Worn in. Cuffs slightly stretched',
    },
  },
  {
    id: 'tee-cream',
    label: 'Heavyweight cream tee',
    category: 'Tops',
    kind: 'tee',
    texture: 'jersey',
    color: '#e6dcc6',
    colorName: 'Warm cream',
    spec: {
      fit: 'Boxy, sleeve ends above the elbow',
      fabric: '300 gsm jersey, opaque',
      color: 'Warm cream, not optic white',
      vibe: 'Quiet basic, collar still tight',
    },
  },
  {
    id: 'crew-oat',
    label: 'Oatmeal lambswool crew',
    category: 'Tops',
    kind: 'crew',
    texture: 'wool',
    color: '#bfae93',
    colorName: 'Oatmeal heather',
    spec: {
      fit: 'Relaxed, slightly long in the arm',
      fabric: 'Lambswool, soft halo, light drape',
      color: 'Oatmeal with darker flecks',
      vibe: 'Calm. Pilling a little at the sides',
    },
  },
  {
    id: 'oxford-blue',
    label: 'Washed blue oxford',
    category: 'Tops',
    kind: 'shirt',
    texture: 'canvas',
    color: '#93a7c0',
    accent: '#e9e3d6',
    colorName: 'Washed sky',
    spec: {
      fit: 'Straight, roomy through the body',
      fabric: 'Oxford cloth, softened by washing',
      color: 'Pale blue, faded at the collar',
      vibe: 'Creases honestly. No starch',
    },
  },
  {
    id: 'hoodie-green',
    label: 'Forest green hoodie',
    category: 'Tops',
    kind: 'hoodie',
    texture: 'fleece',
    color: '#45563f',
    colorName: 'Forest',
    spec: {
      fit: 'Regular, a touch long',
      fabric: 'Mid-weight brushed fleece',
      color: 'Saturated forest green, not olive',
      vibe: 'Louder than you think it is',
    },
  },
  {
    id: 'chore-navy',
    label: 'Navy chore jacket',
    category: 'Outerwear',
    kind: 'chore',
    texture: 'twill',
    color: '#2f3a55',
    accent: '#1d2232',
    colorName: 'Ink navy',
    spec: {
      fit: 'Square, ends just below the belt',
      fabric: 'Cotton drill, breaking in slowly',
      color: 'Ink navy, lighter at the seams',
      vibe: 'Workwear without the costume',
    },
  },
  {
    id: 'coat-charcoal',
    label: 'Charcoal wool overcoat',
    category: 'Outerwear',
    kind: 'overcoat',
    texture: 'wool',
    color: '#45464b',
    accent: '#2a2b30',
    colorName: 'Charcoal',
    spec: {
      fit: 'Long and straight, hem at the knee',
      fabric: 'Melton wool, dense, barely moves',
      color: 'True charcoal, faint flecking',
      vibe: 'The serious one',
    },
  },
  {
    id: 'bomber-olive',
    label: 'Olive nylon bomber',
    category: 'Outerwear',
    kind: 'bomber',
    texture: 'nylon',
    color: '#5c5e43',
    accent: '#3f412f',
    colorName: 'Olive drab',
    spec: {
      fit: 'Short, full in the sleeve',
      fabric: 'Tech nylon, slight sheen, sheds drizzle',
      color: 'Olive drab, greener indoors',
      vibe: 'Sporty. Rustles',
    },
  },
  {
    id: 'cargo-black',
    label: 'Black cargo trousers',
    category: 'Bottoms',
    kind: 'cargo',
    texture: 'canvas',
    color: '#2a2a2a',
    colorName: 'Flat black',
    spec: {
      fit: 'Loose through the leg, gathers at the shoe',
      fabric: 'Ripstop, light, dries fast',
      color: 'Flat black, cooler than the hoodie',
      vibe: 'Too much if the top is busy',
    },
  },
  {
    id: 'pleat-brown',
    label: 'Brown pleated trousers',
    category: 'Bottoms',
    kind: 'pleated',
    texture: 'twill',
    color: '#6a5040',
    colorName: 'Tobacco brown',
    spec: {
      fit: 'High rise, one pleat, tapers gently',
      fabric: 'Wool blend with real drape',
      color: 'Tobacco, warm in daylight',
      vibe: 'Smarter than the rest of you',
    },
  },
  {
    id: 'jeans-wash',
    label: 'Washed straight jeans',
    category: 'Bottoms',
    kind: 'jeans',
    texture: 'denim',
    color: '#5d7391',
    accent: '#c79a63',
    colorName: 'Faded indigo',
    spec: {
      fit: 'Straight, mid rise, one soft break',
      fabric: '13 oz rigid denim, worn soft',
      color: 'Mid indigo, pale at the knees',
      vibe: 'Goes with nearly anything',
    },
  },
  {
    id: 'fatigue-olive',
    label: 'Olive fatigue pants',
    category: 'Bottoms',
    kind: 'fatigue',
    texture: 'twill',
    color: '#6c6b4b',
    colorName: 'Sage olive',
    spec: {
      fit: 'Wide and straight, cuffed once',
      fabric: 'Back sateen, soft, a little shine',
      color: 'Sage olive, yellower than the bomber',
      vibe: 'Easy. Needs a plain top',
    },
  },
  {
    id: 'skate-black',
    label: 'Beat-up black skate shoes',
    category: 'Shoes',
    kind: 'skate',
    texture: 'canvas',
    color: '#2b2a28',
    accent: '#d8cdb8',
    colorName: 'Scuffed black',
    spec: {
      fit: 'Low, flat, slim profile',
      fabric: 'Suede and canvas, cream rubber sole',
      color: 'Black gone grey at the toe',
      vibe: 'Honest. Well past new',
    },
  },
  {
    id: 'runner-white',
    label: 'Chunky white runners',
    category: 'Shoes',
    kind: 'runner',
    texture: 'nylon',
    color: '#e4e3e6',
    accent: '#a9adb8',
    colorName: 'Bright white',
    spec: {
      fit: 'Big sole, wide toe',
      fabric: 'Mesh and moulded foam',
      color: 'Optic white with cool grey panels',
      vibe: 'Very awake',
    },
  },
  {
    id: 'derby-brown',
    label: 'Brown leather derbies',
    category: 'Shoes',
    kind: 'derby',
    texture: 'leather',
    color: '#59392a',
    accent: '#2c1d15',
    colorName: 'Chestnut',
    spec: {
      fit: 'Round toe, modest heel',
      fabric: 'Full-grain leather, creased at the vamp',
      color: 'Chestnut, polishes darker',
      vibe: 'Grown-up without trying',
    },
  },
  {
    id: 'beanie-slate',
    label: 'Slate watch cap',
    category: 'Extras',
    kind: 'beanie',
    texture: 'wool',
    color: '#667189',
    colorName: 'Slate blue',
    spec: {
      fit: 'Short, sits above the ears',
      fabric: 'Ribbed merino',
      color: 'Dusty slate blue',
      vibe: 'Useful in sleet',
    },
  },
]

/** The batch waiting in Intake: not yet in the closet. */
export interface IntakePair {
  item: Item
  /** Seconds between the front and back shots; undefined when there is no back. */
  gap?: number
}

export const INTAKE_BATCH: IntakePair[] = [
  {
    gap: 4,
    item: {
      id: 'trouser-flannel',
      label: 'Grey flannel trousers',
      category: 'Bottoms',
      kind: 'pleated',
      texture: 'wool',
      color: '#8b8a89',
      colorName: 'Mid grey',
      spec: {
        fit: 'Straight, full length, soft break',
        fabric: 'Brushed flannel, drapes heavily',
        color: 'Mid grey, faintly warm',
        vibe: 'Quiet. Wants a coat',
      },
    },
  },
  {
    item: {
      id: 'stripe-ecru',
      label: 'Ecru striped long-sleeve',
      category: 'Tops',
      kind: 'longsleeve',
      texture: 'jersey',
      color: '#e4d9c3',
      accent: '#3f507b',
      colorName: 'Ecru, slate stripe',
      spec: {
        fit: 'Relaxed, ribbed cuffs',
        fabric: 'Dry-hand cotton jersey',
        color: 'Ecru with a slate blue stripe',
        vibe: 'A little coastal. Keep the rest plain',
      },
    },
  },
  {
    gap: 6,
    item: {
      id: 'overshirt-rust',
      label: 'Rust corduroy overshirt',
      category: 'Outerwear',
      kind: 'overshirt',
      texture: 'cord',
      color: '#9a573d',
      accent: '#5d3425',
      colorName: 'Burnt rust',
      spec: {
        fit: 'Boxy, layers over a hoodie',
        fabric: '8-wale corduroy, soft ribs',
        color: 'Burnt rust, glows in low sun',
        vibe: 'The one warm thing you own',
      },
    },
  },
  {
    gap: 3,
    item: {
      id: 'cap-navy',
      label: 'Faded navy cap',
      category: 'Extras',
      kind: 'cap',
      texture: 'twill',
      color: '#3c4a66',
      colorName: 'Faded navy',
      spec: {
        fit: 'Unstructured, curved brim',
        fabric: 'Washed cotton twill',
        color: 'Navy bleached at the crown',
        vibe: 'Bad hair day',
      },
    },
  },
]
