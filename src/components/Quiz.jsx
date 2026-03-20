import React, { useState, useEffect, useCallback, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Volume2, VolumeX, Clock, CheckCircle2, XCircle, 
  ChevronLeft, AlertCircle, Zap, Heart, Sparkles,
  RotateCcw, Flag
} from 'lucide-react';
import { AppContext } from '../App';

const Quiz = ({ data, onComplete }) => {
  const navigate = useNavigate();
  const { soundEnabled } = useContext(AppContext);
  
  const questions = data?.questions || [];
  const totalQuestions = questions.length;
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0); // ✅ عدد صريح للإجابات الصحيحة
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(null);
  const [timer, setTimer] = useState(30);
  const [answersHistory, setAnswersHistory] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [finished, setFinished] = useState(false); // ✅ منع الاستدعاء المزدوج
  
  const touchStartX = useRef(null);
  const touchEndX = useRef(null);

  const currentQuestion = questions[currentQuestionIndex];
  const progress = totalQuestions > 0 ? ((currentQuestionIndex) / totalQuestions) * 100 : 0;

  // ✅ أصوات محسنة
  const playSound = useCallback((type) => {
    if (!soundEnabled) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    
    if (type === 'correct') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } else if (type === 'wrong') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } else if (type === 'win') {
      [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.15);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.15 + 0.3);
        o.start(ctx.currentTime + i * 0.15);
        o.stop(ctx.currentTime + i * 0.15 + 0.3);
      });
    }
  }, [soundEnabled]);

  // ✅ Swipe للموبايل
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current || finished) return;
    
    const diff = touchStartX.current - touchEndX.current;
    const minSwipe = 50;
    
    if (Math.abs(diff) > minSwipe && showResult) {
      if (diff > 0) nextQuestion();
    }
    
    touchStartX.current = null;
    touchEndX.current = null;
  };

  // ✅ المؤقت
  useEffect(() => {
    if (timer > 0 && !showResult && !selectedAnswer && !gameOver && !finished) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    } else if (timer === 0 && !selectedAnswer && !gameOver && !finished) {
      handleAnswerSelect(null);
    }
  }, [timer, showResult, selectedAnswer, gameOver, finished]);

  const handleAnswerSelect = (answer) => {
    if (selectedAnswer || gameOver || finished) return;
    
    setSelectedAnswer(answer);
    const correct = answer && answer.t === 1;
    setIsCorrect(correct);
    
    if (correct) {
      setCorrectAnswersCount(c => c + 1); // ✅ زيادة العداد مباشرة
      setStreak(s => {
        const newStreak = s + 1;
        setMaxStreak(m => Math.max(m, newStreak));
        return newStreak;
      });
      playSound('correct');
    } else {
      setStreak(0);
      setLives(l => {
        const newLives = l - 1;
        if (newLives <= 0) {
          setGameOver(true);
          // ✅ انتظر قليلاً ثم أنهِ الاختبار
          setTimeout(() => finishQuiz(true), 2000);
        }
        return newLives;
      });
      playSound('wrong');
    }

    setAnswersHistory(prev => [...prev, {
      question: currentQuestion?.q || '',
      correct: correct,
      selectedAnswer: answer ? answer.answer : 'انتهى الوقت',
      correctAnswer: currentQuestion?.answers?.find(a => a.t === 1)?.answer || '',
      timeSpent: 30 - timer
    }]);

    setTimeout(() => setShowResult(true), 800);
  };

  const nextQuestion = () => {
    if (finished) return; // ✅ منع التنقل بعد الانتهاء
    
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setIsCorrect(null);
      setTimer(30);
      setShowHint(false);
    } else {
      finishQuiz(false);
    }
  };

  // ✅ دالة إنهاء الاختبار - محسنة وآمنة
  const finishQuiz = (isGameOver = false) => {
    if (finished) return; // ✅ منع الاستدعاء المزدوج
    setFinished(true);
    
    playSound('win');
    const timeSpent = Math.floor((Date.now() - (data?.startTime || Date.now())) / 1000);
    
    // ✅ استخدم العداد المباشر (أكثر موثوقية)
    const finalCorrectCount = correctAnswersCount;
    
    console.log('🔥 FINISHING QUIZ:', {
      finalCorrectCount,
      totalQuestions,
      isGameOver,
      answersHistoryLength: answersHistory.length,
      currentQuestionIndex
    });
    
    // ✅ استدعاء onComplete والانتظار للنتيجة
    const result = onComplete(finalCorrectCount, totalQuestions, answersHistory, timeSpent);
    
    console.log('📊 Result from onComplete:', result);
    
    // ✅ الانتقال للصفحة مع البيانات الكاملة
    navigate('/result', { 
      state: { 
        score: finalCorrectCount,
        total: totalQuestions, 
        category: data?.category,
        level: data?.level,
        history: answersHistory,
        lives: isGameOver ? 0 : lives,
        maxStreak,
        timeSpent,
        nextLevelUnlocked: result?.nextLevelUnlocked || false, // ✅ تأكد من القيمة
        passed: result?.passed || false,
        requiredScore: result?.requiredScore || 15
      } 
    });
  };

  const useHint = () => {
    if (showHint || finished) return;
    setShowHint(true);
  };

  // ✅ التحقق من البيانات
  if (!currentQuestion || totalQuestions === 0) {
    return (
      <div className="quiz-container error">
        <div className="error-message">
          <AlertCircle size={48} />
          <h2>لا توجد أسئلة متاحة</h2>
          <button onClick={() => navigate('/')} className="primary-btn">
            العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  // ✅ شاشة انتهاء المحاولات
  if (gameOver && !finished) {
    return (
      <div className="quiz-container game-over">
        <div className="game-over-content">
          <XCircle size={80} className="game-over-icon pulse" />
          <h2>انتهت المحاولات!</h2>
          <p>لقد استنفدت جميع فرصك</p>
          <div className="final-score-preview">
            <span>إجابات صحيحة: {correctAnswersCount} من {totalQuestions}</span>
          </div>
          <p className="hint-text">جاري حساب النتيجة...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="quiz-container"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* شريط الحالة */}
      <div className="quiz-status-bar">
        <div className="status-item lives">
          {[...Array(3)].map((_, i) => (
            <Heart 
              key={i} 
              size={20} 
              fill={i < lives ? "#ef4444" : "none"}
              color={i < lives ? "#ef4444" : "#9ca3af"}
            />
          ))}
        </div>
        
        <div className="status-item streak">
          <Zap size={18} className={streak > 2 ? 'pulse' : ''} color={streak > 2 ? '#f59e0b' : 'currentColor'} />
          <span style={{ color: streak > 2 ? '#f59e0b' : 'inherit' }}>×{streak}</span>
        </div>
        
        <div className="status-item score">
          <span>{correctAnswersCount}/{totalQuestions}</span> {/* ✅ العداد المباشر */}
        </div>
      </div>

      {/* شريط التقدم */}
      <div className="progress-section">
        <div className="progress-info">
          <span>السؤال {currentQuestionIndex + 1} من {totalQuestions}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="progress-bar-glass">
          <div className="progress-fill-animated" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      {/* المؤقت */}
      <div className="timer-section">
        <div className={`timer-ring ${timer < 10 ? 'urgent' : ''}`}>
          <Clock size={16} />
          <span>{timer}</span>
        </div>
        <div className="timer-bar">
          <div 
            className="timer-fill" 
            style={{ 
              width: `${(timer / 30) * 100}%`,
              backgroundColor: timer < 10 ? '#ef4444' : 'var(--accent-primary)'
            }}
          ></div>
        </div>
      </div>

      {/* بطاقة السؤال */}
      <div className="question-card-glass">
        <div className="question-topic-tag">{currentQuestion.topicName || 'عام'}</div>
        <h2 className="question-text-enhanced">{currentQuestion.q}</h2>
        
        {currentQuestion.link && (
          <a 
            href={currentQuestion.link} 
            target="_blank" 
            rel="noopener noreferrer"
            className="source-link"
          >
            <AlertCircle size={14} />
            المصدر: الدرر السنية
          </a>
        )}
      </div>

      {/* الإجابات */}
      <div className="answers-container">
        {(currentQuestion.shuffledAnswers || []).map((answer, index) => (
          <button
            key={index}
            onClick={() => handleAnswerSelect(answer)}
            disabled={selectedAnswer !== null || finished}
            className={`answer-btn-enhanced ${
              selectedAnswer === answer 
                ? answer.t === 1 ? 'correct' : 'wrong'
                : selectedAnswer && answer.t === 1 ? 'correct' : ''
            } ${showHint && answer.t === 0 ? 'dimmed' : ''}`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <span className="answer-letter">{['أ', 'ب', 'ج', 'د'][index]}</span>
            <span className="answer-text">{answer.answer}</span>
            
            {selectedAnswer === answer && (
              <div className="answer-icon">
                {answer.t === 1 ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
              </div>
            )}
          </button>
        ))}
      </div>

      {/* زر التلميح */}
      <button 
        onClick={useHint} 
        disabled={showHint || finished}
        className={`hint-btn ${showHint ? 'used' : ''}`}
      >
        <Flag size={16} />
        {showHint ? 'تم استخدام التلميح' : 'استخدم تلميح'}
      </button>

      {/* نتيجة الإجابة */}
      {showResult && !finished && (
        <div className={`result-overlay ${isCorrect ? 'success' : 'error'}`}>
          <div className="result-modal">
            <div className="result-icon-large">
              {isCorrect ? (
                <>
                  <CheckCircle2 size={64} />
                  <div className="confetti">🎉</div>
                </>
              ) : (
                <XCircle size={64} />
              )}
            </div>
            
            <h3>{isCorrect ? 'أَحْسَنْتَ! 🎊' : 'لَلْأَسْفِ، خَاطِئَةٌ'}</h3>
            
            {!isCorrect && (
              <div className="correct-answer-box">
                <p>الإجابة الصحيحة:</p>
                <strong>{currentQuestion.answers?.find(a => a.t === 1)?.answer}</strong>
              </div>
            )}
            
            {streak > 2 && isCorrect && (
              <div className="streak-badge">
                <Zap size={20} />
                تتابع {streak} إجابات!
              </div>
            )}
            
            <p className="swipe-hint">اسحب لليسار للمتابعة ←</p>
            
            <button onClick={nextQuestion} className="next-btn-enhanced">
              {currentQuestionIndex < totalQuestions - 1 ? 'التالي' : 'إنهاء الاختبار'}
              <ChevronLeft size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Quiz;