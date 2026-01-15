import Phaser from 'phaser';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });

    // Game state
    this.buddy = null;
    this.pieces = [];
    this.silhouettes = [];
    this.carriedPiece = null;
    this.targetPosition = null;
    this.state = 'idle'; // idle, moving, carrying

    // Player cursor pieces
    this.cursorPieces = [];
  }

  create() {
    // Create research station area (top-left)
    this.researchStation = this.add.rectangle(80, 80, 120, 100, 0x4a4a6a);
    this.add.text(80, 80, '📚', { fontSize: '32px' }).setOrigin(0.5);
    this.add.text(80, 120, 'Research', { fontSize: '12px', color: '#888' }).setOrigin(0.5);

    // Create silhouette area (right side)
    this.createSilhouettes();

    // Create Buddy (the player character - a simple square with a face)
    this.createBuddy();

    // Scatter some initial pieces
    this.scatterPieces(5);

    // Input handling
    this.input.on('pointerdown', this.handleClick, this);
    this.input.on('pointermove', this.handleMouseMove, this);

    // Research station hover detection
    this.researchTimer = null;

    // Instructions
    this.add.text(400, 580, 'Click pieces to collect • Hover research station to generate more • Drop on silhouettes',
      { fontSize: '11px', color: '#666' }).setOrigin(0.5);
  }

  createBuddy() {
    const startX = 200;
    const startY = 300;

    // Buddy body (square)
    this.buddy = this.add.container(startX, startY);

    const body = this.add.rectangle(0, 0, 40, 40, 0xffcc00);
    body.setStrokeStyle(2, 0xdd9900);

    // Face
    const leftEye = this.add.circle(-8, -5, 4, 0x333333);
    const rightEye = this.add.circle(8, -5, 4, 0x333333);
    const smile = this.add.arc(0, 5, 10, 0, 180, false, 0x333333);
    smile.setStrokeStyle(2, 0x333333);
    smile.setClosePath(false);

    this.buddy.add([body, leftEye, rightEye, smile]);

    // Store references for eye movement
    this.buddy.leftEye = leftEye;
    this.buddy.rightEye = rightEye;
    this.buddy.body = body;

    // Buddy AI state
    this.buddyState = 'thinking';
    this.buddyTarget = null;
    this.buddyCarrying = null;
  }

  createSilhouettes() {
    const colors = [0xff6b6b, 0x4ecdc4, 0xffe66d];
    const positions = [
      { x: 650, y: 150 },
      { x: 650, y: 300 },
      { x: 650, y: 450 }
    ];

    positions.forEach((pos, i) => {
      // Random shape requirement (2-4 pieces)
      const required = Phaser.Math.Between(2, 4);
      const requiredColors = [];
      for (let j = 0; j < required; j++) {
        requiredColors.push(colors[Phaser.Math.Between(0, colors.length - 1)]);
      }

      const silhouette = {
        x: pos.x,
        y: pos.y,
        required: requiredColors,
        filled: [],
        graphics: null
      };

      this.drawSilhouette(silhouette);
      this.silhouettes.push(silhouette);
    });
  }

  drawSilhouette(silhouette) {
    if (silhouette.graphics) {
      silhouette.graphics.destroy();
    }

    const g = this.add.graphics();
    const startX = silhouette.x - (silhouette.required.length * 15);

    silhouette.required.forEach((color, i) => {
      const isFilled = i < silhouette.filled.length;
      const x = startX + i * 30;

      if (isFilled) {
        g.fillStyle(silhouette.filled[i], 1);
        g.fillRect(x, silhouette.y - 12, 24, 24);
      } else {
        g.lineStyle(2, color, 0.5);
        g.strokeRect(x, silhouette.y - 12, 24, 24);
      }
    });

    silhouette.graphics = g;
  }

  scatterPieces(count) {
    const colors = [0xff6b6b, 0x4ecdc4, 0xffe66d];

    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(150, 450);
      const y = Phaser.Math.Between(200, 500);
      const color = colors[Phaser.Math.Between(0, colors.length - 1)];

      this.createPiece(x, y, color);
    }
  }

  createPiece(x, y, color) {
    const piece = this.add.rectangle(x, y, 24, 24, color);
    piece.setStrokeStyle(2, Phaser.Display.Color.ValueToColor(color).darken(30).color);
    piece.pieceColor = color;
    piece.setInteractive();
    this.pieces.push(piece);
    return piece;
  }

  handleClick(pointer) {
    // Check if clicking on a piece
    const clickedPiece = this.pieces.find(p =>
      p.getBounds().contains(pointer.x, pointer.y) && !this.cursorPieces.includes(p)
    );

    if (clickedPiece) {
      // Add to cursor
      this.cursorPieces.push(clickedPiece);
      clickedPiece.setAlpha(0.8);
      return;
    }

    // Check if clicking on a silhouette to drop pieces
    if (this.cursorPieces.length > 0) {
      const clickedSilhouette = this.silhouettes.find(s => {
        const width = s.required.length * 30;
        return pointer.x > s.x - width/2 - 20 && pointer.x < s.x + width/2 + 20 &&
               pointer.y > s.y - 30 && pointer.y < s.y + 30;
      });

      if (clickedSilhouette) {
        this.dropPiecesOnSilhouette(clickedSilhouette);
      }
    }
  }

  handleMouseMove(pointer) {
    // Move cursor pieces
    this.cursorPieces.forEach((piece, i) => {
      piece.x = pointer.x + (i % 3) * 28;
      piece.y = pointer.y + Math.floor(i / 3) * 28;
    });

    // Buddy eyes follow mouse
    if (this.buddy) {
      const angle = Phaser.Math.Angle.Between(this.buddy.x, this.buddy.y, pointer.x, pointer.y);
      const eyeOffset = 3;
      this.buddy.leftEye.x = -8 + Math.cos(angle) * eyeOffset;
      this.buddy.leftEye.y = -5 + Math.sin(angle) * eyeOffset;
      this.buddy.rightEye.x = 8 + Math.cos(angle) * eyeOffset;
      this.buddy.rightEye.y = -5 + Math.sin(angle) * eyeOffset;
    }

    // Check if hovering over research station
    const overResearch = pointer.x < 140 && pointer.y < 130;
    if (overResearch && !this.researchTimer) {
      this.startResearch();
    } else if (!overResearch && this.researchTimer) {
      this.stopResearch();
    }
  }

  startResearch() {
    this.researchTimer = this.time.addEvent({
      delay: 800,
      callback: () => {
        // Generate a piece from cursor position
        const colors = [0xff6b6b, 0x4ecdc4, 0xffe66d];
        const color = colors[Phaser.Math.Between(0, colors.length - 1)];
        const x = Phaser.Math.Between(150, 350);
        const y = Phaser.Math.Between(250, 450);
        this.createPiece(x, y, color);
      },
      loop: true
    });
  }

  stopResearch() {
    if (this.researchTimer) {
      this.researchTimer.destroy();
      this.researchTimer = null;
    }
  }

  dropPiecesOnSilhouette(silhouette) {
    const toRemove = [];

    this.cursorPieces.forEach(piece => {
      // Check if this color is needed
      const needed = silhouette.required[silhouette.filled.length];
      if (needed && piece.pieceColor === needed) {
        silhouette.filled.push(piece.pieceColor);
        toRemove.push(piece);

        // Check if complete
        if (silhouette.filled.length === silhouette.required.length) {
          this.completeSilhouette(silhouette);
        }
      }
    });

    // Remove placed pieces
    toRemove.forEach(piece => {
      const cursorIdx = this.cursorPieces.indexOf(piece);
      if (cursorIdx > -1) this.cursorPieces.splice(cursorIdx, 1);

      const pieceIdx = this.pieces.indexOf(piece);
      if (pieceIdx > -1) this.pieces.splice(pieceIdx, 1);

      piece.destroy();
    });

    this.drawSilhouette(silhouette);
  }

  completeSilhouette(silhouette) {
    // Flash and reset
    this.cameras.main.flash(200, 255, 255, 255, true);

    // Reset silhouette after delay
    this.time.delayedCall(500, () => {
      silhouette.filled = [];

      // New random requirement
      const colors = [0xff6b6b, 0x4ecdc4, 0xffe66d];
      const required = Phaser.Math.Between(2, 4);
      silhouette.required = [];
      for (let j = 0; j < required; j++) {
        silhouette.required.push(colors[Phaser.Math.Between(0, colors.length - 1)]);
      }

      this.drawSilhouette(silhouette);
    });
  }

  update() {
    this.updateBuddyAI();
  }

  updateBuddyAI() {
    if (!this.buddy) return;

    const speed = 2;

    switch (this.buddyState) {
      case 'thinking':
        // Look for something to do
        if (this.pieces.length > 0 && !this.buddyCarrying) {
          // Find a piece not being carried by player
          const available = this.pieces.filter(p => !this.cursorPieces.includes(p));
          if (available.length > 0) {
            this.buddyTarget = available[0];
            this.buddyState = 'movingToPiece';
          }
        } else if (!this.buddyCarrying) {
          // Go to research station
          this.buddyTarget = { x: 80, y: 80 };
          this.buddyState = 'movingToResearch';
        }
        break;

      case 'movingToPiece':
        if (this.buddyTarget && this.pieces.includes(this.buddyTarget)) {
          this.moveBuddyToward(this.buddyTarget.x, this.buddyTarget.y, speed);

          if (Phaser.Math.Distance.Between(this.buddy.x, this.buddy.y, this.buddyTarget.x, this.buddyTarget.y) < 30) {
            // Pick up
            this.buddyCarrying = this.buddyTarget;
            this.buddyState = 'findingSilhouette';
          }
        } else {
          this.buddyState = 'thinking';
        }
        break;

      case 'findingSilhouette':
        // Find a silhouette that needs this color
        const needed = this.silhouettes.find(s => {
          const nextNeeded = s.required[s.filled.length];
          return nextNeeded === this.buddyCarrying.pieceColor;
        });

        if (needed) {
          this.buddyTarget = needed;
          this.buddyState = 'movingToSilhouette';
        } else {
          // Drop it and look for another
          this.buddyCarrying = null;
          this.buddyState = 'thinking';
        }
        break;

      case 'movingToSilhouette':
        if (this.buddyTarget && this.buddyCarrying) {
          this.moveBuddyToward(this.buddyTarget.x - 80, this.buddyTarget.y, speed);

          // Move carrying piece with buddy
          this.buddyCarrying.x = this.buddy.x + 25;
          this.buddyCarrying.y = this.buddy.y;

          if (Phaser.Math.Distance.Between(this.buddy.x, this.buddy.y, this.buddyTarget.x - 80, this.buddyTarget.y) < 30) {
            // Drop piece
            this.buddyTarget.filled.push(this.buddyCarrying.pieceColor);

            const idx = this.pieces.indexOf(this.buddyCarrying);
            if (idx > -1) this.pieces.splice(idx, 1);
            this.buddyCarrying.destroy();
            this.buddyCarrying = null;

            this.drawSilhouette(this.buddyTarget);

            // Check completion
            if (this.buddyTarget.filled.length === this.buddyTarget.required.length) {
              this.completeSilhouette(this.buddyTarget);
            }

            this.buddyState = 'thinking';
          }
        } else {
          this.buddyState = 'thinking';
        }
        break;

      case 'movingToResearch':
        this.moveBuddyToward(80, 80, speed);

        if (Phaser.Math.Distance.Between(this.buddy.x, this.buddy.y, 80, 80) < 30) {
          // Generate pieces
          this.scatterPieces(3);
          this.buddyState = 'thinking';
        }
        break;
    }
  }

  moveBuddyToward(targetX, targetY, speed) {
    const angle = Phaser.Math.Angle.Between(this.buddy.x, this.buddy.y, targetX, targetY);
    this.buddy.x += Math.cos(angle) * speed;
    this.buddy.y += Math.sin(angle) * speed;
  }
}
