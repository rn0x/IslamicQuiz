import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X, BookOpen, Target, Zap, Trophy } from 'lucide-react';

const Tutorial = ({ onClose }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      icon: <BookOpen size={48} />,
      title: "مرحباً بك في أسئلة إسلامية!",
      content: "اختبر معلوماتك في العلوم الشرعية من مصادر موثوقة من موقع الدرر السنية",
      color: "#0f766e"
    },
    {
      icon: <Target size={48} />,
      title: "اختر مجالك",
      content: "ستجد 6 مجالات علمية: التفسير، العقيدة، الحديث، الفقه، التاريخ، واللغة العربية",
      color: "#f59e0b"
    },
    {
      icon: <Zap size={48} />,
      title: "تدرج في المستويات",
      content: "ابدأ بالمستوى الأول، واحصل على 70% لفتح المستوى التالي. كل مستوى أصعب من السابق!",
      color: "#ec4899"
    },
    {
      icon: <Trophy size={48} />,
      title: "اربح النقاط والإنجازات",
      content: "اجب بسرعة للحصول على نقاط أكثر، وحافظ على تتابع الإجابات الصحيحة لمضاعفة النقاط",
      color: "#8b5cf6"
    }
  ];

  const nextStep = () => {
    if (step < steps.length - 1) setStep(s => s + 1);
    else onClose();
  };

  const prevStep = () => {
    if (step > 0) setStep(s => s - 1);
  };

  return (
    <div className="tutorial-overlay">
      <div className="tutorial-modal">
        <button onClick={onClose} className="tutorial-close">
          <X size={24} />
        </button>

        <div className="tutorial-content" style={{ '--accent-color': steps[step].color }}>
          <div className="tutorial-icon" style={{ color: steps[step].color }}>
            {steps[step].icon}
          </div>
          
          <h2>{steps[step].title}</h2>
          <p>{steps[step].content}</p>

          <div className="tutorial-dots">
            {steps.map((_, idx) => (
              <div 
                key={idx} 
                className={`dot ${idx === step ? 'active' : ''}`}
                style={idx === step ? { backgroundColor: steps[step].color } : {}}
              ></div>
            ))}
          </div>

          <div className="tutorial-buttons">
            {step > 0 && (
              <button onClick={prevStep} className="tutorial-btn secondary">
                <ChevronRight size={20} />
                السابق
              </button>
            )}
            
            <button 
              onClick={nextStep} 
              className="tutorial-btn primary"
              style={{ backgroundColor: steps[step].color }}
            >
              {step === steps.length - 1 ? 'ابدأ الآن!' : 'التالي'}
              {step !== steps.length - 1 && <ChevronLeft size={20} />}
            </button>
          </div>
        </div>

        <div className="tutorial-progress" style={{ width: `${((step + 1) / steps.length) * 100}%` }}></div>
      </div>
    </div>
  );
};

export default Tutorial;