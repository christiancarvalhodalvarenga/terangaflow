<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="marque/terangaflow-logo-blanc.png">
    <img src="marque/terangaflow-logo.png" alt="TerangaFlow" width="280">
  </picture>
</p>

<p align="center"><b>Automatisations et agents IA pour les entreprises sénégalaises.</b><br>
Site vitrine et tableau de bord commercial d'une jeune agence basée à Dakar.<br>
<a href="https://terangaflow-alpha.vercel.app"><b>Voir le site en ligne</b></a></p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=flat&logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white" alt="Vercel">
  <img src="https://img.shields.io/badge/n8n-EA4B71?style=flat&logo=n8n&logoColor=white" alt="n8n">
</p>

---

## Le projet

TerangaFlow propose des automatisations **n8n** et des **agents IA** aux entreprises du Sénégal : banques, immobilier, santé, commerce, transport, écoles, cabinets, hôtels. Le site est pensé pour le marché local : prix en FCFA, WhatsApp, Wave, Orange Money, français et wolof.

<p align="center"><img src="presentation-affiche.jpg" alt="Vidéo de présentation" width="600"></p>

## Site public

- Présentation des expertises : automatisation des processus, agents IA clients, intégration aux outils existants, hébergement et formation
- Cinq exemples de workflows avec vidéos de démonstration
- Catalogue de 72 workflows, avec recherche et filtres par secteur
- Calculateur de rentabilité
- Page de tarification autonome avec simulateur
- Demande d'audit et prise de rendez-vous
- Statistiques de visite sans cookie ni adresse IP (`suivi.js`)
- Accessible : navigation clavier, motifs ARIA, lisible sans JavaScript, respect du « mouvement réduit »

## Tableau de bord privé (`admin.html`)

- Connexion sécurisée par Supabase
- Demandes en liste ou en colonnes (glisser-déposer), indice de « chaleur » des prospects, détection des doublons
- Rendez-vous en liste ou en agenda hebdomadaire, export Google Agenda et `.ics`
- Générateur de devis imprimable en PDF
- Suivi des clients et des encaissements mensuels
- Messages WhatsApp prêts à envoyer
- Export Excel, palette de commandes `Ctrl + K`, actualisation automatique

## Architecture

| Élément | Rôle |
|---|---|
| `index.html` | site principal (HTML, CSS et JavaScript en un seul fichier) |
| `tarifs.html` | page de tarification |
| `admin.html` | tableau de bord privé |
| `suivi.js` | mesure d'audience respectueuse de la vie privée |
| Supabase | base de données, authentification, fonction d'alerte e-mail (`supabase/functions/alerte`) |
| Vercel | hébergement et réécritures d'URL (`vercel.json`) |
| HyperFrames | vidéos de présentation et de démonstration générées en HTML (`presentation.mp4`, `demos/`) |
| `marque/` | logo et symboles (SVG, PNG) |

## Lancer en local

```bash
# depuis le dossier du projet
npx serve .
```

Puis ouvrir http://localhost:3000. Les clés Supabase se placent dans un fichier `.env.local` (non versionné).

## Auteur

**Christian Carvalho d'Alvarenga**, fondateur · [GitHub](https://github.com/christiancarvalhodalvarenga)
