import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Schémas lus par Astro. Les mêmes champs sont déclarés côté CMS dans .pages.yml :
// garder les deux alignés. nullish : un champ vidé dans le CMS peut être enregistré à null.

const text = z.string().nullish();
const cta = z.object({ label: z.string(), href: z.string() });
const link = cta;
// Valeur par défaut qui accepte aussi null (champ vidé dans le CMS).
const orDefault = <T,>(schema: z.ZodType<T>, value: T) => schema.nullish().transform((v) => v ?? value);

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
    navigation: z.object({
      links: z
        .array(
          link.extend({
            // Sous-menu (ex. « Offres ») : ouvert au survol ou au focus.
            children: z.array(z.object({ label: z.string(), href: z.string(), description: text })).nullish(),
          }),
        )
        .default([]),
      cta: link.nullish(),
    }),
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
// `art` : illustration décorative de la section (placement propre à chaque type, masquée sur mobile si besoin).
const heading = { eyebrow: text, title: z.string(), intro: text, art: text };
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
  // Configurateur avec prix : options à cocher, total calculé, sélection jointe au formulaire.
  z.object({
    type: z.literal('configurator'),
    ...heading,
    groups: z
      .array(
        z.object({
          title: z.string(),
          // price vide = « sur devis »
          items: z.array(z.object({ title: z.string(), text: text, price: z.number().nullish() })).default([]),
        }),
      )
      .default([]),
    moreTitle: text,
    moreText: text,
    summaryTitle: z.string(),
    baseLabel: text,
    baseValue: text,
    unit: z.string(),
    mobileUnit: text,
    quoteLabel: orDefault(z.string(), 'sur devis'),
    quoteNote: text,
    button: cta,
    footnote: text,
    resetLabel: z.string(),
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
    // Lus par les lecteurs d'écran uniquement (la flèche fait la liaison à l'écran).
    beforeLabel: orDefault(z.string(), 'Avant'),
    afterPrefix: orDefault(z.string(), 'Après'),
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
  // Bandeau de renvoi vers une autre page (une ligne entre deux filets).
  z.object({
    type: z.literal('banner'),
    text: text,
    link: cta,
  }),
  // Formules mensuelles : socle commun + cartes de prix avec lignes incluses / non incluses.
  z.object({
    type: z.literal('plans'),
    ...heading,
    baseLabel: text,
    baseTitle: text,
    baseItems: z.array(z.string()).default([]),
    includedLabel: orDefault(z.string(), 'Inclus'),
    excludedLabel: orDefault(z.string(), 'Non inclus'),
    plans: z
      .array(
        z.object({
          name: z.string(),
          tagline: text,
          price: z.string(),
          unit: text,
          badge: text,
          highlighted: orDefault(z.boolean(), false),
          features: z
            .array(z.object({ label: z.string(), detail: text, included: orDefault(z.boolean(), true), key: orDefault(z.boolean(), false) }))
            .default([]),
          button: cta.nullish(),
          // Option du formulaire de demande à présélectionner au clic sur le bouton
          choice: text,
        }),
      )
      .default([]),
  }),
  // Questionnaire oui / non : « oui » sort du cadre de l'offre, « non » passe à la question suivante.
  z.object({
    type: z.literal('quiz'),
    ...heading,
    introLabel: text,
    introTitle: z.string(),
    introText: text,
    startLabel: z.string(),
    progressLabel: z.string(),
    yesLabel: z.string(),
    noLabel: z.string(),
    questions: z
      .array(z.object({ text: z.string(), hint: text, exitTitle: z.string(), exitText: text, exitLink: cta.nullish() }))
      .default([]),
    exitLabel: z.string(),
    exitButton: cta,
    resultLabel: z.string(),
    resultTitle: z.string(),
    resultText: text,
    resultPrimary: cta,
    resultSecondary: cta.nullish(),
    resultExtra: text,
    resultExtraLink: cta.nullish(),
    backLabel: z.string(),
    restartLabel: z.string(),
  }),
  // Promesse en onglets : un avantage = un titre, une phrase forte et un petit visuel d'exemple.
  z.object({
    type: z.literal('promise'),
    ...heading,
    tabsLabel: text,
    prevLabel: orDefault(z.string(), 'Précédent'),
    nextLabel: orDefault(z.string(), 'Suivant'),
    items: z
      .array(
        z.object({
          title: z.string(),
          text: text,
          label: text,
          punch: z.string(),
          kind: z.enum(['status', 'mail', 'roadmap', 'report', 'speed']),
          cardTitle: text,
          cardTag: text,
          rows: z
            .array(z.object({ label: z.string(), value: z.string(), extra: text, state: orDefault(z.enum(['ok', 'done', 'now', 'todo', 'none']), 'none') }))
            .default([]),
          metrics: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
          tableTitle: text,
          columns: z.array(z.string()).default([]),
          fromLabel: text,
          from: text,
          subjectLabel: text,
          subject: text,
          body: text,
          attachments: z.array(z.string()).default([]),
          doneTitle: text,
          doneText: text,
          score: text,
          gauge: z.number().nullish(),
          scoreLabel: text,
          scoreHint: text,
          link: cta.nullish(),
          note: text,
        }),
      )
      .default([]),
  }),
  // Deux encadrés côte à côte, puis un exemple (ex. « Modification ou évolution ? »).
  z.object({
    type: z.literal('compare'),
    ...heading,
    items: z.array(z.object({ eyebrow: text, title: z.string(), text: text, noteTitle: text, note: text })).default([]),
    exampleLabel: text,
    example: text,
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
    image: text,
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
