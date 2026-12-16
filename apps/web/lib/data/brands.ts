import { Brand } from "../types"

export const BRANDS: Brand[] = [
  {
    id: "snitch",
    name: "SNITCH",
    tagline: "Sharp menswear, party shirts & street tailoring.",
    origin: "Demo Brand",
    description:
      "Fast-forward menswear staples featuring statement camp collars, structured overshirts, and clean denim.",
    aesthetic: "Bold Streetwear",
    heroImage:
      "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=85",
    featuredCount: 8,
  },
  {
    id: "northline",
    name: "NORTHLINE",
    tagline: "Structured essentials built for daily movement.",
    origin: "Demo Brand",
    description:
      "Clean architectural silhouettes in heavyweight organic cotton, crisp poplin, and brushed twill.",
    aesthetic: "Modern Utility",
    heroImage:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",
    featuredCount: 12,
  },
  {
    id: "farak",
    name: "FARAK",
    tagline: "Contemporary Indian craft meets relaxed tailoring.",
    origin: "Demo Brand",
    description:
      "Handloom-inspired textures, garment-dyed khadi cottons, and effortless resort silhouettes.",
    aesthetic: "Craft Contemporary",
    heroImage:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85",
    featuredCount: 10,
  },
  {
    id: "bonkers-corner",
    name: "BONKERS CORNER",
    tagline: "Oversized graphic tees, cargos & drop-shoulder fits.",
    origin: "Demo Brand",
    description:
      "Youth-driven streetwear silhouettes in heavyweight 240 GSM jersey and washed utility denim.",
    aesthetic: "Urban Drop",
    heroImage:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=85",
    featuredCount: 8,
  },
  {
    id: "powerlook",
    name: "POWERLOOK",
    tagline: "Everyday shirting, checks, and smart-casual layers.",
    origin: "Demo Brand",
    description:
      "Versatile casual shirts, chinos, and weekend jackets built for effortless daily styling.",
    aesthetic: "Smart Casual",
    heroImage:
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=85",
    featuredCount: 8,
  },
  {
    id: "studio-08",
    name: "STUDIO 08",
    tagline: "Refined womenswear, slip dresses & co-ord sets.",
    origin: "Demo Brand",
    description:
      "Fluid drape, breathable linen blends, and understated tailoring for day-to-evening dressing.",
    aesthetic: "Modern Chic",
    heroImage:
      "https://images.unsplash.com/photo-1483985988635-f763736571b4?auto=format&fit=crop&w=900&q=85",
    featuredCount: 12,
  },
  {
    id: "form-thread",
    name: "FORM & THREAD",
    tagline: "Precision knitwear, denim, and wardrobe foundations.",
    origin: "Demo Brand",
    description:
      "Selvedge-inspired denim, combed cotton jersey, and tonal layering pieces designed to outlast trends.",
    aesthetic: "Tailored Basics",
    heroImage:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85",
    featuredCount: 10,
  },
]

export const BRAND_MAP = Object.fromEntries(BRANDS.map((b) => [b.id, b]))
