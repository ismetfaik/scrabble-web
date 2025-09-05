# Web Scrabble Game

A browser-based Scrabble game with single-player mode and online dictionary support.

## Features

### Version 1.0 (Current)
- Single-player Scrabble gameplay
- 15x15 game board with premium squares (double/triple letter and word scores)
- Online dictionary validation using DictionaryAPI.dev
- Tile placement with drag-and-drop interface
- Score calculation with multipliers
- Player rack with 7 tiles
- Word validation and submission
- Shuffle rack functionality
- Pass turn and new game options

## How to Play

1. Open `index.html` in your web browser
2. Click on a tile in your rack to select it
3. Click on an empty cell on the board to place the tile
4. Form words horizontally or vertically
5. Click "Submit Word" to play your word
6. Use "Check Word" to validate words before playing

## Game Rules

- First word must cross the center star (★)
- All subsequent words must connect to existing words on the board
- Words are validated using an online dictionary
- Premium squares multiply letter or word scores
- Using all 7 tiles in one turn gives a 50-point bonus

## Planned Features (Version 2.0)
- Multiplayer support
- Real-time gameplay
- Player matchmaking
- Chat functionality

## Technical Details

- Pure HTML, CSS, and JavaScript (no frameworks)
- Uses DictionaryAPI.dev for word validation
- Responsive design for mobile and desktop
- Local storage for game state persistence (planned)