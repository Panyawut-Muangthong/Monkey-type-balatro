
:: pages : https://panyawut-muangthong.github.io/Monkey-type-balatro/ ::

# TYPOLATRO

An **Endless Flow Typing Roguelike** web game combining the minimalist typing feel of **Monkeytype** with the `Chips × Mult` scoring, Jokers, and Boss modifiers of **Balatro**.

## Features

- **Endless Flow Gameplay**: Start typing immediately to begin your run. Every completed word grants points and `+0.6s` to your timer, while clearing a Wave awards `+8s` and opens a 3-card draft.
- **Balatro-Style Scoring (`Chips × Mult`)**: Build Base Chips, Base Mult, and Streak multipliers with 14 unique Jokers (such as *Vowel Hunter*, *Longshot*, *Perfectionist*, *Speed Demon*, *Glass Cannon*, *Golden Key*, and more) plus permanent Upgrade cards.
- **Boss Waves**: Every 3rd wave introduces a Boss Modifier (*The Blindfold*, *The Taxman*, *The Marathon*, *The Rush*).
- **Monkeytype Minimal + Balatro Juice**: Clean dark typing arena with smooth caret tracking, bouncy Joker triggers, floating score popups, and a toggleable CRT scanline overlay.
- **Synthesized Web Audio**: Built-in mechanical keystroke clicks, ascending combo chimes, and wave clear fanfare using the Web Audio API (no external audio assets required).

## Controls

- **Type `a–z` / `A–Z`**: Type the current word (starts the run automatically from idle).
- **`Backspace`**: Delete the last character in the current word.
- **`Space`**: Submit the current word when it matches.
- **`1` / `2` / `3`**: Pick a card during the between-wave Draft modal (or click a card).

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React**
- **Web Audio API**

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build for production
npm run build

# Run linter
npm run lint
```
