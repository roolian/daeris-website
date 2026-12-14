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
      location: text,
      showPhone: z.boolean().nullish(),
      formLabel: text,
      formHref: text,
      legalLabel: text,
      legalHref: text,
    }),
    breadcrumbHome: z.string().default('Accueil'),
    form: z.object({
      nameLabel: z.string(),
      companyLabel: z.string(),
      emailLabel: z.string(),
      phoneLabel: z.string(),
      privacy: text,
      privacyLinkLabel: text,
      pending: text,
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

// Pages de service (/visibilite-google, /suivi-maintenance…) : un haut de page puis une liste
// de sections typées. Côté CMS : champ « block » de .pages.yml, discriminé par `type`.
const heading = { eyebrow: text, title: z.string(), intro: text };
const item = z.object({ title: z.string(), text: text });

const formSchema = z.object({
  choices: z
    .array(
      z.object({
        name: z.string(),
        label: z.string(),
        options: z.array(z.object({ label: z.string(), note: text })).default([]),
      }),
    )
    .default([]),
  fields: z
    .array(
      z.object({
        name: z.string(),
        label: z.string(),
        kind: z.enum(['text', 'textarea', 'url']).default('text'),
        placeholder: text,
      }),
    )
    .default([]),
  attach: z.enum(['none', 'configurator', 'calculator']).default('none'),
  attachLabel: text,
  button: z.string().default('Envoyer ma demande'),
});

const sectionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('cells'),
    ...heading,
    items: z.array(z.object({ title: z.string(), text: text, icon: text })).default([]),
  }),
  z.object({
    type: z.literal('cards'),
    ...heading,
    badge: text,
    items: z
      .array(
        z.object({
          eyebrow: text,
          title: z.string(),
          text: text,
          bullets: z.array(z.string()).default([]),
          tags: z.array(z.string()).default([]),
        }),
      )
      .default([]),
    highlightsLabel: text,
    highlights: z.array(z.string()).default([]),
    price: text,
    priceNote: text,
    button: cta.nullish(),
    note: text,
  }),
  z.object({
    type: z.literal('steps'),
    ...heading,
    facts: z.array(z.object({ label: z.string(), value: z.string(), unit: text, text: text, note: text })).default([]),
    steps: z.array(item).default([]),
  }),
  z.object({
    type: z.literal('configurator'),
    ...heading,
    baseTitle: z.string(),
    baseHint: text,
    base: z.array(item).default([]),
    modulesTitle: z.string(),
    modulesHint: text,
    modules: z.array(z.object({ title: z.string(), text: text, special: z.boolean().default(false) })).default([]),
    summaryTitle: z.string(),
    includedLabel: z.string(),
    noneLabel: z.string(),
    countLabel: z.string(),
    resetLabel: z.string(),
    specialLabel: text,
    specialNote: text,
    specialLink: cta.nullish(),
    button: cta,
    footnote: text,
    after: text,
    afterLink: cta.nullish(),
  }),
  z.object({
    type: z.literal('calculator'),
    ...heading,
    hoursLabel: z.string(),
    peopleLabel: z.string(),
    personUnit: z.string(),
    peopleUnit: z.string(),
    rateLabel: z.string(),
    rateHint: text,
    resultLabel: z.string(),
    perYear: z.string(),
    daysText: z.string(),
    disclaimer: text,
    explanations: z.array(item).default([]),
    button: cta.nullish(),
  }),
  z.object({
    type: z.literal('report'),
    ...heading,
    bullets: z.array(z.string()).default([]),
    exampleTitle: text,
    exampleNote: text,
    metrics: z.array(z.object({ label: z.string(), value: z.string(), trend: text })).default([]),
    positionsTitle: text,
    positions: z.array(z.object({ query: z.string(), rank: z.string(), trend: text })).default([]),
    columns: z.array(z.object({ title: z.string(), items: z.array(z.string()).default([]) })).default([]),
  }),
  z.object({
    type: z.literal('beforeAfter'),
    ...heading,
    image: text,
    alt: text,
    beforeLabel: z.string().default('Avant'),
    items: z.array(z.object({ before: z.string(), afterLabel: z.string(), after: z.string() })).default([]),
  }),
  z.object({
    type: z.literal('cases'),
    ...heading,
    beforeLabel: text,
    afterLabel: text,
    items: z
      .array(
        z.object({
          title: z.string(),
          meta: text,
          text: text,
          before: text,
          after: text,
          tags: z.array(z.string()).default([]),
          image: text,
          alt: text,
        }),
      )
      .default([]),
    link: cta.nullish(),
  }),
  z.object({
    type: z.literal('techs'),
    ...heading,
    groups: z.array(z.object({ title: z.string(), tags: z.array(z.string()).default([]) })).default([]),
  }),
  z.object({
    type: z.literal('logos'),
    ...heading,
    items: z.array(z.object({ name: z.string(), logo: text })).default([]),
  }),
  z.object({
    type: z.literal('faq'),
    ...heading,
    items: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
  }),
  z.object({
    type: z.literal('contact'),
    ...heading,
    points: z.array(z.string()).default([]),
    form: formSchema,
  }),
]);

const services = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    seoTitle: text,
    seoDescription: text,
    hero: z.object({
      eyebrow: text,
      title: z.string(),
      lead: text,
      image: text,
      primary: cta.nullish(),
      secondary: cta.nullish(),
    }),
    sections: z.array(sectionSchema).default([]),
  }),
});

// Page Contact (/contact) : haut de page et formulaire générique.
const contact = singleton(
  'contact',
  z.object({
    seoTitle: text,
    seoDescription: text,
    eyebrow: text,
    title: z.string(),
    lead: text,
    location: text,
    form: formSchema,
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

export const collections = { site, home, offers, contact, services, posts, pages };
