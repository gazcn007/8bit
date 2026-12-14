import { BrowserRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Layout from './components/Layout';

const About = lazy(() => import('./pages/About'));
const Terminal = lazy(() => import('./pages/Terminal'));
const Game = lazy(() => import('./pages/Game'));
const Gadgets = lazy(() => import('./pages/Gadgets'));
const Document = lazy(() => import('./pages/Document'));

function RedirectHandler() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Check for GitHub Pages redirect
    const redirectPath = sessionStorage.getItem('githubPagesRedirect');
    if (redirectPath && (location.pathname === '/' || location.pathname === '/index.html')) {
      sessionStorage.removeItem('githubPagesRedirect');
      navigate(redirectPath, { replace: true });
    }
  }, [navigate, location]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <RedirectHandler />
      <Suspense
        fallback={
          <div className="room">
            <div className="room-loading" role="status">
              Loading…
            </div>
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route path="about" element={<About />} />
            <Route path="projects" element={<Navigate to="/about" replace />} />
            <Route path="gadgets" element={<Gadgets />} />
            <Route path="terminal" element={<Terminal />} />
            <Route path="documents/*" element={<Document />} />
            <Route path="game" element={<Game />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
      <Analytics />
    </BrowserRouter>
  );
}

export default App;
