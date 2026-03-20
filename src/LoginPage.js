import React from 'react';
import { useAuth } from './AuthContext';
import './styles.css';

export default function LoginPage() {
  const { loginWithGoogle } = useAuth();

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (error) {
      console.error('Failed to log in:', error);
      alert('Error logging in. ' + error.message);
    }
  };

  return (
    <div className="app-root login-page">
      <div className="login-container">
        <div className="login-brand">
          <div className="login-logo-placeholder"></div>
          <div className="brand" style={{fontSize: 16, color: 'var(--gold)', letterSpacing: 5, fontWeight: 700}}>LIMINAL ALCHEMY</div>
          <h1 className="title" style={{fontSize: 42, fontWeight: 700, color: 'var(--cream)', margin: '16px 0 8px', letterSpacing: 1}}>Operating System</h1>
          <p className="sub" style={{fontSize: 15, color: 'var(--text-muted)', marginBottom: 40, lineHeight: 1.5}}>
            Mapeo estratégico, roles y workflows del estudio. <br />
            Sign in with your workspace account to access the map.
          </p>
        </div>

        <button className="login-btn" onClick={handleLogin}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginRight: 12}}>
            <path fillRule="evenodd" clipRule="evenodd" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path fillRule="evenodd" clipRule="evenodd" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84A10.99 10.99 0 0012 23z" fill="#34A853"/>
            <path fillRule="evenodd" clipRule="evenodd" d="M5.84 14.09A6.602 6.602 0 015.5 12c0-.72.13-1.42.34-2.09V7.07H2.16A10.994 10.994 0 001 12c0 1.77.42 3.44 1.16 4.93l3.68-2.84z" fill="#FBBC05"/>
            <path fillRule="evenodd" clipRule="evenodd" d="M12 4.96c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.64 14.97.5 12 .5 7.15.5 2.87 3.23 1 7.07l3.68 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Sign in with Google
        </button>
      </div>

      <style>{`
        .login-page {
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(ellipse at 50% 50%, var(--surface2) 0%, var(--bg) 50%, var(--void) 100%);
        }
        .login-container {
          background: var(--surface);
          border: 1px solid var(--border);
          padding: 60px 40px;
          border-radius: 24px;
          box-shadow: 0 32px 64px var(--shadow), 0 0 120px rgba(212, 165, 116, 0.05);
          text-align: center;
          max-width: 480px;
          width: 90%;
          animation: fadeUp 0.8s ease-out;
        }
        .login-logo-placeholder {
          width: 64px;
          height: 64px;
          border: 2px solid var(--gold);
          border-radius: 16px;
          margin: 0 auto 24px;
          box-shadow: 0 0 20px rgba(212, 165, 116, 0.2);
          background: linear-gradient(135deg, rgba(212, 165, 116, 0.1), transparent);
          position: relative;
        }
        .login-logo-placeholder::after {
          content: '▲';
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          color: var(--gold);
        }
        .login-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--surface2);
          border: 1px solid var(--border);
          color: var(--cream);
          padding: 14px 28px;
          border-radius: 12px;
          font-size: 16px;
          font-family: inherit;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          width: 100%;
          max-width: 280px;
        }
        .login-btn:hover {
          background: var(--surface3);
          border-color: var(--gold-muted);
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  );
}
