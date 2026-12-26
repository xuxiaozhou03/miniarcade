import Phaser from 'phaser';
import Match from 'phaser4-rex-plugins/plugins/board/match/Match.js';

export class RexBoardScene extends Phaser.Scene {
  private status?: HTMLElement;
  private board?: any;
  private matcher?: Match;

  constructor() {
    super('RexBoardScene');
  }

  create(): void {
    this.status = document.querySelector<HTMLElement>('#lab-status') ?? undefined;
    if (this.status) {
      this.status.style.display = 'block';
      this.status.textContent = 'RexBoard 8×8 board ready';
      this.status.dataset.boardReady = 'true';
    }

    const cellSize = Math.min(44, (this.scale.width - 32) / 8);
    const boardLeft = (this.scale.width - cellSize * 8) / 2;
    const boardTop = (this.scale.height - cellSize * 8) / 2;
    // RexBoard grid x/y are the world position of tile (0, 0)'s center,
    // not the outer top-left edge of the full board.
    const gridOriginX = boardLeft + cellSize / 2;
    const gridOriginY = boardTop + cellSize / 2;
    if (this.status) {
      this.status.dataset.boardLeft = String(boardLeft);
      this.status.dataset.boardTop = String(boardTop);
      this.status.dataset.boardPixelSize = String(cellSize * 8);
      this.status.dataset.cellSize = String(cellSize);
    }
    const board = (this as any).rexBoard.add.board({
      grid: {
        gridType: 'quadGrid',
        x: gridOriginX,
        y: gridOriginY,
        cellWidth: cellSize,
        cellHeight: cellSize,
        type: 'orthogonal',
        dir: '4dir',
      },
      width: 8,
      height: 8,
    });
    this.board = board;

    const colors = [0x5d86c7, 0xd47a73];
    const chess: any[][] = [];
    for (let y = 0; y < 8; y++) {
      chess[y] = [];
      for (let x = 0; x < 8; x++) {
        const symbol = (x + y) % 2 === 0 ? 'A' : 'B';
        const tile = this.add.rectangle(0, 0, cellSize - 6, cellSize - 6, colors[symbol === 'A' ? 0 : 1]);
        tile.setStrokeStyle(2, 0xffffff, 0.22);
        tile.setData('symbol', symbol);
        board.addChess(tile, x, y, 0, true);
        chess[y][x] = tile;
      }
    }

    const matcher = new Match({ board, wildcard: '*' });
    this.matcher = matcher;
    matcher.refreshSymbols((tileXY, targetBoard) => {
      const piece = targetBoard.tileXYZToChess(tileXY.x, tileXY.y, 0) as Phaser.GameObjects.GameObject & { getData(key: string): unknown };
      return piece?.getData('symbol') ?? null;
    });

    const first = board.tileXYToWorldXY(3, 4);
    const topLeft = board.tileXYToWorldXY(0, 0);
    const bottomRight = board.tileXYToWorldXY(7, 7);
    if (this.status) {
      this.status.dataset.firstTileX = String(topLeft.x);
      this.status.dataset.firstTileY = String(topLeft.y);
      this.status.dataset.lastTileX = String(bottomRight.x);
      this.status.dataset.lastTileY = String(bottomRight.y);
      this.status.dataset.boardWidth = String(board.width);
      this.status.dataset.boardHeight = String(board.height);
      this.status.dataset.chessCount = String(board.chessCount);
      this.status.dataset.tileX = String(first.x);
      this.status.dataset.tileY = String(first.y);
    }

    board.setInteractive({ useTouchZone: false });
    board.on('tiledown', (_pointer: Phaser.Input.Pointer, tileXY: { x: number; y: number }) => {
      if (this.status) this.status.dataset.lastTile = `${tileXY.x},${tileXY.y}`;
    });

    const pieceA = chess[1][1];
    const pieceB = chess[2][1];
    board.swapChess(pieceA, pieceB, false);
    board.gridAlign(pieceA, 1, 2);
    board.gridAlign(pieceB, 1, 1);
    matcher.refreshSymbols((tileXY, targetBoard) => {
      const piece = targetBoard.tileXYZToChess(tileXY.x, tileXY.y, 0) as Phaser.GameObjects.GameObject & { getData(key: string): unknown };
      return piece?.getData('symbol') ?? null;
    });
    const matches: string[][] = [];
    matcher.match(3, match => {
      matches.push(match.tileXY.map(({ x, y }) => `${x},${y}`));
    });
    const aPosition = board.chessToTileXYZ(pieceA);
    if (this.status) {
      this.status.dataset.swapModelUpdated = String(aPosition?.x === 1 && aPosition?.y === 2);
      this.status.dataset.matchCount = String(matches.length);
      this.status.dataset.matches = JSON.stringify(matches);
    }

    board.once('destroy', () => {
      if (this.status) this.status.dataset.boardDestroyed = 'true';
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      (matcher as unknown as { destroy(): void }).destroy();
      if (this.status) this.status.dataset.sceneShutdown = 'true';
    });
    this.input.keyboard?.on('keydown-ESC', () => this.scene.stop('RexBoardScene'));
  }
}