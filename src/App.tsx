import React, { useState, useEffect, useRef, useCallback } from 'react';

const TRACKS = [
  { id: 1, title: 'SYS.OP.1_AI_GEN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'MEM.LEAK.2_AI_GEN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'NULL.PTR.3_AI_GEN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

const GRID_SIZE = 20;
const CELL_SIZE = 20;

export default function App() {
  // Music Player State
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Snake Game State
  const [snake, setSnake] = useState([{x: 10, y: 10}]);
  const [food, setFood] = useState({x: 15, y: 5});
  const [dir, setDir] = useState({x: 0, y: -1});
  const dirRef = useRef(dir);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [hiScore, setHiScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Audio Controls
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(e => console.error("Playback failed", e));
      }
    }
  };

  const nextTrack = useCallback(() => {
    setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
  }, []);

  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      setProgress((current / duration) * 100);
    }
  };

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error(e));
    }
  }, [currentTrack, isPlaying]);

  // Snake Logic
  const resetGame = () => {
    setSnake([{x: 10, y: 10}]);
    setFood({
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    });
    setDir({x: 0, y: -1});
    dirRef.current = {x: 0, y: -1};
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
  };

  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const moveSnake = () => {
      setSnake(prev => {
        const head = prev[0];
        const currentDir = dirRef.current;
        const newHead = { x: head.x + currentDir.x, y: head.y + currentDir.y };

        // Wall collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setGameOver(true);
          setHiScore(h => Math.max(h, score));
          return prev;
        }

        // Self collision
        if (prev.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          setHiScore(h => Math.max(h, score));
          return prev;
        }

        const newSnake = [newHead, ...prev];

        // Food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood({
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
          });
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, 70);
    return () => clearInterval(intervalId);
  }, [food, gameOver, gameStarted, score]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }
      
      if (!gameStarted && e.key === ' ') {
        resetGame();
        return;
      }
      if (gameOver && e.key === ' ') {
        resetGame();
        return;
      }

      const currentDir = dirRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (currentDir.y !== 1) { setDir({x: 0, y: -1}); dirRef.current = {x: 0, y: -1}; }
          break;
        case 'ArrowDown':
        case 's':
          if (currentDir.y !== -1) { setDir({x: 0, y: 1}); dirRef.current = {x: 0, y: 1}; }
          break;
        case 'ArrowLeft':
        case 'a':
          if (currentDir.x !== 1) { setDir({x: -1, y: 0}); dirRef.current = {x: -1, y: 0}; }
          break;
        case 'ArrowRight':
        case 'd':
          if (currentDir.x !== -1) { setDir({x: 1, y: 0}); dirRef.current = {x: 1, y: 0}; }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, gameOver]);

  // Draw Game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#020202';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(canvas.width, i * CELL_SIZE);
      ctx.stroke();
    }

    if (!gameStarted) return;

    // Draw food
    ctx.fillStyle = '#FF00FF';
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#FF00FF';
    ctx.fillRect(food.x * CELL_SIZE + 2, food.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);

    // Draw snake with glowing trail effect
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      const tailRatio = index / snake.length; // 0 at head, 1 at tail
      
      // Dynamic glow based on position
      ctx.shadowBlur = isHead ? 15 : 10;
      ctx.shadowColor = isHead ? '#FFFFFF' : '#00FFFF';
      
      if (isHead) {
        ctx.fillStyle = '#FFFFFF';
      } else {
        // Fade out towards the tail
        const alpha = Math.max(0.2, 1 - tailRatio);
        ctx.fillStyle = `rgba(0, 255, 255, ${alpha})`;
      }
      
      // Shrink slightly towards the tail
      const shrink = isHead ? 2 : 2 + (tailRatio * 8);
      const size = CELL_SIZE - shrink;
      const offset = shrink / 2;
      
      // Glitchy offset for snake body sometimes
      const glitchOffset = (!isHead && Math.random() > 0.95) ? (Math.random() > 0.5 ? 2 : -2) : 0;
      
      ctx.fillRect(segment.x * CELL_SIZE + offset + glitchOffset, segment.y * CELL_SIZE + offset, size, size);
    });
    
    ctx.shadowBlur = 0;

  }, [snake, food, gameStarted]);

  return (
    <div className="min-h-screen bg-[#020202] text-[#00FFFF] font-mono p-4 md:p-8 crt-flicker selection:bg-[#FF00FF] selection:text-[#020202] flex flex-col items-center justify-center relative overflow-hidden">
      <div className="scanlines"></div>
      
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8 z-10 tear">
        
        {/* Header / Status Panel */}
        <div className="md:col-span-3 border-4 border-[#FF00FF] p-6 bg-[#020202] shadow-[8px_8px_0px_#00FFFF]">
          <h1 className="text-5xl md:text-7xl font-bold glitch uppercase tracking-tighter mb-4" data-text="NEURO_SNAKE_OS">NEURO_SNAKE_OS</h1>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-t-2 border-[#00FFFF] pt-4 mt-2 gap-4">
            <div className="text-[#FF00FF] text-lg md:text-xl tracking-widest leading-relaxed">
              {'>'} STATUS: <span className="animate-pulse">ONLINE</span><br/>
              {'>'} UPLINK: SECURE<br/>
              {'>'} PROTOCOL: OMEGA
            </div>
            <div className="text-left md:text-right">
              <div className="text-xl md:text-2xl text-[#00FFFF] mb-1">HI_SCORE // <span className="text-[#FF00FF]">{hiScore.toString().padStart(4, '0')}</span></div>
              <div className="text-3xl md:text-5xl font-bold text-[#00FFFF]">SCORE // <span className="text-[#FF00FF]">{score.toString().padStart(4, '0')}</span></div>
            </div>
          </div>
        </div>

        {/* Left Sidebar: Audio Subsystem */}
        <div className="border-2 border-[#00FFFF] p-6 bg-[#020202] shadow-[-6px_6px_0px_#FF00FF] flex flex-col">
          <h2 className="text-2xl md:text-3xl font-bold text-[#FF00FF] border-b-2 border-[#FF00FF] pb-2 mb-6 uppercase tracking-widest">AUDIO_SUBSYS</h2>
          
          <div className="flex-1">
            <div className="text-sm opacity-70 mb-2 tracking-widest">{'>'} TARGET_FREQ:</div>
            <div className="text-xl md:text-2xl text-[#00FFFF] mb-8 truncate">{TRACKS[currentTrack].title}</div>
            
            <div className="flex justify-between items-center mb-8 text-3xl md:text-4xl">
              <button onClick={prevTrack} className="hover:text-[#FF00FF] hover:scale-110 active:scale-95 transition-all cursor-pointer">{'[<]'}</button>
              <button onClick={togglePlay} className="text-4xl md:text-5xl text-[#FF00FF] hover:text-[#00FFFF] hover:scale-110 active:scale-95 transition-all cursor-pointer">
                {isPlaying ? '[||]' : '[>]'}
              </button>
              <button onClick={nextTrack} className="hover:text-[#FF00FF] hover:scale-110 active:scale-95 transition-all cursor-pointer">{'[>]'}</button>
            </div>

            <div className="w-full h-6 border-2 border-[#00FFFF] relative bg-[#020202]">
              <div className="absolute top-0 left-0 h-full bg-[#FF00FF] transition-all duration-200" style={{ width: `${progress}%` }}></div>
            </div>
            <div className="text-right text-sm mt-2 text-[#FF00FF] tracking-widest">{Math.floor(progress)}% ALLOCATED</div>
          </div>

          <div className="mt-8 border-t-2 border-[#00FFFF] pt-4 text-sm opacity-80 leading-relaxed">
            <p className="text-[#FF00FF] mb-2 font-bold">{'>'} NEURAL_NET_GEN: ACTIVE</p>
            <p>{'>'} BYPASSING MAINFRAME...</p>
            <p>{'>'} INJECTING AUDIO_STREAM...</p>
            {isPlaying && <p className="text-[#FF00FF] mt-2 animate-pulse">{'>'} SYNC_ESTABLISHED</p>}
          </div>
        </div>

        {/* Center: Game Canvas */}
        <div className="md:col-span-2 border-4 border-[#00FFFF] bg-[#020202] p-4 relative shadow-[8px_-8px_0px_#FF00FF] flex flex-col items-center justify-center min-h-[450px]">
          <div className="absolute top-0 left-0 bg-[#00FFFF] text-[#020202] px-3 py-1 text-sm md:text-base font-bold z-20 uppercase tracking-widest">
            EXE: SNAKE_PROTOCOL
          </div>
          
          <div className="relative w-full max-w-[500px] aspect-square border-2 border-[#FF00FF]/50 p-1 bg-[#020202]">
            <canvas 
              ref={canvasRef}
              width={GRID_SIZE * CELL_SIZE}
              height={GRID_SIZE * CELL_SIZE}
              className="w-full h-full object-contain"
            />

            {!gameStarted && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#020202]/80 backdrop-blur-sm z-30">
                <div className="text-[#00FFFF] text-xl md:text-3xl mb-8 animate-pulse text-center leading-relaxed">
                  {'>'} AWAITING_INPUT<br/>
                  {'>'} PRESS_SPACE_TO_EXECUTE
                </div>
                <button onClick={resetGame} className="border-4 border-[#FF00FF] bg-[#020202] text-[#FF00FF] px-8 py-4 text-2xl md:text-3xl font-bold hover:bg-[#FF00FF] hover:text-[#020202] transition-colors cursor-pointer uppercase tracking-widest shadow-[0_0_15px_#FF00FF]">
                  [ INITIALIZE ]
                </button>
              </div>
            )}

            {gameOver && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#020202]/90 z-30">
                <h2 className="text-5xl md:text-7xl text-[#FF00FF] glitch mb-6" data-text="SYSTEM_FAILURE">SYSTEM_FAILURE</h2>
                <p className="text-xl md:text-2xl text-[#00FFFF] mb-10 tracking-widest">ERR_CODE: COLLISION_DETECTED</p>
                <button onClick={resetGame} className="border-4 border-[#00FFFF] bg-[#020202] text-[#00FFFF] px-8 py-4 text-xl md:text-2xl font-bold hover:bg-[#00FFFF] hover:text-[#020202] transition-colors cursor-pointer uppercase tracking-widest shadow-[0_0_15px_#00FFFF]">
                  [ REBOOT_SEQUENCE ]
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
      
      <audio 
        ref={audioRef} 
        src={TRACKS[currentTrack].url} 
        onEnded={nextTrack}
        onTimeUpdate={handleTimeUpdate}
        crossOrigin="anonymous"
      />
    </div>
  );
}
