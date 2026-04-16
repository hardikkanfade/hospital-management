'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await signIn('credentials', {
        redirect: false,
        email,
        password,
    });

    if (result.error) {
        setError('Invalid email or password');
        setLoading(false);
    } else {
        router.push('/');
        router.refresh();
    }
  };

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at top left, #1e1b4b, #0f172a)',
      padding: '20px',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '450px',
        backgroundColor: 'rgba(30, 41, 59, 0.7)',
        backdropFilter: 'blur(10px)',
        borderRadius: '32px',
        padding: '50px',
        border: '1px solid rgba(148, 163, 184, 0.1)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        animation: 'slideUp 0.6s ease-out'
      }}>
        <style jsx>{`
          @keyframes slideUp {
            from { transform: translateY(30px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
          input:focus {
            outline: none;
            border-color: #6366f1 !important;
            box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.2);
          }
        `}</style>

        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{
            width: '60px',
            height: '60px',
            backgroundColor: '#6366f1',
            borderRadius: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            fontWeight: '900',
            color: 'white',
            margin: '0 auto 20px',
            boxShadow: '0 10px 20px -5px rgba(99, 102, 241, 0.5)'
          }}>
            H
          </div>
          <h1 style={{
            color: 'white',
            fontSize: '32px',
            fontWeight: '800',
            margin: '0 0 10px 0',
            letterSpacing: '-1px'
          }}>
            Welcome Back
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '16px', fontWeight: '500' }}>
            Login to your MedDash account
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#f87171',
            padding: '15px',
            borderRadius: '16px',
            marginBottom: '25px',
            fontSize: '14px',
            fontWeight: '600',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              color: '#cbd5e1',
              fontSize: '14px',
              fontWeight: '700',
              marginBottom: '8px',
              marginLeft: '4px'
            }}>
              EMAIL ADDRESS
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. admin@hospital.com"
              required
              style={{
                width: '100%',
                padding: '16px 20px',
                borderRadius: '16px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                color: 'white',
                fontSize: '16px',
                transition: 'all 0.2s ease'
              }}
            />
          </div>

          <div style={{ marginBottom: '35px' }}>
            <label style={{
              display: 'block',
              color: '#cbd5e1',
              fontSize: '14px',
              fontWeight: '700',
              marginBottom: '8px',
              marginLeft: '4px'
            }}>
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: '100%',
                padding: '16px 20px',
                borderRadius: '16px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                color: 'white',
                fontSize: '16px',
                transition: 'all 0.2s ease'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '16px',
              borderRadius: '18px',
              backgroundColor: '#6366f1',
              color: 'white',
              fontSize: '18px',
              fontWeight: '800',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 10px 15px -3px rgba(99, 102, 241, 0.4)',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <p style={{
          textAlign: 'center',
          color: '#64748b',
          fontSize: '14px',
          marginTop: '30px',
          fontWeight: '500'
        }}>
          Forgot password? Contact your IT administrator.
        </p>
      </div>
    </main>
  );
}
