import { Bomb, Flag } from 'lucide-react';

interface GameCardPreviewProps {
  gameId: string;
}

const SUDOKU_MINI = [
  5, 0, 7,
  0, 4, 0,
  9, 0, 2,
];

const MINE_MINI: Array<
  | { type: 'covered' }
  | { type: 'flag' }
  | { type: 'bomb' }
  | { type: 'num'; val: number; color: string }
  | { type: 'empty' }
> = [
  { type: 'empty' }, { type: 'num', val: 1, color: '#38bdf8' }, { type: 'flag' }, { type: 'covered' },
  { type: 'num', val: 1, color: '#38bdf8' }, { type: 'num', val: 2, color: '#34d399' }, { type: 'covered' }, { type: 'covered' },
  { type: 'covered' }, { type: 'num', val: 2, color: '#34d399' }, { type: 'bomb' }, { type: 'num', val: 1, color: '#38bdf8' },
];

const NONO_MINI = [
  [false, true, false, true, false],
  [true, true, true, true, true],
  [false, true, true, true, false],
  [false, false, true, false, false],
];

export function GameCardPreview({ gameId }: GameCardPreviewProps) {
  if (gameId === 'sudoku') {
    return (
      <div className="preview-scene preview-sudoku" aria-hidden="true">
        <div className="preview-sudoku-grid">
          {SUDOKU_MINI.map((val, idx) => {
            const isSelected = idx === 4;
            const isPeer = idx === 1 || idx === 3 || idx === 5 || idx === 7;
            return (
              <div
                key={idx}
                className={`preview-sudoku-cell ${isSelected ? 'selected' : isPeer ? 'peer' : ''}`}
              >
                {val > 0 ? val : idx === 1 ? <span style={{ color: '#38bdf8' }}>8</span> : ''}
              </div>
            );
          })}
        </div>
        <div className="preview-floating-badge mono">9×9 • LVL 1–5</div>
      </div>
    );
  }

  if (gameId === 'minesweeper') {
    return (
      <div className="preview-scene preview-minesweeper" aria-hidden="true">
        <div className="preview-mine-grid">
          {MINE_MINI.map((cell, idx) => (
            <div
              key={idx}
              className={`preview-mine-cell ${
                cell.type === 'covered' || cell.type === 'flag' ? 'covered' : 'revealed'
              } ${cell.type === 'bomb' ? 'bomb' : ''}`}
              style={{ color: cell.type === 'num' ? cell.color : undefined }}
            >
              {cell.type === 'flag' ? (
                <Flag size={11} color="#fb7185" fill="#fb7185" />
              ) : cell.type === 'bomb' ? (
                <Bomb size={11} color="#fda4af" />
              ) : cell.type === 'num' ? (
                cell.val
              ) : null}
            </div>
          ))}
        </div>
        <div className="preview-floating-badge mono">16×16 RADAR</div>
      </div>
    );
  }

  if (gameId === 'nonogram') {
    return (
      <div className="preview-scene preview-nonogram" aria-hidden="true">
        <div className="preview-nono-wrap">
          <div className="preview-nono-col-clues mono">
            <span>2</span>
            <span>3</span>
            <span>3</span>
            <span>3</span>
            <span>2</span>
          </div>
          <div className="preview-nono-body">
            <div className="preview-nono-row-clues mono">
              <span>1 1</span>
              <span>5</span>
              <span>3</span>
              <span>1</span>
            </div>
            <div className="preview-nono-grid">
              {NONO_MINI.flatMap((row, r) =>
                row.map((filled, c) => (
                  <div
                    key={`${r}-${c}`}
                    className={`preview-nono-cell ${filled ? 'filled' : ''}`}
                  />
                ))
              )}
            </div>
          </div>
        </div>
        <div className="preview-floating-badge mono">PIXEL ART</div>
      </div>
    );
  }

  if (gameId === 'typing-shooter') {
    return (
      <div className="preview-scene preview-typing" aria-hidden="true">
        <span className="preview-star" style={{ top: '18%', left: '16%' }} />
        <span className="preview-star" style={{ top: '26%', left: '78%' }} />
        <span className="preview-star" style={{ top: '60%', left: '22%' }} />
        <span className="preview-star" style={{ top: '68%', left: '84%' }} />

        <div className="preview-enemy">
          <div className="preview-enemy-ship" />
          <div className="preview-word-pill mono">
            <span style={{ color: '#38bdf8' }}>CY</span>
            <span>BER</span>
          </div>
        </div>

        <div className="preview-laser" />
        <div className="preview-player-ship" />
        <div className="preview-floating-badge mono">ID • EN</div>
      </div>
    );
  }

  // 2048 Prism (Coming Soon)
  return (
    <div className="preview-scene preview-2048" aria-hidden="true">
      <div className="preview-2048-grid mono">
        <div className="p2048-tile t2">2</div>
        <div className="p2048-tile t16">16</div>
        <div className="p2048-tile t64">64</div>
        <div className="p2048-tile t2048">2048</div>
      </div>
    </div>
  );
}
