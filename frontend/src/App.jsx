import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Loader2, Code, Languages, BookOpen, Lightbulb, Calendar, GraduationCap, Edit3, Zap, FileText } from 'lucide-react';
import './App.css';

const App = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Function to format message text with proper HTML rendering
  const formatMessage = (text) => {
    if (!text) return '';

    return text
      // Headers
      .replace(/^### (.*$)/gim, '<h3 class="message-h3">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="message-h2">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="message-h1">$1</h1>')
      
      // Code blocks
      .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="code-block"><code class="language-$1">$2</code></pre>')
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
      
      // Lists
      .replace(/^\• (.*$)/gim, '<li class="message-li">$1</li>')
      .replace(/(<li class="message-li">.*<\/li>)/g, '<ul class="message-ul">$1</ul>')
      .replace(/<\/ul>\s*<ul class="message-ul">/g, '')
      
      // Bold and emphasis
      .replace(/\*\*(.*?)\*\*/g, '<strong class="message-strong">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="message-em">$1</em>')
      
      // Line breaks
      .replace(/\n/g, '<br>')
      
      // Tables (basic support)
      .replace(/\|(.*)\|/g, '<div class="table-row">$1</div>')
      .replace(/(<div class="table-row">.*<\/div>)/g, '<div class="message-table">$1</div>');
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date().toISOString(),
      formatted: false
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post('/api/chat', {
        message: inputMessage,
        conversationHistory: messages.map(msg => ({
          role: msg.sender === 'user' ? 'user' : 'assistant',
          content: msg.text
        }))
      });

      const aiMessage = {
        id: Date.now() + 1,
        text: response.data.response,
        sender: 'ai',
        timestamp: response.data.timestamp,
        formatted: true,
        html: formatMessage(response.data.response)
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage = {
        id: Date.now() + 1,
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'ai',
        timestamp: new Date().toISOString(),
        isError: true,
        formatted: false
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  // Quick action buttons
  const quickActions = [
    { icon: <Zap size={16} />, text: 'Explain AI', query: 'Explain how artificial intelligence works in simple terms' },
    { icon: <Code size={16} />, text: 'Code Help', query: 'Write a Python function to calculate fibonacci sequence' },
    { icon: <Languages size={16} />, text: 'Translate', query: 'Translate "Hello, how are you?" to Spanish and French' },
    { icon: <FileText size={16} />, text: 'Summarize', query: 'Summarize the key points of climate change impacts' },
    { icon: <Lightbulb size={16} />, text: 'Brainstorm', query: 'Brainstorm creative names for a coffee shop' },
    { icon: <GraduationCap size={16} />, text: 'Study Help', query: 'Explain quantum physics basics for beginners' },
    { icon: <Edit3 size={16} />, text: 'Write Email', query: 'Help me write a professional email to my manager' },
    { icon: <Calendar size={16} />, text: 'Plan Project', query: 'Create a project timeline for website development' },
  ];

  const handleQuickAction = (query) => {
    setInputMessage(query);
  };

  return (
    <div className="app">
      <div className="chat-container">
        {/* Header */}
        <div className="chat-header">
          <div className="header-content">
            <div className="bot-avatar">
              <Bot size={24} />
            </div>
            <div className="header-text">
              <h1>Versatile AI Assistant</h1>
              <p>Expert in multiple domains with formatted responses</p>
            </div>
          </div>
          {messages.length > 0 && (
            <button onClick={clearChat} className="clear-btn">
              Clear Chat
            </button>
          )}
        </div>

        {/* Messages Container */}
        <div className="messages-container">
          {messages.length === 0 ? (
            <div className="empty-state">
              <div className="empty-avatar">
                <Bot size={48} />
              </div>
              <h2>Welcome to Your AI Assistant</h2>
              <p>I can help with various tasks including:</p>
              
              <div className="capabilities-grid">
                <div className="capability-item">
                  <Zap size={20} />
                  <span>Answer Questions</span>
                </div>
                <div className="capability-item">
                  <Code size={20} />
                  <span>Code Help</span>
                </div>
                <div className="capability-item">
                  <Languages size={20} />
                  <span>Translation</span>
                </div>
                <div className="capability-item">
                  <FileText size={20} />
                  <span>Summarization</span>
                </div>
                <div className="capability-item">
                  <Lightbulb size={20} />
                  <span>Brainstorming</span>
                </div>
                <div className="capability-item">
                  <GraduationCap size={20} />
                  <span>Study Help</span>
                </div>
                <div className="capability-item">
                  <Edit3 size={20} />
                  <span>Writing & Editing</span>
                </div>
                <div className="capability-item">
                  <Calendar size={20} />
                  <span>Planning</span>
                </div>
              </div>

              <div className="quick-actions">
                <p>Try one of these quick starters:</p>
                <div className="action-buttons">
                  {quickActions.map((action, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickAction(action.query)}
                      className="action-btn"
                    >
                      {action.icon}
                      {action.text}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.sender} ${message.isError ? 'error' : ''}`}
              >
                <div className="message-avatar">
                  {message.sender === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className="message-content">
                  <div className="message-text">
                    {message.formatted ? (
                      <div 
                        className="formatted-content"
                        dangerouslySetInnerHTML={{ __html: message.html }}
                      />
                    ) : (
                      message.text
                    )}
                  </div>
                  <div className="message-time">
                    {new Date(message.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
          
          {isLoading && (
            <div className="message ai">
              <div className="message-avatar">
                <Bot size={16} />
              </div>
              <div className="message-content">
                <div className="loading-dots">
                  <Loader2 className="spinner" size={16} />
                  <span>AI is crafting your response...</span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSendMessage} className="input-container">
          <div className="input-wrapper">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask me anything - explanations, code, translations, summaries..."
              disabled={isLoading}
              className="message-input"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="send-button"
            >
              <Send size={20} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default App;