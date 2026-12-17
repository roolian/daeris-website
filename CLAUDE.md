# daeris.fr — starter « Site + Visibilité locale » (variante Pages CMS)

Site vitrine de Daeris (Brive-la-Gaillarde) **et** base du starter réutilisé pour les sites clients
(commerçants, restaurateurs, artisans, TPE). Contexte et offre : voir `BRIEF.md`.

## Stack
- Astro 7 (sortie statique), TypeScript strict
- Tailwind CSS 4 via `@tailwindcss/vite` — tokens dans `src/styles/global.css` (`@theme`)
- Pages CMS pour l'édition : back-office en ligne, hors du site, partagé entre tous les clients. Schéma dans `.pages.yml`
- Markdown (`.md`) pour les contenus riches (blog, pages simples)
- Site 100 % statique : aucun code CMS, aucun adapter, aucun JS framework

## Commandes
- `npm run dev` (ou `npx astro dev --background`, puis `astro dev stop|status|logs`)
- `npm run build` — doit passer sans erreur avant tout commit
- `npx wrangler deploy --dry-run` (après un build) — vérifie ce qui serait publié sur Cloudflare

## Déploiement
Cloudflare Workers (fichiers statiques), une app par client, sur le compte Cloudflare de Daeris. L'app est reliée au dépôt GitHub : chaque commit (y compris depuis Pages CMS) lance `npx wrangler deploy`, qui fait le build (`build.command` de `wrangler.jsonc`, rien à régler dans Cloudflare) puis publie `dist/`. Config dans `wrangler.jsonc` (pour un client, changer seulement `name`) ; version de Node dans `.nvmrc`. Le domaine du client doit être géré dans ce compte Cloudflare (DNS).

## Flux d'édition
Le client reçoit une invitation par email, se connecte avec un code à usage unique (sans compte GitHub) et enregistre : Pages CMS commit dans le dépôt, et le commit déclenche le build et le déploiement. Le client ne voit que le dépôt où il est invité.

## Organisation
```
.pages.yml                  Schéma de TOUS les contenus éditables (côté CMS)
src/content/settings/*.yaml Singletons : site (NAP/SEO, menu, pied de page, libellés communs des formulaires), home (textes des sections), offers (offres), contact (page /contact)
src/content/services/*.yaml Pages de service servies à la racine (/visibilite-google…) : haut de page + liste de sections typées (`type`)
src/content/posts/*.md      Blog
src/content/pages/*.md      Pages simples servies à la racine (/mentions-legales…), par la même route `src/pages/[slug].astro` que les services
src/content.config.ts       Schémas zod de toutes les collections (singletons inclus) — à garder aligné avec .pages.yml
src/lib/content.ts          getSite/getHome/getOffers + types, via getEntry
public/uploads/             Images envoyées depuis le back-office
src/lib/schema.ts           JSON-LD LocalBusiness/ProfessionalService
src/components/             Composants de section réutilisables
src/layouts/BaseLayout.astro Shell HTML + SEO + header/footer
```

## Conventions
- **Aucun texte en dur dans les composants** : tout texte visible vient des contenus éditables (singletons ou collections). Les composants reçoivent les données en props, typées depuis `src/lib/content.ts`.
- Une section = un composant. Accueil : `src/components/home/` (`Hero`, `References`, `Needs`, `Expertise`, `Realisations`, `ContactCta`) ; communs : `Header`, `Footer`, `Logo`, `SectionHeading`, `Breadcrumb`, `Pricing`. Pages de service : `src/components/sections/` (`PageHero`, `Sections` qui aiguille par `type` vers `Cells`, `Cards`, `Steps`, `Configurator` (options à prix), `Calculator`, `Report`, `BeforeAfter`, `Cases`, `Techs`, `Logos`, `Faq`, `ContactSection`, `Banner`, `Plans` (formules), `Quiz` (oui / non), `PromiseTabs` (type `promise`), `Compare`) ; `ContactForm` sert aussi la page /contact. `Art` : illustration décorative d'une section (champ `art`, variante `deco` en haut à droite ou `side` sous le titre). `Rich` : texte avec liens `[texte](lien)` et `**gras**` (réponses de FAQ, encadrés).
- Nouveau type de section : 1) bloc dans `sections` de `.pages.yml` (`type: block`, `blockKey: type`), 2) variante de `sectionSchema` dans `src/content.config.ts`, 3) composant + `case` dans `Sections.astro`. Chaque section prend un `id` optionnel (ancre) et un titre `h2` relié par `aria-labelledby`.
- Ajouter un champ éditable : 1) `.pages.yml`, 2) `src/content.config.ts` (zod), 3) le YAML/MD de contenu, 4) le composant. Les types des composants suivent le schéma zod.
- Champs optionnels : `nullish()` dans `src/content.config.ts`, car un champ vidé dans le CMS peut être enregistré à `null`. Les composants testent donc la valeur avant de l'afficher.
- Champs techniques : `hidden: true` dans `.pages.yml`. Ils ne sont conservés à l'enregistrement que grâce à `settings.content.merge: true` : ne pas retirer ce réglage.
- Labels de `.pages.yml` en français simple, écrits pour un commerçant (« Titre pour Google », pas « seoTitle »).
- YAML édité à la main : quoter les valeurs contenant « : » (typographie française) — sinon le build casse. Le CMS gère le quoting lui-même à l'enregistrement.
- Style : design system Daeris (thème Nuit) repris de la maquette « Maquettes daeris.fr » : tokens et composants `dae-*` dans `src/styles/daeris.css` (`dae-btn`, `dae-card`, `dae-tag`, `dae-heading`, `dae-field`, `dae-frame`, `dae-slot`, `.wrap`, `.sec`) ; styles propres à une section dans le `<style>` scopé du composant (`:global(svg)` pour atteindre le SVG de `Logo`). Utilitaires Tailwind alignés dans `global.css` (`container-site`, `label`, `prose-site`) pour le blog et les pages simples. Pour un client, changer d'abord les tokens.
- Titres : `nbsp()` (`src/lib/format.ts`) met les espaces insécables avant « : ; ? ! ».
- Titres édités dans le CMS : un mot entre astérisques (`*avancer*`) est mis en couleur (`splitEmphasis` dans `src/lib/format.ts`).
- Haut de page des services : avec une `image`, l'illustration passe en plein cadre derrière le texte (sous le menu). Un retour à la ligne dans le grand titre (`\n`) est conservé.
- Valeur par défaut d'un champ : `orDefault()` dans `src/content.config.ts` (accepte `null`), pas `.default()` seul.
- Polices auto-hébergées via `@fontsource-variable/jost` et `@fontsource-variable/jetbrains-mono` (pas de Google Fonts, pour la perf et le RGPD).

## SEO / local
- NAP (nom, adresse, téléphone) : source unique `settings/site.yaml`, réutilisée par le footer, la section contact et le JSON-LD. Doit être **identique** à la fiche Google Business.
- Chaque page passe `title` / `description` à `BaseLayout` ; `Seo.astro` gère canonical, OpenGraph et JSON-LD.
- Sitemap généré par `@astrojs/sitemap`, `public/robots.txt` pointe dessus.
- Objectif Lighthouse ≥ 95 sur les 4 axes : pas de JS client hors besoins ponctuels (menu mobile en `<details>`, petits scripts inline), images dimensionnées.

## Accessibilité
- Lien d'évitement, un seul `h1` par page, hiérarchie de titres continue, `:focus-visible` visible, labels sur tous les champs, éléments décoratifs en `aria-hidden`.
- Contraste : le texte secondaire utilise `text-muted` (#a3a3a3 sur #0a0a0a) ; ne pas descendre en dessous.

## Hors périmètre (pour l'instant)
Stats (Umami/Matomo), rapport mensuel automatisé, instance Pages CMS (VPS, PostgreSQL, GitHub App, envoi d'emails), endpoint du formulaire (champ `formEndpoint`, masqué dans le CMS, envoi bloqué tant qu'il est vide), édition visuelle.

## Placeholders à remplacer
- Logos des clients (bandeau Références) et captures des réalisations : emplacements vides en attendant
- Téléphone, adresse, SIRET, hébergeur (mentions légales)
- Tarifs : hypothèses à valider par Julien avant publication
