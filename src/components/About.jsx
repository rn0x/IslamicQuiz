import React, { useContext, useState } from 'react';
import { 
  BookOpen, Mail, Globe,
  Copy, CheckCircle2, Sparkles, 
  HeartHandshake, ShieldCheck,
  Wallet,
} from 'lucide-react';

const About = () => {
  const [copied, setCopied] = useState(false);

  const iban = 'SA59 8000 0201 6080 1604 7562';
  const swift = 'RJHISARI';

  const copyIBAN = () => {
    navigator.clipboard.writeText(iban.replace(/\s/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="page-container fade-in">
      {/* ✅ شعار التطبيق في الأعلى */}
      <div className="about-hero-compact">
        <div className="about-logo-glow">
          <img src="/logo.png" alt="" srcset="" />
        </div>
        <h1>أسئلة إسلامية</h1>
        <p>نافذة تستطيع من خلالها تقويم مستواك في العلوم الشرعية، وتطوير حصيلتك العلمية في مجالات متنوعة.</p>
      </div>

      {/* ✅ بطاقات المعلومات */}
      <div className="info-cards">
        <div className="info-card">
          <div className="info-icon blue">
            <Globe size={24} />
          </div>
          <h3>المصادر</h3>
          <p>جميع الأسئلة من موقع الدرر السنية الموثوق</p>
          <a href="https://dorar.net" target="_blank" rel="noopener noreferrer" className="info-link">
            dorar.net ↗
          </a>
        </div>

        <div className="info-card">
          <div className="info-icon purple">
            <ShieldCheck size={24} />
          </div>
          <h3>الهدف</h3>
          <p>تقوية المسلمين في معرفة دينهم بأسلوب تفاعلي ممتع</p>
        </div>
      </div>

      {/* ✅ قسم الدعم - التصميم الجذاب */}
      <div className="support-section">
        <div className="support-header">
          <div className="support-icon">
            <HeartHandshake size={32} />  {/* ✅ تغيير هنا */}
          </div>
          <h2>ادعمنا</h2>
          <p className="support-subtitle">ساهم في استمرار وتحسين التطبيق</p>
        </div>

        <div className="support-content">
          <div className="support-message">
            <Sparkles size={20} className="sparkle-icon" />
            <p>
              تبرعك يساعدنا في إضافة المزيد من الأسئلة والميزات 
              وإبقاء التطبيق <strong>مجاناً</strong> للجميع
            </p>
          </div>

          {/* ✅ بطاقة البنك */}
          <div className="bank-card">
            <div className="bank-card-header">
              <div className="bank-logo">
                <Wallet size={24} />
                <span>مصرف الراجحي</span>
              </div>
              <div className="card-badge">IBAN</div>
            </div>

            <div className="bank-card-body">
              <div className="iban-display">
                <span className="iban-label">رقم الحساب (IBAN)</span>
                <div className="iban-value">
                  <code>{iban}</code>
                  <button 
                    onClick={copyIBAN}
                    className={`copy-btn ${copied ? 'copied' : ''}`}
                  >
                    {copied ? <CheckCircle2 size={18} /> : <Copy size={18} />}
                    {copied ? 'تم النسخ!' : 'نسخ'}
                  </button>
                </div>
              </div>

              <div className="swift-display">
                <span className="swift-label">رمز السويفت (SWIFT)</span>
                <code className="swift-value">{swift}</code>
              </div>
            </div>

            <div className="bank-card-footer">
              <p>باسم: <strong>ريان المالكي</strong></p>
              <span className="secure-badge">
                <ShieldCheck size={14} />
                تحويل آمن
              </span>
            </div>
          </div>

          {/* ✅ دعم بسيط */}
          <div className="simple-support">
            <div className="coffee-option">
              {/* <Coffee size={24} /> */}
              {/* <p>او يمكنك دعمنا بـ <strong>قهوة</strong> ☕️</p> */}
              <span className="coffee-amount">أي مبلغ يساهم في التطوير</span>
            </div>
          </div>
        </div>
      </div>

            {/* ✅ التواصل */}
      <div className="contact-section">
        <h3 className="section-title-small">
          <Mail size={18} />
          تواصل معنا
        </h3>
        <p className="contact-text">
          لديك اقتراح أو استفسار؟ نحن هنا للاستماع
        </p>
        <p className="contact-email">
          rn0x.me@gmail.com
        </p>
      </div>
      {/* ✅ التذييل */}
      <div className="about-footer-enhanced">
        {/* <p className="made-with">
          صُنع بـ <Heart size={16} className="pulse" fill="currentColor" />
        </p> */}
        <p className="copyright">© 2024 — جميع الحقوق محفوظة</p>
        <p className="version">الإصدار 1.0.1</p>
      </div>
    </div>
  );
};

export default About;