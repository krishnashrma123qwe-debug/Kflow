import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import Sidebar from '../components/dashboard/Sidebar';
import UpgradeModal from '../components/UpgradeModal';
import ProGate from '../components/ProGate';
import { useAuth } from '../contexts/AuthContext';
import { generateContent } from '../lib/ai-engine';
import { saveContentItem } from '../lib/contentService';
import { exportAsTxt, exportAsMarkdown, exportAsPdf, shareToTwitter, shareToLinkedIn, shareToEmail } from '../lib/exportUtils';

export default function DocumentEditor() {
  const { user, profile, useCredits, hasCredits } = useAuth();
  
  const [documentTitle, setDocumentTitle] = useState('Untitled Document');
  const [documentContent, setDocumentContent] = useState('');
  const [selectedText, setSelectedText] = useState('');
  const [selectionStart, setSelectionStart] = useState(0);
  const [selectionEnd, setSelectionEnd] = useState(0);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentAction, setCurrentAction] = useState('');
  const [saveStatus, setSaveStatus] = useState('Saved');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [requiredCredits, setRequiredCredits] = useState(5);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [docId, setDocId] = useState(() => 'doc_' + Date.now());
  
  const textareaRef = useRef(null);

  // Compute word count
  const wordCount = documentContent.trim() ? documentContent.trim().split(/\s+/).length : 0;

  // Handle saving to database and localStorage
  const handleSave = async () => {
    setSaveStatus('Saving...');
    try {
      // 1. Save to localStorage documents list
      const docs = JSON.parse(localStorage.getItem('kflow_documents') || '[]');
      const newDoc = {
        id: docId,
        title: documentTitle,
        content: documentContent,
        updatedAt: new Date().toISOString()
      };
      
      const existingDocIndex = docs.findIndex(d => d.id === docId);
      if (existingDocIndex >= 0) {
        docs[existingDocIndex] = newDoc;
      } else {
        docs.push(newDoc);
      }
      localStorage.setItem('kflow_documents', JSON.stringify(docs));

      // 2. Persist to Supabase content table
      await saveContentItem({
        title: documentTitle,
        content: documentContent,
        contentType: 'document',
        platform: 'general',
        tone: 'professional',
        user
      });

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
      setRequiredCredits(cost);
      setShowUpgradeModal(true);
      return;
    }

    setIsProcessing(true);
    setCurrentAction(action);
    setAiSuggestion('');

    try {
      let creditsMeta = null;
      const result = await generateContent({ 
        prompt, 
        brandVoice: profile?.brand_voice,
        creditCost: cost,
        onComplete: (_text, meta) => {
          creditsMeta = meta;
        }
      });
      await useCredits(cost, creditsMeta?.serverDeducted ? creditsMeta.creditsRemaining : null);
      
      if (appendToEditor) {
        setDocumentContent(prev => prev + (prev.endsWith(' ') || prev.endsWith('\n') ? '' : ' ') + result);
      } else {
        setAiSuggestion(result);
      }
    } catch (error) {
      console.error(`Error during ${action}:`, error);
      if (error?.requiresUpgrade) {
        setRequiredCredits(error.requiredCredits || cost);
        setShowUpgradeModal(true);
      } else {
        alert(error?.message || 'AI processing failed. Please check your API key settings or try again.');
      }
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
    if (!selectedText) return alert('Please select text in the editor to expand.');
    const prompt = `Expand the following text into a longer, more detailed paragraph:\n\n${selectedText}`;
    executeAiAction('Expand Selection', prompt, 3);
  };

  const handleShorten = () => {
    if (!selectedText) return alert('Please select text in the editor to shorten.');
    const prompt = `Rewrite the following text to be more concise and shorter:\n\n${selectedText}`;
    executeAiAction('Shorten', prompt, 3);
  };

  const handleRewrite = () => {
    if (!selectedText) return alert('Please select text in the editor to rewrite.');
    const prompt = `Rewrite the following text in a different way, keeping the original meaning:\n\n${selectedText}`;
    executeAiAction('Rewrite', prompt, 3);
  };

  const handleFixGrammar = () => {
    if (!documentContent.trim()) return alert('Please write some text first to fix grammar.');
    const prompt = `Fix any grammar and spelling errors in the following text. Only return the corrected text without any extra explanation:\n\n${documentContent}`;
    executeAiAction('Fix Grammar', prompt, 3);
  };

  const handleGenerateIdeas = () => {
    const prompt = `Based on the following document content, suggest 3-5 ideas for what to write next:\n\n${documentContent.slice(-1000) || 'General content writing'}`;
    executeAiAction('Generate Ideas', prompt, 3);
  };

  const handleSummarize = () => {
    if (!documentContent.trim()) return alert('Please write some text first to summarize.');
    const prompt = `Create a concise summary of the following document:\n\n${documentContent}`;
    executeAiAction('Summarize', prompt, 3);
  };

  const insertSuggestion = () => {
    if (!aiSuggestion) return;
    
    if (currentAction === 'Fix Grammar' && !selectedText) {
      setDocumentContent(aiSuggestion);
    } else if (selectedText) {
      const newContent = documentContent.substring(0, selectionStart) + aiSuggestion + documentContent.substring(selectionEnd);
      setDocumentContent(newContent);
      setSelectedText('');
    } else {
      const newContent = documentContent.substring(0, selectionStart) + aiSuggestion + documentContent.substring(selectionStart);
      setDocumentContent(newContent);
    }
    setAiSuggestion('');
  };

  return (
    <>
      <Sidebar />
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        requiredCredits={requiredCredits} 
        currentCredits={profile?.credits_remaining ?? 0} 
      />
      <main className="document-editor" style={{ position: 'relative' }}>
        {profile?.plan_tier === 'free' && (
          <ProGate 
            title="AI Document Studio is Locked" 
            featureName="AI Document Editor & Co-Pilot" 
            description="Unlock long-form writing, 7 AI co-pilot tools, grammar fixing, and 2,000 monthly credits by upgrading to the Pro Plan." 
          />
        )}
        {/* Top Header */}
        <header className="document-editor__top-bar">
          <div className="document-editor__title-wrap">
            <span className="document-editor__icon">📄</span>
            <input 
              type="text" 
              value={documentTitle} 
              onChange={(e) => setDocumentTitle(e.target.value)}
              className="document-editor__title-input"
              placeholder="Document Title..."
            />
          </div>
          <div className="document-editor__actions-top">
            <span className="document-editor__word-count">📊 {wordCount} words</span>
            {documentContent && (
              <>
                <button 
                  className="btn btn--ghost btn--sm" 
                  onClick={() => shareToTwitter(documentContent)}
                  title="Share to Twitter / X"
                >
                  𝕏 Share
                </button>
                <div className="export-dropdown-wrap" style={{ position: 'relative' }}>
                  <button className="btn btn--ghost btn--sm" onClick={() => setShowExportMenu(!showExportMenu)}>
                    📥 Export ▾
                  </button>
                  {showExportMenu && (
                    <div className="export-dropdown-menu" onClick={() => setShowExportMenu(false)}>
                      <button onClick={() => exportAsTxt(documentContent, documentTitle)}>
                        📄 Download .txt
                      </button>
                      <button onClick={() => exportAsMarkdown(documentContent, documentTitle)}>
                        📝 Download .md
                      </button>
                      <button onClick={() => exportAsPdf(documentContent, documentTitle)}>
                        🖨️ Save as PDF
                      </button>
                      <button onClick={() => shareToLinkedIn(documentContent)}>
                        💼 Share to LinkedIn
                      </button>
                      <button onClick={() => shareToEmail(documentContent, documentTitle)}>
                        ✉️ Share via Email
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
            <button className="btn btn--primary btn--sm" onClick={handleSave}>{saveStatus}</button>
          </div>
        </header>

        {/* Main Grid: Paper Canvas (Left 1fr) + AI Co-Pilot Panel (Right 300px) */}
        <div className="document-editor__grid">
          {/* Writing Paper Canvas */}
          <div className="document-editor__paper">
            <div className="document-editor__paper-header">
              <span className="document-editor__hint">✏️ Writing Canvas — Type, paste, or draft your document below</span>
              {selectedText && (
                <span className="document-editor__selected-badge">✨ Text Selected ({selectedText.length} chars)</span>
              )}
            </div>
            <textarea
              ref={textareaRef}
              className="document-editor__textarea"
              value={documentContent}
              onChange={(e) => {
                setDocumentContent(e.target.value);
                setSaveStatus('Unsaved changes');
              }}
              onSelect={handleSelection}
              onMouseUp={handleSelection}
              onKeyUp={handleSelection}
              placeholder="Start typing your article, blog post, email, or draft here... Or paste existing text to enhance it with AI!

Tip: Highlight any sentence to use Expand, Shorten, or Rewrite on the right panel."
            ></textarea>
          </div>

          {/* Right AI Assistant Panel */}
          <aside className="document-editor__ai-panel">
            <h3 className="document-editor__panel-title">🤖 AI Assistant</h3>
            
            <div className="document-editor__ai-actions">
              <button className="document-editor__action-btn" onClick={handleContinueWriting} disabled={isProcessing}>
                <span>✨ Continue Writing</span>
                <span className="document-editor__cost">5 cr</span>
              </button>

              <button className="document-editor__action-btn" onClick={handleExpandSelection} disabled={isProcessing}>
                <span>📝 Expand Selection</span>
                <span className="document-editor__cost">3 cr</span>
              </button>

              <button className="document-editor__action-btn" onClick={handleShorten} disabled={isProcessing}>
                <span>✂️ Shorten Selection</span>
                <span className="document-editor__cost">3 cr</span>
              </button>

              <button className="document-editor__action-btn" onClick={handleRewrite} disabled={isProcessing}>
                <span>🔄 Rewrite Selection</span>
                <span className="document-editor__cost">3 cr</span>
              </button>

              <button className="document-editor__action-btn" onClick={handleFixGrammar} disabled={isProcessing}>
                <span>✅ Fix Grammar</span>
                <span className="document-editor__cost">3 cr</span>
              </button>

              <button className="document-editor__action-btn" onClick={handleGenerateIdeas} disabled={isProcessing}>
                <span>💡 Generate Ideas</span>
                <span className="document-editor__cost">3 cr</span>
              </button>

              <button className="document-editor__action-btn" onClick={handleSummarize} disabled={isProcessing}>
                <span>📋 Summarize</span>
                <span className="document-editor__cost">3 cr</span>
              </button>
            </div>

            {isProcessing && (
              <div className="document-editor__processing">
                <div className="document-editor__spinner"></div>
                <p>AI is processing your document...</p>
              </div>
            )}

            {aiSuggestion && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="document-editor__suggestion"
              >
                <div className="document-editor__suggestion-header">
                  <h4>✨ AI Suggestion</h4>
                  <button className="document-editor__close-btn" onClick={() => setAiSuggestion('')}>×</button>
                </div>
                <div className="document-editor__suggestion-body">
                  <ReactMarkdown>{aiSuggestion}</ReactMarkdown>
                </div>
                <button className="btn btn--primary btn--sm btn--full" onClick={insertSuggestion}>
                  📥 Insert into Document
                </button>
              </motion.div>
            )}
          </aside>
        </div>
      </main>

      <style>{`
        .document-editor {
          margin-left: var(--sidebar-width, 260px);
          min-height: 100vh;
          background: var(--bg-primary, #0a0c10);
          color: var(--text-primary, #ffffff);
          padding: 24px;
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
        }

        .document-editor__top-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.08));
        }

        .document-editor__title-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
        }

        .document-editor__icon {
          font-size: 1.5rem;
        }

        .document-editor__title-input {
          background: transparent;
          border: none;
          color: #ffffff;
          font-size: 1.4rem;
          font-weight: 700;
          outline: none;
          width: 60%;
          font-family: inherit;
        }

        .document-editor__title-input:focus {
          border-bottom: 2px solid var(--accent-primary, #10b981);
        }

        .document-editor__actions-top {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .document-editor__word-count {
          color: var(--text-muted, rgba(255, 255, 255, 0.6));
          font-size: 0.9rem;
          font-weight: 500;
        }

        .document-editor__grid {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 24px;
          flex: 1;
          align-items: start;
        }

        .document-editor__paper {
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          min-height: 650px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(12px);
          transition: border-color 0.2s ease;
        }

        .document-editor__paper:focus-within {
          border-color: var(--accent-primary, #10b981);
        }

        .document-editor__paper-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 12px;
          margin-bottom: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .document-editor__hint {
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.5);
          font-weight: 500;
        }

        .document-editor__selected-badge {
          font-size: 0.8rem;
          background: rgba(16, 185, 129, 0.15);
          color: #10b981;
          padding: 2px 8px;
          border-radius: 12px;
          font-weight: 600;
          border: 1px solid rgba(16, 185, 129, 0.3);
        }

        .document-editor__textarea {
          width: 100%;
          flex: 1;
          min-height: 550px;
          background: transparent;
          border: none;
          color: #ffffff;
          font-size: 1.1rem;
          line-height: 1.75;
          resize: none;
          outline: none;
          font-family: inherit;
        }

        .document-editor__textarea::placeholder {
          color: rgba(255, 255, 255, 0.35);
          font-style: italic;
        }

        .document-editor__ai-panel {
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          backdrop-filter: blur(12px);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
        }

        .document-editor__panel-title {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 16px;
          color: #ffffff;
        }

        .document-editor__ai-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .document-editor__action-btn {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(255, 255, 255, 0.04);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 12px 14px;
          border-radius: 10px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          transition: all 0.2s ease;
          text-align: left;
        }

        .document-editor__action-btn:hover:not(:disabled) {
          background: rgba(16, 185, 129, 0.12);
          border-color: #10b981;
          color: #10b981;
          transform: translateY(-1px);
        }

        .document-editor__action-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .document-editor__cost {
          font-size: 0.75rem;
          background: rgba(255, 255, 255, 0.08);
          padding: 2px 8px;
          border-radius: 12px;
          color: rgba(255, 255, 255, 0.6);
        }

        .document-editor__processing {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 20px 0;
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
        }

        .document-editor__spinner {
          width: 24px;
          height: 24px;
          border: 3px solid rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          border-top-color: #10b981;
          animation: spin 1s linear infinite;
          margin-bottom: 10px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .document-editor__suggestion {
          background: rgba(16, 185, 129, 0.06);
          border: 1px solid #10b981;
          border-radius: 12px;
          padding: 16px;
          margin-top: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .document-editor__suggestion-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .document-editor__suggestion-header h4 {
          margin: 0;
          font-size: 0.95rem;
          color: #10b981;
        }

        .document-editor__close-btn {
          background: none;
          border: none;
          color: rgba(255, 255, 255, 0.6);
          font-size: 1.3rem;
          cursor: pointer;
        }

        .document-editor__suggestion-body {
          font-size: 0.95rem;
          line-height: 1.6;
          color: rgba(255, 255, 255, 0.9);
          max-height: 250px;
          overflow-y: auto;
        }

        @media (max-width: 1024px) {
          .document-editor__grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .document-editor {
            margin-left: 0;
            padding: 16px;
          }
          .document-editor__title-input {
            width: 100%;
            font-size: 1.2rem;
          }
        }
        .export-dropdown-wrap {
          position: relative;
          display: inline-block;
        }
        .export-dropdown-menu {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 4px;
          background: rgba(15, 23, 42, 0.98);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 10px;
          padding: 6px;
          min-width: 180px;
          z-index: 100;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .export-dropdown-menu button {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          padding: 8px 12px;
          border: none;
          background: transparent;
          color: var(--text-secondary);
          font-size: 0.85rem;
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.15s;
          text-align: left;
        }
        .export-dropdown-menu button:hover {
          background: rgba(16, 185, 129, 0.15);
          color: #fff;
        }
      `}</style>
    </>
  );
}
