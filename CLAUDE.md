# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Web Scrabble Game - A browser-based multiplayer Scrabble implementation using pure HTML/CSS/JavaScript with WebRTC peer-to-peer connections. No build tools, frameworks, or server required.

## Development Commands

### Testing the Game
```bash
# Open index.html directly in browser (no build step required)
# For multiplayer testing: open in different browsers (Chrome + Firefox recommended)

# Check JavaScript syntax
node -c script.js
```

### Git Workflow
```bash
# Standard development flow - this project commits frequently with descriptive messages
git add .
git commit -m "Descriptive message with technical details"
```

## Architecture Overview

### Core Game Structure
- **Single Class Architecture**: `ScrabbleGame` class handles all game logic in `script.js`
- **Monolithic Frontend**: Single HTML file with embedded CSS and one JavaScript file
- **No Build System**: Files run directly in browser without compilation

### Key Components

**Game State Management:**
- `board`: 15x15 array representing the game board
- `tileBag`: Array of available letter tiles with Scrabble distribution
- `playerRack`: Current player's 7 tiles
- `placedTiles`: Temporary tiles placed but not yet submitted

**Multiplayer Architecture:**
- **WebRTC + PeerJS**: Direct peer-to-peer connections (no server required)
- **Host/Guest Model**: One player hosts with generated Game ID, others join
- **Message Passing**: Game state synchronization via `handleMultiplayerMessage()`
- **Turn Management**: `currentPlayer` and `isMyTurn` control game flow

**Word Validation System:**
- **Primary**: DictionaryAPI.dev for online validation
- **Fallback**: `isCommonWord()` with curated list (days, months, modern terms)
- **Pattern Matching**: `isLikelyValidWord()` for basic linguistic validation

### Critical Methods

**Game Flow:**
- `submitWord()`: Validates words, calculates score, manages turns
- `placeTile()`: Handles tile placement with joker letter selection
- `getFormedWords()`: Finds all words created by current move

**Multiplayer Communication:**
- `sendMessage()`: Send game state to opponent
- `syncGameState()`: Update local state from opponent's move
- `switchTurns()`: Manage turn transitions

**UI Interaction:**
- Drag & Drop: `onDragStart()`, `onDrop()`, `onDropRack()`
- Click-based placement: `onTileClick()`, `onCellClick()`

## Key Implementation Details

### Multiplayer Message Types
```javascript
{type: 'gameStarted', gameState: {...}}     // Initial game setup
{type: 'wordSubmitted', gameState: {...}}   // Word played
{type: 'turnPassed', gameState: {...}}      // Turn skipped
{type: 'playerName', playerName: '...'}     // Name exchange
```

### Premium Square System
- Defined in `initializePremiumSquares()` with coordinate mapping
- Applied during `calculateScore()` for new tile placement
- Visual styling handled via CSS classes

### Tile Distribution
- Standard Scrabble letter distribution in `initializeTileBag()`
- Joker tiles (blank spaces) trigger letter selection modal
- Guest players draw from host's synchronized tile bag

## Common Development Patterns

### Adding New Features
1. Add properties to constructor if needed
2. Create methods in `ScrabbleGame` class
3. Add event listeners in `setupEventListeners()` or `setupMultiplayerEventListeners()`
4. Update `updateDisplay()` for UI changes
5. Handle multiplayer sync in `handleMultiplayerMessage()` if needed

### Debugging Multiplayer
- Check browser console for PeerJS connection errors
- Verify Game ID generation in `generateGameId()`
- Test with different browsers to avoid peer conflicts
- Use `updateConnectionStatus()` for user feedback

### Word Validation Issues
- Add terms to `commonWords` Set in `isCommonWord()`
- Modify `isLikelyValidWord()` pattern matching
- Check DictionaryAPI.dev response handling

## Testing Approach

**Single Player**: Open `index.html` in any browser
**Multiplayer**: Use different browsers on same machine or different machines
- Host creates game, shares Game ID or full URL
- Guest enters name and Game ID, clicks Join
- Both players should see synchronized game state

## Dependencies

- **PeerJS**: Loaded via CDN for WebRTC functionality
- **DictionaryAPI.dev**: External API for word validation (with fallback)
- No build dependencies or local server required