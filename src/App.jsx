import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Atom,
  BookOpen,
  CheckCircle2,
  CircuitBoard,
  Cpu,
  Eye,
  LockKeyhole,
  Menu,
  Rotate3D,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';

import MachineScene from './scene/MachineScene.jsx';
import WaterRipple from './components/WaterRipple.jsx';
import { supabase } from './lib/supabase.js';

// --------------------------------------------------
// SHOWCASE MODELS
// --------------------------------------------------

const showcaseModels = [
  {
    id: 'motor',
    number: '01',
    title: 'Three-phase induction motor',
    type: 'Electrical machines',
    description:
      'Explore the form and layout of a widely used industrial motor.',
  },
  {
    id: 'transformer',
    number: '02',
    title: 'Power transformer',
    type: 'Static equipment',
    description:
      'Preview the core-and-winding arrangement of a transformer.',
  },
  {
    id: 'dc',
    number: '03',
    title: 'DC machine',
    type: 'Electrical machines',
    description:
      'Preview the main body, shaft and rotating assembly.',
  },
];

// --------------------------------------------------
// FUTURE SUBJECTS
// --------------------------------------------------

const futureSubjects = [
  'Transformers',
  'DC Machines',
  'AC Machines',
  'Alternators',
  'Synchronous Machines',
  'Substations',
  'Measuring Instruments',
  'Electrical Wiring',
  'Power System Protection',
  'Transmission & Distribution',
  'Power Electronics',
  'Electrical Drives',
];

// --------------------------------------------------
// BRAND
// --------------------------------------------------

function Brand({ onHome }) {
  return (
    <button
      className="brand-lockup"
      onClick={onHome}
      aria-label="3D Electro World home"
    >
      <span className="brand-mark">
        <Zap size={19} fill="currentColor" />
      </span>

      <span className="brand-name">
        3D Electro <b>World</b>
      </span>
    </button>
  );
}

// --------------------------------------------------
// HEADER
// --------------------------------------------------

function Header({ onHome, onAccess, onModels, currentPage }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <Brand onHome={onHome} />

      <nav
        className={`main-nav ${menuOpen ? 'nav-open' : ''}`}
        aria-label="Main navigation"
      >
        <button
          className={currentPage === 'home' ? 'nav-active' : ''}
          onClick={() => {
            onHome();
            setMenuOpen(false);
          }}
        >
          Home
        </button>

        <button
          onClick={() => {
            onModels();
            setMenuOpen(false);
          }}
        >
          3D Showcase
        </button>

        <button
          onClick={() => {
            onAccess();
            setMenuOpen(false);
          }}
        >
          Teacher Access
        </button>
      </nav>

      <button className="header-access" onClick={onAccess}>
        Access Portal <ArrowUpRight size={15} />
      </button>

      <button
        className="mobile-menu"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        onClick={() => setMenuOpen((value) => !value)}
      >
        {menuOpen ? <X size={21} /> : <Menu size={21} />}
      </button>
    </header>
  );
}

// --------------------------------------------------
// HOME PAGE
// --------------------------------------------------

function HomePage({ onAccess }) {
  const [selectedModel, setSelectedModel] = useState('motor');
  const [autoRotate, setAutoRotate] = useState(true);

  const selected =
    showcaseModels.find((model) => model.id === selectedModel) ??
    showcaseModels[0];

  const showModels = () => {
    document
      .getElementById('showcase')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <section className="hero-section">
        <div className="hero-grid" />

        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            THE INTERACTIVE ELECTRICAL LAB
          </div>

          <h1>
            See electricity.
            <br />
            <span>Understand</span> how it works.
          </h1>

          <p className="hero-description">
            A visual learning space for electrical engineering — explore
            machines, understand their construction and discover the
            technology behind them in 3D.
          </p>

          <div className="hero-actions">
            <button className="button-primary" onClick={showModels}>
              Explore 3D showcase <ArrowRight size={17} />
            </button>

            <button className="button-quiet" onClick={onAccess}>
              Teacher access <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="hero-proof">
            <div className="proof-icon">
              <Rotate3D size={17} />
            </div>

            <div>
              <b>Interactive by design</b>
              <span>Rotate · Zoom · Explore</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-topline">
            <span>LIVE 3D PREVIEW</span>

            <span className="live-indicator">
              <i /> INTERACTIVE
            </span>
          </div>

          <MachineScene
            selectedModel={selectedModel}
            autoRotate={autoRotate}
          />

          <div className="model-caption">
            <div>
              <span className="caption-index">
                {selected.number} / 03
              </span>

              <h2>{selected.title}</h2>
              <p>{selected.type}</p>
            </div>

            <button
              className={`rotate-toggle ${
                autoRotate ? 'toggle-on' : ''
              }`}
              onClick={() => setAutoRotate((value) => !value)}
              aria-label={
                autoRotate
                  ? 'Pause auto rotation'
                  : 'Start auto rotation'
              }
            >
              <Rotate3D size={18} />

              <span>
                {autoRotate ? 'Auto rotate on' : 'Auto rotate off'}
              </span>
            </button>
          </div>

          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
        </div>

        <button className="scroll-cue" onClick={showModels}>
          <span>SCROLL TO EXPLORE</span>
          <ArrowDown size={15} />
        </button>
      </section>

      {/* 3D SHOWCASE */}

      <section className="showcase-section page-section" id="showcase">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              EXPLORE THE MACHINES
            </div>

            <h2>
              Engineering, <span>in motion.</span>
            </h2>
          </div>

          <p>
            Choose a machine to preview it in 3D. The complete learning
            experience will be available to authorised teachers.
          </p>
        </div>

        <div className="showcase-layout">
          <div
            className="model-list"
            role="tablist"
            aria-label="Choose a 3D model"
          >
            {showcaseModels.map((model) => (
              <button
                key={model.id}
                className={`model-choice ${
                  selectedModel === model.id
                    ? 'model-choice-active'
                    : ''
                }`}
                role="tab"
                aria-selected={selectedModel === model.id}
                onClick={() => setSelectedModel(model.id)}
              >
                <span className="model-number">{model.number}</span>

                <span className="model-choice-text">
                  <b>{model.title}</b>
                  <small>{model.type}</small>
                </span>

                <ArrowUpRight size={17} />
              </button>
            ))}

            <div className="model-selection-note">
              <Sparkles size={16} />
              <span>{selected.description}</span>
            </div>
          </div>

          <div className="showcase-preview">
            <MachineScene
              selectedModel={selectedModel}
              autoRotate={autoRotate}
            />

            <div className="preview-label">
              <span>MODEL PREVIEW</span>
              <span>DRAG TO INTERACT</span>
            </div>
          </div>
        </div>
      </section>

      {/* LEARNING FEATURES */}

      <section className="learning-section page-section">
        <div className="section-heading learning-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              BUILT FOR THE CLASSROOM
            </div>

            <h2>
              From the classroom
              <br />
              to the <span>machine itself.</span>
            </h2>
          </div>

          <p>
            Designed for teachers to present electrical engineering
            concepts on classroom displays and large screens.
          </p>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <div className="feature-icon">
              <Eye size={21} />
            </div>

            <span className="feature-number">01</span>

            <h3>Visualise</h3>

            <p>
              Present machines as interactive 3D models that can be
              rotated and examined from different angles.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">
              <CircuitBoard size={21} />
            </div>

            <span className="feature-number">02</span>

            <h3>Understand</h3>

            <p>
              Explore construction, individual components, cutaway
              views and exploded arrangements.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">
              <Atom size={21} />
            </div>

            <span className="feature-number">03</span>

            <h3>Experience</h3>

            <p>
              Learn through working animations, engineering
              explanations and, in later stages, simulations.
            </p>
          </article>
        </div>
      </section>

      {/* SUBJECTS */}

      <section className="subjects-teaser page-section">
        <div className="subjects-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            A WIDE ENGINEERING LIBRARY
          </div>

          <h2>
            One platform.
            <br />
            <span>Many subjects.</span>
          </h2>

          <p>
            The planned library can grow to 40–50 electrical engineering
            subjects, from electrical machines to substations and
            measuring instruments.
          </p>

          <button className="button-outline" onClick={onAccess}>
            Teacher access portal <ArrowRight size={16} />
          </button>
        </div>

        <div className="subject-cloud">
          {futureSubjects.map((subject, index) => (
            <span
              key={subject}
              className={
                index < 3
                  ? 'subject-chip subject-chip-bright'
                  : 'subject-chip'
              }
            >
              {subject}
            </span>
          ))}

          <span className="subject-chip subject-chip-more">
            + more subjects
          </span>
        </div>
      </section>

      {/* CLOSING CTA */}

      <section className="closing-cta">
        <div className="cta-glow" />

        <div className="eyebrow">
          <span className="eyebrow-line" />
          FOR ELECTRICAL ENGINEERING TEACHERS
        </div>

        <h2>
          Make every machine
          <br />
          <span>easier to understand.</span>
        </h2>

        <p>
          Access the interactive learning space through the secure
          teacher portal.
        </p>

        <button className="button-primary" onClick={onAccess}>
          Open access portal <ArrowUpRight size={17} />
        </button>
      </section>
    </>
  );
}

// --------------------------------------------------
// ACCESS CARD
// --------------------------------------------------

function AccessCard({
  title,
  icon: Icon,
  children,
  className = '',
}) {
  return (
    <section className={`access-card ${className}`}>
      <div className="access-card-top">
        <span className="access-icon">
          <Icon size={19} />
        </span>

        <span className="access-card-label">SECURE PORTAL</span>
      </div>

      <h2>{title}</h2>

      {children}
    </section>
  );
}

// --------------------------------------------------
// ACCESS PAGE
// --------------------------------------------------

function AccessPage({ onHome }) {
  // TEACHER STATES

  const [activeTeacherMode, setActiveTeacherMode] = useState('login');

  const [teacherUsername, setTeacherUsername] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherCode, setTeacherCode] = useState('');

  // SYSTEM DIRECTOR STATES

  const [directorMode, setDirectorMode] = useState('setup');

  const [directorEmail, setDirectorEmail] = useState('');
  const [directorPassword, setDirectorPassword] = useState('');
  const [directorSetupCode, setDirectorSetupCode] = useState('');

  // COMMON STATES

  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  // ------------------------------------------------
  // COMMON NOTICE FUNCTION
  // ------------------------------------------------

  const submitNotice = (event, message) => {
    event.preventDefault();
    setNotice(message);
  };

  // ------------------------------------------------
  // SYSTEM DIRECTOR AUTHENTICATION
  // ------------------------------------------------

  const handleDirectorSubmit = async (event) => {
    event.preventDefault();

    if (busy) return;

    setNotice('');
    setBusy(true);

    try {
      // STEP 1: SIGN IN USING SUPABASE AUTH

      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: directorEmail.trim(),
          password: directorPassword,
        });

      if (authError) {
        throw new Error(authError.message);
      }

      const user = authData?.user;

      if (!user) {
        throw new Error('Authentication failed. Please try again.');
      }

      // STEP 2: FIRST-TIME SYSTEM DIRECTOR SETUP

      if (directorMode === 'setup') {
        if (!directorSetupCode.trim()) {
          throw new Error('Please enter your private setup code.');
        }

        const {
          data: setupData,
          error: setupError,
        } = await supabase.functions.invoke('director-setup', {
          body: {
            setup_code: directorSetupCode.trim(),
          },
        });

        if (setupError) {
          throw new Error(
            `System Director setup failed: ${setupError.message}`
          );
        }

        if (!setupData?.success) {
          throw new Error(
            setupData?.error ||
              'System Director registration could not be completed.'
          );
        }

        // SIGN OUT AFTER SUCCESSFUL ONE-TIME REGISTRATION

        await supabase.auth.signOut();

        setDirectorMode('login');
        setDirectorSetupCode('');

        setNotice(
          setupData.message ||
            'System Director registered successfully. You can now log in.'
        );

        return;
      }

      // STEP 3: VERIFY SYSTEM DIRECTOR DATABASE ROLE

      const {
        data: profile,
        error: profileError,
      } = await supabase
        .from('profiles')
        .select('role, status')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError) {
        throw new Error(
          `Unable to verify your account: ${profileError.message}`
        );
      }

      if (!profile) {
        throw new Error(
          'Your account profile was not found. Contact the administrator.'
        );
      }

      // STEP 4: CHECK ROLE AND STATUS

      if (
        profile.role !== 'system_director' ||
        profile.status !== 'approved'
      ) {
        await supabase.auth.signOut();

        throw new Error(
          'Access denied. This account is not an approved System Director account.'
        );
      }

      // STEP 5: SUCCESSFUL LOGIN

      setNotice(
        'System Director authentication successful. The protected dashboard is the next development stage.'
      );
    } catch (error) {
      // REMOVE ANY UNAUTHORISED SESSION

      await supabase.auth.signOut();

      setNotice(
        error?.message ||
          'An unexpected error occurred. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  // ------------------------------------------------
  // CHANGE DIRECTOR MODE
  // ------------------------------------------------

  const changeDirectorMode = (mode) => {
    if (busy) return;

    setDirectorMode(mode);
    setNotice('');
  };

  // ------------------------------------------------
  // CHANGE TEACHER MODE
  // ------------------------------------------------

  const changeTeacherMode = (mode) => {
    setActiveTeacherMode(mode);
    setNotice('');
  };

  // ------------------------------------------------
  // PAGE UI
  // ------------------------------------------------

  return (
    <main className="access-page">
      <WaterRipple />

      <div className="access-backdrop-grid" />

      <div className="access-topbar">
        <Brand onHome={onHome} />

        <button className="back-home" onClick={onHome}>
          <ArrowLeft size={16} />
          Back to homepage
        </button>
      </div>

      <div className="access-intro">
        <div className="eyebrow">
          <span className="eyebrow-line" />
          RESTRICTED TEACHER ACCESS
        </div>

        <h1>
          Welcome to the
          <br />
          <span>control room.</span>
        </h1>

        <p>
          Sign in through your assigned portal. Access is reserved for
          authorised users.
        </p>
      </div>

      <div className="access-grid">

        {/* ==========================================
            SYSTEM DIRECTOR CARD
        ========================================== */}

        <AccessCard
          title="System Director"
          icon={ShieldCheck}
          className="director-card"
        >
          <p className="access-description">
            Administration and platform access management.
          </p>

          {/* DIRECTOR TABS */}

          <div
            className="teacher-tabs"
            role="tablist"
            aria-label="System Director options"
          >
            <button
              type="button"
              role="tab"
              aria-selected={directorMode === 'setup'}
              className={
                directorMode === 'setup'
                  ? 'teacher-tab-active'
                  : ''
              }
              disabled={busy}
              onClick={() => changeDirectorMode('setup')}
            >
              First-time setup
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={directorMode === 'login'}
              className={
                directorMode === 'login'
                  ? 'teacher-tab-active'
                  : ''
              }
              disabled={busy}
              onClick={() => changeDirectorMode('login')}
            >
              Login
            </button>
          </div>

          {/* DIRECTOR FORM */}

          <form onSubmit={handleDirectorSubmit}>
            <label>
              Email address

              <input
                type="email"
                required
                autoComplete="username"
                value={directorEmail}
                onChange={(event) =>
                  setDirectorEmail(event.target.value)
                }
                placeholder="Enter director email"
                disabled={busy}
              />
            </label>

            <label>
              Password

              <input
                type="password"
                required
                autoComplete="current-password"
                value={directorPassword}
                onChange={(event) =>
                  setDirectorPassword(event.target.value)
                }
                placeholder="Enter password"
                disabled={busy}
              />
            </label>

            {/* SETUP CODE ONLY DURING FIRST-TIME SETUP */}

            {directorMode === 'setup' && (
              <label>
                Private setup code

                <input
                  type="password"
                  required
                  autoComplete="off"
                  value={directorSetupCode}
                  onChange={(event) =>
                    setDirectorSetupCode(event.target.value)
                  }
                  placeholder="Enter your private setup code"
                  disabled={busy}
                />
              </label>
            )}

            <button
              className="button-primary access-submit"
              type="submit"
              disabled={busy}
            >
              {busy
                ? 'Please wait...'
                : directorMode === 'setup'
                  ? 'Register System Director'
                  : 'System Director Login'}

              {!busy && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="access-card-foot">
            <LockKeyhole size={14} />

            {directorMode === 'setup'
              ? 'One-time protected registration'
              : 'Authorised System Director only'}
          </div>
        </AccessCard>

        {/* ==========================================
            TEACHER LOGIN CARD
        ========================================== */}

        <AccessCard
          title="Teacher Login"
          icon={BookOpen}
          className="teacher-card"
        >
          <p className="access-description">
            Sign in, request approval or redeem an access code.
          </p>

          {/* TEACHER TABS */}

          <div
            className="teacher-tabs"
            role="tablist"
            aria-label="Teacher access options"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTeacherMode === 'login'}
              className={
                activeTeacherMode === 'login'
                  ? 'teacher-tab-active'
                  : ''
              }
              onClick={() => changeTeacherMode('login')}
            >
              Log in
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTeacherMode === 'request'}
              className={
                activeTeacherMode === 'request'
                  ? 'teacher-tab-active'
                  : ''
              }
              onClick={() => changeTeacherMode('request')}
            >
              Request access
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTeacherMode === 'code'}
              className={
                activeTeacherMode === 'code'
                  ? 'teacher-tab-active'
                  : ''
              }
              onClick={() => changeTeacherMode('code')}
            >
              Gift code
            </button>
          </div>

          {/* TEACHER FORM */}

          <form
            onSubmit={(event) => {
              const messages = {
                login:
                  'Teacher sign-in will work after the secure teacher-account workflow is connected.',

                request:
                  'The teacher access request workflow still needs to be connected to the System Director dashboard.',

                code:
                  'Gift-code redemption and its user limit still need to be connected to the secure backend.',
              };

              submitNotice(event, messages[activeTeacherMode]);
            }}
          >
            {activeTeacherMode === 'code' && (
              <label>
                Access code

                <input
                  required
                  autoComplete="off"
                  value={teacherCode}
                  onChange={(event) =>
                    setTeacherCode(
                      event.target.value
                        .toUpperCase()
                        .replace(/[^A-Z0-9-]/g, '')
                        .slice(0, 10)
                    )
                  }
                  placeholder="Enter your 8 or 10 character code"
                  maxLength={10}
                />
              </label>
            )}

            <label>
              Username

              <input
                required
                autoComplete="username"
                value={teacherUsername}
                onChange={(event) =>
                  setTeacherUsername(event.target.value)
                }
                placeholder="Enter teacher username"
              />
            </label>

            <label>
              Password

              <input
                required
                type="password"
                autoComplete={
                  activeTeacherMode === 'login'
                    ? 'current-password'
                    : 'new-password'
                }
                value={teacherPassword}
                onChange={(event) =>
                  setTeacherPassword(event.target.value)
                }
                placeholder={
                  activeTeacherMode === 'login'
                    ? 'Enter password'
                    : 'Create a password'
                }
              />
            </label>

            <button
              className="button-primary access-submit"
              type="submit"
            >
              {activeTeacherMode === 'login'
                ? 'Teacher Login'
                : activeTeacherMode === 'request'
                  ? 'Send Access Request'
                  : 'Redeem Gift Code'}

              <ArrowRight size={16} />
            </button>
          </form>

          <div className="access-card-foot">
            <CheckCircle2 size={14} />
            Approval or a valid code will be required
          </div>
        </AccessCard>
      </div>

      {/* NOTIFICATION */}

      {notice && (
        <div className="notice-toast" role="status">
          <span>{notice}</span>

          <button
            onClick={() => setNotice('')}
            aria-label="Dismiss notice"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* FOOTER */}

      <footer className="access-footer">
        <span>3D ELECTRO WORLD</span>

        <span>
          DESIGNED AND DEVELOPED BY <b>RAVIRAJ MAHAJAN</b>
        </span>

        <span>AUTHORISED ACCESS ONLY</span>
      </footer>
    </main>
  );
}

// --------------------------------------------------
// MAIN APP
// --------------------------------------------------

export default function App() {
  const [page, setPage] = useState('home');

  const goHome = () => {
    setPage('home');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const goAccess = () => {
    setPage('access');

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    });
  };

  const goModels = () => {
    if (page !== 'home') {
      setPage('home');
    }

    window.setTimeout(() => {
      document
        .getElementById('showcase')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <div className="app-shell">
      {page === 'home' ? (
        <>
          <Header
            onHome={goHome}
            onAccess={goAccess}
            onModels={goModels}
            currentPage={page}
          />

          <HomePage onAccess={goAccess} />

          <footer className="site-footer">
            <Brand onHome={goHome} />

            <p>
              Interactive visual learning for electrical engineering.
            </p>

            <div className="footer-credit">
              DESIGNED AND DEVELOPED BY{' '}
              <b>RAVIRAJ MAHAJAN</b>
            </div>

            <span className="copyright">
              © {new Date().getFullYear()} 3D Electro World
            </span>
          </footer>
        </>
      ) : (
        <AccessPage onHome={goHome} />
      )}
    </div>
  );
}
