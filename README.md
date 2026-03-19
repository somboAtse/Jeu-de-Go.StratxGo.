# ⚪⚫ STRAT & GO !! - Application Web de Jeu de Go

## 📝 Description

**Strat & Go !!** est une application web interactive permettant de jouer au célèbre jeu de Go directement depuis un navigateur.

Développé en **JavaScript pur (Vanilla JS)** pour la logique métier, ce projet reproduit fidèlement les règles traditionnelles du jeu tout en proposant une **interface moderne, intuitive et responsive**.

---

## ✨ Fonctionnalités

### 🎮 Moteur de jeu

* Calcul récursif des libertés des chaînes de pierres
* Gestion automatique des captures
* Interdiction du suicide *(sauf capture simultanée)*
* Implémentation de la règle du **Ko**

### 🖥️ Interface graphique

* Rendu du Goban avec l’API **HTML5 Canvas**
* Interface responsive (adaptée à tous les écrans)
* Interaction fluide avec le plateau

### ⚙️ Configuration de partie

* Choix de la taille du plateau :

  * 9×9
  * 13×13
  * 19×19
* Gestion du handicap (placement automatique sur les **hoshi**)
* Modes de jeu :

  * Joueur vs Joueur
  * Joueur vs IA *(Rantanplan, Atari, Joseki)*

### 📊 Suivi de partie

* Historique des coups joués
* Graphique d’évolution des scores (prisonniers) en temps réel
* Visualisation avec **Chart.js**

---

## 🛠️ Technologies utilisées

* **Front-End** : HTML5, CSS3, Bootstrap 5 (Template Orbit)
* **Logique & Rendu** : JavaScript (ES6+), DOM, Canvas API
* **Data Visualisation** : Chart.js

---

## 📂 Structure du projet

```text
📁 STRAT-AND-GO/
├── 📄 index.html
├── 📄 play.html
├── 📄 rules.html
├── 📄 history.html
├── 📄 Go.js
├── 📄 myJs.js
├── 📄 mystyle.css
├── 📁 assets/
│   ├── 📁 img/
│   └── 📁 template_vendor/
└── 📄 README.md
```

---

## 🚀 Installation & utilisation

1. Cloner le projet :

```bash
git clone https://github.com/ton-repo/strat-and-go.git
```

2. Ouvrir le fichier `index.html` dans ton navigateur

*(Aucune installation nécessaire — projet 100% front-end)*

---

## 🎯 Objectifs du projet

* Implémenter un moteur de jeu complexe en **JavaScript pur**
* Comprendre les algorithmes liés aux jeux de stratégie
* Créer une interface interactive avec **Canvas**
* Proposer une expérience utilisateur fluide et moderne

---

## 👨‍💻 Auteurs

* **Sombo ATSE**
  Étudiant aspirant développeur **Full-Stack**
  Spécialisation : logique algorithmique & conception logicielle

* **Kertinam AMDE**
  Étudiant aspirant développeur **Full-Stack**
  Spécialisation : logique algorithmique & conception logicielle

---

## 📌 Améliorations possibles

* IA plus avancée (Minimax / Monte Carlo)
* Mode en ligne (multijoueur)
* Sauvegarde des parties
* Ajout d’un système de notation (territoire final)

---

## 📄 Licence

Projet académique — utilisation libre à des fins pédagogiques.

---
