
import React, { useState, useCallback } from 'react';
import { getAIInsights } from '../services/geminiService';
import type { Student } from '../types';
import { AIIcon, SparklesIcon } from './icons';

interface AIAssistantProps {
  students: Student[];
}

const LoadingSpinner: React.FC = () => (
  <div className="flex justify-center items-center space-x-2">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    <span className="text-on-surface-secondary">AI is analyzing data...</span>
  </div>
);

export const AIAssistant: React.FC<AIAssistantProps> = ({ students }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [insights, setInsights] = useState('');
  const [error, setError] = useState('');

  const handleGetInsights = useCallback(async () => {
    setIsLoading(true);
    setError('');
    setInsights('');
    try {
      const result = await getAIInsights(students);
      setInsights(result);
    } catch (e) {
      setError('Failed to get insights. Please check your API key and try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [students]);

  const renderFormattedInsights = (text: string) => {
    return text.split('\n').map((line, index) => {
      if (line.startsWith('###')) {
        return <h4 key={index} className="text-lg font-semibold text-secondary mt-4 mb-1">{line.replace(/###/g, '')}</h4>;
      }
      if (line.startsWith('##')) {
        return <h3 key={index} className="text-xl font-bold text-primary mt-6 mb-2">{line.replace(/##/g, '')}</h3>;
      }
       if (line.startsWith('**')) {
        return <p key={index} className="font-bold my-1">{line.replace(/\*\*/g, '')}</p>;
      }
      if (line.startsWith('* ')) {
        return <li key={index} className="ml-6 list-disc">{line.substring(2)}</li>;
      }
      return <p key={index} className="my-1">{line}</p>;
    });
  }

  return (
    <div className="bg-surface rounded-xl p-6 shadow-lg border border-slate-200">
      <div className="flex items-center mb-4">
        <AIIcon className="w-8 h-8 mr-4 text-secondary" />
        <h3 className="text-xl font-bold">AI Teacher's Assistant</h3>
      </div>
      <p className="text-on-surface-secondary mb-4">
        Click the button to get AI-powered insights on your class's performance and suggestions for engagement.
      </p>

      {!isLoading && !insights && (
        <button
          onClick={handleGetInsights}
          disabled={isLoading}
          className="w-full sm:w-auto bg-secondary hover:bg-secondary-focus text-white font-bold py-2 px-6 rounded-lg transition-colors flex items-center justify-center shadow-lg"
        >
          <SparklesIcon className="w-5 h-5 mr-2" />
          Generate Insights
        </button>
      )}

      {isLoading && <LoadingSpinner />}
      {error && <p className="text-red-400 mt-4">{error}</p>}
      {insights && (
        <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200 max-h-96 overflow-y-auto">
            <div className="prose max-w-none">
             {renderFormattedInsights(insights)}
            </div>
        </div>
      )}
    </div>
  );
};