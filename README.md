# Web Scrabble Game

A browser-based Scrabble game with single-player mode and online dictionary support.

## Features

### Version 2.0 (Current)
- **Multiplayer Support** - Play with friends using WebRTC P2P connection
- **Single-player mode** - Practice against yourself
- **Drag & Drop Interface** - Intuitive tile placement and rack organization
- **Joker/Blank Tile Support** - Select any letter when placing blank tiles
- **Online Dictionary Validation** - Comprehensive word checking with fallback support
- **Turn-based Gameplay** - Proper turn management in multiplayer
- **Share Links** - Easy friend connection with generated game links
- **Real-time Synchronization** - Game state synced between players
- 15x15 game board with premium squares (double/triple letter and word scores)
- Score calculation with multipliers and opponent scoring
- Tile reordering within player rack
- Word validation and submission
- Enhanced UI with multiplayer controls

## How to Play

### Single Player Mode
1. Open `index.html` in your web browser
2. Ensure "Single Player" mode is selected
3. Drag tiles from your rack to the board or click to select/place
4. Form words horizontally or vertically
5. Click "Submit Word" to play your word

### Multiplayer Mode
1. Click "Multiplayer" button in the game
2. **To Host:** Click "Host Game" and share the generated link with a friend
3. **To Join:** Enter the Game ID or visit the shared link and click "Join Game"
4. Wait for connection, then take turns playing words
5. Game automatically manages turns - only play when it's your turn!

### General Gameplay
- Drag and drop tiles to place them on the board
- Drag tiles within your rack to reorder them
- When placing blank tiles (?), select the letter you want
- Use "Check Word" to validate words before playing
- Click "Pass Turn" if you can't make a word

## Game Rules

- First word must cross the center star (★)
- All subsequent words must connect to existing words on the board
- Words are validated using an online dictionary
- Premium squares multiply letter or word scores
- Using all 7 tiles in one turn gives a 50-point bonus

## Technical Details

- Pure HTML, CSS, and JavaScript (no external frameworks)
- **WebRTC + PeerJS** for peer-to-peer multiplayer connections
- **DictionaryAPI.dev** for online word validation with fallback word list
- Responsive design for mobile and desktop
- No server required - direct connection between players
- Game state synchronization for real-time multiplayer

## Multiplayer Architecture

- **Peer-to-Peer Connection:** Direct connection between two players using WebRTC
- **Host/Guest System:** One player hosts, another joins using Game ID or shared link
- **Turn Management:** Automatic turn switching with validation
- **State Synchronization:** Real-time board and score updates
- **Connection Handling:** Graceful handling of disconnections and errors

## Future Enhancements (Version 3.0+)
- **Multi-player support (3-5 players)** - Extend beyond 2-player games
- Tournament mode with brackets
- Spectator mode for watching games
- In-game chat functionality
- Persistent game statistics and player profiles
- AI opponent with difficulty levels for single-player practice
- Game replay system
- Custom game rules and board layouts

## Known Limitations (Current Version)
- Maximum 2 players per game
- No persistent game history
- Requires manual Game ID sharing for connections
- No reconnection handling for dropped connections