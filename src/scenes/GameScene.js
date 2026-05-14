import Phaser from 'phaser';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });

    // Grid configuration
    this.tileSize = 40;
    this.gridWidth = 20;  // 800 / 40
    this.gridHeight = 15; // 600 / 40

    // Debug
    this.debugLog = true;
  }

  create() {
    // Initialize grid (null = empty, or reference to what's there)
    this.grid = [];
    for (let y = 0; y < this.gridHeight; y++) {
      this.grid[y] = [];
      for (let x = 0; x < this.gridWidth; x++) {
        this.grid[y][x] = null;
      }
    }

    // Draw grid lines (subtle)
    this.drawGrid();

    // Create research station (top-left)
    this.createResearchStation();

    // Create silhouette slots (right side)
    this.silhouettes = [];
    this.createSilhouettes();

    // Create pieces array
    this.pieces = [];

    // Spawn initial pieces
    this.spawnPieces(6);

    // Create Buddy
    this.createBuddy();

    // Player interaction
    this.cursorPieces = [];
    this.cursorTarget = { x: 0, y: 0 }; // Where pieces want to go
    this.cursorVelocity = { x: 0, y: 0 }; // For spring physics
    this.input.on('pointerdown', this.handleClick, this);
    this.input.on('pointermove', this.handleMouseMove, this);

    // Research hover timer
    this.researchTimer = null;

    // Instructions
    this.add.text(400, 580, 'Click pieces to collect • Hover research station to generate • Drop on slots',
      { fontSize: '11px', color: '#666' }).setOrigin(0.5);
  }

  log(message) {
    if (this.debugLog) {
      console.log(`[Buddy] ${message}`);
    }
  }

  getColorName(color) {
    if (color === 0xff6b6b) return 'RED';
    if (color === 0x4ecdc4) return 'TEAL';
    if (color === 0xffe66d) return 'YELLOW';
    return 'UNKNOWN';
  }

  // Convert grid position to pixel position (center of tile)
  gridToPixel(gridX, gridY) {
    return {
      x: gridX * this.tileSize + this.tileSize / 2,
      y: gridY * this.tileSize + this.tileSize / 2
    };
  }

  // Convert pixel position to grid position
  pixelToGrid(pixelX, pixelY) {
    return {
      x: Math.floor(pixelX / this.tileSize),
      y: Math.floor(pixelY / this.tileSize)
    };
  }

  drawGrid() {
    const graphics = this.add.graphics();
    graphics.lineStyle(1, 0x3d3d54, 0.3);

    // Vertical lines
    for (let x = 0; x <= this.gridWidth; x++) {
      graphics.moveTo(x * this.tileSize, 0);
      graphics.lineTo(x * this.tileSize, this.gridHeight * this.tileSize);
    }

    // Horizontal lines
    for (let y = 0; y <= this.gridHeight; y++) {
      graphics.moveTo(0, y * this.tileSize);
      graphics.lineTo(this.gridWidth * this.tileSize, y * this.tileSize);
    }

    graphics.strokePath();
  }

  createResearchStation() {
    // Research station occupies grid cells 0-2, 0-2
    this.researchBounds = { x1: 0, y1: 0, x2: 2, y2: 2 };

    const pos = this.gridToPixel(1, 1);
    this.add.rectangle(pos.x, pos.y, this.tileSize * 3 - 4, this.tileSize * 3 - 4, 0x4a4a6a);
    this.add.text(pos.x, pos.y - 10, '📚', { fontSize: '28px' }).setOrigin(0.5);
    this.add.text(pos.x, pos.y + 20, 'Research', { fontSize: '10px', color: '#888' }).setOrigin(0.5);

    // Mark grid cells as research station
    for (let y = this.researchBounds.y1; y <= this.researchBounds.y2; y++) {
      for (let x = this.researchBounds.x1; x <= this.researchBounds.x2; x++) {
        this.grid[y][x] = { type: 'research' };
      }
    }
  }

  createSilhouettes() {
    const colors = [0xff6b6b, 0x4ecdc4, 0xffe66d];

    // Create 3 silhouette rows on the right side
    const silhouetteConfigs = [
      { startX: 15, y: 2, count: 3 },
      { startX: 15, y: 6, count: 4 },
      { startX: 15, y: 10, count: 3 }
    ];

    silhouetteConfigs.forEach(config => {
      for (let i = 0; i < config.count; i++) {
        const gridX = config.startX + i;
        const gridY = config.y;
        const requiredColor = colors[Phaser.Math.Between(0, colors.length - 1)];

        const slot = {
          gridX,
          gridY,
          requiredColor,
          filled: false,
          filledColor: null,
          sprite: null
        };

        this.drawSlot(slot);
        this.silhouettes.push(slot);
        this.grid[gridY][gridX] = { type: 'silhouette', slot };
      }
    });
  }

  drawSlot(slot) {
    if (slot.sprite) slot.sprite.destroy();

    const pos = this.gridToPixel(slot.gridX, slot.gridY);
    const size = this.tileSize - 6;

    if (slot.filled) {
      // Filled slot - solid color
      slot.sprite = this.add.rectangle(pos.x, pos.y, size, size, slot.filledColor);
      slot.sprite.setStrokeStyle(2, Phaser.Display.Color.ValueToColor(slot.filledColor).darken(30).color);
    } else {
      // Empty slot - dashed outline
      slot.sprite = this.add.rectangle(pos.x, pos.y, size, size);
      slot.sprite.setStrokeStyle(2, slot.requiredColor, 0.6);
      slot.sprite.setFillStyle(slot.requiredColor, 0.1);
    }
  }

  spawnPieces(count) {
    const colors = [0xff6b6b, 0x4ecdc4, 0xffe66d];

    // Spawn area: columns 3-11, rows 3-12
    const spawnBounds = { x1: 3, y1: 3, x2: 11, y2: 12 };

    for (let i = 0; i < count; i++) {
      // Find empty cell
      let gridX, gridY;
      let attempts = 0;
      do {
        gridX = Phaser.Math.Between(spawnBounds.x1, spawnBounds.x2);
        gridY = Phaser.Math.Between(spawnBounds.y1, spawnBounds.y2);
        attempts++;
      } while (this.grid[gridY][gridX] !== null && attempts < 50);

      if (attempts >= 50) continue; // No space

      const color = colors[Phaser.Math.Between(0, colors.length - 1)];
      this.createPiece(gridX, gridY, color);
    }
  }

  createPiece(gridX, gridY, color) {
    const pos = this.gridToPixel(gridX, gridY);
    const size = this.tileSize - 6;

    const sprite = this.add.rectangle(pos.x, pos.y, size, size, color);
    sprite.setStrokeStyle(2, Phaser.Display.Color.ValueToColor(color).darken(30).color);

    const piece = {
      gridX,
      gridY,
      color,
      sprite
    };

    this.pieces.push(piece);
    this.grid[gridY][gridX] = { type: 'piece', piece };

    return piece;
  }

  removePiece(piece) {
    // Remove from grid
    if (this.grid[piece.gridY] && this.grid[piece.gridY][piece.gridX]) {
      const cell = this.grid[piece.gridY][piece.gridX];
      if (cell && cell.type === 'piece' && cell.piece === piece) {
        this.grid[piece.gridY][piece.gridX] = null;
      }
    }

    // Remove from pieces array
    const idx = this.pieces.indexOf(piece);
    if (idx > -1) this.pieces.splice(idx, 1);

    // Destroy sprite
    if (piece.sprite) piece.sprite.destroy();
  }

  createBuddy() {
    const startGridX = 6;
    const startGridY = 7;
    const pos = this.gridToPixel(startGridX, startGridY);

    // Buddy container
    this.buddy = this.add.container(pos.x, pos.y);

    const size = this.tileSize - 4;
    const body = this.add.rectangle(0, 0, size, size, 0xffcc00);
    body.setStrokeStyle(2, 0xdd9900);

    // Face
    const eyeSize = 4;
    const leftEye = this.add.circle(-7, -5, eyeSize, 0x333333);
    const rightEye = this.add.circle(7, -5, eyeSize, 0x333333);

    // Smile
    const smile = this.add.graphics();
    smile.lineStyle(2, 0x333333);
    smile.beginPath();
    smile.arc(0, 3, 8, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(160), false);
    smile.strokePath();

    this.buddy.add([body, leftEye, rightEye, smile]);

    // Store references
    this.buddy.leftEye = leftEye;
    this.buddy.rightEye = rightEye;
    this.buddy.body = body;

    // Grid position
    this.buddy.gridX = startGridX;
    this.buddy.gridY = startGridY;

    // Movement state
    this.buddy.isMoving = false;
    this.buddy.path = [];
    this.buddy.facing = 'right'; // up, down, left, right

    // Carrying state
    this.buddy.carrying = null; // Reference to carried piece

    // AI state
    this.buddyState = 'thinking';
    this.buddyTarget = null; // Target piece or slot

    // Mark grid
    this.grid[startGridY][startGridX] = { type: 'buddy' };
  }

  // ==================== A* PATHFINDING ====================

  findPath(startX, startY, endX, endY, canEndOnTarget = false) {
    // A* pathfinding
    const openSet = [];
    const closedSet = new Set();
    const cameFrom = new Map();
    const gScore = new Map();
    const fScore = new Map();

    const key = (x, y) => `${x},${y}`;
    const heuristic = (x1, y1, x2, y2) => Math.abs(x1 - x2) + Math.abs(y1 - y2);

    openSet.push({ x: startX, y: startY });
    gScore.set(key(startX, startY), 0);
    fScore.set(key(startX, startY), heuristic(startX, startY, endX, endY));

    while (openSet.length > 0) {
      // Get node with lowest fScore
      openSet.sort((a, b) => (fScore.get(key(a.x, a.y)) || Infinity) - (fScore.get(key(b.x, b.y)) || Infinity));
      const current = openSet.shift();

      if (current.x === endX && current.y === endY) {
        // Reconstruct path
        const path = [];
        let curr = key(endX, endY);
        while (cameFrom.has(curr)) {
          const [x, y] = curr.split(',').map(Number);
          path.unshift({ x, y });
          curr = cameFrom.get(curr);
        }
        return path;
      }

      closedSet.add(key(current.x, current.y));

      // Check neighbors (4-directional)
      const neighbors = [
        { x: current.x, y: current.y - 1 },
        { x: current.x, y: current.y + 1 },
        { x: current.x - 1, y: current.y },
        { x: current.x + 1, y: current.y }
      ];

      for (const neighbor of neighbors) {
        const { x, y } = neighbor;

        // Bounds check
        if (x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) continue;

        // Skip if in closed set
        if (closedSet.has(key(x, y))) continue;

        // Check if walkable
        const isTarget = (x === endX && y === endY);
        if (!this.isWalkable(x, y) && !(isTarget && canEndOnTarget)) continue;

        const tentativeG = (gScore.get(key(current.x, current.y)) || Infinity) + 1;

        if (!openSet.find(n => n.x === x && n.y === y)) {
          openSet.push({ x, y });
        } else if (tentativeG >= (gScore.get(key(x, y)) || Infinity)) {
          continue;
        }

        cameFrom.set(key(x, y), key(current.x, current.y));
        gScore.set(key(x, y), tentativeG);
        fScore.set(key(x, y), tentativeG + heuristic(x, y, endX, endY));
      }
    }

    return []; // No path found
  }

  // Find path to be adjacent to target
  findPathToAdjacent(startX, startY, targetX, targetY) {
    // Try all adjacent cells and find shortest path
    const adjacentCells = [
      { x: targetX, y: targetY - 1 },
      { x: targetX, y: targetY + 1 },
      { x: targetX - 1, y: targetY },
      { x: targetX + 1, y: targetY }
    ];

    let shortestPath = null;

    for (const cell of adjacentCells) {
      if (cell.x < 0 || cell.x >= this.gridWidth || cell.y < 0 || cell.y >= this.gridHeight) continue;
      if (!this.isWalkable(cell.x, cell.y)) continue;

      const path = this.findPath(startX, startY, cell.x, cell.y);
      if (path.length > 0 && (shortestPath === null || path.length < shortestPath.length)) {
        shortestPath = path;
      }
    }

    // Also check if already adjacent
    if (this.isAdjacent(startX, startY, targetX, targetY)) {
      return []; // Already there
    }

    return shortestPath || [];
  }

  isWalkable(x, y) {
    if (x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) return false;
    const cell = this.grid[y][x];
    if (cell === null) return true;
    if (cell.type === 'research') return true; // Can walk on research station
    return false;
  }

  isAdjacent(x1, y1, x2, y2) {
    return (Math.abs(x1 - x2) + Math.abs(y1 - y2)) === 1;
  }

  // ==================== BUDDY MOVEMENT ====================

  moveBuddyAlongPath() {
    if (this.buddy.isMoving || this.buddy.path.length === 0) return;

    const next = this.buddy.path.shift();

    // Update facing direction
    if (next.x > this.buddy.gridX) this.buddy.facing = 'right';
    else if (next.x < this.buddy.gridX) this.buddy.facing = 'left';
    else if (next.y > this.buddy.gridY) this.buddy.facing = 'down';
    else if (next.y < this.buddy.gridY) this.buddy.facing = 'up';

    // Update grid
    this.grid[this.buddy.gridY][this.buddy.gridX] = null;
    this.buddy.gridX = next.x;
    this.buddy.gridY = next.y;
    this.grid[next.y][next.x] = { type: 'buddy' };

    // Tween to new position
    const targetPos = this.gridToPixel(next.x, next.y);
    this.buddy.isMoving = true;

    this.tweens.add({
      targets: this.buddy,
      x: targetPos.x,
      y: targetPos.y,
      duration: 150,
      ease: 'Linear',
      onUpdate: () => {
        // Move carried piece with buddy
        if (this.buddy.carrying) {
          this.updateCarriedPiecePosition();
        }
      },
      onComplete: () => {
        this.buddy.isMoving = false;
      }
    });
  }

  updateCarriedPiecePosition() {
    if (!this.buddy.carrying) return;

    const offset = this.tileSize;
    let offsetX = 0, offsetY = 0;

    // Piece stays on the opposite side of facing direction
    switch (this.buddy.facing) {
      case 'right': offsetX = -offset; break;
      case 'left': offsetX = offset; break;
      case 'down': offsetY = -offset; break;
      case 'up': offsetY = offset; break;
    }

    this.buddy.carrying.sprite.x = this.buddy.x + offsetX;
    this.buddy.carrying.sprite.y = this.buddy.y + offsetY;
  }

  // ==================== PIECE INTERACTION ====================

  pickupPiece(piece) {
    if (this.buddy.carrying) return false;

    this.log(`Picking up ${this.getColorName(piece.color)} piece`);

    // Remove from grid (but keep sprite)
    this.grid[piece.gridY][piece.gridX] = null;

    // Remove from pieces array
    const idx = this.pieces.indexOf(piece);
    if (idx > -1) this.pieces.splice(idx, 1);

    // Attach to buddy
    this.buddy.carrying = piece;
    this.updateCarriedPiecePosition();

    return true;
  }

  dropPieceInSlot(slot) {
    if (!this.buddy.carrying) return false;
    if (slot.filled) return false;
    if (this.buddy.carrying.color !== slot.requiredColor) return false;

    this.log(`Dropping ${this.getColorName(this.buddy.carrying.color)} piece in slot`);

    // Fill the slot
    slot.filled = true;
    slot.filledColor = this.buddy.carrying.color;
    this.drawSlot(slot);

    // Destroy carried piece
    this.buddy.carrying.sprite.destroy();
    this.buddy.carrying = null;

    // Check if row is complete (optional celebration)
    this.checkCompletion();

    return true;
  }

  checkCompletion() {
    // Group silhouettes by row (same y)
    const rows = {};
    this.silhouettes.forEach(s => {
      if (!rows[s.gridY]) rows[s.gridY] = [];
      rows[s.gridY].push(s);
    });

    for (const [y, slots] of Object.entries(rows)) {
      if (slots.every(s => s.filled)) {
        this.log(`Row ${y} COMPLETE!`);
        this.cameras.main.flash(200, 255, 255, 255, true);

        // Reset this row after delay
        this.time.delayedCall(500, () => {
          const colors = [0xff6b6b, 0x4ecdc4, 0xffe66d];
          slots.forEach(slot => {
            slot.filled = false;
            slot.filledColor = null;
            slot.requiredColor = colors[Phaser.Math.Between(0, colors.length - 1)];
            this.drawSlot(slot);
          });
        });
      }
    }
  }

  // ==================== BUDDY AI ====================

  updateBuddyAI() {
    if (!this.buddy || this.buddy.isMoving) return;

    // If we have a path, follow it
    if (this.buddy.path.length > 0) {
      this.moveBuddyAlongPath();
      return;
    }

    // State machine
    switch (this.buddyState) {
      case 'thinking':
        this.decideNextAction();
        break;

      case 'movingToPiece':
        // Check if we're adjacent to target
        if (this.buddyTarget && this.isAdjacent(this.buddy.gridX, this.buddy.gridY, this.buddyTarget.gridX, this.buddyTarget.gridY)) {
          // Check if piece still exists
          const cell = this.grid[this.buddyTarget.gridY][this.buddyTarget.gridX];
          if (cell && cell.type === 'piece') {
            this.pickupPiece(cell.piece);
            this.buddyState = 'thinking';
          } else {
            this.log('Piece no longer there, rethinking...');
            this.buddyTarget = null;
            this.buddyState = 'thinking';
          }
        } else if (this.buddy.path.length === 0) {
          // Path is empty but not adjacent - recalculate or rethink
          this.buddyTarget = null;
          this.buddyState = 'thinking';
        }
        break;

      case 'movingToSlot':
        // Check if we're adjacent to target slot
        if (this.buddyTarget && this.isAdjacent(this.buddy.gridX, this.buddy.gridY, this.buddyTarget.gridX, this.buddyTarget.gridY)) {
          // Check if slot still needs this color
          if (!this.buddyTarget.filled && this.buddy.carrying && this.buddyTarget.requiredColor === this.buddy.carrying.color) {
            this.dropPieceInSlot(this.buddyTarget);
            this.buddyState = 'thinking';
          } else {
            this.log('Slot no longer valid, rethinking...');
            this.buddyTarget = null;
            this.buddyState = 'thinking';
          }
        } else if (this.buddy.path.length === 0) {
          this.buddyTarget = null;
          this.buddyState = 'thinking';
        }
        break;

      case 'movingToResearch':
        // Check if at research station
        if (this.buddy.gridX >= this.researchBounds.x1 && this.buddy.gridX <= this.researchBounds.x2 &&
            this.buddy.gridY >= this.researchBounds.y1 && this.buddy.gridY <= this.researchBounds.y2) {
          this.log('Researching... spawning new pieces');
          this.spawnPieces(3);
          this.buddyState = 'thinking';
        } else if (this.buddy.path.length === 0) {
          this.buddyState = 'thinking';
        }
        break;
    }
  }

  decideNextAction() {
    // Priority 1: If carrying, find a slot to deliver
    if (this.buddy.carrying) {
      const slot = this.findBestSlot(this.buddy.carrying.color);
      if (slot) {
        const path = this.findPathToAdjacent(this.buddy.gridX, this.buddy.gridY, slot.gridX, slot.gridY);
        if (path.length > 0 || this.isAdjacent(this.buddy.gridX, this.buddy.gridY, slot.gridX, slot.gridY)) {
          this.buddyTarget = slot;
          this.buddy.path = path;
          this.buddyState = 'movingToSlot';
          this.log(`Delivering ${this.getColorName(this.buddy.carrying.color)} to slot at (${slot.gridX},${slot.gridY})`);
          return;
        }
      }
      // No valid slot - drop piece? For now, keep looking
      this.log(`No slot needs ${this.getColorName(this.buddy.carrying.color)}, will keep searching`);
    }

    // Priority 2: Find a useful piece to pick up (one that matches a slot need)
    if (!this.buddy.carrying) {
      const piece = this.findBestPiece();
      if (piece) {
        const path = this.findPathToAdjacent(this.buddy.gridX, this.buddy.gridY, piece.gridX, piece.gridY);
        if (path.length > 0 || this.isAdjacent(this.buddy.gridX, this.buddy.gridY, piece.gridX, piece.gridY)) {
          this.buddyTarget = piece;
          this.buddy.path = path;
          this.buddyState = 'movingToPiece';
          this.log(`Going to pick up ${this.getColorName(piece.color)} at (${piece.gridX},${piece.gridY}), path length: ${path.length}`);
          return;
        }
      }
    }

    // Priority 3: Go to research station to spawn more pieces
    if (!this.buddy.carrying) {
      const researchTarget = { x: 1, y: 1 }; // Center of research station
      const path = this.findPath(this.buddy.gridX, this.buddy.gridY, researchTarget.x, researchTarget.y);
      if (path.length > 0) {
        this.buddy.path = path;
        this.buddyState = 'movingToResearch';
        this.log('No useful pieces, going to research');
        return;
      }
    }

    // Nothing to do - wait
    this.log('Waiting...');
  }

  findBestPiece() {
    // Get all colors needed by unfilled slots
    const neededColors = new Set();
    this.silhouettes.forEach(s => {
      if (!s.filled) neededColors.add(s.requiredColor);
    });

    // Filter pieces that aren't held by player and match needed colors
    const usefulPieces = this.pieces.filter(p =>
      !this.cursorPieces.includes(p) && neededColors.has(p.color)
    );

    if (usefulPieces.length === 0) return null;

    // Find closest useful piece
    let closest = null;
    let closestDist = Infinity;

    for (const piece of usefulPieces) {
      const dist = Math.abs(piece.gridX - this.buddy.gridX) + Math.abs(piece.gridY - this.buddy.gridY);
      if (dist < closestDist) {
        closestDist = dist;
        closest = piece;
      }
    }

    return closest;
  }

  findBestSlot(color) {
    // Find closest unfilled slot that needs this color
    const matchingSlots = this.silhouettes.filter(s => !s.filled && s.requiredColor === color);

    if (matchingSlots.length === 0) return null;

    let closest = null;
    let closestDist = Infinity;

    for (const slot of matchingSlots) {
      const dist = Math.abs(slot.gridX - this.buddy.gridX) + Math.abs(slot.gridY - this.buddy.gridY);
      if (dist < closestDist) {
        closestDist = dist;
        closest = slot;
      }
    }

    return closest;
  }

  // ==================== PLAYER INTERACTION ====================

  handleClick(pointer) {
    const gridPos = this.pixelToGrid(pointer.x, pointer.y);

    // Check if clicking on a piece to pick up
    const cell = this.grid[gridPos.y]?.[gridPos.x];
    if (cell && cell.type === 'piece' && !this.cursorPieces.includes(cell.piece)) {
      // Initialize cursor target if first piece
      if (this.cursorPieces.length === 0) {
        this.cursorTarget.x = pointer.x;
        this.cursorTarget.y = pointer.y + 30;
      }

      // Initialize physics position at current sprite location
      cell.piece.physicsPos = { x: cell.piece.sprite.x, y: cell.piece.sprite.y };
      cell.piece.velocity = { x: 0, y: 0 };

      // Add to cursor
      this.cursorPieces.push(cell.piece);
      cell.piece.sprite.setAlpha(0.9);

      // Remove from grid
      this.grid[gridPos.y][gridPos.x] = null;
      const idx = this.pieces.indexOf(cell.piece);
      if (idx > -1) this.pieces.splice(idx, 1);

      return;
    }

    // Check if clicking on a slot to drop pieces
    if (this.cursorPieces.length > 0 && cell && cell.type === 'silhouette') {
      const slot = cell.slot;
      if (!slot.filled) {
        // Find a matching piece in cursor
        const matchingPiece = this.cursorPieces.find(p => p.color === slot.requiredColor);
        if (matchingPiece) {
          // Fill the slot
          slot.filled = true;
          slot.filledColor = matchingPiece.color;
          this.drawSlot(slot);

          // Remove from cursor
          const idx = this.cursorPieces.indexOf(matchingPiece);
          if (idx > -1) this.cursorPieces.splice(idx, 1);
          matchingPiece.sprite.destroy();

          this.checkCompletion();
        }
      }
    }
  }

  handleMouseMove(pointer) {
    // Update target position (30px below cursor)
    this.cursorTarget.x = pointer.x;
    this.cursorTarget.y = pointer.y + 30;

    // Check for auto-snap to nearby slots
    if (this.cursorPieces.length > 0) {
      this.checkAutoSnap(pointer);
    }

    // Buddy eyes follow mouse
    if (this.buddy) {
      const angle = Phaser.Math.Angle.Between(this.buddy.x, this.buddy.y, pointer.x, pointer.y);
      const eyeOffset = 3;
      this.buddy.leftEye.x = -7 + Math.cos(angle) * eyeOffset;
      this.buddy.leftEye.y = -5 + Math.sin(angle) * eyeOffset;
      this.buddy.rightEye.x = 7 + Math.cos(angle) * eyeOffset;
      this.buddy.rightEye.y = -5 + Math.sin(angle) * eyeOffset;
    }

    // Research station hover
    const gridPos = this.pixelToGrid(pointer.x, pointer.y);
    const overResearch = gridPos.x >= this.researchBounds.x1 && gridPos.x <= this.researchBounds.x2 &&
                         gridPos.y >= this.researchBounds.y1 && gridPos.y <= this.researchBounds.y2;

    if (overResearch && !this.researchTimer) {
      this.startResearch();
    } else if (!overResearch && this.researchTimer) {
      this.stopResearch();
    }
  }

  checkAutoSnap(pointer) {
    const snapDistance = 50; // Pixels to trigger auto-snap

    for (const slot of this.silhouettes) {
      if (slot.filled) continue;

      const slotPos = this.gridToPixel(slot.gridX, slot.gridY);
      const dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, slotPos.x, slotPos.y);

      if (dist < snapDistance) {
        // Find a matching piece
        const matchingPiece = this.cursorPieces.find(p => p.color === slot.requiredColor);
        if (matchingPiece) {
          // Auto-snap!
          slot.filled = true;
          slot.filledColor = matchingPiece.color;
          this.drawSlot(slot);

          // Remove from cursor
          const idx = this.cursorPieces.indexOf(matchingPiece);
          if (idx > -1) this.cursorPieces.splice(idx, 1);
          matchingPiece.sprite.destroy();

          this.checkCompletion();
          return; // Only snap one at a time
        }
      }
    }
  }

  updateCursorPieces() {
    if (this.cursorPieces.length === 0) return;

    // Spring physics constants
    const springStrength = 0.15;
    const damping = 0.75;

    // Get the lead piece position (or initialize if first frame)
    const leadPiece = this.cursorPieces[0];
    if (!leadPiece.physicsPos) {
      leadPiece.physicsPos = { x: leadPiece.sprite.x, y: leadPiece.sprite.y };
      leadPiece.velocity = { x: 0, y: 0 };
    }

    // Spring physics for lead piece toward target
    const dx = this.cursorTarget.x - leadPiece.physicsPos.x;
    const dy = this.cursorTarget.y - leadPiece.physicsPos.y;

    leadPiece.velocity.x += dx * springStrength;
    leadPiece.velocity.y += dy * springStrength;
    leadPiece.velocity.x *= damping;
    leadPiece.velocity.y *= damping;

    leadPiece.physicsPos.x += leadPiece.velocity.x;
    leadPiece.physicsPos.y += leadPiece.velocity.y;

    leadPiece.sprite.x = leadPiece.physicsPos.x;
    leadPiece.sprite.y = leadPiece.physicsPos.y;

    // Other pieces follow the lead piece with chain physics
    for (let i = 1; i < this.cursorPieces.length; i++) {
      const piece = this.cursorPieces[i];
      const prevPiece = this.cursorPieces[i - 1];

      if (!piece.physicsPos) {
        piece.physicsPos = { x: piece.sprite.x, y: piece.sprite.y };
        piece.velocity = { x: 0, y: 0 };
      }

      // Target position: offset from previous piece
      const offsetX = (i % 3) * (this.tileSize + 4);
      const offsetY = Math.floor(i / 3) * (this.tileSize + 4);
      const targetX = this.cursorPieces[0].physicsPos.x + offsetX;
      const targetY = this.cursorPieces[0].physicsPos.y + offsetY;

      const pdx = targetX - piece.physicsPos.x;
      const pdy = targetY - piece.physicsPos.y;

      piece.velocity.x += pdx * springStrength;
      piece.velocity.y += pdy * springStrength;
      piece.velocity.x *= damping;
      piece.velocity.y *= damping;

      piece.physicsPos.x += piece.velocity.x;
      piece.physicsPos.y += piece.velocity.y;

      piece.sprite.x = piece.physicsPos.x;
      piece.sprite.y = piece.physicsPos.y;
    }
  }

  startResearch() {
    this.researchTimer = this.time.addEvent({
      delay: 600,
      callback: () => this.spawnPieces(1),
      loop: true
    });
  }

  stopResearch() {
    if (this.researchTimer) {
      this.researchTimer.destroy();
      this.researchTimer = null;
    }
  }

  // ==================== GAME LOOP ====================

  update() {
    // Invalidate buddy target if player grabbed it
    if (this.buddyTarget && this.cursorPieces.some(p => p === this.buddyTarget)) {
      this.log('Player grabbed my target!');
      this.buddyTarget = null;
      this.buddy.path = [];
      this.buddyState = 'thinking';
    }

    // Update cursor piece physics (spring follow)
    this.updateCursorPieces();

    this.updateBuddyAI();
  }
}
