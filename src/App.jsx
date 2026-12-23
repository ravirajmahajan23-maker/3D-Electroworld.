import { useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Atom, BookOpen,
  CheckCircle2, CircuitBoard, Cpu, Eye, LockKeyhole, Menu, Rotate3D,
  ShieldCheck, Sparkles, X, Zap,
} from 'lucide-react';
import MachineScene from './scene/MachineScene.jsx';
import WaterRipple from './components/WaterRipple.jsx';
import { supabase } from './lib/supabase.js';
const showcaseModels = [
  { id: 'motor', number: '01', title: 'Three-phase induction motor', type: 'Electrical machines', description: 'Explore the form and layout of a widely used industrial motor.' },
  { id: 'transformer', number: '02', title: 'Power transformer', type: 'Static equipment', description: 'Preview the core-and-winding arrangement of a transformer.' },
  { id: 'dc', number: '03', title: 'DC machine', type: 'Electrical machines', description: 'Preview the main body, shaft and rotating assembly.' },
];

const futureSubjects = [
  'Transformers', 'DC Machines', 'AC Machines', 'Alternators', 'Synchronous Machines',
  'Substations', 'Measuring Instruments', 'Electrical Wiring', 'Power System Protection',
  'Transmission & Distribution', 'Power Electronics', 'Electrical Drives',
];

function Brand({ onHome }) {
  return (
    <button className="brand-lockup" onClick={onHome} aria-label="3D Electro World home">
      <span className="brand-mark"><Zap size={19} fill="currentColor" /></span>
      <span className="brand-name">3D Electro <b>World</b></span>
    </button>
  );
}

function Header({ onHome, onAccess, onModels, currentPage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="site-header">
      <Brand onHome={onHome} />
      <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
        <button className={currentPage === 'home' ? 'nav-active' : ''} onClick={() => { onHome(); setMenuOpen(false); }}>Home</button>
        <button onClick={() => { onModels(); setMenuOpen(false); }}>3D Showcase</button>
        <button onClick={() => { onAccess(); setMenuOpen(false); }}>Teacher Access</button>
      </nav>
      <button className="header-access" onClick={onAccess}>Access Portal <ArrowUpRight size={15} /></button>
      <button className="mobile-menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen((value) => !value)}>
        {menuOpen ? <X size={21} /> : <Menu size={21} />}
      </button>
    </header>
  );
}

function HomePage({ onAccess }) {
  const [selectedModel, setSelectedModel] = useState('motor');
  const [autoRotate, setAutoRotate] = useState(true);
  const selected = showcaseModels.find((model) => model.id === selectedModel) ?? showcaseModels[0];

  const showModels = () => document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <section className="hero-section">
        <div className="hero-grid" />
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> THE INTERACTIVE ELECTRICAL LAB</div>
          <h1>See electricity.<br /><span>Understand</span> how it works.</h1>
          <p className="hero-description">A visual learning space for electrical engineering — explore machines, understand their construction and discover the technology behind them in 3D.</p>
          <div className="hero-actions">
            <button className="button-primary" onClick={showModels}>Explore 3D showcase <ArrowRight size={17} /></button>
            <button className="button-quiet" onClick={onAccess}>Teacher access <ArrowUpRight size={16} /></button>
          </div>
          <div className="hero-proof">
            <div className="proof-icon"><Rotate3D size={17} /></div>
            <div><b>Interactive by design</b><span>Rotate · Zoom · Explore</span></div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-topline"><span>LIVE 3D PREVIEW</span><span className="live-indicator"><i /> INTERACTIVE</span></div>
          <MachineScene selectedModel={selectedModel} autoRotate={autoRotate} />
          <div className="model-caption">
            <div><span className="caption-index">{selected.number} / 03</span><h2>{selected.title}</h2><p>{selected.type}</p></div>
            <button className={`rotate-toggle ${autoRotate ? 'toggle-on' : ''}`} onClick={() => setAutoRotate((value) => !value)} aria-label={autoRotate ? 'Pause auto rotation' : 'Start auto rotation'}>
              <Rotate3D size={18} /><span>{autoRotate ? 'Auto rotate on' : 'Auto rotate off'}</span>
            </button>
          </div>
          <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
        </div>
        <button className="scroll-cue" onClick={showModels}><span>SCROLL TO EXPLORE</span><ArrowDown size={15} /></button>
      </section>

      <section className="showcase-section page-section" id="showcase">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-line" /> EXPLORE THE MACHINES</div><h2>Engineering, <span>in motion.</span></h2></div>
          <p>Choose a machine to preview it in 3D. The complete learning experience will be available to authorised teachers.</p>
        </div>
        <div className="showcase-layout">
          <div className="model-list" role="tablist" aria-label="Choose a 3D model">
            {showcaseModels.map((model) => (
              <button key={model.id} className={`model-choice ${selectedModel === model.id ? 'model-choice-active' : ''}`} role="tab" aria-selected={selectedModel === model.id} onClick={() => setSelectedModel(model.id)}>
                <span className="model-number">{model.number}</span>
                <span className="model-choice-text"><b>{model.title}</b><small>{model.type}</small></span>
                <ArrowUpRight size={17} />
              </button>
            ))}
            <div className="model-selection-note"><Sparkles size={16} /><span>{selected.description}</span></div>
          </div>
          <div className="showcase-preview"><MachineScene selectedModel={selectedModel} autoRotate={autoRotate} /><div className="preview-label"><span>MODEL PREVIEW</span><span>DRAG TO INTERACT</span></div></div>
        </div>
      </section>

      <section className="learning-section page-section">
        <div className="section-heading learning-heading">
          <div><div className="eyebrow"><span className="eyebrow-line" /> BUILT FOR THE CLASSROOM</div><h2>From the classroom<br />to the <span>machine itself.</span></h2></div>
          <p>Designed for teachers to present electrical engineering concepts on classroom displays and large screens.</p>
        </div>
        <div className="feature-grid">
          <article className="feature-card"><div className="feature-icon"><Eye size={21} /></div><span className="feature-number">01</span><h3>Visualise</h3><p>Present machines as interactive 3D models that can be rotated and examined from different angles.</p></article>
          <article className="feature-card"><div className="feature-icon"><CircuitBoard size={21} /></div><span className="feature-number">02</span><h3>Understand</h3><p>Explore construction, individual components, cutaway views and exploded arrangements.</p></article>
          <article className="feature-card"><div className="feature-icon"><Atom size={21} /></div><span className="feature-number">03</span><h3>Experience</h3><p>Learn through working animations, engineering explanations and, in later stages, simulations.</p></article>
        </div>
      </section>

      <section className="subjects-teaser page-section">
        <div className="subjects-copy"><div className="eyebrow"><span className="eyebrow-line" /> A WIDE ENGINEERING LIBRARY</div><h2>One platform.<br /><span>Many subjects.</span></h2><p>The planned library can grow to 40–50 electrical engineering subjects, from electrical machines to substations and measuring instruments.</p><button className="button-outline" onClick={onAccess}>Teacher access portal <ArrowRight size={16} /></button></div>
        <div className="subject-cloud">{futureSubjects.map((subject, index) => <span key={subject} className={index < 3 ? 'subject-chip subject-chip-bright' : 'subject-chip'}>{subject}</span>)}<span className="subject-chip subject-chip-more">+ more subjects</span></div>
      </section>

      <section className="closing-cta"><div className="cta-glow" /><div className="eyebrow"><span className="eyebrow-line" /> FOR ELECTRICAL ENGINEERING TEACHERS</div><h2>Make every machine<br /><span>easier to understand.</span></h2><p>Access the interactive learning space through the secure teacher portal.</p><button className="button-primary" onClick={onAccess}>Open access portal <ArrowUpRight size={17} /></button></section>
    </>
  );
}

function AccessCard({ title, icon: Icon, children, className = '' }) {
  return <section className={`access-card ${className}`}><div className="access-card-top"><span className="access-icon"><Icon size={19} /></span><span className="access-card-label">SECURE PORTAL</span></div><h2>{title}</h2>{children}</section>;
}

function AccessPage({ onHome }) {
  const [activeTeacherMode, setActiveTeacherMode] = useState('login');
  const [notice, setNotice] = useState('');
  const [directorUsername, setDirectorUsername] = useState('');
  const [directorPassword, setDirectorPassword] = useState('');
  const [teacherUsername, setTeacherUsername] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherCode, setTeacherCode] = useState('');

  const submitNotice = (event, message) => {
    event.preventDefault();
    setNotice(message);
  };

  return (
    <main className="access-page">
      <WaterRipple />
      <div className="access-backdrop-grid" />
      <div className="access-topbar"><Brand onHome={onHome} /><button className="back-home" onClick={onHome}><ArrowLeft size={16} /> Back to homepage</button></div>
      <div className="access-intro"><div className="eyebrow"><span className="eyebrow-line" /> RESTRICTED TEACHER ACCESS</div><h1>Welcome to the<br /><span>control room.</span></h1><p>Sign in through your assigned portal. Access is reserved for authorised users.</p></div>
      <div className="access-grid">
        <AccessCard title="System Director" icon={ShieldCheck} className="director-card">
          <p className="access-description">Administration and platform access management.</p>
          <form onSubmit={(event) => submitNotice(event, 'Secure System Director sign-in will be connected to the protected backend in the next development stage. No credentials are stored in this demo.') }>
            <label>Username<input required autoComplete="username" value={directorUsername} onChange={(event) => setDirectorUsername(event.target.value)} placeholder="Enter director username" /></label>
            <label>Password<input required type="password" autoComplete="current-password" value={directorPassword} onChange={(event) => setDirectorPassword(event.target.value)} placeholder="Enter password" /></label>
            <button className="button-primary access-submit" type="submit">System Director Login <ArrowRight size={16} /></button>
          </form>
          <div className="access-card-foot"><LockKeyhole size={14} /> Director account only</div>
        </AccessCard>

        <AccessCard title="Teacher Login" icon={BookOpen} className="teacher-card">
          <p className="access-description">Sign in, request approval or redeem an access code.</p>
          <div className="teacher-tabs" role="tablist" aria-label="Teacher access options">
            <button role="tab" aria-selected={activeTeacherMode === 'login'} className={activeTeacherMode === 'login' ? 'teacher-tab-active' : ''} onClick={() => { setActiveTeacherMode('login'); setNotice(''); }}>Log in</button>
            <button role="tab" aria-selected={activeTeacherMode === 'request'} className={activeTeacherMode === 'request' ? 'teacher-tab-active' : ''} onClick={() => { setActiveTeacherMode('request'); setNotice(''); }}>Request access</button>
            <button role="tab" aria-selected={activeTeacherMode === 'code'} className={activeTeacherMode === 'code' ? 'teacher-tab-active' : ''} onClick={() => { setActiveTeacherMode('code'); setNotice(''); }}>Gift code</button>
          </div>
          <form onSubmit={(event) => {
            const messages = {
              login: 'Teacher sign-in will work after your secure teacher-account backend is connected.',
              request: 'Your access request workflow will send this request to the System Director after the backend is connected.',
              code: 'Gift-code redemption and its user limit will be checked securely by the backend after it is connected.',
            };
            submitNotice(event, messages[activeTeacherMode]);
          }}>
            {activeTeacherMode === 'code' && <label>Access code<input required autoComplete="off" value={teacherCode} onChange={(event) => setTeacherCode(event.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 10))} placeholder="Enter your 8 or 10 character code" maxLength={10} /></label>}
            <label>Username<input required autoComplete="username" value={teacherUsername} onChange={(event) => setTeacherUsername(event.target.value)} placeholder="Enter teacher username" /></label>
            <label>Password<input required type="password" autoComplete={activeTeacherMode === 'login' ? 'current-password' : 'new-password'} value={teacherPassword} onChange={(event) => setTeacherPassword(event.target.value)} placeholder={activeTeacherMode === 'login' ? 'Enter password' : 'Create a password'} /></label>
            <button className="button-primary access-submit" type="submit">{activeTeacherMode === 'login' ? 'Teacher Login' : activeTeacherMode === 'request' ? 'Send Access Request' : 'Redeem Gift Code'} <ArrowRight size={16} /></button>
          </form>
          <div className="access-card-foot"><CheckCircle2 size={14} /> Approval or a valid code will be required</div>
        </AccessCard>
      </div>
      {notice && <div className="notice-toast" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss notice"><X size={16} /></button></div>}
      <footer className="access-footer"><span>3D ELECTRO WORLD</span><span>DESIGNED AND DEVELOPED BY <b>RAVIRAJ MAHAJAN</b></span><span>AUTHORISED ACCESS ONLY</span></footer>
    </main>
  );
}

export default function App() {
  const [page, setPage] = useState('home');
  const goHome = () => { setPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goAccess = () => { setPage('access'); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const goModels = () => { if (page !== 'home') setPage('home'); window.setTimeout(() => document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' }), 50); };

  return (
    <div className="app-shell">
      {page === 'home' ? <><Header onHome={goHome} onAccess={goAccess} onModels={goModels} currentPage={page} /><HomePage onAccess={goAccess} /><footer className="site-footer"><Brand onHome={goHome} /><p>Interactive visual learning for electrical engineering.</p><div className="footer-credit">DESIGNED AND DEVELOPED BY <b>RAVIRAJ MAHAJAN</b></div><span className="copyright">© {new Date().getFullYear()} 3D Electro World</span></footer></> : <AccessPage onHome={goHome} />}
    </div>
  );
}
