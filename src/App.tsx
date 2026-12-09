import { useEffect, useState } from "react";
import "./App.css";

interface SquareProps {
  value: string | null;
  onSquareClick: () => void;
  disabled: boolean;
}

function Square({ value, onSquareClick, disabled }: SquareProps) {
  return (
    <button className="square" onClick={onSquareClick} disabled={disabled}>
      <p className={value === "X" ? "mark-x" : "mark-o"}>{value}</p>
    </button>
  );
}

const victoryLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function getWinner(board: Array<string | null>): string | null {
  for (const [a, b, c] of victoryLines) {
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return board[a];
    }
  }
  return null;
}

function findWinningMove(
  board: Array<string | null>,
  player: "X" | "O",
): number | null {
  for (let index = 0; index < board.length; index += 1) {
    if (board[index] !== null) continue;

    const possibleBoard = [...board];
    possibleBoard[index] = player;
    if (getWinner(possibleBoard) === player) return index;
  }
  return null;
}

function Board() {
  const [gameMode, setGameMode] = useState<"two-players" | "computer" | null>(
    null,
  );
  const [currentBoard, setCurrentBoard] = useState<Array<string | null>>(
    Array(9).fill(null),
  );
  const [boardHistory, setBoardHistory] = useState<Array<Array<string | null>>>(
    [],
  );
  const [nextTurn, setNextTurn] = useState<"X" | "O">("X");
  const [hIndx, setHIdx] = useState(0);
  const winner = getWinner(currentBoard);
  const isDraw = !winner && currentBoard.every(Boolean);

  useEffect(() => {
    if (gameMode !== "computer" || nextTurn !== "O" || winner || isDraw) return;

    const timer = window.setTimeout(() => {
      const emptySquares = currentBoard
        .map((value, index) => (value === null ? index : -1))
        .filter((index) => index !== -1);
      if (emptySquares.length === 0) return;

      const position =
        findWinningMove(currentBoard, "O") ??
        emptySquares[Math.floor(Math.random() * emptySquares.length)];
      const updatedBoard = [...currentBoard];
      updatedBoard[position] = "O";
      const updatedHistory = boardHistory.slice(0, hIndx);
      setBoardHistory([...updatedHistory, updatedBoard]);
      setCurrentBoard(updatedBoard);
      setHIdx(updatedHistory.length + 1);
      if (!getWinner(updatedBoard)) setNextTurn("X");
    }, 500);

    return () => window.clearTimeout(timer);
  }, [gameMode, nextTurn, currentBoard, winner, isDraw, boardHistory, hIndx]);

  const handleClick = (position: number) => {
    if (
      currentBoard[position] ||
      winner ||
      isDraw ||
      (gameMode === "computer" && nextTurn === "O")
    )
      return;

    const updatedBoard = [...currentBoard];
    updatedBoard[position] = nextTurn;
    const updatedHistory = boardHistory.slice(0, hIndx);
    setBoardHistory([...updatedHistory, updatedBoard]);
    setCurrentBoard(updatedBoard);
    setHIdx(updatedHistory.length + 1);
    if (!getWinner(updatedBoard)) setNextTurn(nextTurn === "X" ? "O" : "X");
  };

  const restart = () => {
    setCurrentBoard(Array(9).fill(null));
    setNextTurn("X");
    setBoardHistory([]);
    setHIdx(0);
    setGameMode(null);
  };

  return (
    <main className="game">
      <h1>Neon Tic Tac Toe</h1>
      {!gameMode ? (
        <section className="mode-picker" aria-labelledby="mode-title">
          <h2 id="mode-title">How do you want to play?</h2>
          <button
            className="restart"
            onClick={() => setGameMode("two-players")}
          >
            Two players
          </button>
          <button className="restart" onClick={() => setGameMode("computer")}>
            Play with computer
          </button>
        </section>
      ) : (
        <>
          <p className="status" aria-live="polite">
            {winner
              ? `🔥 ${gameMode === "computer" && winner === "O" ? "Computer" : `Player ${winner}`} wins! 🔥`
              : isDraw
                ? "It's a draw!"
                : gameMode === "computer"
                  ? nextTurn === "X"
                    ? "Your turn"
                    : "Computer is thinking…"
                  : `Player ${nextTurn}'s turn`}
          </p>
          <div className={`board-wrap${winner ? " won" : ""}`}>
            <div className="board">
              {currentBoard.map((value, index) => (
                <Square
                  key={index}
                  value={value}
                  onSquareClick={() => handleClick(index)}
                  disabled={
                    !!winner ||
                    isDraw ||
                    (gameMode === "computer" && nextTurn === "O")
                  }
                />
              ))}
            </div>
          </div>
          <div className="game-actions">
            <button onClick={restart} className="restart">
              New game
            </button>
            {boardHistory.map((history, idx) => (
              <button
                key={idx}
                className="restart history"
                onClick={() => {
                  setCurrentBoard(history);
                  setHIdx(idx + 1);
                  setNextTurn((idx + 1) % 2 === 0 ? "X" : "O");
                }}
              >
                Move {idx + 1}
              </button>
            ))}
          </div>
        </>
      )}
      <footer className="game-footer">
        Created by{" "}
        <a
          href="https://www.linkedin.com/in/himanshu-kumar-ba5469117/"
          target="_blank"
          rel="noreferrer"
        >
          Himanshu
        </a>
      </footer>
    </main>
  );
}

function App() {
  return <Board />;
}

export default App;
