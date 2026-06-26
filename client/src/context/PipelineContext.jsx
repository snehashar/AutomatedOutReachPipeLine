import { createContext, useContext, useMemo, useState } from 'react';

const PipelineContext = createContext(null);

export const PipelineProvider = ({ children }) => {
  const [pipelineId, setPipelineId] = useState(() => localStorage.getItem('pipelineId') || '');
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);

  const value = useMemo(
    () => ({
      pipelineId,
      status,
      result,
      setStatus,
      setResult,
      setPipelineId: (id) => {
        setPipelineId(id);
        if (id) {
          localStorage.setItem('pipelineId', id);
        } else {
          localStorage.removeItem('pipelineId');
        }
      }
    }),
    [pipelineId, result, status]
  );

  return <PipelineContext.Provider value={value}>{children}</PipelineContext.Provider>;
};

export const usePipeline = () => {
  const context = useContext(PipelineContext);
  if (!context) {
    throw new Error('usePipeline must be used inside PipelineProvider');
  }
  return context;
};
