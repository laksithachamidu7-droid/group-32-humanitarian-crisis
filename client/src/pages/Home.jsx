import { useNavigate } from 'react-router-dom';

import {
  useAuth,
  getDashboardPath
} from '../context/AuthContext';

const FEATURES = [
  { num: '4', label: 'User Roles' },
  { num: '5', label: 'Aid Categories' },
  { num: '4', label: 'Urgency Levels' },
  { num: 'GPS', label: 'Location Support' }
];

const HOW_IT_WORKS = [
  {
    num: '1',
    title: 'Submit a Request',
    desc: 'Describe your situation, select the assistance type, and pin your location on the map.'
  },
  {
    num: '2',
    title: 'Request Prioritisation',
    desc: 'Requests are organised according to their reported urgency to support coordinator decisions.'
  },
  {
    num: '3',
    title: 'Coordinated Response',
    desc: 'Coordinators review assistance requests and manage available humanitarian resources.'
  },
  {
    num: '4',
    title: 'Track Your Request',
    desc: 'Access your dashboard to view submitted requests and their latest recorded status.'
  }
];

export default function Home() {
  const navigate = useNavigate();

  const {
    user,
    isAuthenticated
  } = useAuth();

  function openDashboard() {
    navigate(getDashboardPath(user?.role));
  }

  function requestHelp() {
    if (!isAuthenticated) {
      navigate('/sign-in');
      return;
    }

    if (user?.role === 'Victim') {
      navigate('/request');
      return;
    }

    openDashboard();
  }

  return (
    <div
      className="page-full"
      style={{ background: 'var(--bg-page)' }}
    >

      {/* Hero Section */}

      <section className="hero">

        <div className="hero-content">

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'rgba(0,191,165,0.18)',
            border: '1px solid rgba(0,191,165,0.35)',
            borderRadius: '20px',
            padding: '0.3rem 0.9rem',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: 'var(--teal)',
            marginBottom: '1.5rem'
          }}>

            <span style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: 'var(--teal)',
              display: 'inline-block'
            }} />

            Sri Lanka Humanitarian Relief Platform

          </div>

          <h1>
            Together, We Can{' '}
            <span className="accent">
              Make a Difference
            </span>
          </h1>

          <p>
            RELIEF AI is designed to connect people in
            crisis with humanitarian assistance,
            volunteers and coordinated resources.
          </p>

          <div style={{
            background: 'rgba(237,137,54,0.15)',
            border: '1px solid rgba(237,137,54,0.3)',
            borderRadius: '10px',
            padding: '0.6rem 1rem',
            marginBottom: '1.5rem',
            fontSize: '0.78rem',
            color: '#FBD38D',
            display: 'inline-block'
          }}>

            ℹ️ <strong>Group 32 Coursework Project</strong>
            {' '}— Development prototype. Some services
            are still under integration. Not an emergency
            response service.

          </div>

          <div className="hero-ctas">

            {!isAuthenticated ? (

              <>

                <button
                  id="home-request-btn"
                  className="btn btn-teal btn-xl"
                  onClick={requestHelp}
                >
                  🆘 Request Help
                </button>

                <button
                  id="home-volunteer-btn"
                  className="btn btn-outline-navy btn-xl"
                  style={{
                    color: 'white',
                    borderColor: 'rgba(255,255,255,0.4)'
                  }}
                  onClick={() =>
                    navigate('/volunteer-register')
                  }
                >
                  🤝 Become a Volunteer
                </button>

              </>

            ) : (

              <>

                {user?.role === 'Victim' && (

                  <button
                    className="btn btn-teal btn-xl"
                    onClick={requestHelp}
                  >
                    🆘 Request Help
                  </button>

                )}

                <button
                  className="btn btn-teal btn-xl"
                  onClick={openDashboard}
                >
                  📊 My Dashboard
                </button>

                {user?.role === 'Admin' && (

                  <button
                    className="btn btn-outline-navy btn-xl"
                    style={{
                      color: 'white',
                      borderColor: 'rgba(255,255,255,0.4)'
                    }}
                    onClick={() => navigate('/resources')}
                  >
                    📦 Manage Resources
                  </button>

                )}

              </>

            )}

          </div>

        </div>

      </section>

      {/* Platform Features */}

      <section
        className="stats-strip"
        aria-label="Platform features"
      >

        <div className="stats-strip-inner">

          {FEATURES.map(feature => (

            <div
              key={feature.label}
              className="strip-stat"
            >

              <div className="strip-num">
                {feature.num}
              </div>

              <div className="strip-label">
                {feature.label}
              </div>

            </div>

          ))}

        </div>

      </section>

      {/* How It Works */}

      <section
        className="hiw-section"
        aria-labelledby="hiw-title"
      >

        <div className="hiw-title">

          <h2 id="hiw-title">
            How RELIEF AI Works
          </h2>

          <p>
            Four simple steps from requesting assistance
            to tracking your request.
          </p>

        </div>

        <div className="hiw-cards">

          {HOW_IT_WORKS.map(item => (

            <div
              key={item.num}
              className="hiw-card"
            >

              <div className="hiw-num">
                {item.num}
              </div>

              <h3>{item.title}</h3>

              <p>{item.desc}</p>

            </div>

          ))}

        </div>

      </section>

      {/* Bottom CTA */}

      <section style={{
        background: 'var(--navy)',
        padding: '3.5rem 1.5rem',
        textAlign: 'center',
        color: 'white',
        position: 'relative',
        overflow: 'hidden'
      }}>

        <div style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 60% 80% at 80% 50%, rgba(0,191,165,0.15) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{
          position: 'relative',
          maxWidth: 560,
          margin: '0 auto'
        }}>

          <h2 style={{
            fontSize: 'clamp(1.4rem,3vw,2rem)',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            marginBottom: '0.6rem'
          }}>

            Ready to make a difference?

          </h2>

          <p style={{
            color: 'rgba(255,255,255,0.72)',
            marginBottom: '1.75rem',
            fontSize: '0.95rem',
            lineHeight: 1.65
          }}>

            Join RELIEF AI as a citizen, volunteer or
            donor and support coordinated humanitarian
            assistance across Sri Lanka.

          </p>

          <div style={{
            display: 'flex',
            gap: '0.75rem',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>

            {!isAuthenticated ? (

              <>

                <button
                  className="btn btn-teal btn-lg"
                  onClick={() => navigate('/sign-in')}
                >
                  Sign In
                </button>

                <button
                  className="btn btn-outline btn-lg"
                  style={{
                    color: 'white',
                    borderColor: 'rgba(255,255,255,0.4)'
                  }}
                  onClick={() => navigate('/register')}
                >
                  Create Account
                </button>

                <button
                  className="btn btn-outline btn-lg"
                  style={{
                    color: 'white',
                    borderColor: 'rgba(255,255,255,0.4)'
                  }}
                  onClick={() =>
                    navigate('/volunteer-register')
                  }
                >
                  Register as Volunteer
                </button>

              </>

            ) : (

              <button
                className="btn btn-teal btn-lg"
                onClick={openDashboard}
              >
                Open My Dashboard
              </button>

            )}

          </div>

        </div>

      </section>

    </div>
  );
}