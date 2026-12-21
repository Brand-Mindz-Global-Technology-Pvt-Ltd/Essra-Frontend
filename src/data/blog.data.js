import { home } from '@/data/home.data';
import ragiImage from '@/assets/home/images/ingredients/ragi.jpg';
import millingImage from '@/assets/home/artisanal_stone_grinding_and_milling_process_fine_textured_vibrant_natural 1.webp';
import mealImage from '@/assets/home/images/hero/hero-meal.jpg';

const crispyDosaContent = {
  author: 'ESSRA Editorial Team',
  authorDescription:
    'Sharing traditional food wisdom, authentic South Indian flavours and everyday cooking inspiration.',
  publishedAt: '2026-10-12',
  publishedLabel: 'Oct 12, 2026',
  readingMinutes: 6,
  faq: [
    { question: 'What makes traditional dosa crispy?', answer: 'The balance of parboiled rice to urad dal, a pinch of fenugreek seeds for golden browning, proper fermentation, and pouring the batter onto a moderately hot, well-seasoned iron tawa all work together to create a crisp exterior.' },
    { question: 'Why is fermentation important for dosa batter?', answer: 'Natural fermentation aerates the batter for a light, lacy texture, develops its signature gentle tang, and improves nutrient bioavailability by breaking down complex starches and phytic acid.' },
    { question: 'How should dosa batter be stored?', answer: 'Once fermented, transfer the batter into a clean, airtight glass or stainless-steel container and refrigerate at 4°C. It stays fresh for 3 to 4 days; always stir gently and let your portion sit at room temperature for 15 minutes before cooking.' },
    { question: 'Can ready-to-cook dosa mixes be used for everyday meals?', answer: 'Yes. When crafted from whole stone-milled grains and lentils without artificial preservatives, ready-to-cook dosa mixes offer a wholesome, time-saving option for daily breakfasts and light dinners.' },
    { question: 'What is the best way to prepare dosa?', answer: 'Heat a cast-iron or heavy-bottomed pan over medium flame, wipe lightly with oil, pour a ladle of batter in the centre, and swirl outward in a thin spiral. Cook with a drizzle of ghee until golden and serve immediately with sambar and coconut chutney.' },
  ],
  references: [
    { label: 'Journal of Ethnic Foods — Vegetarian ethnic foods of South India: review on the influence of traditional knowledge', url: 'https://doi.org/10.1186/s42779-022-00156-1' },
    { label: 'National Institute of Nutrition (ICMR–NIN) — Nutritive Value of Indian Foods', url: 'https://www.nin.res.in/popular.html' },
    { label: 'FSSAI — Cereals and Cereal Products Standards', url: 'https://fssai.gov.in/upload/uploadfiles/files/Chapter%202_4_Cereals_and_Cereal_products.pdf' },
  ],
  closing: {
    tipsHeading: 'Tips for Preparing a Perfect Crispy Dosa',
    tips: [
      { title: 'Check pan temperature before pouring', text: 'Sprinkle a few drops of water onto the tawa; when they sizzle & evaporate cleanly, wipe with a damp cloth to bring the surface to a steady medium heat.' },
      { title: 'Keep the batter pourable never watery', text: 'Aim for a ribbon-like consistency that spreads smoothly in concentric circles without tearing.' },
      { title: 'Use unrefined oil or pure ghee', text: 'A light drizzle along the edges and centre after the top dries help achieve an even, nutty crunch.' },
      { title: 'Resist flipping too early', text: 'Let the underside turn a rich amber-gold before gently lifting the edges with a flat spatula.' },
    ],
    modernHeading: 'Bringing Traditional Flavours to',
    modernHighlight: 'Modern Kitchens',
    modernText:
      'In today’s fast-paced mornings—especially in cooler climates where overnight fermentation can be unpredictable—honest ready-to-cook blends bridge heritage and convenience. At ESSRA, our stone-milled Dosa, Ragi, and Millet varieties are crafted from whole, sun-dried South Indian grains without preservatives or artificial leaveners, so you can enjoy crisp, nourishing dosas in minutes.',
    finalHeading: 'Final Thoughts',
    finalText:
      'Preserving traditional South Indian flavours does not mean spending hours in the kitchen every single day. Whether you ferment heirloom batter on a quiet Sunday or whisk together a stone-milled ESSRA mix on a Tuesday morning, the heart of the meal remains the same: pure ingredients, patient craft, and warmth shared around the table.',
  },
  preparation: {
    heading: 'How Traditional Dosa Batter Is Prepared',
    introduction:
      'In traditional kitchens, each stage of preparation is unhurried so the batter develops both structure and balanced :',
    steps: [
      { title: 'Selecting quality ingredients', text: 'Choose aged parboiled idli rice alongside whole, unpolished white urad dal and a small pinch of fenugreek (methi) seeds for golden caramelisation.' },
      { title: 'Washing and soaking', text: 'Rinse both grains thoroughly in cool water until clear, then soak separately for 4 to 6 hours so each grain hydrates evenly.' },
      { title: 'Grinding the ingredients', text: 'Grind the urad dal with chilled water until fluffy and cloud-like, then grind the rice to a fine, slightly textured paste before folding both together with sea salt.' },
      { title: 'Allowing the batter to ferment', text: 'Cover loosely in a warm spot for 8 to 12 hours until the batter rises noticeably and shows fine surface bubbles.' },
      { title: 'Preparing the dosa', text: 'Gently ladle the fermented batter onto a seasoned cast-iron tawa, swirl outward in a thin spiral, drizzle with ghee or sesame oil, and roast until crisp.' },
    ],
  },
  comparison: {
    heading: 'Traditional Batter vs Ready-to-Cook Dosa Mix',
    introduction:
      'Whether you soak and grind from scratch on weekends or reach for a wholesome dry mix on busy weekday mornings, here is how the two approaches compare:',
    columns: ['Feature', 'Traditional Dosa Batter', 'Ready-to-Cook Dosa Mix'],
    rows: [
      ['Preparation Time', '14–18 hours (soaking, grinding & resting)', '10–15 minutes (mix with water & rest)'],
      ['Flavour Profile', 'Deeply tangy, classic fermented aroma', 'Balanced, authentic grain & lentil warmth'],
      ['Texture & Crispness', 'Lacy, airy, crisp edges with soft centre', 'Evenly crisp, golden finish every pour'],
      ['Climate Dependency', 'Sensitive to cooler temperatures', 'Consistent results in every season'],
      ['Shelf Life & Storage', '3–4 days refrigerated', 'Up to 9 months in a cool, dry pantry'],
    ],
  },
  introduction:
    'Few dishes capture the warmth of a South Indian morning quite like a freshly roasted dosa. Beneath its golden, paper-thin crust lies a quiet culinary science that households have trusted for generations: slow, natural fermentation. Long before modern trends and instant leavening agents, home cooks relied on patience, ambient warmth, and clean grains to coax out a batter that is light, crisp, and unmistakably aromatic.',
  summary:
    'Understanding why fermentation matters—and how simple proportions of rice and lentils behave on a hot iron tawa—transforms everyday dosa-making from guesswork into a reliable ritual.',
  sections: [
    {
      id: 'traditional-dosa-fermentation',
      heading: 'What Is Traditional',
      headingContinuation: 'Dosa',
      highlight: 'Fermentation?',
      paragraphs: [
        'Traditional dosa fermentation is a natural lactic-acid and wild-yeast process initiated when soaked parboiled rice and skinned black gram (urad dal) are stone-ground into a smooth batter and left to rest overnight. As naturally occurring microflora on the grain husks feed on complex starches, they release gentle carbon dioxide pockets and organic acids.',
        'This slow resting period achieves two things simultaneously: it creates the delicate, airy honeycomb structure that turns lacy and crisp on contact with a hot griddle, and it breaks down phytic acid so the nutrients in rice and lentils become easier to digest.',
      ],
    },
  ],
};

const pantryContent = {
  author: 'ESSRA Editorial Team', authorDescription: 'Practical ideas for stocking and using everyday South Indian pantry staples.', readingMinutes: 4,
  introduction: 'A useful pantry makes everyday cooking easier. A small collection of grains, pulses, flour and seasoning can support many familiar meals without turning the cupboard into a store room.',
  summary: 'Start with ingredients your household already enjoys, then choose pack sizes that fit how often you cook.',
  sections: [{ id: 'choose-pantry-staples', heading: 'Choose Staples You', headingContinuation: 'Use Often', highlight: '', paragraphs: ['Keep everyday ingredients such as rice, lentils and cooking flour easy to see and reach. Add regional staples that suit the meals you regularly prepare.', 'Check pack sizes and use older stock first. Clear labels and airtight containers make it easier to keep track of what is available.'] }, { id: 'keep-pantry-fresh', heading: 'Store Food Simply', headingContinuation: '', highlight: '', paragraphs: ['Store dry ingredients in clean, dry, closed containers away from heat and moisture. Follow the storage directions on each product pack.'] }],
  preparation: null, comparison: null, closing: null, faqHeading: 'Pantry Questions', faq: [], referencesHeading: 'Sources', references: [],
};
const breakfastContent = crispyDosaContent;
const recipeContent = {
  author: 'ESSRA Editorial Team', authorDescription: 'Simple cooking inspiration for busy mornings and shared tables.', readingMinutes: 4,
  introduction: 'A nourishing breakfast can be straightforward. Plan around a grain or pulse you enjoy, add a freshly prepared accompaniment, and choose a cooking method that fits the time you have.',
  summary: 'A little preparation the night before can make a calmer start to the day.',
  sections: [{ id: 'make-breakfast-easier', heading: 'Make Breakfast', headingContinuation: 'Easier to Plan', highlight: '', paragraphs: ['Choose one or two breakfast ideas for the week and keep the ingredients together. If a recipe needs soaking or resting, note that step in advance.', 'Cook only the quantity you need and serve it with accompaniments that suit your family. Adjust spice and texture to personal preference.'] }, { id: 'use-familiar-flavours', heading: 'Build on Familiar', headingContinuation: 'Flavours', highlight: '', paragraphs: ['Traditional ingredients can be used in flexible ways. Pair a grain-based dish with vegetables, chutney or another accompaniment to make a meal that feels complete.'] }],
  preparation: null, comparison: null, closing: null, faqHeading: 'Breakfast Questions', faq: [], referencesHeading: 'Sources', references: [],
};

// Each local fallback has its own heading and article body. Published database
// articles remain independently authored in the admin Blog module.
const fallbackBySlug = {
  pantry: { heading: 'Build a Better Pantry', highlight: 'for Everyday Cooking', content: pantryContent },
  breakfast: { heading: 'The Art of', highlight: 'Crispy Dosa.', content: breakfastContent },
  recipes: { heading: 'Wholesome Breakfasts', highlight: 'Made Simple', content: recipeContent },
};
const existingArticles = home.journal.items.map((article) => ({
  ...article,
  ...fallbackBySlug[article.slug],
  heroAlt: article.imageAlt,
}));

const relatedStories = [
  {
    slug: 'traditional-goodness-of-ragi',
    title: 'Rediscovering the Traditional Goodness of Ragi',
    description: 'Rich in natural calcium and dietary fibre, sun-dried finger millet brings earthy nourishment to everyday meals.',
    image: ragiImage,
    imageAlt: 'Ragi grains and flour',
    publishedAt: '2026-10-01',
    publishedLabel: 'Oct 01, 2026',
  },
  {
    slug: 'story-behind-stone-milled-spices',
    title: 'The Story Behind Stone-Milled Spices',
    description: 'Low-heat stone milling preserves essential volatile oils and deep natural aroma that high-speed processing can diminish.',
    image: millingImage,
    imageAlt: 'Traditional stone grinding of natural ingredients',
    publishedAt: '2026-09-28',
    publishedLabel: 'Sep 28, 2026',
  },
  {
    slug: 'south-indian-flavours-everyday-meals',
    title: 'Bringing Authentic South Indian Flavours to Everyday Meals',
    description: 'Quick, wholesome breakfast and one-pot dinner ideas crafted from honest pantry essentials.',
    image: mealImage,
    imageAlt: 'Traditional Indian meal with wholesome accompaniments',
    publishedAt: '2026-11-04',
    publishedLabel: 'Nov 04, 2026',
  },
].map((story) => ({
  ...story,
  heading: story.title,
  highlight: '',
  heroAlt: story.imageAlt,
  relatedStory: true,
  content: {
    author: crispyDosaContent.author,
    authorDescription: crispyDosaContent.authorDescription,
    publishedAt: story.publishedAt,
    publishedLabel: story.publishedLabel,
    introduction: story.description,
    sections: [],
  },
}));

export const blogArticles = [...existingArticles, ...relatedStories];
