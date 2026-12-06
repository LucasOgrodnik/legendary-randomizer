# legendary-randomizer

App mobile (PWA installable) : tirage aléatoire d'un setup Legendary (Marvel) — cerveau, manigance,
groupes de vilains et de sbires, héros, et compteurs de mise en place selon le nombre de joueurs.
Chaque élément peut être relancé individuellement ; les contraintes (« Always Leads » du cerveau,
exigences de la manigance) sont respectées.

```bash
npm install
npm run dev      # serveur de dev
npm test         # tests du moteur de tirage
npm run build    # build statique dans dist/
```

Sur téléphone : ouvrir l'app déployée puis « Ajouter à l'écran d'accueil ».

La documentation du code vit dans un arbre de skills (`.claude/skills/`), point d'entrée `project-architecture`. Voir `CLAUDE.md`.
