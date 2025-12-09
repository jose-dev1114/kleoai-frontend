import { GalleryItem } from "../types/gallery";

// List of creative emojis for style schemas
const STYLE_EMOJIS = [
  "🎨", "🖌️", "🎭", "🌈", "✨", "🎪", "🎯", "🎲", "🎸", "🎺",
  "🎻", "🎤", "🎧", "🎬", "📸", "🖼️", "🌟", "💫", "🔥", "⚡",
  "🌺", "🌸", "🌼", "🌻", "🌷", "🌹", "🦋", "🐝", "🌙", "☀️",
  "🎃", "🎄", "🎁", "🎈", "🎉", "🎊", "🏆", "🥇", "💎", "👑",
  "🚀", "🌍", "🌊", "🏔️", "🌋", "🔮", "💝", "🎀", "🌠", "🎆"
];

// Generate a random emoji for style schemas
export const getRandomStyleEmoji = (): string => {
  const randomIndex = Math.floor(Math.random() * STYLE_EMOJIS.length);
  return STYLE_EMOJIS[randomIndex];
};

// Generate 100 sample items
export const generateSampleItems = (): GalleryItem[] => {
  const sampleTitles = [
    "Summer Collection", "Urban Landscapes", "Minimalist Design", 
    "Vibrant Patterns", "Abstract Art", "Product Photography",
    "Architectural Wonders", "Vintage Photography", "Brand Redesign",
    "Holiday Special", "Corporate Identity", "Seasonal Campaign",
    "Website Mockup", "Social Media Pack", "Newsletter Design",
    "Event Promotion", "App Interface", "Branding Kit",
    "Digital Marketing", "E-commerce Assets", "Landing Page",
    "Promotional Video", "Banner Ads", "Logo Collection",
    "Infographics Set"
  ];
  
  const items: GalleryItem[] = [];
  
  for (let i = 1; i <= 100; i++) {
    const titleIndex = (i - 1) % sampleTitles.length;
    let title = sampleTitles[titleIndex];
    
    // Add some variation to repeated titles
    if (i > sampleTitles.length) {
      const variation = Math.floor((i - 1) / sampleTitles.length) + 1;
      title += ` - Volume ${variation}`;
    }
    
    items.push({ id: i.toString(), name: title });
  }
  
  return items;
};
