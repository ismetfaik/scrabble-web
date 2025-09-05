class ScrabbleGame {
    constructor() {
        this.board = Array(15).fill(null).map(() => Array(15).fill(null));
        this.tileBag = this.initializeTileBag();
        this.playerRack = [];
        this.score = 0;
        this.selectedTile = null;
        this.selectedCell = null;
        this.placedTiles = [];
        this.draggedTile = null;
        
        // Multiplayer properties
        this.isMultiplayer = false;
        this.isHost = false;
        this.peer = null;
        this.connection = null;
        this.gameId = null;
        this.currentPlayer = 'player1'; // player1 or player2
        this.playerId = 'player1'; // this player's ID
        this.opponentScore = 0;
        this.isMyTurn = true;
        this.playerName = 'You';
        this.opponentName = 'Opponent';
        
        this.letterValues = {
            'A': 1, 'B': 3, 'C': 3, 'D': 2, 'E': 1, 'F': 4, 'G': 2, 'H': 4, 'I': 1,
            'J': 8, 'K': 5, 'L': 1, 'M': 3, 'N': 1, 'O': 1, 'P': 3, 'Q': 10, 'R': 1,
            'S': 1, 'T': 1, 'U': 1, 'V': 4, 'W': 4, 'X': 8, 'Y': 4, 'Z': 10, ' ': 0
        };
        
        this.premiumSquares = this.initializePremiumSquares();
        
        this.init();
    }
    
    initializeTileBag() {
        const tiles = [];
        const distribution = {
            'A': 9, 'B': 2, 'C': 2, 'D': 4, 'E': 12, 'F': 2, 'G': 3, 'H': 2, 'I': 9,
            'J': 1, 'K': 1, 'L': 4, 'M': 2, 'N': 6, 'O': 8, 'P': 2, 'Q': 1, 'R': 6,
            'S': 4, 'T': 6, 'U': 4, 'V': 2, 'W': 2, 'X': 1, 'Y': 2, 'Z': 1, ' ': 2
        };
        
        for (const [letter, count] of Object.entries(distribution)) {
            for (let i = 0; i < count; i++) {
                tiles.push(letter);
            }
        }
        
        return this.shuffle(tiles);
    }
    
    initializePremiumSquares() {
        const premiums = {};
        
        const tripleWord = [[0,0], [0,7], [0,14], [7,0], [7,14], [14,0], [14,7], [14,14]];
        const doubleWord = [
            [1,1], [2,2], [3,3], [4,4], [1,13], [2,12], [3,11], [4,10],
            [10,4], [11,3], [12,2], [13,1], [10,10], [11,11], [12,12], [13,13]
        ];
        const tripleLetter = [
            [1,5], [1,9], [5,1], [5,5], [5,9], [5,13], [9,1], [9,5], [9,9], [9,13], [13,5], [13,9]
        ];
        const doubleLetter = [
            [0,3], [0,11], [2,6], [2,8], [3,0], [3,7], [3,14], [6,2], [6,6], [6,8], [6,12],
            [7,3], [7,11], [8,2], [8,6], [8,8], [8,12], [11,0], [11,7], [11,14], [12,6], [12,8], [14,3], [14,11]
        ];
        
        tripleWord.forEach(([row, col]) => premiums[`${row}-${col}`] = 'TW');
        doubleWord.forEach(([row, col]) => premiums[`${row}-${col}`] = 'DW');
        tripleLetter.forEach(([row, col]) => premiums[`${row}-${col}`] = 'TL');
        doubleLetter.forEach(([row, col]) => premiums[`${row}-${col}`] = 'DL');
        premiums['7-7'] = 'STAR';
        
        return premiums;
    }
    
    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    init() {
        this.createBoard();
        this.fillPlayerRack();
        this.setupEventListeners();
        this.setupMultiplayerEventListeners();
        this.updateDisplay();
        this.checkUrlForGameId();
    }
    
    createBoard() {
        const boardElement = document.getElementById('game-board');
        boardElement.innerHTML = '';
        
        for (let row = 0; row < 15; row++) {
            for (let col = 0; col < 15; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                const premium = this.premiumSquares[`${row}-${col}`];
                if (premium) {
                    switch (premium) {
                        case 'TW':
                            cell.classList.add('triple-word');
                            cell.textContent = '3W';
                            break;
                        case 'DW':
                            cell.classList.add('double-word');
                            cell.textContent = '2W';
                            break;
                        case 'TL':
                            cell.classList.add('triple-letter');
                            cell.textContent = '3L';
                            break;
                        case 'DL':
                            cell.classList.add('double-letter');
                            cell.textContent = '2L';
                            break;
                        case 'STAR':
                            cell.classList.add('center-star');
                            cell.textContent = '★';
                            break;
                    }
                }
                
                cell.addEventListener('click', () => this.onCellClick(row, col));
                cell.addEventListener('dragover', (e) => this.onDragOver(e));
                cell.addEventListener('drop', (e) => this.onDrop(e, row, col));
                boardElement.appendChild(cell);
            }
        }
    }
    
    fillPlayerRack() {
        while (this.playerRack.length < 7 && this.tileBag.length > 0) {
            this.playerRack.push(this.tileBag.pop());
        }
        this.renderPlayerRack();
    }
    
    renderPlayerRack() {
        const rackElement = document.getElementById('player-rack');
        rackElement.innerHTML = '';
        
        this.playerRack.forEach((letter, index) => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            tile.dataset.index = index;
            tile.innerHTML = `
                <span class="letter">${letter === ' ' ? '?' : letter}</span>
                <span class="points">${this.letterValues[letter]}</span>
            `;
            tile.draggable = true;
            tile.addEventListener('click', () => this.onTileClick(index));
            tile.addEventListener('dragstart', (e) => this.onDragStart(e, index, 'rack'));
            tile.addEventListener('dragend', (e) => this.onDragEnd(e));
            tile.addEventListener('dragover', (e) => this.onDragOverRack(e));
            tile.addEventListener('drop', (e) => this.onDropRack(e, index));
            rackElement.appendChild(tile);
        });
    }
    
    onTileClick(index) {
        if (this.selectedTile !== null) {
            document.querySelectorAll('.tile')[this.selectedTile].classList.remove('selected');
        }
        
        if (this.selectedTile === index) {
            this.selectedTile = null;
        } else {
            this.selectedTile = index;
            document.querySelectorAll('.tile')[index].classList.add('selected');
        }
    }
    
    onCellClick(row, col) {
        if (this.selectedTile !== null && !this.board[row][col]) {
            this.placeTile(row, col, this.selectedTile);
        } else if (this.board[row][col] && this.placedTiles.some(tile => tile.row === row && tile.col === col)) {
            this.removeTile(row, col);
        }
    }
    
    async placeTile(row, col, tileIndex) {
        const letter = this.playerRack[tileIndex];
        let actualLetter = letter;
        
        if (letter === ' ') {
            actualLetter = await this.selectJokerLetter();
            if (!actualLetter) {
                return;
            }
        }
        
        this.board[row][col] = actualLetter;
        this.placedTiles.push({
            row: row,
            col: col,
            letter: actualLetter,
            isJoker: letter === ' ',
            originalIndex: tileIndex
        });
        
        this.playerRack.splice(tileIndex, 1);
        
        this.updateBoardDisplay();
        this.renderPlayerRack();
        this.selectedTile = null;
    }
    
    removeTile(row, col) {
        const tileData = this.placedTiles.find(tile => tile.row === row && tile.col === col);
        if (tileData) {
            this.board[row][col] = null;
            this.playerRack.push(tileData.isJoker ? ' ' : tileData.letter);
            this.placedTiles = this.placedTiles.filter(tile => !(tile.row === row && tile.col === col));
            
            this.updateBoardDisplay();
            this.renderPlayerRack();
        }
    }
    
    updateBoardDisplay() {
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            const letter = this.board[row][col];
            
            if (letter) {
                const tileData = this.placedTiles.find(tile => tile.row === row && tile.col === col);
                const isJoker = tileData && tileData.isJoker;
                const pointValue = isJoker ? 0 : this.letterValues[letter];
                
                cell.innerHTML = `
                    <div class="tile${isJoker ? ' joker' : ''}">
                        <span class="letter">${letter}</span>
                        <span class="points">${pointValue}</span>
                    </div>
                `;
                cell.classList.add('occupied');
                
                if (this.placedTiles.some(tile => tile.row === row && tile.col === col)) {
                    cell.classList.add('preview');
                }
            } else {
                const premium = this.premiumSquares[`${row}-${col}`];
                cell.classList.remove('occupied', 'preview');
                if (premium) {
                    switch (premium) {
                        case 'TW':
                            cell.textContent = '3W';
                            break;
                        case 'DW':
                            cell.textContent = '2W';
                            break;
                        case 'TL':
                            cell.textContent = '3L';
                            break;
                        case 'DL':
                            cell.textContent = '2L';
                            break;
                        case 'STAR':
                            cell.textContent = '★';
                            break;
                    }
                } else {
                    cell.textContent = '';
                }
            }
        });
    }
    
    setupEventListeners() {
        document.getElementById('submit-word').addEventListener('click', () => this.submitWord());
        document.getElementById('pass-turn').addEventListener('click', () => this.passTurn());
        document.getElementById('shuffle-rack').addEventListener('click', () => this.shuffleRack());
        document.getElementById('new-game').addEventListener('click', () => this.newGame());
        document.getElementById('check-word').addEventListener('click', () => this.checkWord());
    }
    
    async submitWord() {
        if (this.isMultiplayer && !this.isMyTurn) {
            this.showMessage("It's not your turn!", 'error');
            return;
        }
        
        if (this.placedTiles.length === 0) {
            this.showMessage('Please place at least one tile!', 'error');
            return;
        }
        
        const words = this.getFormedWords();
        if (words.length === 0) {
            this.showMessage('No valid words formed!', 'error');
            return;
        }
        
        let allWordsValid = true;
        for (const word of words) {
            if (word.word.length > 1 && !(await this.isValidWord(word.word))) {
                this.showMessage(`"${word.word}" is not a valid word!`, 'error');
                allWordsValid = false;
                break;
            }
        }
        
        if (allWordsValid) {
            const points = this.calculateScore(words);
            this.score += points;
            
            this.placedTiles = [];
            this.fillPlayerRack();
            
            if (this.isMultiplayer) {
                this.switchTurns();
                this.sendMessage({
                    type: 'wordSubmitted',
                    gameState: this.getGameState(),
                    points: points
                });
            }
            
            this.updateDisplay();
            this.showMessage(`Word submitted! +${points} points`, 'success');
        }
    }
    
    getFormedWords() {
        const words = [];
        const visited = new Set();
        
        for (const tile of this.placedTiles) {
            const horizontal = this.getWordFromPosition(tile.row, tile.col, 'horizontal');
            const vertical = this.getWordFromPosition(tile.row, tile.col, 'vertical');
            
            if (horizontal.word.length > 1 && !visited.has(`h-${horizontal.startRow}-${horizontal.startCol}`)) {
                words.push(horizontal);
                visited.add(`h-${horizontal.startRow}-${horizontal.startCol}`);
            }
            
            if (vertical.word.length > 1 && !visited.has(`v-${vertical.startRow}-${vertical.startCol}`)) {
                words.push(vertical);
                visited.add(`v-${vertical.startRow}-${vertical.startCol}`);
            }
        }
        
        return words;
    }
    
    getWordFromPosition(row, col, direction) {
        const isHorizontal = direction === 'horizontal';
        let startRow = row, startCol = col;
        let endRow = row, endCol = col;
        
        while (startRow >= 0 && startCol >= 0 && this.board[startRow][startCol]) {
            if (isHorizontal) {
                startCol--;
            } else {
                startRow--;
            }
        }
        
        if (isHorizontal) {
            startCol++;
        } else {
            startRow++;
        }
        
        while (endRow < 15 && endCol < 15 && this.board[endRow][endCol]) {
            if (isHorizontal) {
                endCol++;
            } else {
                endRow++;
            }
        }
        
        if (isHorizontal) {
            endCol--;
        } else {
            endRow--;
        }
        
        let word = '';
        const positions = [];
        
        if (isHorizontal) {
            for (let c = startCol; c <= endCol; c++) {
                word += this.board[row][c];
                positions.push({row: row, col: c});
            }
        } else {
            for (let r = startRow; r <= endRow; r++) {
                word += this.board[r][col];
                positions.push({row: r, col: col});
            }
        }
        
        return {
            word: word,
            startRow: startRow,
            startCol: startCol,
            positions: positions
        };
    }
    
    calculateScore(words) {
        let totalScore = 0;
        let wordMultiplier = 1;
        
        for (const wordData of words) {
            let wordScore = 0;
            let currentWordMultiplier = 1;
            
            for (const pos of wordData.positions) {
                const letter = this.board[pos.row][pos.col];
                const tileData = this.placedTiles.find(tile => tile.row === pos.row && tile.col === pos.col);
                let letterScore = (tileData && tileData.isJoker) ? 0 : this.letterValues[letter];
                
                const isNewTile = this.placedTiles.some(tile => tile.row === pos.row && tile.col === pos.col);
                if (isNewTile) {
                    const premium = this.premiumSquares[`${pos.row}-${pos.col}`];
                    if (premium === 'DL') {
                        letterScore *= 2;
                    } else if (premium === 'TL') {
                        letterScore *= 3;
                    } else if (premium === 'DW' || premium === 'STAR') {
                        currentWordMultiplier *= 2;
                    } else if (premium === 'TW') {
                        currentWordMultiplier *= 3;
                    }
                }
                
                wordScore += letterScore;
            }
            
            totalScore += wordScore * currentWordMultiplier;
        }
        
        if (this.placedTiles.length === 7) {
            totalScore += 50;
        }
        
        return totalScore;
    }
    
    async isValidWord(word) {
        const wordLower = word.toLowerCase();
        
        if (this.isCommonWord(wordLower)) {
            return true;
        }
        
        try {
            const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${wordLower}`);
            return response.ok;
        } catch (error) {
            console.error('Dictionary API error:', error);
            return this.isLikelyValidWord(wordLower);
        }
    }
    
    isCommonWord(word) {
        const commonWords = new Set([
            'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
            'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 
            'september', 'october', 'november', 'december',
            'spring', 'summer', 'autumn', 'winter', 'fall',
            'north', 'south', 'east', 'west', 'northeast', 'northwest', 'southeast', 'southwest',
            'america', 'europe', 'asia', 'africa', 'australia', 'antarctica',
            'christmas', 'easter', 'halloween', 'thanksgiving',
            'internet', 'website', 'email', 'computer', 'laptop', 'smartphone', 'tablet',
            'covid', 'pandemic', 'vaccine', 'antibody', 'virus', 'bacteria',
            'okay', 'ok', 'yeah', 'nah', 'wow', 'hey', 'hi', 'bye', 'goodbye',
            'mr', 'mrs', 'ms', 'dr', 'prof', 'jr', 'sr',
            'usa', 'uk', 'eu', 'un', 'nato', 'fbi', 'cia', 'nasa', 'fda',
            'app', 'apps', 'blog', 'blogs', 'wifi', 'bluetooth', 'gps',
            'tv', 'dvd', 'cd', 'mp3', 'jpeg', 'pdf', 'html', 'css', 'js'
        ]);
        
        return commonWords.has(word);
    }
    
    isLikelyValidWord(word) {
        if (word.length < 2) return false;
        if (word.length > 15) return false;
        
        const hasValidPattern = /^[a-z]+$/.test(word);
        if (!hasValidPattern) return false;
        
        const hasVowel = /[aeiou]/.test(word);
        const consonantClusters = /[bcdfghjklmnpqrstvwxyz]{4,}/.test(word);
        const repeatedLetters = /(.)\1{3,}/.test(word);
        
        return hasVowel && !consonantClusters && !repeatedLetters;
    }
    
    // Multiplayer Methods
    setupMultiplayerEventListeners() {
        document.getElementById('single-player-btn').addEventListener('click', () => this.switchToSinglePlayer());
        document.getElementById('multiplayer-btn').addEventListener('click', () => this.switchToMultiplayer());
        document.getElementById('host-game-btn').addEventListener('click', () => this.hostGame());
        document.getElementById('join-game-btn').addEventListener('click', () => this.joinGame());
        document.getElementById('copy-link-btn').addEventListener('click', () => this.copyGameLink());
    }
    
    switchToSinglePlayer() {
        this.isMultiplayer = false;
        document.getElementById('single-player-btn').classList.add('active');
        document.getElementById('multiplayer-btn').classList.remove('active');
        document.getElementById('multiplayer-setup').style.display = 'none';
        document.getElementById('current-player').style.display = 'none';
        document.getElementById('opponent-score').style.display = 'none';
        this.disconnectMultiplayer();
        this.newGame();
    }
    
    switchToMultiplayer() {
        document.getElementById('single-player-btn').classList.remove('active');
        document.getElementById('multiplayer-btn').classList.add('active');
        document.getElementById('multiplayer-setup').style.display = 'block';
        document.getElementById('current-player').style.display = 'block';
        document.getElementById('opponent-score').style.display = 'block';
    }
    
    async hostGame() {
        const nameInput = document.getElementById('player-name-input').value.trim();
        if (!nameInput) {
            this.showMessage('Please enter your name first!', 'error');
            return;
        }
        
        this.playerName = nameInput;
        this.gameId = this.generateGameId();
        this.isHost = true;
        this.isMultiplayer = true;
        this.playerId = 'player1';
        this.currentPlayer = 'player1';
        this.isMyTurn = true;
        
        try {
            this.peer = new Peer(this.gameId);
            
            this.peer.on('open', () => {
                this.updateConnectionStatus('Waiting for player to join...');
                this.showGameLink();
            });
            
            this.peer.on('connection', (conn) => {
                this.connection = conn;
                this.setupConnectionHandlers();
                this.updateConnectionStatus('Player connected! Starting game...');
                
                setTimeout(() => {
                    this.startMultiplayerGame();
                }, 1000);
            });
            
            this.peer.on('error', (err) => {
                console.error('Host peer error:', err);
                console.error('Host Game ID was:', this.gameId);
                this.updateConnectionStatus('Host connection error: ' + err.message);
            });
            
        } catch (error) {
            console.error('Failed to host game:', error);
            this.updateConnectionStatus('Failed to host game');
        }
    }
    
    async joinGame() {
        const gameId = document.getElementById('game-id-input').value.trim();
        const nameInput = document.getElementById('player-name-input').value.trim();
        
        if (!gameId) {
            this.showMessage('Please enter a game ID', 'error');
            return;
        }
        
        if (!nameInput) {
            this.showMessage('Please enter your name first!', 'error');
            return;
        }
        
        this.playerName = nameInput;
        this.isMultiplayer = true;
        this.isHost = false;
        this.playerId = 'player2';
        this.isMyTurn = false;
        
        try {
            this.peer = new Peer();
            
            this.peer.on('open', () => {
                this.connection = this.peer.connect(gameId);
                this.setupConnectionHandlers();
                this.updateConnectionStatus('Connecting to host...');
            });
            
            this.peer.on('error', (err) => {
                console.error('Guest peer error:', err);
                console.error('Guest trying to connect to Game ID:', gameId);
                this.updateConnectionStatus('Guest connection error: ' + err.message + ' (trying to connect to: ' + gameId + ')');
            });
            
        } catch (error) {
            console.error('Failed to join game:', error);
            this.updateConnectionStatus('Failed to join game');
        }
    }
    
    setupConnectionHandlers() {
        this.connection.on('open', () => {
            this.updateConnectionStatus('Connected! Game starting...');
            
            // Exchange player names
            this.sendMessage({
                type: 'playerName',
                playerName: this.playerName
            });
            
            if (!this.isHost) {
                this.startMultiplayerGame();
            }
        });
        
        this.connection.on('data', (data) => {
            this.handleMultiplayerMessage(data);
        });
        
        this.connection.on('close', () => {
            this.updateConnectionStatus('Connection lost');
            this.showMessage('Opponent disconnected', 'error');
        });
        
        this.connection.on('error', (err) => {
            console.error('Connection error:', err);
            this.updateConnectionStatus('Connection error');
        });
    }
    
    handleMultiplayerMessage(data) {
        switch (data.type) {
            case 'gameState':
                this.syncGameState(data.gameState);
                break;
            case 'wordSubmitted':
                this.handleOpponentWordSubmitted(data);
                break;
            case 'turnPassed':
                this.handleOpponentTurnPassed();
                break;
            case 'gameStarted':
                this.syncInitialGameState(data.gameState);
                break;
            case 'playerName':
                this.opponentName = data.playerName;
                this.updateDisplay();
                break;
        }
    }
    
    startMultiplayerGame() {
        this.newGame();
        document.getElementById('multiplayer-setup').style.display = 'none';
        this.updateConnectionStatus('Game in progress');
        
        if (this.isHost) {
            this.sendMessage({
                type: 'gameStarted',
                gameState: this.getGameState()
            });
        }
        
        this.updateTurnDisplay();
    }
    
    syncInitialGameState(gameState) {
        this.board = gameState.board;
        this.tileBag = gameState.tileBag;
        
        // Guest gets tiles from host's tileBag
        if (!this.isHost) {
            this.playerRack = [];
            this.fillPlayerRack(); // Fill guest's rack from the synced tile bag
            this.opponentScore = gameState.playerScore || 0;
        } else {
            // Host already has their tiles
            this.opponentScore = 0;
        }
        
        this.currentPlayer = gameState.currentPlayer;
        this.isMyTurn = this.currentPlayer === this.playerId;
        
        this.updateBoardDisplay();
        this.renderPlayerRack();
        this.updateDisplay();
        this.updateTurnDisplay();
    }
    
    syncGameState(gameState) {
        this.board = gameState.board;
        this.opponentScore = gameState.playerScore;
        this.currentPlayer = gameState.currentPlayer;
        this.isMyTurn = this.currentPlayer === this.playerId;
        
        this.updateBoardDisplay();
        this.updateDisplay();
        this.updateTurnDisplay();
    }
    
    sendMessage(message) {
        if (this.connection && this.connection.open) {
            this.connection.send(message);
        }
    }
    
    getGameState() {
        return {
            board: this.board,
            tileBag: this.tileBag,
            playerScore: this.score,
            opponentScore: this.opponentScore,
            currentPlayer: this.currentPlayer,
            hostRack: this.isHost ? this.playerRack : null,
            guestRack: !this.isHost ? this.playerRack : null
        };
    }
    
    generateGameId() {
        // Generate a simpler, more reliable Game ID
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }
    
    showGameLink() {
        // For local testing, use the full current URL
        let baseUrl;
        if (window.location.protocol === 'file:') {
            baseUrl = window.location.href.split('?')[0];
        } else {
            baseUrl = `${window.location.origin}${window.location.pathname}`;
        }
        
        const gameLink = `${baseUrl}?game=${this.gameId}`;
        document.getElementById('share-link').value = gameLink;
        document.getElementById('game-link').style.display = 'block';
        
        // Also show just the Game ID for manual entry
        this.updateConnectionStatus(`Game ID: ${this.gameId} - Share the link below or just the ID`);
    }
    
    copyGameLink() {
        const linkInput = document.getElementById('share-link');
        linkInput.select();
        document.execCommand('copy');
        this.showMessage('Game link copied to clipboard!', 'success');
    }
    
    checkUrlForGameId() {
        const urlParams = new URLSearchParams(window.location.search);
        const gameId = urlParams.get('game');
        if (gameId) {
            document.getElementById('game-id-input').value = gameId;
            this.switchToMultiplayer();
            
            // Show a message to help user understand what to do
            this.updateConnectionStatus(`Game ID "${gameId}" detected from shared link! Enter your name and click "Join Game" to connect.`);
            
            // Focus on name input and enhance the UI
            const nameInput = document.getElementById('player-name-input');
            if (nameInput) {
                nameInput.focus();
                nameInput.placeholder = 'Enter your name to join the game';
                nameInput.style.borderColor = '#28a745';
                nameInput.style.borderWidth = '3px';
            }
            
            // Highlight the join button
            const joinButton = document.getElementById('join-game-btn');
            if (joinButton) {
                joinButton.style.backgroundColor = '#28a745';
                joinButton.textContent = 'Join Game (Ready!)';
            }
        }
    }
    
    updateConnectionStatus(status) {
        document.getElementById('connection-status').textContent = status;
    }
    
    updateTurnDisplay() {
        const turnElement = document.getElementById('player-turn');
        if (this.isMultiplayer) {
            turnElement.textContent = this.isMyTurn ? 'Your turn' : "Opponent's turn";
        } else {
            turnElement.textContent = 'You';
        }
    }
    
    disconnectMultiplayer() {
        if (this.connection) {
            this.connection.close();
            this.connection = null;
        }
        if (this.peer) {
            this.peer.destroy();
            this.peer = null;
        }
        this.isMultiplayer = false;
        this.isHost = false;
        this.gameId = null;
    }
    
    switchTurns() {
        this.currentPlayer = this.currentPlayer === 'player1' ? 'player2' : 'player1';
        this.isMyTurn = this.currentPlayer === this.playerId;
        this.updateTurnDisplay();
    }
    
    handleOpponentWordSubmitted(data) {
        this.syncGameState(data.gameState);
        this.showMessage(`Opponent scored ${data.points} points!`, 'info');
    }
    
    handleOpponentTurnPassed() {
        this.switchTurns();
        this.showMessage('Opponent passed their turn', 'info');
    }
    
    async checkWord() {
        const wordInput = document.getElementById('word-to-check');
        const word = wordInput.value.trim().toUpperCase();
        
        if (!word) {
            this.showMessage('Please enter a word to check!', 'error');
            return;
        }
        
        const isValid = await this.isValidWord(word);
        if (isValid) {
            this.showMessage(`"${word}" is a valid word!`, 'success');
        } else {
            this.showMessage(`"${word}" is not a valid word!`, 'error');
        }
        
        wordInput.value = '';
    }
    
    passTurn() {
        if (this.isMultiplayer && !this.isMyTurn) {
            this.showMessage("It's not your turn!", 'error');
            return;
        }
        
        this.returnPlacedTiles();
        
        if (this.isMultiplayer) {
            this.switchTurns();
            this.sendMessage({
                type: 'turnPassed',
                gameState: this.getGameState()
            });
        }
        
        this.showMessage('Turn passed', 'info');
    }
    
    returnPlacedTiles() {
        for (const tile of this.placedTiles) {
            this.board[tile.row][tile.col] = null;
            this.playerRack.push(tile.letter);
        }
        this.placedTiles = [];
        this.updateBoardDisplay();
        this.renderPlayerRack();
    }
    
    shuffleRack() {
        this.playerRack = this.shuffle(this.playerRack);
        this.renderPlayerRack();
        this.showMessage('Rack shuffled!', 'info');
    }
    
    newGame() {
        this.board = Array(15).fill(null).map(() => Array(15).fill(null));
        this.tileBag = this.initializeTileBag();
        this.playerRack = [];
        this.score = 0;
        this.selectedTile = null;
        this.placedTiles = [];
        
        this.updateBoardDisplay();
        this.fillPlayerRack();
        this.updateDisplay();
        this.showMessage('New game started!', 'success');
    }
    
    onDragStart(e, index, source = 'board') {
        this.draggedTile = index;
        this.dragSource = source;
        e.dataTransfer.effectAllowed = 'move';
        e.target.style.opacity = '0.5';
    }
    
    onDragEnd(e) {
        e.target.style.opacity = '1';
        this.draggedTile = null;
        this.dragSource = null;
    }
    
    onDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }
    
    async onDrop(e, row, col) {
        e.preventDefault();
        if (this.draggedTile !== null && this.dragSource === 'rack' && !this.board[row][col]) {
            await this.placeTile(row, col, this.draggedTile);
        }
    }
    
    onDragOverRack(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }
    
    onDropRack(e, targetIndex) {
        e.preventDefault();
        if (this.draggedTile !== null && this.dragSource === 'rack' && this.draggedTile !== targetIndex) {
            const draggedLetter = this.playerRack[this.draggedTile];
            this.playerRack.splice(this.draggedTile, 1);
            
            const adjustedTargetIndex = this.draggedTile < targetIndex ? targetIndex - 1 : targetIndex;
            this.playerRack.splice(adjustedTargetIndex, 0, draggedLetter);
            
            this.renderPlayerRack();
        }
    }
    
    async selectJokerLetter() {
        return new Promise((resolve) => {
            const modal = document.createElement('div');
            modal.className = 'joker-modal';
            modal.innerHTML = `
                <div class="joker-content">
                    <h3>Select letter for joker tile:</h3>
                    <div class="letter-grid">
                        ${Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ').map(letter => 
                            `<button class="letter-btn" data-letter="${letter}">${letter}</button>`
                        ).join('')}
                    </div>
                    <button class="cancel-btn">Cancel</button>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            modal.addEventListener('click', (e) => {
                if (e.target.classList.contains('letter-btn')) {
                    const selectedLetter = e.target.dataset.letter;
                    document.body.removeChild(modal);
                    resolve(selectedLetter);
                } else if (e.target.classList.contains('cancel-btn')) {
                    document.body.removeChild(modal);
                    resolve(null);
                } else if (e.target === modal) {
                    document.body.removeChild(modal);
                    resolve(null);
                }
            });
        });
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('tiles-left').textContent = this.tileBag.length;
        
        // Update player names
        document.getElementById('player-name').textContent = this.playerName;
        
        if (this.isMultiplayer) {
            document.getElementById('opponent-score-value').textContent = this.opponentScore;
            document.getElementById('opponent-name').textContent = this.opponentName;
            this.updateTurnDisplay();
        }
    }
    
    showMessage(text, type) {
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        const message = document.createElement('div');
        message.className = `message ${type}`;
        message.textContent = text;
        document.body.appendChild(message);
        
        setTimeout(() => {
            if (message.parentNode) {
                message.remove();
            }
        }, 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ScrabbleGame();
});