import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Atom,
  BookOpen,
  CheckCircle2,
  CircuitBoard,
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
import InductionMotorSimulator from './components/InductionMotorSimulator.jsx';
import { supabase } from './lib/supabase.js';

// Supabase email verification must return to the deployed GitHub Pages site.
const AUTH_EMAIL_REDIRECT_URL =
  'https://ravirajmahajan23-maker.github.io/3D-Electroworld./';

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
// SHARED EDGE FUNCTION ERROR MESSAGE
// --------------------------------------------------

async function getFunctionErrorMessage(functionError) {
  let message = functionError?.message || 'Request failed.';

  try {
    if (
      functionError?.context &&
      typeof functionError.context.json === 'function'
    ) {
      const responseBody = await functionError.context.json();

      message =
        responseBody?.error ||
        responseBody?.message ||
        message;
    }
  } catch {
    // Keep the original error message.
  }

  return message;
}

// --------------------------------------------------
// GIFT CODE MANAGEMENT
// --------------------------------------------------

function GiftCodeManagement() {
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [codeLength, setCodeLength] = useState('8');
  const [maxRedemptions, setMaxRedemptions] = useState('1');
  const [expiresAt, setExpiresAt] = useState('');

  const [newCode, setNewCode] = useState('');

  const [selectedCodeId, setSelectedCodeId] = useState('');
  const [redemptions, setRedemptions] = useState([]);
  const [redemptionsLoading, setRedemptionsLoading] =
    useState(false);

  const panelStyle = {
    background: 'rgba(18, 22, 30, 0.88)',
    border: '1px solid rgba(255,255,255,0.10)',
    borderRadius: '12px',
    padding: '20px',
  };

  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '11px 13px',
    borderRadius: '7px',
    border: '1px solid #394354',
    background: '#121925',
    color: '#fff',
    outline: 'none',
  };

  const buttonStyle = {
    background: '#a91e35',
    color: '#fff',
    border: 0,
    borderRadius: '7px',
    padding: '10px 15px',
    cursor: 'pointer',
    fontWeight: 600,
  };

  const formatDate = (value) => {
    if (!value) return 'No expiry';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return 'Unavailable';

    return date.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  // ----------------------------------------------
  // LOAD GIFT CODES
  // ----------------------------------------------

  const loadGiftCodes = async () => {
    setLoading(true);
    setError('');

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('director-gift-codes', {
          body: {
            action: 'list',
          },
        });

      if (functionError) {
        throw new Error(
          await getFunctionErrorMessage(functionError)
        );
      }

      if (!data?.success) {
        throw new Error(
          data?.error || 'Unable to load gift codes.'
        );
      }

      setCodes(data.giftCodes || []);
    } catch (err) {
      setError(err?.message || 'Unable to load gift codes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGiftCodes();
  }, []);

  // ----------------------------------------------
  // CREATE GIFT CODE
  // ----------------------------------------------

  const handleCreateCode = async (event) => {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError('');
    setMessage('');
    setNewCode('');

    try {
      const limit = Number(maxRedemptions);

      if (
        !Number.isSafeInteger(limit) ||
        limit < 1 ||
        limit > 10000
      ) {
        throw new Error(
          'Maximum users must be between 1 and 10000.'
        );
      }

      const expiryValue = expiresAt
        ? new Date(expiresAt).toISOString()
        : null;

      const { data, error: functionError } =
        await supabase.functions.invoke('director-gift-codes', {
          body: {
            action: 'create',
            codeLength: Number(codeLength),
            maxRedemptions: limit,
            expiresAt: expiryValue,
          },
        });

      if (functionError) {
        throw new Error(
          await getFunctionErrorMessage(functionError)
        );
      }

      if (!data?.success || !data?.code) {
        throw new Error(
          data?.error || 'Gift code creation failed.'
        );
      }

      setNewCode(data.code);
      setMessage(
        'Gift code created successfully. Copy and save it now.'
      );
      setExpiresAt('');

      await loadGiftCodes();
    } catch (err) {
      setError(err?.message || 'Unable to create gift code.');
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------------
  // COPY NEW GIFT CODE
  // ----------------------------------------------

  const handleCopyCode = async () => {
    if (!newCode) return;

    try {
      await navigator.clipboard.writeText(newCode);
      setMessage('Gift code copied successfully.');
    } catch {
      setError(
        'Copy permission unavailable. Select the displayed code and copy it manually.'
      );
    }
  };

  // ----------------------------------------------
  // ACTIVATE / DEACTIVATE
  // ----------------------------------------------

  const handleToggleCode = async (code) => {
    if (saving) return;

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('director-gift-codes', {
          body: {
            action: 'set_active',
            giftCodeId: code.id,
            isActive: !code.is_active,
          },
        });

      if (functionError) {
        throw new Error(
          await getFunctionErrorMessage(functionError)
        );
      }

      if (!data?.success) {
        throw new Error(
          data?.error || 'Unable to update gift code.'
        );
      }

      setMessage(
        data.giftCode.is_active
          ? 'Gift code activated.'
          : 'Gift code deactivated.'
      );

      await loadGiftCodes();
    } catch (err) {
      setError(err?.message || 'Unable to update gift code.');
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------------
  // VIEW REDEMPTION HISTORY
  // ----------------------------------------------

  const handleViewRedemptions = async (code) => {
    setSelectedCodeId(code.id);
    setRedemptions([]);
    setRedemptionsLoading(true);
    setError('');

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('director-gift-codes', {
          body: {
            action: 'redemptions',
            giftCodeId: code.id,
          },
        });

      if (functionError) {
        throw new Error(
          await getFunctionErrorMessage(functionError)
        );
      }

      if (!data?.success) {
        throw new Error(
          data?.error || 'Unable to load redemption history.'
        );
      }

      setRedemptions(data.redemptions || []);
    } catch (err) {
      setError(
        err?.message || 'Unable to load redemption history.'
      );
    } finally {
      setRedemptionsLoading(false);
    }
  };

  return (
    <section style={{ marginBottom: '34px' }}>
      {/* SECTION HEADING */}

      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', margin: 0 }}>
          Gift Code Management
        </h2>

        <p
          style={{
            color: '#9ba9ba',
            fontSize: '12px',
            marginTop: '7px',
          }}
        >
          Generate, manage and monitor teacher access codes.
        </p>
      </div>

      {/* CREATE CODE FORM */}

      <div style={{ ...panelStyle, marginBottom: '18px' }}>
        <h3 style={{ marginTop: 0, fontSize: '15px' }}>
          Generate new gift code
        </h3>

        <form
          onSubmit={handleCreateCode}
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '15px',
            alignItems: 'end',
          }}
        >
          <label style={{ fontSize: '12px', color: '#aebaca' }}>
            Code length

            <select
              value={codeLength}
              onChange={(event) =>
                setCodeLength(event.target.value)
              }
              style={{
                ...inputStyle,
                display: 'block',
                marginTop: '8px',
              }}
            >
              <option value="8">8 characters</option>
              <option value="10">10 characters</option>
            </select>
          </label>

          <label style={{ fontSize: '12px', color: '#aebaca' }}>
            Maximum users

            <input
              type="number"
              min="1"
              max="10000"
              required
              value={maxRedemptions}
              onChange={(event) =>
                setMaxRedemptions(event.target.value)
              }
              style={{
                ...inputStyle,
                display: 'block',
                marginTop: '8px',
              }}
              placeholder="Enter user limit"
            />
          </label>

          <label style={{ fontSize: '12px', color: '#aebaca' }}>
            Expiry date (optional)

            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(event) =>
                setExpiresAt(event.target.value)
              }
              style={{
                ...inputStyle,
                display: 'block',
                marginTop: '8px',
              }}
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            style={{
              ...buttonStyle,
              padding: '13px 15px',
              opacity: saving ? 0.6 : 1,
            }}
          >
            {saving ? 'Please wait...' : 'Generate Code'}
          </button>
        </form>

        {/* NEWLY GENERATED CODE */}

        {newCode && (
          <div
            style={{
              marginTop: '20px',
              padding: '16px',
              borderRadius: '9px',
              background: 'rgba(66,214,164,0.08)',
              border: '1px solid rgba(66,214,164,0.3)',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                color: '#42d6a4',
                marginBottom: '10px',
                fontWeight: 700,
              }}
            >
              NEW GIFT CODE — SAVE IT NOW
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <code
                style={{
                  fontSize: '23px',
                  letterSpacing: '4px',
                  fontWeight: 700,
                  color: '#fff',
                  userSelect: 'all',
                }}
              >
                {newCode}
              </code>

              <button
                type="button"
                onClick={handleCopyCode}
                style={buttonStyle}
              >
                Copy code
              </button>

              <button
                type="button"
                onClick={() => setNewCode('')}
                style={{
                  ...buttonStyle,
                  background: '#303947',
                }}
              >
                Hide code
              </button>
            </div>

            <p
              style={{
                color: '#9ba9ba',
                fontSize: '11px',
                marginBottom: 0,
              }}
            >
              The original code is not stored in the database.
              Save it before hiding or leaving this page.
            </p>
          </div>
        )}
      </div>

      {/* NOTIFICATIONS */}

      {message && (
        <div
          role="status"
          style={{
            color: '#42d6a4',
            fontSize: '12px',
            padding: '10px 0',
          }}
        >
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          style={{
            color: '#ff7785',
            fontSize: '12px',
            padding: '10px 0',
          }}
        >
          {error}
        </div>
      )}

      {/* GIFT CODE TABLE */}

      <div style={{ ...panelStyle, padding: 0, overflowX: 'auto' }}>
        <div
          style={{
            padding: '17px 18px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '14px' }}>
            Existing gift codes
          </h3>

          <button
            type="button"
            onClick={loadGiftCodes}
            disabled={loading}
            style={{
              ...buttonStyle,
              background: '#303947',
            }}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        <table
          style={{
            width: '100%',
            minWidth: '780px',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: '12px',
          }}
        >
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.04)' }}>
              {[
                'Gift Code ID',
                'Redemptions',
                'Remaining',
                'Expiry',
                'Status',
                'Actions',
              ].map((heading) => (
                <th
                  key={heading}
                  style={{
                    padding: '14px 12px',
                    color: '#aebaca',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {codes.map((code) => {
              const expired =
                code.expires_at &&
                new Date(code.expires_at).getTime() <= Date.now();

              const exhausted =
                code.redemption_count >= code.max_redemptions;

              const status = expired
                ? 'Expired'
                : !code.is_active
                  ? 'Inactive'
                  : exhausted
                    ? 'Exhausted'
                    : 'Active';

              const statusColor =
                status === 'Active'
                  ? '#42d6a4'
                  : status === 'Expired'
                    ? '#ff7785'
                    : status === 'Inactive'
                      ? '#a3aab5'
                      : '#f2c66d';

              return (
                <tr
                  key={code.id}
                  style={{
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <td
                    style={{
                      padding: '14px 12px',
                      color: '#d9e5f2',
                    }}
                  >
                    {code.id.slice(0, 8)}...
                  </td>

                  <td style={{ padding: '14px 12px' }}>
                    {code.redemption_count} / {code.max_redemptions}
                  </td>

                  <td style={{ padding: '14px 12px' }}>
                    {Math.max(
                      0,
                      code.max_redemptions - code.redemption_count
                    )}
                  </td>

                  <td style={{ padding: '14px 12px' }}>
                    {formatDate(code.expires_at)}
                  </td>

                  <td
                    style={{
                      padding: '14px 12px',
                      color: statusColor,
                      fontWeight: 700,
                    }}
                  >
                    {status}
                  </td>

                  <td
                    style={{
                      padding: '12px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleViewRedemptions(code)}
                      style={{
                        ...buttonStyle,
                        background: '#303947',
                        marginRight: '7px',
                      }}
                    >
                      History
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleToggleCode(code)}
                      style={{
                        ...buttonStyle,
                        background: code.is_active
                          ? '#7d2938'
                          : '#176c50',
                      }}
                    >
                      {code.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              );
            })}

            {!loading && codes.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    padding: '26px',
                    textAlign: 'center',
                    color: '#9ba9ba',
                  }}
                >
                  No gift codes have been created yet.
                </td>
              </tr>
            )}

            {loading && (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    padding: '26px',
                    textAlign: 'center',
                    color: '#9ba9ba',
                  }}
                >
                  Loading gift codes...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* REDEMPTION HISTORY */}

      {selectedCodeId && (
        <div style={{ ...panelStyle, marginTop: '18px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <h3 style={{ fontSize: '14px' }}>
              Redemption history
            </h3>

            <button
              type="button"
              onClick={() => {
                setSelectedCodeId('');
                setRedemptions([]);
              }}
              style={{
                ...buttonStyle,
                background: '#303947',
              }}
            >
              Close
            </button>
          </div>

          {redemptionsLoading ? (
            <p style={{ color: '#9ba9ba' }}>
              Loading redemption history...
            </p>
          ) : redemptions.length === 0 ? (
            <p style={{ color: '#9ba9ba' }}>
              No teachers have redeemed this code yet.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {redemptions.map((item) => (
                <div
                  key={item.id}
                  style={{
                    borderBottom:
                      '1px solid rgba(255,255,255,0.08)',
                    paddingBottom: '12px',
                  }}
                >
                  <b>{item.teacherName}</b>

                  <div
                    style={{
                      color: '#9ba9ba',
                      fontSize: '11px',
                      marginTop: '5px',
                    }}
                  >
                    Teacher ID: {item.teacherId}
                  </div>

                  <div
                    style={{
                      color: '#9ba9ba',
                      fontSize: '11px',
                      marginTop: '5px',
                    }}
                  >
                    Redeemed: {formatDate(item.redeemedAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// --------------------------------------------------
// TEACHER REQUEST MANAGEMENT
// --------------------------------------------------

function TeacherRequestManagement({ onReviewed = async () => {} }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const panelStyle = {
    background: 'rgba(18, 22, 30, 0.88)',
    border: '1px solid rgba(255,255,255,0.10)',
    borderRadius: '12px',
    padding: '18px',
  };

  const actionButtonStyle = {
    border: 0,
    borderRadius: '7px',
    padding: '9px 12px',
    color: '#fff',
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '12px',
  };

  const formatRequestDate = (value) => {
    if (!value) return 'Unavailable';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Unavailable';
    return date.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  const loadRequests = async () => {
    setLoading(true);
    setError('');

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('director-teacher-requests', {
          body: { action: 'list' },
        });

      if (functionError) {
        throw new Error(await getFunctionErrorMessage(functionError));
      }

      if (!data?.success) {
        throw new Error(data?.error || 'Unable to load teacher requests.');
      }

      setRequests(data.requests || []);
    } catch (requestError) {
      setError(requestError?.message || 'Unable to load teacher requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleDecision = async (request, decision) => {
    if (savingId) return;

    setSavingId(request.id);
    setError('');
    setMessage('');

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('director-teacher-requests', {
          body: {
            action: 'review',
            requestId: request.id,
            decision,
          },
        });

      if (functionError) {
        throw new Error(await getFunctionErrorMessage(functionError));
      }

      if (!data?.success) {
        throw new Error(data?.error || 'Unable to update teacher request.');
      }

      setMessage(
        `${request.full_name || 'Teacher'} has been ${decision}.`
      );

      await loadRequests();

      try {
        await onReviewed();
      } catch (refreshError) {
        setError(
          `Request updated, but dashboard refresh failed: ${refreshError?.message || 'Unknown error'}`
        );
      }
    } catch (requestError) {
      setError(requestError?.message || 'Unable to update teacher request.');
    } finally {
      setSavingId('');
    }
  };

  const pendingCount = requests.filter(
    (request) => request.status === 'pending'
  ).length;

  return (
    <section style={{ marginBottom: '34px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '15px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '18px', margin: 0 }}>
            Teacher Access Requests
          </h2>
          <p
            style={{
              color: '#9ba9ba',
              fontSize: '12px',
              margin: '7px 0 0',
            }}
          >
            Review and decide requests from teachers without gift codes.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRequests}
          disabled={loading || Boolean(savingId)}
          style={{
            ...actionButtonStyle,
            background: '#303947',
            opacity: loading || savingId ? 0.6 : 1,
          }}
        >
          {loading ? 'Loading...' : 'Refresh requests'}
        </button>
      </div>

      <div style={panelStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '15px',
          }}
        >
          <strong style={{ fontSize: '14px' }}>Submitted requests</strong>
          <span style={{ color: '#f2c66d', fontSize: '12px', fontWeight: 700 }}>
            {pendingCount} pending
          </span>
        </div>

        {message && (
          <p role="status" style={{ color: '#42d6a4', fontSize: '12px' }}>
            {message}
          </p>
        )}

        {error && (
          <p role="alert" style={{ color: '#ff7785', fontSize: '12px' }}>
            {error}
          </p>
        )}

        {loading ? (
          <p style={{ color: '#9ba9ba', fontSize: '12px' }}>
            Loading teacher requests...
          </p>
        ) : requests.length === 0 ? (
          <p style={{ color: '#9ba9ba', fontSize: '12px' }}>
            No teacher access requests have been submitted yet.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {requests.map((request) => {
              const isPending = request.status === 'pending';
              const statusColor =
                request.status === 'approved'
                  ? '#42d6a4'
                  : request.status === 'rejected'
                    ? '#ff7785'
                    : '#f2c66d';

              return (
                <article
                  key={request.id}
                  style={{
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '9px',
                    padding: '15px',
                    background: 'rgba(255,255,255,0.02)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: '14px' }}>
                        {request.full_name || 'Unnamed Teacher'}
                      </strong>
                      <div
                        style={{
                          color: '#aebaca',
                          fontSize: '12px',
                          marginTop: '5px',
                          overflowWrap: 'anywhere',
                        }}
                      >
                        {request.email || 'Email unavailable'}
                      </div>
                    </div>

                    <span
                      style={{
                        color: statusColor,
                        fontSize: '11px',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                      }}
                    >
                      {request.status}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gap: '6px',
                      color: '#9ba9ba',
                      fontSize: '11px',
                      marginTop: '12px',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    <div>Institution: {request.institution || 'Not provided'}</div>
                    <div>Submitted: {formatRequestDate(request.created_at)}</div>
                    <div>Account ID: {request.user_id}</div>
                    {request.message && (
                      <div
                        style={{
                          color: '#c7d2df',
                          marginTop: '4px',
                          whiteSpace: 'pre-wrap',
                        }}
                      >
                        Message: {request.message}
                      </div>
                    )}
                  </div>

                  {isPending && (
                    <div
                      style={{
                        display: 'flex',
                        gap: '9px',
                        flexWrap: 'wrap',
                        marginTop: '15px',
                      }}
                    >
                      <button
                        type="button"
                        disabled={Boolean(savingId)}
                        onClick={() => handleDecision(request, 'approved')}
                        style={{
                          ...actionButtonStyle,
                          background: '#176c50',
                          opacity: savingId ? 0.6 : 1,
                        }}
                      >
                        {savingId === request.id ? 'Processing...' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(savingId)}
                        onClick={() => handleDecision(request, 'rejected')}
                        style={{
                          ...actionButtonStyle,
                          background: '#7d2938',
                          opacity: savingId ? 0.6 : 1,
                        }}
                      >
                        {savingId === request.id ? 'Processing...' : 'Reject'}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

// --------------------------------------------------
// SYSTEM DIRECTOR DASHBOARD
// --------------------------------------------------

function DirectorDashboard({ data, onLogout, busy, onRefresh }) {
  const [search, setSearch] = useState('');

  const teachers = data?.teachers || [];
  const counts = data?.counts || {};

  const filteredTeachers = teachers.filter((teacher) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    return (
      teacher.name?.toLowerCase().includes(query) ||
      teacher.email?.toLowerCase().includes(query) ||
      teacher.id?.toLowerCase().includes(query) ||
      teacher.status?.toLowerCase().includes(query)
    );
  });

  const formatDate = (value, fallback = 'Unavailable') => {
    if (!value) return fallback;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return 'Unavailable';

    return date.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  const statusColor = (status) => {
    const colors = {
      approved: '#42d6a4',
      pending: '#f2c66d',
      rejected: '#ff7785',
      disabled: '#a3aab5',
    };

    return colors[status] || '#cbd5e1';
  };

  const cardStyle = {
    background: 'rgba(18, 22, 30, 0.88)',
    border: '1px solid rgba(255,255,255,0.10)',
    borderRadius: '12px',
    padding: '20px',
  };

  const stats = [
    { label: 'Total Teachers', value: counts.total ?? 0 },
    { label: 'Approved', value: counts.approved ?? 0 },
    { label: 'Pending', value: counts.pending ?? 0 },
    { label: 'Rejected', value: counts.rejected ?? 0 },
    { label: 'Disabled', value: counts.disabled ?? 0 },
  ];

  const recentLogins = data?.recentLogins || [];

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#080b12',
        color: '#edf3fa',
        padding: '24px',
      }}
    >
      <div style={{ maxWidth: '1250px', margin: '0 auto' }}>
        {/* DASHBOARD HEADER */}

        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            borderBottom: '1px solid rgba(255,255,255,0.12)',
            paddingBottom: '22px',
            marginBottom: '28px',
          }}
        >
          <div>
            <div
              style={{
                color: '#ff6575',
                fontSize: '11px',
                letterSpacing: '2px',
                fontWeight: 700,
              }}
            >
              3D ELECTRO WORLD
            </div>

            <h1 style={{ margin: '8px 0', fontSize: '28px' }}>
              System Director Dashboard
            </h1>

            <p style={{ margin: 0, color: '#9ba9ba' }}>
              Welcome, {data?.director?.name || 'System Director'}
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            disabled={busy}
            style={{
              background: busy ? '#555b66' : '#a91e35',
              color: '#fff',
              border: 0,
              borderRadius: '7px',
              padding: '11px 18px',
              cursor: busy ? 'not-allowed' : 'pointer',
              fontWeight: 600,
              opacity: busy ? 0.7 : 1,
            }}
          >
            {busy ? 'Logging out...' : 'Log out'}
          </button>
        </header>

        {/* PLATFORM OVERVIEW */}

        <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>
          Platform overview
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '14px',
            marginBottom: '32px',
          }}
        >
          {stats.map((item) => (
            <div key={item.label} style={cardStyle}>
              <div style={{ color: '#9ba9ba', fontSize: '12px' }}>
                {item.label}
              </div>

              <div
                style={{
                  fontSize: '30px',
                  fontWeight: 700,
                  marginTop: '9px',
                }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>

        {/* TEACHER ACCESS REQUEST MANAGEMENT */}

        <TeacherRequestManagement onReviewed={onRefresh} />

        {/* GIFT CODE MANAGEMENT */}

        <GiftCodeManagement />

        {/* TEACHER MANAGEMENT */}

        <section style={{ marginBottom: '34px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            <h2 style={{ fontSize: '18px', margin: 0 }}>
              Teacher management
            </h2>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search teachers..."
              aria-label="Search teachers"
              style={{
                width: 'min(100%, 300px)',
                padding: '11px 13px',
                borderRadius: '7px',
                border: '1px solid #394354',
                background: '#121925',
                color: '#fff',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ ...cardStyle, overflowX: 'auto', padding: '0' }}>
            <table
              style={{
                width: '100%',
                minWidth: '850px',
                borderCollapse: 'collapse',
                textAlign: 'left',
                fontSize: '12px',
              }}
            >
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.04)' }}>
                  {[
                    'Teacher',
                    'Email',
                    'Account ID',
                    'Status',
                    'Registered',
                    'Last Login',
                    'Total Logins',
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: '15px 12px',
                        color: '#aebaca',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredTeachers.map((teacher) => (
                  <tr
                    key={teacher.id}
                    style={{
                      borderTop: '1px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    <td style={{ padding: '14px 12px' }}>
                      {teacher.name || 'Unnamed Teacher'}
                    </td>

                    <td style={{ padding: '14px 12px' }}>
                      {teacher.email || 'Unavailable'}
                    </td>

                    <td
                      style={{
                        padding: '14px 12px',
                        color: '#9ba9ba',
                        fontSize: '10px',
                      }}
                    >
                      {teacher.id}
                    </td>

                    <td style={{ padding: '14px 12px' }}>
                      <span
                        style={{
                          color: statusColor(teacher.status),
                          fontWeight: 700,
                          textTransform: 'capitalize',
                        }}
                      >
                        {teacher.status || 'Unknown'}
                      </span>
                    </td>

                    <td style={{ padding: '14px 12px' }}>
                      {formatDate(
                        teacher.registeredAt,
                        'Unavailable'
                      )}
                    </td>

                    <td style={{ padding: '14px 12px' }}>
                      {formatDate(
                        teacher.lastLogin,
                        'No login recorded'
                      )}
                    </td>

                    <td style={{ padding: '14px 12px' }}>
                      {teacher.totalLogins ?? 0}
                    </td>
                  </tr>
                ))}

                {filteredTeachers.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      style={{
                        padding: '28px',
                        textAlign: 'center',
                        color: '#9ba9ba',
                      }}
                    >
                      No teachers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* RECENT LOGIN ACTIVITY */}

        <section>
          <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>
            Recent login activity
          </h2>

          <div style={cardStyle}>
            {recentLogins.length === 0 ? (
              <p style={{ color: '#9ba9ba' }}>
                No teacher login activity recorded yet.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '13px' }}>
                {recentLogins.map((login, index) => {
                  const teacher = teachers.find(
                    (item) => item.id === login.teacher_id
                  );

                  return (
                    <div
                      key={`${login.teacher_id}-${login.login_time}-${index}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '8px',
                        borderBottom:
                          '1px solid rgba(255,255,255,0.07)',
                        paddingBottom: '12px',
                      }}
                    >
                      <div>
                        <b>
                          {teacher?.name || 'Teacher account'}
                        </b>

                        <div
                          style={{
                            color: '#9ba9ba',
                            fontSize: '11px',
                            marginTop: '5px',
                          }}
                        >
                          {teacher?.email || login.teacher_id}
                        </div>
                      </div>

                      <div
                        style={{
                          color: '#aebaca',
                          fontSize: '11px',
                        }}
                      >
                        {formatDate(login.login_time)}
                        {' · '}
                        {login.login_method || 'password'}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* DASHBOARD FOOTER */}

        <footer
          style={{
            textAlign: 'center',
            color: '#78879a',
            fontSize: '10px',
            marginTop: '35px',
          }}
        >
          DESIGNED AND DEVELOPED BY RAVIRAJ MAHAJAN
        </footer>
      </div>
    </main>
  );
}

// --------------------------------------------------
// TEACHER DASHBOARD
// --------------------------------------------------

function TeacherDashboard({ teacher, onLogout }) {
  const [activeSection, setActiveSection] = useState('Dashboard');
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const navigation = [
    'Dashboard',
    'Learning Library',
    '3D Machines',
    'Learning Modules',
    'Simulations',
    'Study Materials',
    'Tests & Assessment',
    'My Progress',
    'My Profile',
    'Settings',
  ];

  const panelStyle = {
    background: 'rgba(18, 22, 30, 0.92)',
    border: '1px solid rgba(255,255,255,0.10)',
    borderRadius: '12px',
    padding: '20px',
  };

  const mutedStyle = {
    color: '#9ba9ba',
    fontSize: '12px',
    lineHeight: 1.6,
  };

  const handleLogout = async () => {
    if (logoutBusy) return;

    setLogoutBusy(true);
    setLogoutError('');

    try {
      await onLogout();
    } catch (error) {
      setLogoutError(
        error?.message || 'Unable to log out. Please try again.'
      );
    } finally {
      setLogoutBusy(false);
    }
  };

  const renderSection = () => {
    if (activeSection === 'Dashboard') {
      return (
        <>
          <div style={{ marginBottom: '22px' }}>
            <div
              style={{
                color: '#28b9ee',
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '1.8px',
              }}
            >
              TEACHER WORKSPACE
            </div>

            <h1
              style={{
                fontSize: 'clamp(25px, 4vw, 36px)',
                margin: '9px 0',
              }}
            >
              Welcome, {teacher.name || 'Teacher'}
            </h1>

            <p style={mutedStyle}>
              Your electrical engineering learning workspace.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
              gap: '14px',
              marginBottom: '18px',
            }}
          >
            <div style={panelStyle}>
              <div style={mutedStyle}>ACCOUNT STATUS</div>
              <div
                style={{
                  color: '#42d6a4',
                  fontSize: '21px',
                  fontWeight: 800,
                  marginTop: '9px',
                }}
              >
                Approved
              </div>
            </div>

            <div style={panelStyle}>
              <div style={mutedStyle}>PORTAL ROLE</div>
              <div
                style={{
                  fontSize: '21px',
                  fontWeight: 800,
                  marginTop: '9px',
                }}
              >
                Teacher
              </div>
            </div>

            <div style={panelStyle}>
              <div style={mutedStyle}>PLATFORM</div>
              <div
                style={{
                  fontSize: '17px',
                  fontWeight: 800,
                  marginTop: '9px',
                }}
              >
                3D Electro World
              </div>
            </div>
          </div>

          <div style={panelStyle}>
            <h2 style={{ fontSize: '17px', margin: '0 0 18px' }}>
              Teacher account information
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                gap: '18px',
              }}
            >
              <div>
                <div style={mutedStyle}>Full name</div>
                <div style={{ fontWeight: 700, marginTop: '5px' }}>
                  {teacher.name || 'Teacher'}
                </div>
              </div>

              <div style={{ minWidth: 0 }}>
                <div style={mutedStyle}>Email address</div>
                <div
                  style={{
                    fontWeight: 700,
                    marginTop: '5px',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {teacher.email || 'Unavailable'}
                </div>
              </div>

              <div style={{ minWidth: 0 }}>
                <div style={mutedStyle}>Teacher ID</div>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    marginTop: '5px',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {teacher.id}
                </div>
              </div>

              <div>
                <div style={mutedStyle}>Account status</div>
                <div
                  style={{
                    color: '#42d6a4',
                    fontWeight: 700,
                    marginTop: '5px',
                    textTransform: 'capitalize',
                  }}
                >
                  {teacher.status || 'approved'}
                </div>
              </div>
            </div>
          </div>

          <div style={{ ...panelStyle, marginTop: '18px' }}>
            <h2 style={{ fontSize: '17px', margin: '0 0 8px' }}>
              Learning workspace
            </h2>
            <p style={mutedStyle}>
              Your teacher dashboard is active. Open 3D Machines to explore the
              interactive induction motor simulator. Other learning
              resources remain organised in their respective sections.
            </p>
          </div>
        </>
      );
    }

    if (activeSection === '3D Machines') {
      return <InductionMotorSimulator />;
    }

    if (activeSection === 'My Profile') {
      return (
        <div style={panelStyle}>
          <div style={{ color: '#28b9ee', fontSize: '11px', fontWeight: 800 }}>
            ACCOUNT DETAILS
          </div>
          <h1 style={{ fontSize: '27px', margin: '9px 0 20px' }}>
            My Profile
          </h1>
          <div style={{ display: 'grid', gap: '16px' }}>
            <div>
              <div style={mutedStyle}>Full name</div>
              <b>{teacher.name || 'Teacher'}</b>
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={mutedStyle}>Email address</div>
              <b style={{ overflowWrap: 'anywhere' }}>
                {teacher.email || 'Unavailable'}
              </b>
            </div>
            <div>
              <div style={mutedStyle}>Teacher ID</div>
              <b style={{ fontSize: '12px', overflowWrap: 'anywhere' }}>
                {teacher.id}
              </b>
            </div>
            <div>
              <div style={mutedStyle}>Account status</div>
              <b style={{ color: '#42d6a4' }}>Approved</b>
            </div>
          </div>
        </div>
      );
    }

    if (activeSection === 'Settings') {
      return (
        <div style={panelStyle}>
          <h1 style={{ fontSize: '27px', marginTop: 0 }}>Settings</h1>
          <p style={mutedStyle}>
            Account and appearance settings will be introduced in a later
            development stage. Your current account details are available
            under My Profile.
          </p>
        </div>
      );
    }

    return (
      <div style={panelStyle}>
        <div
          style={{
            color: '#28b9ee',
            fontSize: '11px',
            fontWeight: 800,
            letterSpacing: '1.5px',
          }}
        >
          TEACHER WORKSPACE
        </div>
        <h1 style={{ fontSize: '27px', margin: '9px 0' }}>
          {activeSection}
        </h1>
        <p style={mutedStyle}>
          This section is included in the approved Teacher Portal plan and
          will be implemented in its scheduled development stage.
        </p>
        <button
          type="button"
          onClick={() => setActiveSection('Dashboard')}
          style={{
            marginTop: '10px',
            background: '#087fa8',
            color: '#fff',
            border: 0,
            borderRadius: '8px',
            padding: '11px 16px',
            cursor: 'pointer',
            fontWeight: 700,
          }}
        >
          Back to Dashboard
        </button>
      </div>
    );
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#080b12',
        color: '#edf3fa',
        padding: '24px',
        boxSizing: 'border-box',
      }}
    >
      <style>{`
        .teacher-dashboard-layout {
          display: grid;
          grid-template-columns: minmax(210px, 250px) minmax(0, 1fr);
          gap: 20px;
          align-items: start;
        }
        .teacher-dashboard-nav {
          display: grid;
          gap: 7px;
        }
        @media (max-width: 760px) {
          .teacher-dashboard-layout {
            grid-template-columns: minmax(0, 1fr);
          }
          .teacher-dashboard-nav {
            grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
          }
        }
      `}</style>

      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            borderBottom: '1px solid rgba(255,255,255,0.12)',
            paddingBottom: '20px',
            marginBottom: '24px',
          }}
        >
          <div>
            <div style={{ fontSize: '21px', fontWeight: 800 }}>
              3D ELECTRO <span style={{ color: '#28b9ee' }}>WORLD</span>
            </div>
            <div
              style={{
                color: '#9ba9ba',
                fontSize: '10px',
                letterSpacing: '1.7px',
                marginTop: '4px',
              }}
            >
              TEACHER LEARNING PORTAL
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={logoutBusy}
            style={{
              background: logoutBusy ? '#555b66' : '#a91e35',
              color: '#fff',
              border: 0,
              borderRadius: '8px',
              padding: '11px 18px',
              cursor: logoutBusy ? 'not-allowed' : 'pointer',
              fontWeight: 700,
              opacity: logoutBusy ? 0.7 : 1,
            }}
          >
            {logoutBusy ? 'Logging out...' : 'Logout'}
          </button>
        </header>

        {logoutError && (
          <div
            role="alert"
            style={{
              color: '#ff8995',
              background: 'rgba(255,80,100,0.08)',
              border: '1px solid rgba(255,80,100,0.25)',
              borderRadius: '8px',
              padding: '11px 14px',
              marginBottom: '16px',
              fontSize: '12px',
            }}
          >
            {logoutError}
          </div>
        )}

        <div className="teacher-dashboard-layout">
          <aside style={panelStyle}>
            <div
              style={{
                color: '#28b9ee',
                fontSize: '11px',
                letterSpacing: '1.5px',
                fontWeight: 800,
                marginBottom: '14px',
              }}
            >
              TEACHER MENU
            </div>

            <div className="teacher-dashboard-nav">
              {navigation.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setActiveSection(item)}
                  aria-current={activeSection === item ? 'page' : undefined}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '12px',
                    borderRadius: '8px',
                    border:
                      activeSection === item
                        ? '1px solid rgba(40,185,238,0.5)'
                        : '1px solid transparent',
                    background:
                      activeSection === item
                        ? 'rgba(40,185,238,0.13)'
                        : 'transparent',
                    color:
                      activeSection === item ? '#65d5ff' : '#c4cedb',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: activeSection === item ? 700 : 500,
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </aside>

          <section style={{ minWidth: 0 }}>
            {renderSection()}
          </section>
        </div>

        <footer
          style={{
            textAlign: 'center',
            color: '#78879a',
            fontSize: '10px',
            marginTop: '35px',
          }}
        >
          DESIGNED AND DEVELOPED BY RAVIRAJ MAHAJAN
        </footer>
      </div>
    </main>
  );
}

// --------------------------------------------------
// ACCESS PAGE
// --------------------------------------------------

function AccessPage({ onHome }) {
  // TEACHER STATES

  const [activeTeacherMode, setActiveTeacherMode] = useState('login');
  const [teacherUsername, setTeacherUsername] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherFullName, setTeacherFullName] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherCode, setTeacherCode] = useState('');
  const [teacherCodeAccountMode, setTeacherCodeAccountMode] =
    useState('register');
  const [teacherRequestAccountMode, setTeacherRequestAccountMode] =
    useState('register');
  const [teacherInstitution, setTeacherInstitution] = useState('');
  const [teacherRequestMessage, setTeacherRequestMessage] = useState('');
  const [teacherBusy, setTeacherBusy] = useState(false);
  const [teacherDashboard, setTeacherDashboard] = useState(null);

  // SYSTEM DIRECTOR STATES
  const [directorEmail, setDirectorEmail] = useState('');
  const [directorPassword, setDirectorPassword] = useState('');

  // COMMON STATES

  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  // DASHBOARD STATE

  const [dashboardData, setDashboardData] = useState(null);

  // Restore an existing Supabase session when the access portal opens.
  const [restoringSession, setRestoringSession] = useState(true);
  const [restoreError, setRestoreError] = useState('');
  const [restoreAttempt, setRestoreAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const restoreSavedSession = async () => {
      setRestoringSession(true);
      setRestoreError('');

      try {
        const {
          data: sessionData,
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          throw new Error(sessionError.message);
        }

        const user = sessionData?.session?.user;

        // No saved session: show the normal login page.
        if (!user) return;

        // Always verify the role and approval status from the database.
        const {
          data: profile,
          error: profileError,
        } = await supabase
          .from('profiles')
          .select('role, status, full_name')
          .eq('id', user.id)
          .maybeSingle();

        if (profileError) {
          throw new Error(
            `Unable to restore your account profile: ${profileError.message}`
          );
        }

        if (!profile) {
          await supabase.auth.signOut();
          if (!cancelled) {
            setNotice('Your account profile was not found. Please sign in again or contact the administrator.');
          }
          return;
        }

        // Restore the System Director dashboard.
        if (profile.role === 'system_director') {
          if (profile.status !== 'approved') {
            await supabase.auth.signOut();
            if (!cancelled) {
              setNotice('Access denied. This System Director account is not approved.');
            }
            return;
          }

          const {
            data: dashboard,
            error: dashboardError,
          } = await supabase.functions.invoke('director-dashboard', {
            body: {},
          });

          if (dashboardError) {
            throw new Error(
              `Unable to restore the System Director dashboard: ${await getFunctionErrorMessage(dashboardError)}`
            );
          }

          if (!dashboard?.success) {
            throw new Error(
              dashboard?.error || 'Unable to restore the System Director dashboard.'
            );
          }

          if (!cancelled) setDashboardData(dashboard);
          return;
        }

        // Restore an approved Teacher dashboard.
        if (profile.role === 'teacher') {
          if (profile.status !== 'approved') {
            await supabase.auth.signOut();

            const statusMessages = {
              pending: 'Your teacher account is awaiting approval or gift-code redemption.',
              rejected: 'Your teacher access request was rejected.',
              disabled: 'Your teacher account has been disabled.',
            };

            if (!cancelled) {
              setNotice(
                statusMessages[profile.status] ||
                  'Your teacher account is not authorised.'
              );
            }
            return;
          }

          if (!cancelled) {
            setTeacherDashboard({
              name:
                profile.full_name ||
                user.user_metadata?.full_name ||
                'Teacher',
              email: user.email || '',
              id: user.id,
              status: profile.status,
            });
          }
          return;
        }

        // Accounts with any other role must not retain portal access.
        await supabase.auth.signOut();
        if (!cancelled) {
          setNotice('Access denied. This account does not have a recognised portal role.');
        }
      } catch (error) {
        // Keep the saved session so a temporary network/function issue
        // does not unexpectedly sign the user out.
        if (!cancelled) {
          setRestoreError(
            error?.message || 'Unable to restore your saved login. Please try again.'
          );
        }
      } finally {
        if (!cancelled) setRestoringSession(false);
      }
    };

    restoreSavedSession();

    return () => {
      cancelled = true;
    };
  }, [restoreAttempt]);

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

      // STEP 2: VERIFY SYSTEM DIRECTOR DATABASE ROLE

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

      // STEP 5: LOAD PROTECTED DASHBOARD

      const {
        data: dashboard,
        error: dashboardError,
      } = await supabase.functions.invoke('director-dashboard', {
        body: {},
      });

      if (dashboardError) {
        let detail = dashboardError.message;

        if (dashboardError.context?.json) {
          try {
            const responseBody =
              await dashboardError.context.json();

            detail =
              responseBody?.error ||
              responseBody?.message ||
              detail;
          } catch {
            // Keep the original error message.
          }
        }

        throw new Error(`Dashboard loading failed: ${detail}`);
      }

      if (!dashboard?.success) {
        throw new Error(
          dashboard?.error || 'Unable to load the dashboard.'
        );
      }

      // STEP 6: DISPLAY DASHBOARD

      setDashboardData(dashboard);
      setDirectorPassword('');
      setNotice('');
    } catch (error) {
      // REMOVE ANY UNAUTHORISED OR FAILED SESSION

      await supabase.auth.signOut();
      setDashboardData(null);
      setNotice(
        error?.message ||
          'An unexpected error occurred. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  // ------------------------------------------------
  // SYSTEM DIRECTOR LOGOUT
  // ------------------------------------------------

  const handleDirectorLogout = async () => {
    if (busy) return;

    setBusy(true);
    setNotice('');

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw new Error(error.message);
      }

      setDashboardData(null);
      setDirectorPassword('');
      setNotice('You have been logged out successfully.');
    } catch (error) {
      setNotice(
        error?.message || 'Unable to log out. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  // ------------------------------------------------
  // REFRESH SYSTEM DIRECTOR DASHBOARD DATA
  // ------------------------------------------------

  const refreshDirectorDashboard = async () => {
    const { data, error } = await supabase.functions.invoke(
      'director-dashboard',
      { body: {} }
    );

    if (error) {
      throw new Error(await getFunctionErrorMessage(error));
    }

    if (!data?.success) {
      throw new Error(data?.error || 'Unable to refresh dashboard.');
    }

    setDashboardData(data);
  };

  // ------------------------------------------------
  // CHANGE TEACHER MODE
  // ------------------------------------------------

  const changeTeacherMode = (mode) => {
    if (teacherBusy) return;

    setActiveTeacherMode(mode);
    setNotice('');
  };

  // ------------------------------------------------
  // RESEND TEACHER EMAIL VERIFICATION
  // ------------------------------------------------

  const handleResendVerificationEmail = async () => {
    if (teacherBusy) return;

    const email = teacherEmail.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNotice('Enter a valid email address first.');
      return;
    }

    setTeacherBusy(true);
    setNotice('');

    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: AUTH_EMAIL_REDIRECT_URL,
        },
      });

      if (resendError) {
        throw new Error(resendError.message);
      }

      setNotice(
        'A new verification email has been requested. Open the newest email and use its verification link. Check your Spam or Junk folder if it is not in your inbox.'
      );
    } catch (error) {
      setNotice(
        error?.message || 'Unable to resend the verification email. Please try again.'
      );
    } finally {
      setTeacherBusy(false);
    }
  };

  // ------------------------------------------------
  // TEACHER LOGIN AND GIFT CODE REDEMPTION
  // ------------------------------------------------

  const handleTeacherSubmit = async (event) => {
    event.preventDefault();

    if (teacherBusy) return;

    setTeacherBusy(true);
    setNotice('');

    try {
      // ------------------------------------------
      // TEACHER REQUEST ACCESS
      // ------------------------------------------

      if (activeTeacherMode === 'request') {
        const email = teacherEmail.trim().toLowerCase();
        const fullName = teacherFullName.trim();
        const institution = teacherInstitution.trim();
        const requestMessage = teacherRequestMessage.trim();

        if (!email || !teacherPassword) {
          throw new Error('Enter your email address and password.');
        }

        let requestUser = null;

        if (teacherRequestAccountMode === 'register') {
          if (!fullName) {
            throw new Error('Enter your full name.');
          }

          const {
            data: signupData,
            error: signupError,
          } = await supabase.auth.signUp({
            email,
            password: teacherPassword,
            options: {
              emailRedirectTo: AUTH_EMAIL_REDIRECT_URL,
              data: { full_name: fullName },
            },
          });

          if (signupError) {
            throw new Error(signupError.message);
          }

          requestUser = signupData?.user || null;

          // Email confirmation is enabled. A request is inserted only
          // after the teacher verifies the email and has a session.
          if (!signupData?.session) {
            setTeacherPassword('');
            setTeacherRequestAccountMode('existing');
            setNotice(
              'Registration submitted. Verify your email, then return to Request Access, choose Existing account, enter the same email and password, and submit your approval request.'
            );
            return;
          }
        } else {
          const {
            data: signInData,
            error: signInError,
          } = await supabase.auth.signInWithPassword({
            email,
            password: teacherPassword,
          });

          if (signInError) {
            throw new Error(signInError.message);
          }

          if (!signInData?.session || !signInData?.user) {
            throw new Error(
              'Unable to establish an authenticated teacher session.'
            );
          }

          requestUser = signInData.user;
        }

        if (!requestUser?.id) {
          const { data: userData, error: userError } =
            await supabase.auth.getUser();

          if (userError || !userData?.user) {
            throw new Error(
              'Unable to verify the signed-in teacher account.'
            );
          }

          requestUser = userData.user;
        }

        const {
          data: requestProfile,
          error: requestProfileError,
        } = await supabase
          .from('profiles')
          .select('role, status, full_name')
          .eq('id', requestUser.id)
          .maybeSingle();

        if (requestProfileError) {
          await supabase.auth.signOut();
          throw new Error(
            `Unable to verify teacher profile: ${requestProfileError.message}`
          );
        }

        if (!requestProfile || requestProfile.role !== 'teacher') {
          await supabase.auth.signOut();
          throw new Error('Only teacher accounts can request access.');
        }

        if (requestProfile.status === 'approved') {
          await supabase.auth.signOut();
          throw new Error(
            'This teacher account is already approved. Use the Log in tab.'
          );
        }

        if (requestProfile.status === 'disabled') {
          await supabase.auth.signOut();
          throw new Error(
            'This teacher account is disabled. Contact the System Director.'
          );
        }

        // Submit through the authenticated database procedure. The database
        // derives the user ID from auth.uid() and prevents duplicate requests.
        const { data: submissionData, error: submissionError } =
          await supabase.rpc('submit_teacher_access_request', {
            p_full_name:
              fullName ||
              requestProfile.full_name ||
              requestUser.user_metadata?.full_name ||
              email.split('@')[0],
            p_institution: institution || null,
            p_message: requestMessage || null,
          });

        if (submissionError) {
          await supabase.auth.signOut();
          throw new Error(
            `Unable to submit access request: ${submissionError.message}`
          );
        }

        if (!submissionData?.success) {
          await supabase.auth.signOut();
          setTeacherPassword('');
          throw new Error(
            submissionData?.error || 'Teacher access request could not be submitted.'
          );
        }

        // End the pending account session after request submission.
        await supabase.auth.signOut();
        setTeacherPassword('');
        setTeacherRequestAccountMode('existing');
        setTeacherRequestMessage('');
        setNotice(
          submissionData.message ||
            'Your access request has been submitted successfully. Your account will be available after the System Director approves it.'
        );
        return;
      }

      // ------------------------------------------
      // APPROVED TEACHER LOGIN
      // ------------------------------------------

      if (activeTeacherMode === 'login') {
        const email = teacherEmail.trim().toLowerCase();

        if (!email || !teacherPassword) {
          throw new Error('Enter your email address and password.');
        }

        const {
          data: authData,
          error: authError,
        } = await supabase.auth.signInWithPassword({
          email,
          password: teacherPassword,
        });

        if (authError) {
          throw new Error(authError.message);
        }

        const user = authData?.user;

        if (!user) {
          throw new Error('Authentication failed. Please try again.');
        }

        const {
          data: profile,
          error: profileError,
        } = await supabase
          .from('profiles')
          .select('role, status, full_name')
          .eq('id', user.id)
          .maybeSingle();

        if (profileError) {
          await supabase.auth.signOut();
          throw new Error(
            `Unable to verify teacher profile: ${profileError.message}`
          );
        }

        if (!profile || profile.role !== 'teacher') {
          await supabase.auth.signOut();
          throw new Error(
            'Access denied. This is not an approved teacher account.'
          );
        }

        if (profile.status !== 'approved') {
          await supabase.auth.signOut();

          const statusMessages = {
            pending:
              'Your teacher account is awaiting approval or gift-code redemption.',
            rejected: 'Your teacher access request was rejected.',
            disabled: 'Your teacher account has been disabled.',
          };

          throw new Error(
            statusMessages[profile.status] ||
              'Your teacher account is not authorised.'
          );
        }

        // Record login activity. A history insert failure must not
        // invalidate an otherwise successful authenticated login.
        const { error: historyError } = await supabase
          .from('teacher_login_history')
          .insert({
            teacher_id: user.id,
            login_method: 'password',
          });

        if (historyError) {
          console.error(
            'Teacher login history could not be recorded:',
            historyError.message
          );
        }

        setTeacherPassword('');
        setTeacherDashboard({
          name:
            profile.full_name ||
            user.user_metadata?.full_name ||
            'Teacher',
          email: user.email || email,
          id: user.id,
          status: profile.status,
        });
        setNotice('');
        return;
      }

      // ------------------------------------------
      // GIFT CODE REDEMPTION
      // ------------------------------------------

      const email = teacherEmail.trim().toLowerCase();
      const code = teacherCode.trim().toUpperCase();

      if (!email) {
        throw new Error('Enter your email address.');
      }

      if (!teacherPassword) {
        throw new Error('Enter your password.');
      }

      if (!/^(?:[A-HJ-NP-Z2-9]{8}|[A-HJ-NP-Z2-9]{10})$/.test(code)) {
        throw new Error(
          'Enter a valid 8-character or 10-character gift code.'
        );
      }

      let authenticatedUser = null;

      if (teacherCodeAccountMode === 'register') {
        if (!teacherFullName.trim()) {
          throw new Error('Enter your full name.');
        }

        const {
          data: signupData,
          error: signupError,
        } = await supabase.auth.signUp({
          email,
          password: teacherPassword,
          options: {
            emailRedirectTo: AUTH_EMAIL_REDIRECT_URL,
            data: {
              full_name: teacherFullName.trim(),
            },
          },
        });

        if (signupError) {
          throw new Error(signupError.message);
        }

        authenticatedUser = signupData?.user || null;

        // If email confirmation is enabled, Supabase does not return
        // a session until the email address has been verified.
        if (!signupData?.session) {
          setTeacherPassword('');
          setNotice(
            'Registration submitted. Verify your email, then select Already registered, sign in with the same email and password, and redeem your code.'
          );
          return;
        }
      } else {
        const {
          data: signInData,
          error: signInError,
        } = await supabase.auth.signInWithPassword({
          email,
          password: teacherPassword,
        });

        if (signInError) {
          throw new Error(signInError.message);
        }

        if (!signInData?.session || !signInData?.user) {
          throw new Error(
            'Unable to establish an authenticated teacher session.'
          );
        }

        authenticatedUser = signInData.user;
      }

      if (!authenticatedUser?.id) {
        const {
          data: userData,
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !userData?.user) {
          throw new Error('Unable to verify the signed-in teacher account.');
        }

        authenticatedUser = userData.user;
      }

      const {
        data: redemptionData,
        error: redemptionError,
      } = await supabase.functions.invoke('redeem-gift-code', {
        body: { code },
      });

      if (redemptionError) {
        throw new Error(
          await getFunctionErrorMessage(redemptionError)
        );
      }

      if (!redemptionData?.success) {
        throw new Error(
          redemptionData?.error || 'Gift code redemption failed.'
        );
      }

      // Verify the account is approved before opening the dashboard.
      const {
        data: approvedProfile,
        error: approvedProfileError,
      } = await supabase
        .from('profiles')
        .select('role, status, full_name')
        .eq('id', authenticatedUser.id)
        .maybeSingle();

      if (approvedProfileError) {
        throw new Error(
          `Redemption succeeded, but profile verification failed: ${approvedProfileError.message}`
        );
      }

      if (
        !approvedProfile ||
        approvedProfile.role !== 'teacher' ||
        approvedProfile.status !== 'approved'
      ) {
        throw new Error(
          'The code was processed, but the teacher profile is not approved. Contact the System Director.'
        );
      }

      // Record the successful first access after code redemption.
      const { error: redemptionHistoryError } = await supabase
        .from('teacher_login_history')
        .insert({
          teacher_id: authenticatedUser.id,
          login_method: 'gift_code',
        });

      if (redemptionHistoryError) {
        console.error(
          'Gift-code login history could not be recorded:',
          redemptionHistoryError.message
        );
      }

      setTeacherCode('');
      setTeacherPassword('');
      setTeacherDashboard({
        name:
          approvedProfile.full_name ||
          authenticatedUser.user_metadata?.full_name ||
          teacherFullName.trim() ||
          'Teacher',
        email: authenticatedUser.email || email,
        id: authenticatedUser.id,
        status: approvedProfile.status,
      });
      setNotice('');
    } catch (error) {
      setNotice(
        error?.message ||
          'Unable to complete the request. Please try again.'
      );
    } finally {
      setTeacherBusy(false);
    }
  };

  // ------------------------------------------------
  // TEACHER LOGOUT
  // ------------------------------------------------

  const handleTeacherLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new Error(error.message);
    }

    setTeacherDashboard(null);
    setTeacherEmail('');
    setTeacherPassword('');
    setTeacherCode('');
    setActiveTeacherMode('login');
    setTeacherCodeAccountMode('register');
    setNotice('');
  };

  // ------------------------------------------------
  // RESTORE / LOADING SCREENS
  // ------------------------------------------------

  if (restoringSession) {
    return (
      <main
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#080b12',
          color: '#edf3fa',
          padding: '24px',
          textAlign: 'center',
        }}
      >
        <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>
        <div>
          <div
            style={{
              width: '34px',
              height: '34px',
              border: '3px solid rgba(255,255,255,0.18)',
              borderTopColor: '#40bfea',
              borderRadius: '50%',
              margin: '0 auto 16px',
              animation: 'spin 0.8s linear infinite',
            }}
          />
          <h2 style={{ margin: '0 0 8px', fontSize: '19px' }}>
            Restoring your saved login
          </h2>
          <p style={{ color: '#9ba9ba', fontSize: '13px', margin: 0 }}>
            Checking your secure account session...
          </p>
        </div>
      </main>
    );
  }

  if (restoreError) {
    return (
      <main
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#080b12',
          color: '#edf3fa',
          padding: '24px',
        }}
      >
        <section
          style={{
            width: 'min(100%, 460px)',
            padding: '26px',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '12px',
            background: '#121925',
            textAlign: 'center',
          }}
        >
          <h2 style={{ marginTop: 0, fontSize: '19px' }}>
            Unable to restore your saved login
          </h2>
          <p style={{ color: '#ff9aa5', fontSize: '13px', lineHeight: 1.6 }}>
            {restoreError}
          </p>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              marginTop: '18px',
            }}
          >
            <button
              type="button"
              onClick={() => setRestoreAttempt((value) => value + 1)}
              style={{
                border: 0,
                borderRadius: '7px',
                padding: '11px 16px',
                background: '#1680a8',
                color: '#fff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Try again
            </button>
            <button
              type="button"
              onClick={async () => {
                const { error: signOutError } = await supabase.auth.signOut();
                if (signOutError) {
                  setRestoreError(signOutError.message);
                  return;
                }
                setRestoreError('');
                setNotice('You have been logged out. Please sign in again.');
              }}
              style={{
                border: '1px solid #526071',
                borderRadius: '7px',
                padding: '11px 16px',
                background: '#202a38',
                color: '#fff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Log out
            </button>
          </div>
        </section>
      </main>
    );
  }

  // ------------------------------------------------
  // SHOW DIRECTOR DASHBOARD
  // ------------------------------------------------

  if (teacherDashboard) {
    return (
      <TeacherDashboard
        teacher={teacherDashboard}
        onLogout={handleTeacherLogout}
      />
    );
  }

  if (dashboardData) {
    return (
      <DirectorDashboard
        data={dashboardData}
        onLogout={handleDirectorLogout}
        busy={busy}
        onRefresh={refreshDirectorDashboard}
      />
    );
  }

  // ------------------------------------------------
  // ACCESS PAGE UI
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

          {/* SYSTEM DIRECTOR LOGIN — ONE PERMANENT OPTION */}

          <div
            className="teacher-tabs"
            role="tablist"
            aria-label="System Director login"
          >
            <button
              type="button"
              role="tab"
              aria-selected={true}
              className="teacher-tab-active"
              disabled={busy}
            >
              System Director Login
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

            <button
              className="button-primary access-submit"
              type="submit"
              disabled={busy}
            >
              {busy ? 'Please wait...' : 'System Director Login'}

              {!busy && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="access-card-foot">
            <LockKeyhole size={14} />

            Authorised System Director only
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
              disabled={teacherBusy}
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
              disabled={teacherBusy}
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
              disabled={teacherBusy}
              onClick={() => changeTeacherMode('code')}
            >
              Gift code
            </button>
          </div>

          {/* TEACHER FORM */}

          <form onSubmit={handleTeacherSubmit}>
            {/* ACCOUNT MODE FOR REQUEST ACCESS */}

            {activeTeacherMode === 'request' && (
              <div
                className="teacher-tabs"
                role="tablist"
                aria-label="Teacher request account options"
                style={{ marginBottom: '16px' }}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={teacherRequestAccountMode === 'register'}
                  className={
                    teacherRequestAccountMode === 'register'
                      ? 'teacher-tab-active'
                      : ''
                  }
                  disabled={teacherBusy}
                  onClick={() => {
                    setTeacherRequestAccountMode('register');
                    setNotice('');
                  }}
                >
                  Create account
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={teacherRequestAccountMode === 'existing'}
                  className={
                    teacherRequestAccountMode === 'existing'
                      ? 'teacher-tab-active'
                      : ''
                  }
                  disabled={teacherBusy}
                  onClick={() => {
                    setTeacherRequestAccountMode('existing');
                    setNotice('');
                  }}
                >
                  Existing account
                </button>
              </div>
            )}

            {/* ACCOUNT MODE FOR GIFT CODE */}

            {activeTeacherMode === 'code' && (
              <div
                className="teacher-tabs"
                role="tablist"
                aria-label="Teacher account options"
                style={{ marginBottom: '16px' }}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={teacherCodeAccountMode === 'register'}
                  className={
                    teacherCodeAccountMode === 'register'
                      ? 'teacher-tab-active'
                      : ''
                  }
                  disabled={teacherBusy}
                  onClick={() => {
                    setTeacherCodeAccountMode('register');
                    setNotice('');
                  }}
                >
                  Create account
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={teacherCodeAccountMode === 'login'}
                  className={
                    teacherCodeAccountMode === 'login'
                      ? 'teacher-tab-active'
                      : ''
                  }
                  disabled={teacherBusy}
                  onClick={() => {
                    setTeacherCodeAccountMode('login');
                    setNotice('');
                  }}
                >
                  Already registered
                </button>
              </div>
            )}

            {/* FULL NAME FOR NEW ACCOUNTS */}

            {((activeTeacherMode === 'code' &&
              teacherCodeAccountMode === 'register') ||
              (activeTeacherMode === 'request' &&
                teacherRequestAccountMode === 'register')) && (
                <label>
                  Full name

                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={teacherFullName}
                    onChange={(event) =>
                      setTeacherFullName(event.target.value)
                    }
                    placeholder="Enter your full name"
                    disabled={teacherBusy}
                    maxLength={100}
                  />
                </label>
              )}

            {/* EMAIL FOR LOGIN AND GIFT CODE ACCOUNT */}

            {activeTeacherMode === 'code' ||
            activeTeacherMode === 'login' ||
            activeTeacherMode === 'request' ? (
              <label>
                Email address

                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={teacherEmail}
                  onChange={(event) =>
                    setTeacherEmail(event.target.value)
                  }
                  placeholder="Enter your email address"
                  disabled={teacherBusy}
                />
              </label>
            ) : (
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
                  disabled={teacherBusy}
                />
              </label>
            )}

            {/* PASSWORD */}

            <label>
              Password

              <input
                required
                type="password"
                autoComplete={
                  activeTeacherMode === 'code'
                    ? teacherCodeAccountMode === 'register'
                      ? 'new-password'
                      : 'current-password'
                    : activeTeacherMode === 'request'
                      ? teacherRequestAccountMode === 'register'
                        ? 'new-password'
                        : 'current-password'
                      : 'current-password'
                }
                value={teacherPassword}
                onChange={(event) =>
                  setTeacherPassword(event.target.value)
                }
                placeholder={
                  activeTeacherMode === 'login'
                    ? 'Enter password'
                    : activeTeacherMode === 'request'
                      ? teacherRequestAccountMode === 'register'
                        ? 'Create a password'
                        : 'Enter your account password'
                      : teacherCodeAccountMode === 'register'
                        ? 'Create a password'
                        : 'Enter your account password'
                }
                disabled={teacherBusy}
              />
            </label>

            {(activeTeacherMode === 'request' &&
              teacherRequestAccountMode === 'existing') ||
            (activeTeacherMode === 'code' &&
              teacherCodeAccountMode === 'login') ? (
              <button
                type="button"
                className="button-quiet"
                onClick={handleResendVerificationEmail}
                disabled={teacherBusy}
              >
                {teacherBusy ? 'Please wait...' : 'Resend verification email'}
              </button>
            ) : null}

            {/* REQUEST ACCESS DETAILS */}

            {activeTeacherMode === 'request' && (
              <>
                <label>
                  Institution / College (optional)

                  <input
                    type="text"
                    value={teacherInstitution}
                    onChange={(event) =>
                      setTeacherInstitution(event.target.value)
                    }
                    placeholder="Enter your institution name"
                    maxLength={150}
                    disabled={teacherBusy}
                  />
                </label>

                <label>
                  Reason for requesting access (optional)

                  <textarea
                    value={teacherRequestMessage}
                    onChange={(event) =>
                      setTeacherRequestMessage(event.target.value)
                    }
                    placeholder="Briefly explain why you need teacher access"
                    rows={3}
                    maxLength={1000}
                    disabled={teacherBusy}
                  />
                </label>
              </>
            )}

            {/* GIFT CODE */}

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
                        .replace(/[^A-HJ-NP-Z2-9]/g, '')
                        .slice(0, 10)
                    )
                  }
                  placeholder="Enter your 8 or 10 character code"
                  maxLength={10}
                  minLength={8}
                  disabled={teacherBusy}
                />
              </label>
            )}

            {/* SUBMIT */}

            <button
              className="button-primary access-submit"
              type="submit"
              disabled={teacherBusy}
            >
              {teacherBusy
                ? 'Processing...'
                : activeTeacherMode === 'login'
                  ? 'Teacher Login'
                  : activeTeacherMode === 'request'
                    ? teacherRequestAccountMode === 'register'
                      ? 'Create Account & Request Access'
                      : 'Sign In & Request Access'
                    : teacherCodeAccountMode === 'register'
                      ? 'Create Account & Redeem'
                      : 'Sign In & Redeem'}

              {!teacherBusy && <ArrowRight size={16} />}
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
  // Open the access portal first. AccessPage restores a saved Supabase
  // session and routes approved users straight to their own dashboard.
  // If no session exists, the user sees the login page.
  const [page, setPage] = useState('access');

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
