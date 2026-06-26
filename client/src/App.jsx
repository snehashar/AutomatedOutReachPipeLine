import { Navigate, Route, Routes } from 'react-router-dom';
import Shell from './components/Shell.jsx';
import HomePage from './pages/HomePage.jsx';
import ProgressPage from './pages/ProgressPage.jsx';
import ReviewPage from './pages/ReviewPage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/progress/:pipelineId" element={<ProgressPage />} />
        <Route path="/review/:pipelineId" element={<ReviewPage />} />
        <Route path="/results/:pipelineId" element={<ResultsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  );
}
