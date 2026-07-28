import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import Sidebar from '../components/dashboard/Sidebar';
import { useAuth } from '../contexts/AuthContext';
import { generateContent } from '../lib/ai-engine';

export default function DocumentEditor() {
  const { user, useCredits, hasCredits } = useAuth();
  
  const [documentTitle, setDocumentTitle] = useState('Untitled Document');
  const [documentContent, setDocumentContent] = useState('');
  const [selectedText, setSelectedText] = useState('');
  const [selectionStart, setSelectionStart] = useState(0);
  const [selectionEnd, setSelectionEnd] = useState(0);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentAction, setCurrentAction] = useState('');
  const [saveStatus, setSaveStatus] = useState('Saved');
  
  const textareaRef = useRef(null);

  // Compute word count
  const wordCount = documentContent.trim() ? documentContent.trim().split(/\s+/).length : 0;

  // Handle saving to localStorage
  const handleSave = () => {
    setSaveStatus('Saving...');
    try {
      const docs = JSON.parse(localStorage.getItem('kflow_documents') || '[]');
      const newDoc = {
        id: Date.now().toString(),
        title: documentTitle,
        content: documentContent,
        updatedAt: new Date().toISOString()
      };
      
      const existingDocIndex = docs.findIndex(d => d.title === documentTitle && d.content === documentContent);
      if (existingDocIndex >= 0) {
        docs[existingDocIndex] = newDoc;
      } else {
        docs.push(newDoc);
      }
      
      localStorage.setItem('kflow_documents', JSON.stringify(docs));
      setTimeout(() => setSaveStatus('Saved'), 500);
    } catch (err) {
      console.error('Error saving document', err);
      setSaveStatus('Error saving');
    }
  };

  // Update selected text when user selects in textarea
  const handleSelection = () => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart;
      const end = textareaRef.current.selectionEnd;
      if (start !== end) {
        setSelectedText(documentContent.substring(start, end));
        setSelectionStart(start);
        setSelectionEnd(end);
      } else {
        setSelectedText('');
        setSelectionStart(start);
        setSelectionEnd(start);
      }
    }
  };

  const executeAiAction = async (action, prompt, cost, appendToEditor = false) => {
    if (!hasCredits(cost)) {
      alert(`You need ${cost} credits to perform this action.`);
      return;
    }

    setIsProcessing(true);
    setCurrentAction(action);
    setAiSuggestion('');

    try {
      const result = await generateContent({ prompt });
      await useCredits(cost);
      
      if (appendToEditor) {
        setDocumentContent(prev => prev + (prev.endsWith(' ') || prev.endsWith('\n') ? '' : ' ') + result);
      } else {
        setAiSuggestion(result);
      }
    } catch (error) {
      console.error(`Error during ${action}:`, error);
      alert('AI processing failed. Please try again.');
    } finally {
      setIsProcessing(false);
      setCurrentAction('');
    }
  };

  const handleContinueWriting = () => {
    const lastChars = documentContent.slice(-500);
    const prompt = `Continue writing the following text, matching its tone and style:\n\n${lastChars}`;
    executeAiAction('Continue Writing', prompt, 5, true);
  };

  const handleExpandSelection = () => {
    if (!selectedText) return alert('Please select text to expand.');
    const prompt = `Expand the following text into a longer, more detailed paragraph:\n\n${selectedText}`;
    executeAiAction('Expand Selection', prompt, 3);
  };

  const handleShorten = () => {
    if (!selectedText) return alert('Please select text to shorten.');
    const prompt = `Rewrite the following text to be more concise and shorter:\n\n${selectedText}`;
    executeAiAction('Shorten', prompt, 3);
  };

  const handleRewrite = () => {
    if (!selectedText) return alert('Please select text to rewrite.');
    const prompt = `Rewrite the following text in a different way, keeping the original meaning:\n\n${selectedText}`;
    executeAiAction('Rewrite', prompt, 3);
  };

  const handleFixGrammar = () => {
    const prompt = `Fix any grammar and spelling errors in the following text. Only return the corrected text without any extra explanation:\n\n${documentContent}`;
    executeAiAction('Fix Grammar', prompt, 3);
  };

  const handleGenerateIdeas = () => {
    const prompt = `Based on the following document content, suggest 3-5 ideas for what to write next:\n\n${documentContent.slice(-1000)}`;
    executeAiAction('Generate Ideas', prompt, 3);
  };

  const handleSummarize = () => {
    const prompt = `Create a concise summary of the following document:\n\n${documentContent}`;
    executeAiAction('Summarize', prompt, 3);
  };

  const insertSuggestion = () => {
    if (!aiSuggestion) return;
    
    if (currentAction === 'Fix Grammar' && !selectedText) {
      // Replace whole document
      setDocumentContent(aiSuggestion);
    } else if (selectedText) {
      // Replace selection
      const newContent = documentContent.substring(0, selectionStart) + aiSuggestion + documentContent.substring(selectionEnd);
      setDocumentContent(newContent);
      setSelectedText('');
    } else {
      // Append to the end or cursor position
      const newContent = documentContent.substring(0, selectionStart) + aiSuggestion + documentContent.substring(selectionStart);
      setDocumentContent(newContent);
    }
    setAiSuggestion('');
  };

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <header className="top-bar">
          <input 
            type="text" 
            value={documentTitle} 
            onChange={(e) => setDocumentTitle(e.target.value)}
            className="title-input"
            placeholder="Untitled Document"
          />
          <div className="top-bar-right">
            <span className="word-count">{wordCount} words</span>
            <button className="save-btn" onClick={handleSave}>{saveStatus}</button>
          </div>
        </header>

        <div className="editor-container">
          <div className="editor-main">
            <div className="editor-paper">
              <div className="editor-paper__header">
                <span className="editor-paper__hint">✏️ Writing Canvas (Click below to start typing or paste your content)</span>
              </div>
              <textarea
                ref={textareaRef}
                className="document-textarea"
                value={documentContent}
                onChange={(e) => {
                  setDocumentContent(e.target.value);
                  setSaveStatus('Unsaved changes');
                }}
                onSelect={handleSelection}
                onMouseUp={handleSelection}
                onKeyUp={handleSelection}
                placeholder="Start writing your document here... or paste an outline, draft, or notes. Then use the AI Assistant tools on the right to expand, rewrite, fix grammar, or generate next ideas!"
              ></textarea>
            </div>
          </div>

          <aside className="ai-panel">
            <h3 className="panel-title">AI Assistant</h3>
            
            <div className="ai-actions">
              <button className="action-btn" onClick={handleContinueWriting} disabled={isProcessing}>
                ✨ Continue Writing <span className="cost">5 cr</span>
              </button>
              <button className="action-btn" onClick={handleExpandSelection} disabled={isProcessing || !selectedText}>
                📝 Expand Selection <span className="cost">3 cr</span>
              </button>
              <button className="action-btn" onClick={handleShorten} disabled={isProcessing || !selectedText}>
                ✂️ Shorten <span className="cost">3 cr</span>
              </button>
              <button className="action-btn" onClick={handleRewrite} disabled={isProcessing || !selectedText}>
                🔄 Rewrite <span className="cost">3 cr</span>
              </button>
              <button className="action-btn" onClick={handleFixGrammar} disabled={isProcessing || !documentContent}>
                ✅ Fix Grammar <span className="cost">3 cr</span>
              </button>
              <button className="action-btn" onClick={handleGenerateIdeas} disabled={isProcessing || !documentContent}>
                💡 Generate Ideas <span className="cost">3 cr</span>
              </button>
              <button className="action-btn" onClick={handleSummarize} disabled={isProcessing || !documentContent}>
                📋 Summarize <span className="cost">3 cr</span>
              </button>
            </div>

            {isProcessing && (
              <div className="processing-indicator">
                <div className="spinner"></div>
                <p>AI is processing...</p>
              </div>
            )}

            {aiSuggestion && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="suggestion-panel"
              >
                <div className="suggestion-header">
                  <h4>AI Suggestion</h4>
                  <button className="close-btn" onClick={() => setAiSuggestion('')}>×</button>
                </div>
                <div className="suggestion-content">
                  <ReactMarkdown>{aiSuggestion}</ReactMarkdown>
                </div>
                <button className="insert-btn" onClick={insertSuggestion}>Insert</button>
              </motion.div>
            )}
          </aside>
        </div>
      </main>

      <style>{`
        .layout {
          display: flex;
          height: 100vh;
          background-color: var(--bg-primary, #121212);
          color: var(--text-primary, #ffffff);
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }

        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .top-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px 30px;
          border-bottom: 1px solid var(--border-color, #2a2a2a);
          background-color: var(--bg-secondary, #1e1e1e);
        }

        .title-input {
          background: transparent;
          border: none;
          color: var(--text-primary, #fff);
          font-size: 1.25rem;
          font-weight: 600;
          outline: none;
          width: 50%;
        }

        .title-input:focus {
          border-bottom: 1px solid var(--accent-primary, #6366f1);
        }

        .top-bar-right {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .word-count {
          color: var(--text-secondary, #a0aec0);
          font-size: 0.9rem;
        }

        .save-btn {
          background-color: var(--accent-primary, #6366f1);
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
          transition: background-color 0.2s;
        }

        .save-btn:hover {
          background-color: var(--accent-hover, #4f46e5);
        }

        .editor-container {
          display: flex;
          flex: 1;
          overflow: hidden;
        }

        .editor-main {
          flex: 1;
          padding: 24px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
        }

        .editor-paper {
          flex: 1;
          background: rgba(15, 23, 42, 0.75);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 12px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          transition: border-color 0.2s ease;
        }

        .editor-paper:focus-within {
          border-color: var(--accent-primary, #10b981);
        }

        .editor-paper__header {
          padding-bottom: 12px;
          margin-bottom: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .editor-paper__hint {
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.5);
          font-weight: 500;
        }

        .document-textarea {
          width: 100%;
          flex: 1;
          min-height: 550px;
          background: transparent;
          border: none;
          color: #ffffff;
          font-size: 1.05rem;
          line-height: 1.7;
          resize: none;
          outline: none;
          font-family: inherit;
        }

        .document-textarea::placeholder {
          color: rgba(255, 255, 255, 0.4);
          font-style: italic;
        }

        .ai-panel {
          width: 280px;
          background-color: rgba(30, 30, 30, 0.7);
          backdrop-filter: blur(10px);
          border-left: 1px solid var(--border-color, #2a2a2a);
          padding: 20px;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
        }

        .panel-title {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 20px;
          color: var(--text-primary, #fff);
        }

        .ai-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 20px;
        }

        .action-btn {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background-color: var(--bg-primary, #2a2a2a);
          color: var(--text-primary, #fff);
          border: 1px solid var(--border-color, #3a3a3a);
          padding: 10px 12px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.2s;
          text-align: left;
        }

        .action-btn:hover:not(:disabled) {
          background-color: var(--bg-hover, #3a3a3a);
          border-color: var(--accent-primary, #6366f1);
        }

        .action-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .cost {
          font-size: 0.75rem;
          background: var(--bg-secondary, #1e1e1e);
          padding: 2px 6px;
          border-radius: 10px;
          color: var(--text-secondary, #a0aec0);
        }

        .processing-indicator {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 20px 0;
          color: var(--text-secondary, #a0aec0);
          font-size: 0.9rem;
        }

        .spinner {
          width: 24px;
          height: 24px;
          border: 3px solid rgba(255,255,255,0.1);
          border-radius: 50%;
          border-top-color: var(--accent-primary, #6366f1);
          animation: spin 1s ease-in-out infinite;
          margin-bottom: 10px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .suggestion-panel {
          background-color: var(--bg-primary, #121212);
          border: 1px solid var(--accent-primary, #6366f1);
          border-radius: 8px;
          padding: 15px;
          margin-top: 10px;
          display: flex;
          flex-direction: column;
        }

        .suggestion-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .suggestion-header h4 {
          margin: 0;
          font-size: 0.9rem;
          color: var(--accent-primary, #6366f1);
        }

        .close-btn {
          background: none;
          border: none;
          color: var(--text-secondary, #a0aec0);
          font-size: 1.2rem;
          cursor: pointer;
        }

        .suggestion-content {
          font-size: 0.9rem;
          color: var(--text-primary, #e2e8f0);
          margin-bottom: 15px;
          max-height: 300px;
          overflow-y: auto;
          line-height: 1.5;
        }
        
        .suggestion-content p {
          margin-bottom: 10px;
        }

        .insert-btn {
          background-color: var(--accent-primary, #6366f1);
          color: white;
          border: none;
          padding: 8px;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
          width: 100%;
        }

        .insert-btn:hover {
          background-color: var(--accent-hover, #4f46e5);
        }
      `}</style>
    </div>
  );
}
