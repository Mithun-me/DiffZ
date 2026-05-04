import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { DiffProvider } from './context/DiffContext';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import DiffPage from './pages/DiffPage';
import TextDiffPage from './pages/TextDiffPage';
import ImageDiffPage from './pages/ImageDiffPage';
import HistoryPage from './pages/HistoryPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <ThemeProvider>
      <DiffProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            className: '!bg-gray-800 !text-gray-100 !border !border-gray-700',
            duration: 3000,
          }}
        />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="diff" element={<DiffPage />} />
            <Route path="text-diff" element={<TextDiffPage />} />
            <Route path="image-diff" element={<ImageDiffPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </DiffProvider>
    </ThemeProvider>
  );
}
