import React, { useState, useEffect, createContext } from "react";
import {
  // BrowserRouter as Router,
  HashRouter as Router, // استخدام HashRouter بدلاً من BrowserRouter لتجنب مشاكل المسارات في Cordova
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Home from "./components/Home";
import Quiz from "./components/Quiz";
import Result from "./components/Result";
import About from "./components/About";
import Layout from "./components/Layout";
import Tutorial from "./components/Tutorial";
import "./styles/App.css";

export const AppContext = createContext();

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [userProgress, setUserProgress] = useState({});
  const [showTutorial, setShowTutorial] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState(null);

  useEffect(() => {
    const savedSound = localStorage.getItem("soundEnabled") !== "false";
    const savedProgress = JSON.parse(
      localStorage.getItem("userProgress") || "{}",
    );
    const tutorialSeen = localStorage.getItem("tutorialSeen") === "true";

    setSoundEnabled(savedSound);
    setUserProgress(savedProgress);
    setShowTutorial(!tutorialSeen);

    fetch("/database.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load database");
        return res.json();
      })
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading data:", err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    localStorage.setItem("soundEnabled", soundEnabled);
    localStorage.setItem("userProgress", JSON.stringify(userProgress));
  }, [soundEnabled, userProgress]);

  const startQuiz = (category, level) => {
    if (!data || !category) return;

    const categoryData = data.mainCategories.find((c) => c.id === category.id);
    if (!categoryData) {
      console.error("Category not found:", category.id);
      return;
    }

    const questions = [];

    categoryData.topics?.forEach((topic) => {
      if (topic.levelsData && topic.levelsData[level]) {
        topic.levelsData[level].forEach((q) => {
          if (q.answers && q.answers.length > 0) {
            const shuffledAnswers = [...q.answers].sort(
              () => Math.random() - 0.5,
            );
            questions.push({
              ...q,
              shuffledAnswers,
              topicName: topic.name,
              difficulty: level,
            });
          }
        });
      }
    });

    // التأكد من وجود أسئلة
    if (questions.length === 0) {
      console.error("No questions found for level:", level);
      alert("لا توجد أسئلة متاحة لهذا المستوى");
      return;
    }

    // خلط واختيار 20 سؤالاً
    const shuffledQuestions = questions
      .sort(() => Math.random() - 0.5)
      .slice(0, 20);

    console.log("Starting quiz with", shuffledQuestions.length, "questions");

    setCurrentQuiz({
      questions: shuffledQuestions,
      category: category,
      level: level,
      startTime: Date.now(),
    });
  };

  const completeQuiz = (score, total, answers, timeSpent) => {
    const { category, level } = currentQuiz || {};
    if (!category || !level) {
      console.error("❌ No category or level in currentQuiz");
      return { nextLevelUnlocked: false, passed: false, requiredScore: 15 };
    }

    const key = `${category.id}-${level}`;

    // ✅ تأكد من أن score هو عدد صحيح
    const correctAnswers = Number(score) || 0;
    const totalQuestions = Number(total) || 20;

    // ✅ الشرط: 15 إجابة صحيحة على الأقل
    const MIN_REQUIRED = 15;
    const passed = correctAnswers >= MIN_REQUIRED;

    const nextLevel =
      level === "level1" ? "level2" : level === "level2" ? "level3" : null;

    setUserProgress((prev) => {
      const newProgress = {
        ...prev,
        [key]: {
          score: correctAnswers,
          total: totalQuestions,
          percentage: Math.round((correctAnswers / totalQuestions) * 100),
          completed: true,
          passed: passed,
          bestScore: Math.max(correctAnswers, prev[key]?.bestScore || 0),
          attempts: (prev[key]?.attempts || 0) + 1,
          lastAttempt: Date.now(),
        },
      };

      // ✅ فتح المستوى التالي فقط إذا حقق 15+
      if (passed && nextLevel) {
        const nextKey = `${category.id}-${nextLevel}`;
        newProgress[nextKey] = {
          ...prev[nextKey],
          unlocked: true,
          unlockedAt: Date.now(),
        };
      }

      return newProgress;
    });

    return {
      nextLevelUnlocked: passed && nextLevel !== null,
      passed,
      requiredScore: MIN_REQUIRED,
      correctAnswers,
    };
  };

  const markTutorialSeen = () => {
    localStorage.setItem("tutorialSeen", "true");
    setShowTutorial(false);
  };

  if (loading) {
    return (
      <div className={`loading-screen dark`}>
        <div className="loading-spinner"></div>
        <div className="loading-text">جاري تحميل المحتوى...</div>
        <div className="loading-progress">
          <div className="loading-bar"></div>
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{
        soundEnabled,
        setSoundEnabled,
        userProgress,
        data,
      }}
    >
      <div className={`app dark`}>
        <Router>
          <Layout>
            {showTutorial && <Tutorial onClose={markTutorialSeen} />}
            <Routes>
              <Route
                path="/"
                element={
                  <Home
                    data={data}
                    onStartQuiz={startQuiz}
                    currentQuiz={currentQuiz}
                    userProgress={userProgress}
                  />
                }
              />
              <Route
                path="/quiz"
                element={
                  currentQuiz ? (
                    <Quiz data={currentQuiz} onComplete={completeQuiz} />
                  ) : (
                    <Navigate to="/" />
                  )
                }
              />
              <Route
                path="/result"
                element={<Result onFinish={() => setCurrentQuiz(null)} />}
              />
              <Route path="/about" element={<About />} />
              {/* ✅ إضافة هذا السطر لإعادة أي مسار غير معروف إلى الرئيسية */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </Router>
      </div>
    </AppContext.Provider>
  );
}

export default App;
