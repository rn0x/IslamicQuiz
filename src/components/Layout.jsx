import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Info, Moon, Sun, Volume2, VolumeX, ChevronRight } from 'lucide-react';
import { AppContext } from '../App';

const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { soundEnabled, setSoundEnabled, userProgress } = useContext(AppContext);
  
  const isHome = location.pathname === '/';
  const isAbout = location.pathname === '/about';

  // حساب الإنجازات للعرض في الهيدر
  const totalPassed = Object.values(userProgress).filter(p => p.passed === true).length;
  const totalScore = Object.values(userProgress).reduce((a, b) => a + (b.bestScore || 0), 0);

  return (
    <div className="app-wrapper">
      {/* ✅ هيدر بسيط وأنيق */}
      <header className="minimal-header">
        <div className="header-inner">
          {/* اليسار: زر الرجوع (إذا لم يكن في الرئيسية) */}
          <div className="header-left">
            {!isHome && (
              <button onClick={() => navigate(-1)} className="header-icon-btn">
                <ChevronRight size={24} />
              </button>
            )}
          </div>

          {/* ✅ الوسط: فقط الإنجازات (بدون اسم التطبيق) */}
          <div className="header-center">
            <div className="achievements-pill">
              <span className="achievement-item">
                🏆 {totalScore}
              </span>
              <span className="divider">|</span>
              <span className="achievement-item">
                ⭐ {totalPassed}
              </span>
            </div>
          </div>

          {/* ✅ اليمين: الأزرار */}
          <div className="header-right">
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="header-icon-btn"
              title={soundEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
            >
              {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {children}
      </main>

      {/* شريط التنقل السفلي */}
      <nav className="glass-nav">
        <Link to="/" className={`nav-item ${isHome ? 'active' : ''}`}>
          <div className="nav-icon">
            <Home size={24} />
            {isHome && <div className="nav-indicator"></div>}
          </div>
          <span>الرئيسية</span>
        </Link>
        
        <Link to="/about" className={`nav-item ${isAbout ? 'active' : ''}`}>
          <div className="nav-icon">
            <Info size={24} />
            {isAbout && <div className="nav-indicator"></div>}
          </div>
          <span>حول</span>
        </Link>
      </nav>
    </div>
  );
};

export default Layout;