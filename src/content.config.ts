import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Schémas lus par Astro. Les mêmes champs sont déclarés côté CMS dans .pages.yml :
// garder les deux alignés. nullish : un champ vidé dans le CMS peut être enregistré à null.

const text = z.string().nullish();
const cta = z.object({ label: z.string(), href: z.string() });
const link = cta;

const offer = z.object({
  name: z.string(),
  tagline: text,
  priceMin: z.number(),
  priceMax: z.number().nullish(),
  priceUnit: z.string().default('HT'),
  features: z.array(z.string()).default([]),
  highlighted: z.boolean().default(false),
});

// Singletons YAML : un fichier = une collection d'une seule entrée.
const singleton = <T extends z.ZodTypeAny>(file: string, schema: T) =>
  defineCollection({ loader: glob({ pattern: `${file}.yaml`, base: './src/content/settings' }), schema });

const site = singleton(
  'site',
  z.object({
    name: z.string(),
    legalName: text,
    tagline: text,
    description: z.string().default(''),
    phone: text,
    phoneE164: text,
    email: text,
    street: text,
    postalCode: z.string(),
    city: z.string(),
    region: text,
    latitude: text,
    longitude: text,
    areaServed: z.array(z.string()).default([]),
    openingHours: text,
    siret: text,
    formEndpoint: text,
    social: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
    navigation: z.object({ links: z.array(link).default([]), cta: link.nullish() }),
    footer: z.object({
      columns: z.array(z.object({ title: z.string(), links: z.array(link).default([]) })).default([]),
      contactTitle: text,
      formLabel: text,
      formHref: text,
      legalLabel: text,
      legalHref: text,
    }),
  }),
);

const section = { eyebrow: text, title: text, intro: text };

const home = singleton(
  'home',
  z.object({
    seoTitle: text,
    seoDescription: text,
    hero: z.object({ eyebrow: text, title: z.string(), lead: text, image: text, primary: cta, secondary: cta.nullish() }),
    references: z.object({
      title: text,
      items: z.array(z.object({ name: z.string(), logo: text })).default([]),
    }),
    needs: z.object({
      eyebrow: text,
      title: text,
      image: text,
      items: z
        .array(
          z.object({
            title: z.string(),
            text: z.string(),
            tags: z.array(z.string()).default([]),
            linkLabel: text,
            href: z.string(),
          }),
        )
        .default([]),
    }),
    expertise: z.object({
      ...section,
      poles: z
        .array(z.object({ name: z.string(), title: z.string(), text: z.string(), image: text, alt: text }))
        .default([]),
    }),
    realisations: z.object({
      ...section,
      linkLabel: text,
      href: text,
      items: z
        .array(z.object({ category: text, title: z.string(), tag: text, image: text, alt: text }))
        .default([]),
    }),
    contact: z.object({
      eyebrow: text,
      title: z.string(),
      text: text,
      points: z.array(z.string()).default([]),
      image: text,
      button: cta,
    }),
  }),
);

const offers = singleton(
  'offers',
  z.object({
    disclaimer: text,
    packsTitle: text,
    packsIntro: text,
    packs: z.array(offer).default([]),
    subscriptionsTitle: text,
    subscriptionsIntro: text,
    subscriptions: z.array(offer).default([]),
  }),
);

const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: text,
    publishedDate: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: text,
  }),
});

export const collections = { site, home, offers, posts, pages };
