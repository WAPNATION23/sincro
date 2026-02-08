import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { db } from '../config/firebase';
import { 
  doc, 
  onSnapshot, 
  updateDoc, 
  serverTimestamp,
  setDoc,
  getDoc,
} from 'firebase/firestore';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const GAME_WIDTH = SCREEN_WIDTH - 40;
const GAME_HEIGHT = SCREEN_HEIGHT * 0.55;
const SEGMENT_SIZE = 12;
const FOOD_SIZE = 14;
const TICK_RATE = 80; // ms entre movimientos (más bajo = más rápido)
const INITIAL_LENGTH = 5;

// Colores para cada jugador
const COLORS = {
  player1: {
    head: '#10B981',
    body: '#34D399',
    glow: 'rgba(16, 185, 129, 0.3)',
  },
  player2: {
    head: '#EC4899',
    body: '#F472B6',
    glow: 'rgba(236, 72, 153, 0.3)',
  },
  food: '#FBBF24',
  powerFood: '#8B5CF6',
};

// Generar posición aleatoria dentro del área de juego
const randomPosition = () => ({
  x: Math.floor(Math.random() * (GAME_WIDTH - SEGMENT_SIZE * 2) / SEGMENT_SIZE) * SEGMENT_SIZE + SEGMENT_SIZE,
  y: Math.floor(Math.random() * (GAME_HEIGHT - SEGMENT_SIZE * 2) / SEGMENT_SIZE) * SEGMENT_SIZE + SEGMENT_SIZE,
});

// Generar gusano inicial
const createInitialSnake = (startX, startY, direction) => {
  const snake = [];
  for (let i = 0; i < INITIAL_LENGTH; i++) {
    snake.push({
      x: startX - (direction === 'RIGHT' ? i * SEGMENT_SIZE : direction === 'LEFT' ? -i * SEGMENT_SIZE : 0),
      y: startY - (direction === 'DOWN' ? i * SEGMENT_SIZE : direction === 'UP' ? -i * SEGMENT_SIZE : 0),
    });
  }
  return snake;
};

export default function GusanoBattleScreen({ navigation }) {
  const { parejaId, usuarioActual, pareja } = useApp();
  
  // Estado del juego local
  const [gameState, setGameState] = useState('lobby'); // 'lobby' | 'waiting' | 'playing' | 'gameover'
  const [mySnake, setMySnake] = useState([]);
  const [opponentSnake, setOpponentSnake] = useState([]);
  const [direction, setDirection] = useState('RIGHT');
  const [foods, setFoods] = useState([]);
  const [myScore, setMyScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [winner, setWinner] = useState(null);
  const [countdown, setCountdown] = useState(3);
  
  const gameLoopRef = useRef(null);
  const directionRef = useRef('RIGHT');
  const mySnakeRef = useRef([]);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Animación de pulso para la comida
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  // ====== FIREBASE SYNC ======
  useEffect(() => {
    if (!parejaId) return;

    const gameRef = doc(db, 'parejas', parejaId, 'minijuegos', 'gusano_battle');
    
    const unsubscribe = onSnapshot(gameRef, (docSnap) => {
      if (!docSnap.exists()) return;
      
      const data = docSnap.data();
      
      // Actualizar estado del oponente
      const opponentKey = usuarioActual === 'el' ? 'ella' : 'el';
      
      if (data[opponentKey]?.snake) {
        setOpponentSnake(data[opponentKey].snake);
        setOpponentScore(data[opponentKey].score || 0);
      }
      
      if (data.foods) {
        setFoods(data.foods);
      }
      
      if (data.gameState === 'playing' && gameState === 'waiting') {
        startCountdown();
      }
      
      if (data.winner && gameState === 'playing') {
        setWinner(data.winner);
        setGameState('gameover');
        stopGame();
      }
    });

    return () => unsubscribe();
  }, [parejaId, usuarioActual, gameState]);

  // ====== SINCRONIZAR MI ESTADO ======
  const syncMyState = useCallback(async (snake, score) => {
    if (!parejaId) return;
    
    const gameRef = doc(db, 'parejas', parejaId, 'minijuegos', 'gusano_battle');
    
    try {
      await updateDoc(gameRef, {
        [usuarioActual]: {
          snake: snake,
          score: score,
          lastUpdate: serverTimestamp(),
        },
      });
    } catch (error) {
      // Sync error - silent retry next frame
    }
  }, [parejaId, usuarioActual]);

  // ====== INICIAR PARTIDA ======
  const handleStartGame = async () => {
    if (!parejaId) {
      Alert.alert('Error', 'Necesitas estar vinculado para jugar');
      return;
    }

    setGameState('waiting');
    
    const gameRef = doc(db, 'parejas', parejaId, 'minijuegos', 'gusano_battle');
    
    // Crear/actualizar documento del juego
    const docSnap = await getDoc(gameRef);
    
    const initialFoods = Array(5).fill(null).map(() => ({
      ...randomPosition(),
      type: Math.random() > 0.7 ? 'power' : 'normal',
    }));

    const startX = usuarioActual === 'el' ? GAME_WIDTH * 0.25 : GAME_WIDTH * 0.75;
    const startY = GAME_HEIGHT / 2;
    const startDir = usuarioActual === 'el' ? 'RIGHT' : 'LEFT';
    
    const initialSnake = createInitialSnake(startX, startY, startDir);
    setMySnake(initialSnake);
    mySnakeRef.current = initialSnake;
    setDirection(startDir);
    directionRef.current = startDir;
    setMyScore(0);

    if (!docSnap.exists()) {
      // Primer jugador
      await setDoc(gameRef, {
        gameState: 'waiting',
        foods: initialFoods,
        winner: null,
        [usuarioActual]: {
          snake: initialSnake,
          score: 0,
          ready: true,
        },
        createdAt: serverTimestamp(),
      });
    } else {
      // Segundo jugador - iniciar partida
      await updateDoc(gameRef, {
        gameState: 'playing',
        [usuarioActual]: {
          snake: initialSnake,
          score: 0,
          ready: true,
        },
      });
      startCountdown();
    }
  };

  // ====== COUNTDOWN ======
  const startCountdown = () => {
    setCountdown(3);
    setGameState('countdown');
    
    const countInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countInterval);
          setGameState('playing');
          startGameLoop();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // ====== GAME LOOP ======
  const startGameLoop = () => {
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    
    gameLoopRef.current = setInterval(() => {
      moveSnake();
    }, TICK_RATE);
  };

  const stopGame = () => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      gameLoopRef.current = null;
    }
  };

  // ====== MOVER GUSANO ======
  const moveSnake = useCallback(() => {
    const snake = [...mySnakeRef.current];
    if (snake.length === 0) return;

    const head = { ...snake[0] };
    const dir = directionRef.current;

    // Calcular nueva posición de la cabeza
    switch (dir) {
      case 'UP':
        head.y -= SEGMENT_SIZE;
        break;
      case 'DOWN':
        head.y += SEGMENT_SIZE;
        break;
      case 'LEFT':
        head.x -= SEGMENT_SIZE;
        break;
      case 'RIGHT':
        head.x += SEGMENT_SIZE;
        break;
    }

    // Wrap around (bordes conectados)
    if (head.x < 0) head.x = GAME_WIDTH - SEGMENT_SIZE;
    if (head.x >= GAME_WIDTH) head.x = 0;
    if (head.y < 0) head.y = GAME_HEIGHT - SEGMENT_SIZE;
    if (head.y >= GAME_HEIGHT) head.y = 0;

    // Verificar colisión con uno mismo
    const selfCollision = snake.some(segment => 
      segment.x === head.x && segment.y === head.y
    );

    if (selfCollision) {
      handleGameOver('self');
      return;
    }

    // Verificar colisión con oponente
    const opponentCollision = opponentSnake.some(segment =>
      Math.abs(segment.x - head.x) < SEGMENT_SIZE && 
      Math.abs(segment.y - head.y) < SEGMENT_SIZE
    );

    if (opponentCollision) {
      // Gana el más grande o pierde quien choca
      if (snake.length > opponentSnake.length) {
        handleGameOver('win_by_size');
      } else {
        handleGameOver('collision');
      }
      return;
    }

    // Nueva serpiente
    const newSnake = [head, ...snake];
    
    // Verificar si come comida
    let ate = false;
    setFoods(prevFoods => {
      const newFoods = prevFoods.filter(food => {
        const distance = Math.sqrt(
          Math.pow(food.x - head.x, 2) + Math.pow(food.y - head.y, 2)
        );
        if (distance < SEGMENT_SIZE + FOOD_SIZE / 2) {
          ate = true;
          setMyScore(prev => prev + (food.type === 'power' ? 3 : 1));
          return false;
        }
        return true;
      });

      // Generar nueva comida si se comió una
      if (ate && newFoods.length < 5) {
        newFoods.push({
          ...randomPosition(),
          type: Math.random() > 0.7 ? 'power' : 'normal',
        });
        
        // Sincronizar comidas
        updateFoods(newFoods);
      }

      return newFoods;
    });

    // Si no come, quitar la cola
    if (!ate) {
      newSnake.pop();
    }

    mySnakeRef.current = newSnake;
    setMySnake(newSnake);
    
    // Sincronizar cada 3 frames para reducir lag
    if (Math.random() > 0.7) {
      syncMyState(newSnake, myScore);
    }
  }, [opponentSnake, myScore, syncMyState]);

  // ====== ACTUALIZAR COMIDAS EN FIREBASE ======
  const updateFoods = async (newFoods) => {
    if (!parejaId) return;
    
    const gameRef = doc(db, 'parejas', parejaId, 'minijuegos', 'gusano_battle');
    try {
      await updateDoc(gameRef, { foods: newFoods });
    } catch (error) {
      // Food update error - silent
    }
  };

  // ====== GAME OVER ======
  const handleGameOver = async (reason) => {
    stopGame();
    setGameState('gameover');
    
    let winnerName;
    let message;

    switch (reason) {
      case 'self':
        winnerName = usuarioActual === 'el' ? 'ella' : 'el';
        message = '¡Te chocaste contigo mismo!';
        break;
      case 'collision':
        winnerName = usuarioActual === 'el' ? 'ella' : 'el';
        message = '¡Chocaste con tu pareja!';
        break;
      case 'win_by_size':
        winnerName = usuarioActual;
        message = '¡Eras más grande y ganaste!';
        break;
      default:
        winnerName = mySnake.length > opponentSnake.length ? usuarioActual : (usuarioActual === 'el' ? 'ella' : 'el');
    }

    setWinner(winnerName);

    // Actualizar en Firebase
    if (parejaId) {
      const gameRef = doc(db, 'parejas', parejaId, 'minijuegos', 'gusano_battle');
      await updateDoc(gameRef, {
        gameState: 'gameover',
        winner: winnerName,
      });
    }
  };

  // ====== CONTROLES ======
  const handleDirection = (newDir) => {
    const opposites = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' };
    if (opposites[newDir] !== directionRef.current) {
      directionRef.current = newDir;
      setDirection(newDir);
    }
  };

  // ====== REINICIAR ======
  const handleRestart = async () => {
    if (!parejaId) return;
    
    const gameRef = doc(db, 'parejas', parejaId, 'minijuegos', 'gusano_battle');
    await updateDoc(gameRef, {
      gameState: 'lobby',
      winner: null,
      el: null,
      ella: null,
    });
    
    setGameState('lobby');
    setMySnake([]);
    setOpponentSnake([]);
    setMyScore(0);
    setOpponentScore(0);
    setWinner(null);
  };

  // Cleanup
  useEffect(() => {
    return () => stopGame();
  }, []);

  // ====== RENDER LOBBY ======
  if (gameState === 'lobby') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Volver</Text>
          </TouchableOpacity>
          <Text style={styles.title}>🐍 Gusano Battle</Text>
          <Text style={styles.subtitle}>¡El más grande gana!</Text>
        </View>

        <View style={styles.lobbyContent}>
          <View style={styles.rulesCard}>
            <Text style={styles.rulesTitle}>📜 Reglas</Text>
            <Text style={styles.rule}>🍎 Come las bolitas para crecer</Text>
            <Text style={styles.rule}>⭐ Las moradas valen x3</Text>
            <Text style={styles.rule}>💥 No choques contigo mismo</Text>
            <Text style={styles.rule}>🏆 Si chocan, gana el más grande</Text>
          </View>

          <View style={styles.playersPreview}>
            <View style={[styles.playerPreview, { backgroundColor: COLORS.player1.glow }]}>
              <Text style={styles.playerEmoji}>{pareja.el.emoji}</Text>
              <Text style={styles.playerName}>{pareja.el.nombre}</Text>
            </View>
            <Text style={styles.vsText}>VS</Text>
            <View style={[styles.playerPreview, { backgroundColor: COLORS.player2.glow }]}>
              <Text style={styles.playerEmoji}>{pareja.ella.emoji}</Text>
              <Text style={styles.playerName}>{pareja.ella.nombre}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.playButton} onPress={handleStartGame}>
            <Text style={styles.playButtonText}>🎮 ¡JUGAR!</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ====== RENDER WAITING ======
  if (gameState === 'waiting') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.waitingContainer}>
          <Text style={styles.waitingEmoji}>⏳</Text>
          <Text style={styles.waitingText}>Esperando a tu pareja...</Text>
          <Text style={styles.waitingSubtext}>
            Dile que entre a Gusano Battle
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ====== RENDER COUNTDOWN ======
  if (gameState === 'countdown') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.countdownContainer}>
          <Text style={styles.countdownText}>{countdown}</Text>
          <Text style={styles.countdownLabel}>¡Prepárate!</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ====== RENDER GAME OVER ======
  if (gameState === 'gameover') {
    const isWinner = winner === usuarioActual;
    const winnerData = winner === 'el' ? pareja.el : pareja.ella;

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.gameOverContainer}>
          <Text style={styles.gameOverEmoji}>
            {isWinner ? '🏆' : '😢'}
          </Text>
          <Text style={styles.gameOverTitle}>
            {isWinner ? '¡GANASTE!' : '¡Perdiste!'}
          </Text>
          <Text style={styles.gameOverWinner}>
            {winnerData.emoji} {winnerData.nombre} gana
          </Text>
          
          <View style={styles.scoresContainer}>
            <View style={styles.scoreCard}>
              <Text style={styles.scoreLabel}>{pareja.el.emoji} {pareja.el.nombre}</Text>
              <Text style={styles.scoreValue}>{usuarioActual === 'el' ? myScore : opponentScore}</Text>
            </View>
            <View style={styles.scoreCard}>
              <Text style={styles.scoreLabel}>{pareja.ella.emoji} {pareja.ella.nombre}</Text>
              <Text style={styles.scoreValue}>{usuarioActual === 'ella' ? myScore : opponentScore}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.restartButton} onPress={handleRestart}>
            <Text style={styles.restartButtonText}>🔄 Jugar de nuevo</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.exitButton} 
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.exitButtonText}>← Salir</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ====== RENDER PLAYING ======
  return (
    <SafeAreaView style={styles.container}>
      {/* Scores */}
      <View style={styles.gameHeader}>
        <View style={[styles.scoreBox, { borderColor: COLORS.player1.head }]}>
          <Text style={styles.scoreEmoji}>{pareja.el.emoji}</Text>
          <Text style={[styles.scoreText, { color: COLORS.player1.head }]}>
            {usuarioActual === 'el' ? myScore : opponentScore}
          </Text>
        </View>
        <Text style={styles.gameTitle}>🐍 VS 🐍</Text>
        <View style={[styles.scoreBox, { borderColor: COLORS.player2.head }]}>
          <Text style={styles.scoreEmoji}>{pareja.ella.emoji}</Text>
          <Text style={[styles.scoreText, { color: COLORS.player2.head }]}>
            {usuarioActual === 'ella' ? myScore : opponentScore}
          </Text>
        </View>
      </View>

      {/* Game Area */}
      <View style={styles.gameArea}>
        {/* Comidas */}
        {foods.map((food, index) => (
          <Animated.View
            key={`food-${index}`}
            style={[
              styles.food,
              {
                left: food.x - FOOD_SIZE / 2,
                top: food.y - FOOD_SIZE / 2,
                backgroundColor: food.type === 'power' ? COLORS.powerFood : COLORS.food,
                transform: [{ scale: pulseAnim }],
              },
            ]}
          />
        ))}

        {/* Mi Gusano */}
        {mySnake.map((segment, index) => (
          <View
            key={`my-${index}`}
            style={[
              styles.segment,
              {
                left: segment.x,
                top: segment.y,
                backgroundColor: index === 0 
                  ? (usuarioActual === 'el' ? COLORS.player1.head : COLORS.player2.head)
                  : (usuarioActual === 'el' ? COLORS.player1.body : COLORS.player2.body),
                width: index === 0 ? SEGMENT_SIZE + 4 : SEGMENT_SIZE,
                height: index === 0 ? SEGMENT_SIZE + 4 : SEGMENT_SIZE,
                borderRadius: index === 0 ? (SEGMENT_SIZE + 4) / 2 : SEGMENT_SIZE / 2,
                zIndex: 100 - index,
              },
            ]}
          >
            {index === 0 && (
              <View style={styles.eyes}>
                <View style={styles.eye} />
                <View style={styles.eye} />
              </View>
            )}
          </View>
        ))}

        {/* Gusano Oponente */}
        {opponentSnake.map((segment, index) => (
          <View
            key={`opp-${index}`}
            style={[
              styles.segment,
              {
                left: segment.x,
                top: segment.y,
                backgroundColor: index === 0
                  ? (usuarioActual === 'el' ? COLORS.player2.head : COLORS.player1.head)
                  : (usuarioActual === 'el' ? COLORS.player2.body : COLORS.player1.body),
                width: index === 0 ? SEGMENT_SIZE + 4 : SEGMENT_SIZE,
                height: index === 0 ? SEGMENT_SIZE + 4 : SEGMENT_SIZE,
                borderRadius: index === 0 ? (SEGMENT_SIZE + 4) / 2 : SEGMENT_SIZE / 2,
                opacity: 0.9,
                zIndex: 50 - index,
              },
            ]}
          >
            {index === 0 && (
              <View style={styles.eyes}>
                <View style={styles.eye} />
                <View style={styles.eye} />
              </View>
            )}
          </View>
        ))}
      </View>

      {/* Controles */}
      <View style={styles.controls}>
        <View style={styles.controlRow}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleDirection('UP')}
          >
            <Text style={styles.controlText}>⬆️</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.controlRow}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleDirection('LEFT')}
          >
            <Text style={styles.controlText}>⬅️</Text>
          </TouchableOpacity>
          <View style={styles.controlSpacer} />
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleDirection('RIGHT')}
          >
            <Text style={styles.controlText}>➡️</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.controlRow}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleDirection('DOWN')}
          >
            <Text style={styles.controlText}>⬇️</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
    alignItems: 'center',
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  backBtnText: {
    color: '#94A3B8',
    fontSize: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 4,
  },
  lobbyContent: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  rulesCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
  },
  rulesTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  rule: {
    fontSize: 16,
    color: '#E2E8F0',
    marginBottom: 12,
    paddingLeft: 8,
  },
  playersPreview: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  playerPreview: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
  },
  playerEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  playerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  vsText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#EF4444',
    marginHorizontal: 24,
  },
  playButton: {
    backgroundColor: '#10B981',
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  playButtonText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  waitingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  waitingEmoji: {
    fontSize: 80,
    marginBottom: 24,
  },
  waitingText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  waitingSubtext: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 12,
    textAlign: 'center',
  },
  countdownContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 120,
    fontWeight: '800',
    color: '#10B981',
  },
  countdownLabel: {
    fontSize: 24,
    color: '#FFFFFF',
    marginTop: 16,
  },
  gameOverContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  gameOverEmoji: {
    fontSize: 100,
    marginBottom: 16,
  },
  gameOverTitle: {
    fontSize: 48,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  gameOverWinner: {
    fontSize: 24,
    color: '#10B981',
    marginTop: 8,
  },
  scoresContainer: {
    flexDirection: 'row',
    marginTop: 32,
    gap: 20,
  },
  scoreCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    minWidth: 120,
  },
  scoreLabel: {
    fontSize: 16,
    color: '#94A3B8',
    marginBottom: 8,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  restartButton: {
    backgroundColor: '#6366F1',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 40,
    marginTop: 40,
  },
  restartButtonText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  exitButton: {
    marginTop: 16,
    padding: 12,
  },
  exitButtonText: {
    fontSize: 16,
    color: '#94A3B8',
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  scoreBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
  },
  scoreEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  scoreText: {
    fontSize: 24,
    fontWeight: '800',
  },
  gameTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  gameArea: {
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#1E293B',
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#334155',
  },
  segment: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyes: {
    flexDirection: 'row',
    gap: 3,
  },
  eye: {
    width: 4,
    height: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  food: {
    position: 'absolute',
    width: FOOD_SIZE,
    height: FOOD_SIZE,
    borderRadius: FOOD_SIZE / 2,
    shadowColor: '#FBBF24',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 5,
  },
  controls: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 20,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButton: {
    width: 70,
    height: 70,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 4,
  },
  controlText: {
    fontSize: 32,
  },
  controlSpacer: {
    width: 70,
    height: 70,
    margin: 4,
  },
});
