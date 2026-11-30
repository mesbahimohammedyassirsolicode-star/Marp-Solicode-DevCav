---
marp: true
theme: default
paginate: true
size: '16:9'
style: |
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@500;600;700&display=swap');
  :root { --ink: #10243e; --blue: #0866c6; --aqua: #00a9b7; --lime: #c8e93a; --paper: #f6f9fc; --muted: #64748b; }
  section { font-family: 'DM Sans', Arial, sans-serif; color: var(--ink); background: var(--paper); padding: 54px 70px 50px; font-size: 24px; line-height: 1.35; }
  h1, h2, h3 { font-family: 'Space Grotesk', Arial, sans-serif; color: var(--ink); }
  h1 { font-size: 54px; letter-spacing: -1.8px; margin: 0 0 12px; }
  h2 { font-size: 36px; letter-spacing: -1px; margin: 0 0 25px; }
  h3 { font-size: 23px; margin: 0 0 9px; color: var(--blue); }
  h2::after { content: ''; display: block; width: 56px; height: 5px; margin-top: 11px; background: var(--lime); border-radius: 4px; }
  p, li { font-size: 23px; }
  ul { padding-left: 1.15em; }
  li { margin: 9px 0; }
  strong { color: var(--blue); }
  table { width: 100%; border-collapse: separate; border-spacing: 0; overflow: hidden; border-radius: 12px; font-size: 20px; }
  th { background: var(--blue); color: white; padding: 12px 16px; text-align: left; }
  td { padding: 13px 16px; background: white; border-bottom: 2px solid var(--paper); }
  tr:last-child td { border-bottom: 0; }
  code { font-size: 17px; }
  a { color: var(--blue); }
  section::after { color: var(--blue); font-weight: 700; }
  section.title { color: white; background: linear-gradient(125deg, #06264a 0%, #0866c6 62%, #00a9b7 100%); }
  section.title h1, section.title h2, section.title strong { color: white; }
  section.title h2::after { background: var(--lime); }
  section.title::before { content: ''; position: absolute; width: 520px; height: 520px; border: 70px solid rgba(200,233,58,.22); border-radius: 50%; right: -210px; top: -260px; }
  section.dark { color: #eef7ff; background: #10243e; }
  section.dark h1, section.dark h2, section.dark h3, section.dark strong { color: white; }
  section.dark h2::after { background: var(--lime); }
  section.dark td { color: var(--ink); }
  .logos { position: absolute; top: 44px; right: 65px; display: flex; gap: 18px; align-items: center; }
  .logos img { height: 46px; max-width: 130px; object-fit: contain; }
---

<!-- _class: title -->

<div class="logos"><img src="assets/ofppt-logo.png" alt="Logo OFPPT"><img src="assets/solicode-logo.png" alt="Logo Solicode"></div>

# Découvrir les principes SOLID

### Cinq règles pour un code plus facile à changer

Présenté par : **Mohammed Yassir Mesbahi**  
Encadrant : **ES-SARRAJ Fouad**  
Date : à compléter

---

## Plan

1. Introduction et stack technique
2. Définitions des principes
3. Besoin du projet
4. Exemples et tests
5. Résultats vérifiés

---

## Introduction et stack technique

- **Projet :** gestion de restaurants.
- **Langage :** PHP 8.0 ou plus.
- **Outils :** PHP CLI. Aucun paquet externe n'est nécessaire.
- **Exemples :** commande, remise, paiement et menu.

Pour démarrer :

```bash
cd lab-code-solid
php -r "echo 'Hello, PHP!', PHP_EOL;"
php examples/srp/example.php
```

---

## Définitions

**SOLID** est un groupe de cinq principes de conception.

- **SRP** : une classe a un seul rôle.
- **OCP** : ajouter une règle sans modifier le calcul existant.
- **LSP** : remplacer un moyen de paiement sans erreur.
- **ISP** : séparer les contrats selon leur rôle.
- **DIP** : le service dépend d'une interface.

---

## Besoin du projet

Quand le projet grandit, le code peut mélanger plusieurs rôles.

- Le calcul de la commande peut être mélangé à son affichage.
- Le paiement peut être lié directement au service de commande.
- Ces liens rendent les tests et les changements plus difficiles.

**Besoin :** séparer les rôles tout en gardant les fonctions du projet.

---

## SRP — un seul rôle

**Objectif :** donner une responsabilité claire à chaque classe.

- `RestaurantOrder` garde les lignes de commande.
- `OrderTotalCalculator` calcule le prix.
- `ReceiptFormatter` prépare le reçu.

**Test :** le total de deux articles est `10000` centimes. Le reçu affiche `100,00 EUR`.

---

## OCP — ajouter une règle

**Objectif :** ajouter un nouveau comportement sans changer le calcul principal.

- `DiscountCalculator` utilise le contrat `DiscountPolicy`.
- `PercentageDiscount` enlève 10 %.
- `FixedDiscount` enlève 5 EUR.

**Test :** les totaux sont `9000` et `9500` centimes.

---

## LSP — remplacer une classe

**Objectif :** chaque mode de paiement peut remplacer un autre mode de paiement.

- `CashPayment` suit le contrat `PaymentMethod`.
- `CardPayment` suit le même contrat.
- `checkout()` utilise les deux classes.

**Test :** les deux paiements acceptent une commande de `2500` centimes.

---

## ISP — petits contrats

**Objectif :** ne pas imposer des méthodes inutiles à un utilisateur.

- `MenuReader` sert à lire les plats.
- `MenuWriter` sert à ajouter un plat.
- L'affichage lit le menu. L'éditeur le modifie.

**Test :** le menu passe de « Tajine, Thé » à « Tajine, Thé, Dessert ».

---

## DIP — dépendre d'une interface

**Objectif :** le service de commande ne choisit pas lui-même le paiement.

- `OrderService` reçoit un `PaymentGateway`.
- L'adaptateur en mémoire sert au test.
- Un autre adaptateur peut suivre le même contrat.

**Test :** le service confirme la commande et transmet `4800` centimes.

---

## Résultats vérifiés

Les cinq exemples ont été lancés avec **PHP 8.4.25**.

| Principe | Résultat |
| --- | --- |
| SRP | Total et reçu vérifiés |
| OCP | Remises en pourcentage et fixe vérifiées |
| LSP | Espèces et carte vérifiées |
| ISP | Lecture et modification du menu vérifiées |
| DIP | Confirmation et montant transmis vérifiés |

Chaque script affiche `Test OK` si ses résultats sont corrects.
