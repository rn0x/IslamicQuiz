import React, { useEffect, useContext, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  Trophy,
  Star,
  RotateCcw,
  Home,
  Share2,
  Target,
  CheckCircle2,
  XCircle,
  Clock,
  Zap,
  Lock,
  Unlock,
  Sparkles,
  Medal,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

const Result = ({ onFinish }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showConfetti, setShowConfetti] = useState(false);

  const {
    score,
    total,
    category,
    level,
    history,
    lives,
    maxStreak,
    timeSpent,
    nextLevelUnlocked,
    passed,
    requiredScore,
  } = location.state || {};

  useEffect(() => {
    if (!location.state) {
      navigate("/");
      return;
    }

    // ✅ عرض Konfetti فقط إذا نجح (15+ صحيح)
    if (passed) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [location.state, navigate, passed]);

  if (!location.state) return null;

  // ✅ تأكد من القيم الصحيحة
  const actualScore = Number(score) || 0;
  const actualTotal = Number(total) || 20;
  const minRequired = Number(requiredScore) || 15;

  // ✅ حساب النسبة الصحيحة
  const percentage =
    actualTotal > 0 ? Math.round((actualScore / actualTotal) * 100) : 0;

  // ✅ هل نجح فعلاً؟ (15+ صحيح)
  const reallyPassed = actualScore >= minRequired;

  const levelName =
    level === "level1"
      ? "المستوى الأول"
      : level === "level2"
        ? "المستوى الثاني"
        : level === "level3"
          ? "المستوى الثالث"
          : "المستوى";

  const getGrade = () => {
    if (actualScore >= 18)
      return {
        text: "أحسنتَ",
        color: "gold",
        icon: <Trophy size={48} />,
        message: "إجاباتك دقيقة، وتدلّ على تمكّنٍ واضح من المادة",
      };

    if (reallyPassed)
      return {
        text: "نتيجة طيبة",
        color: "green",
        icon: <Star size={48} />,
        message: `أجبتَ إجابة صحيحة عن ${actualScore} سؤالًا، وتجاوزت الحدّ المطلوب`,
      };

    if (actualScore >= 10)
      return {
        text: "مقبول",
        color: "orange",
        icon: <Target size={48} />,
        message: "مستواك متوسط، وتحتاج إلى مزيد من المراجعة",
      };

    return {
      text: "تحتاج إلى تحسين",
      color: "red",
      icon: <RotateCcw size={48} />,
      message: `أجبتَ عن ${actualScore} فقط، حاول مراجعة المادة ثم أعد المحاولة`,
    };
  };

  const grade = getGrade();
  const correctCount = history?.filter((h) => h.correct).length || actualScore;
  const wrongCount = (history?.length || actualTotal) - correctCount;

  const handleShare = async () => {
    const shareData = {
      title: "اختبارات الأسئلة الإسلامية",
      text: `حصلت على ${actualScore}/${actualTotal} (${percentage}%) في اختبار ${category?.arabicName || ""} - ${levelName}!`,
      url: "https://github.com/rn0x/IslamicQuiz", // cordova لا يدعم مشاركة الروابط المحلية، لذا نستخدم رابط المشروع كمثال
      // url: window.location.origin,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(
          `${shareData.title}\n${shareData.text}\n${shareData.url}`,
        );
        alert("تم نسخ النتيجة!");
      }
    } catch (err) {
      console.log("Error sharing:", err);
    }
  };

  const restartQuiz = () => {
    onFinish();
    navigate("/");
  };

  return (
    <div className="result-container-enhanced">
      {/* تأثير الكونفيتي */}
      {showConfetti && (
        <div className="confetti-container">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="confetti-piece"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                backgroundColor: [
                  "#ffd700",
                  "#ff6b6b",
                  "#4ecdc4",
                  "#45b7d1",
                  "#96ceb4",
                ][Math.floor(Math.random() * 5)],
              }}
            ></div>
          ))}
        </div>
      )}

      {/* بطاقة النتيجة الرئيسية */}
      <div className={`result-hero ${grade.color}`}>
        <div className="result-icon-wrap">
          {grade.icon}
          {reallyPassed && (
            <div className="sparkles">
              <Sparkles size={24} />
            </div>
          )}
        </div>

        <h2 className="result-title">{grade.text}</h2>
        <p className="result-message">{grade.message}</p>

        {/* دائرة النتيجة */}
        <div className="score-circle-enhanced">
          <svg viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${percentage * 2.83}, 283`}
              transform="rotate(-90 50 50)"
              className="score-progress-animated"
            />
          </svg>
          <div className="score-content">
            <span className="score-percent">{percentage}%</span>
            <span className="score-fraction">
              {actualScore}/{actualTotal}
            </span>
          </div>
        </div>
      </div>

      {/* ✅ شرط النجاح/الرسوب */}
      <div className={`pass-condition ${reallyPassed ? "passed" : "failed"}`}>
        <div className="condition-header">
          {reallyPassed ? (
            <CheckCircle2 size={32} />
          ) : (
            <AlertCircle size={32} />
          )}
          <h3>
            {reallyPassed ? "✅ نجحت في الاختبار!" : "❌ لم تنجح في الاختبار"}
          </h3>
        </div>

        <div className="condition-details">
          <p>
            أجبت على <strong>{actualScore}</strong> من{" "}
            <strong>{actualTotal}</strong> سؤالاً صحيحاً
          </p>
          <p className="condition-requirement">
            {reallyPassed
              ? `✨ مبروك! تجاوزت الحد الأدنى (${minRequired})`
              : `⚠️ تحتاج ${minRequired - actualScore} إجابات صحيحة أخرى لتجاوز الحد الأدنى (${minRequired})`}
          </p>
        </div>

        {/* شريط التقدم للشرط */}
        <div className="condition-progress-bar">
          <div
            className="condition-progress-fill"
            style={{
              width: `${Math.min((actualScore / minRequired) * 100, 100)}%`,
              backgroundColor: reallyPassed ? "#10b981" : "#f59e0b",
            }}
          ></div>
        </div>
      </div>

      {/* ✅ فتح المستوى التالي */}
      {reallyPassed && nextLevelUnlocked && (
        <div className="unlock-banner">
          <Unlock size={24} />
          <div>
            <strong>🎉 مبروك!</strong>
            <span>تم فتح المستوى التالي</span>
          </div>
        </div>
      )}

      {/* ✅ لم يفتح المستوى */}
      {!reallyPassed && level !== "level3" && (
        <div className="unlock-banner locked">
          <Lock size={24} />
          <div>
            <strong>🔒 المستوى التالي مقفل</strong>
            <span>أكمل {minRequired} إجابة صحيحة لفتحه</span>
          </div>
        </div>
      )}

      {/* إحصائيات مفصلة */}
      <div className="stats-section">
        <h3 className="section-title-enhanced">
          <TrendingUp size={20} />
          إحصائيات الأداء
        </h3>

        <div className="stats-grid-enhanced">
          <div className="stat-box">
            <div className="stat-icon-box correct">
              <CheckCircle2 size={24} />
            </div>
            <span className="stat-value-large">{correctCount}</span>
            <span className="stat-label-small">صحيحة</span>
          </div>

          <div className="stat-box">
            <div className="stat-icon-box wrong">
              <XCircle size={24} />
            </div>
            <span className="stat-value-large">{wrongCount}</span>
            <span className="stat-label-small">خاطئة</span>
          </div>

          <div className="stat-box">
            <div className="stat-icon-box streak">
              <Zap size={24} />
            </div>
            <span className="stat-value-large">{maxStreak || 0}</span>
            <span className="stat-label-small">أطول تتابع</span>
          </div>

          <div className="stat-box">
            <div className="stat-icon-box time">
              <Clock size={24} />
            </div>
            <span className="stat-value-large">
              {Math.floor((timeSpent || 0) / 60)}:
              {((timeSpent || 0) % 60).toString().padStart(2, "0")}
            </span>
            <span className="stat-label-small">الوقت</span>
          </div>
        </div>
      </div>

      {/* مراجعة الإجابات */}
      {history && history.length > 0 && (
        <div className="review-section">
          <h3 className="section-title-enhanced">
            <Medal size={20} />
            مراجعة الإجابات ({history.length} سؤال)
          </h3>

          <div className="review-list-enhanced">
            {history.map((item, idx) => (
              <div
                key={idx}
                className={`review-item-enhanced ${item.correct ? "correct" : "wrong"}`}
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <div className="review-status-icon">
                  {item.correct ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <XCircle size={18} />
                  )}
                </div>
                <div className="review-body">
                  <p className="review-question-text">
                    {idx + 1}. {item.question}
                  </p>
                  <div className="review-answers">
                    <span
                      className={item.correct ? "correct-ans" : "wrong-ans"}
                    >
                      إجابتك: {item.selectedAnswer}
                    </span>
                    {!item.correct && (
                      <span className="right-ans">
                        الصحيحة: {item.correctAnswer}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* أزرار التحكم */}
      <div className="result-actions-enhanced">
        <Link to="/" className="action-btn-primary" onClick={onFinish}>
          <Home size={20} />
          العودة للرئيسية
        </Link>

        <div className="secondary-actions">
          <button onClick={handleShare} className="action-btn-secondary">
            <Share2 size={18} />
            مشاركة
          </button>

          <button onClick={restartQuiz} className="action-btn-secondary">
            <RotateCcw size={18} />
            إعادة المحاولة
          </button>
        </div>
      </div>
    </div>
  );
};

export default Result;
