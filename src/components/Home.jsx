import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Lock, Star, Trophy, Target, ChevronLeft, Sparkles, Award, Flame } from 'lucide-react';

const Home = ({ data, onStartQuiz, currentQuiz, userProgress }) => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showLevels, setShowLevels] = useState(false);

  const welcomeMsg = "دليلك لمعرفة وتحسين مستواك في العلوم الشرعية"

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setShowLevels(true);
  };

  const handleLevelSelect = (level, isUnlocked) => {
    if (!isUnlocked) {
      // تأثير اهتزاز للمستوى المقفل
      return;
    }
    onStartQuiz(selectedCategory, level);
    navigate('/quiz');
  };

  // ✅ دالة التحقق المصححة - تعتمد على passed: true وليس completed فقط
  const checkLevelStatus = (categoryId, level) => {
    const key = `${categoryId}-${level}`;
    const prevLevel = level === 'level2' ? 'level1' : level === 'level3' ? 'level2' : null;
    const prevKey = prevLevel ? `${categoryId}-${prevLevel}` : null;
    
    const currentProgress = userProgress[key];
    const prevProgress = prevKey ? userProgress[prevKey] : null;
    
    // ✅ المستوى الأول دائماً مفتوح
    if (level === 'level1') {
      return { 
        isCompleted: currentProgress?.passed === true, 
        isUnlocked: true, 
        progress: currentProgress 
      };
    }
    
    // ✅ المستوى الثاني والثالث يفتحان فقط إذا نجح في السابق (passed: true)
    // ❌ المهم: prevProgress?.passed === true (وليس completed فقط!)
    const isUnlocked = prevProgress?.passed === true;
    
    console.log('🔍 Level status check:', {
      level,
      prevKey,
      'prevProgress?.passed': prevProgress?.passed,
      'prevProgress?.completed': prevProgress?.completed,
      isUnlocked
    });
    
    return { 
      isCompleted: currentProgress?.passed === true, 
      isUnlocked: isUnlocked, 
      progress: currentProgress 
    };
  };

  const getLevelConfig = (level) => {
    switch(level) {
      case 'level1': return { 
        name: 'المستوى الأول', 
        subtitle: 'سهل',
        icon: <Star size={24} />, 
        color: 'easy',
        stars: 1
      };
      case 'level2': return { 
        name: 'المستوى الثاني', 
        subtitle: 'متوسط',
        icon: <Award size={24} />, 
        color: 'medium',
        stars: 2
      };
      case 'level3': return { 
        name: 'المستوى الثالث', 
        subtitle: 'صعب',
        icon: <Trophy size={24} />, 
        color: 'hard',
        stars: 3
      };
      default: return {};
    }
  };

  if (showLevels && selectedCategory) {
    return (
      <div className="page-container fade-in">
        <div className="category-hero">
          <div className="category-icon-large">
            <img src={selectedCategory.icons} alt={selectedCategory.arabicName} />
          </div>
          <h2 className="category-title">{selectedCategory.arabicName}</h2>
          <p className="category-desc">{selectedCategory.description}</p>
        </div>

        <div className="levels-container">
          {['level1', 'level2', 'level3'].map((level, idx) => {
            const config = getLevelConfig(level);
            const { isCompleted, isUnlocked, progress } = checkLevelStatus(selectedCategory.id, level);
            
            return (
              <div 
                key={level}
                className={`level-card-glass ${config.color} ${!isUnlocked ? 'locked' : ''} ${isCompleted ? 'completed' : ''}`}
                style={{ animationDelay: `${idx * 0.15}s` }}
                onClick={() => handleLevelSelect(level, isUnlocked)}
              >
                <div className="level-status">
                  {isCompleted ? (
                    <div className="completed-badge">
                      <Sparkles size={16} />
                    </div>
                  ) : !isUnlocked ? (
                    <div className="lock-badge">
                      <Lock size={20} />
                    </div>
                  ) : (
                    <div className="play-badge">
                      <Play size={20} fill="currentColor" />
                    </div>
                  )}
                </div>

                <div className="level-info">
                  <div className="level-header">
                    <h3>{config.name}</h3>
                    <div className="stars">
                      {[...Array(config.stars)].map((_, i) => (
                        <Star key={i} size={14} fill={isCompleted ? "#ffd700" : "none"} 
                              color={isCompleted ? "#ffd700" : "currentColor"} />
                      ))}
                    </div>
                  </div>
                  <span className="level-subtitle">{config.subtitle}</span>
                  
                  {progress && (
                    <div className="level-stats">
                      <div className="mini-progress">
                        <div 
                          className="mini-fill" 
                          style={{ width: `${progress.percentage}%` }}
                        ></div>
                      </div>
                      <span>{progress.bestScore}/{progress.total} أعلى نتيجة</span>
                    </div>
                  )}
                  
                  {!isUnlocked && (
                    <p className="unlock-hint">أكمل المستوى السابق بـ15 إجابة صحيحة على الأقل</p>
                  )}
                </div>

                <ChevronLeft size={20} className="level-arrow" />
              </div>
            );
          })}
        </div>

        <button onClick={() => setShowLevels(false)} className="back-btn-glass">
          العودة للفئات
        </button>
      </div>
    );
  }

  return (
    <div className="page-container fade-in">
      {/* قسم الترحيب */}
      {/* <div className="welcome-section">
        <div className="welcome-badge">
          <Flame size={20} className="pulse" />
          <span>مرحباً بك مجدداً!</span>
        </div>
        <p className="welcome-subtitle">اختر مجالاً علمياً وابدأ رحلتك التعليمية</p>
      </div> */}

      {/* شبكة الفئات */}
      <div className="categories-section">
        <h2 className="section-title">
          <Target size={20} />
          المجالات العلمية
        </h2>
        
        <div className="categories-grid-enhanced">
          {data?.mainCategories?.map((category, idx) => {
            // ✅ عدد المستويات المكتملة (passed: true)
            const completedLevels = ['level1', 'level2', 'level3'].filter(l => 
              userProgress[`${category.id}-${l}`]?.passed === true
            ).length;
            
            return (
              <button
                key={category.id}
                onClick={() => handleCategorySelect(category)}
                className="category-card-enhanced"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="card-glow"></div>
                <div className="category-icon-wrap">
                  <img src={category.icons} alt={category.arabicName} />
                </div>
                
                <div className="category-content">
                  <h3>{category.arabicName}</h3>
                  <p>{category.description.substring(0, 80)}...</p>
                  
                  <div className="category-meta">
                    <div className="progress-dots">
                      {[1, 2, 3].map(i => (
                        <div key={i} className={`dot ${i <= completedLevels ? 'filled' : ''}`}></div>
                      ))}
                    </div>
                    <span>{completedLevels}/3</span>
                  </div>
                </div>

                <div className="category-arrow">
                  <ChevronLeft size={20} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* الإنجازات السريعة */}
      <div className="quick-stats">
        <h2 className="section-title">
          <Trophy size={20} />
          إنجازاتك
        </h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon gold">
              <Star size={24} fill="currentColor" />
            </div>
            <span className="stat-value">
              {Object.values(userProgress).reduce((a, b) => a + (b.bestScore || 0), 0)}
            </span>
            <span className="stat-label">إجمالي النقاط</span>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon purple">
              <Award size={24} />
            </div>
            <span className="stat-value">
              {Object.values(userProgress).filter(p => p.passed === true).length}
            </span>
            <span className="stat-label">المستويات المكتملة</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;