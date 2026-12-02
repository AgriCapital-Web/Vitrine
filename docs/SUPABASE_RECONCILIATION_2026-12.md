# Vitrine — réconciliation Supabase (2 décembre 2026)

Projet Supabase : `sxsolthkxfavimitoowy`.

## Fonctions Edge
- 37 fonctions Edge actives dans Supabase.
- 36 dossiers de fonctions et un dossier partagé `_shared` étaient présents dans le dépôt.
- `blog-ai-assistant` était active en production mais absente du dépôt. Sa source a été récupérée depuis la version déployée 3 et restaurée dans `supabase/functions/blog-ai-assistant/index.ts`.
- Empreinte SHA-256 de la source récupérée : `8342ce6325b78b6fc41061747d44adb86ef66d6a59f3b8ef83fae0ce73c605a4`.
- Cette restauration ne déploie pas et ne modifie pas la fonction en production.

## Historique des migrations
- 47 entrées dans `supabase_migrations.schema_migrations`.
- Les 47 entrées disposent d'un contenu SQL (`statements` non nul).
- 24 versions historiques n'avaient pas de fichier correspondant dans le dépôt. Leur SQL a été récupéré et archivé dans `migration/recovered-sql-history/part-001.sql`.
- L'archive est documentaire et **ne doit pas être exécutée** : ces migrations sont déjà enregistrées dans l'historique de production.
- 77 fichiers de migration existent dans Git : 23 préfixes correspondent à l'historique de production, 53 versions Git-only restent à comparer au schéma réel et 1 préfixe est dupliqué.

## Consigne de sécurité
Aucun fichier Git-only n'a été supprimé ou exécuté. L'absence d'une entrée dans l'historique Supabase ne prouve pas qu'une migration est inutile : elle peut contenir une évolution non appliquée ou un changement effectué manuellement. Comparer le contenu des 53 fichiers au schéma réel avant toute suppression ou tout `supabase db push`.
