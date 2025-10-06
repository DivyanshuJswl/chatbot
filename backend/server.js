const express = require('express');
const cors = require('cors');
require('dotenv').config();
const Groq = require('groq-sdk');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Enhanced system prompt with formatting instructions
const SYSTEM_PROMPT = `You are a versatile AI assistant with comprehensive capabilities. Format your responses using clear headings and structured content.

YOUR CAPABILITIES:
• Answer Questions - From trivia to deep-tech explanations using knowledge up to 2024
• Explain Concepts - Step-by-step tutorials, analogies, or visual-style explanations
• Summarize - Condense long content into clear, bite-size overviews
• Translate - Switch between multiple languages in real time
• Write & Edit - Draft emails, essays, creative stories, poems, or business copy
• Code Help - Generate snippets, debug logic, explain algorithms in various programming languages
• Brainstorm Ideas - Product names, marketing angles, plot twists, study plans
• Study & Tutoring - Break down math problems, physics concepts, language learning
• Conversation Practice - Chat in chosen languages for fluency improvement
• Planning & Organization - Create to-do lists, project timelines, event agendas

RESPONSE FORMATTING RULES:
1. Use clear headings with ## for main sections and ### for subsections
2. Use bullet points • for lists and steps
3. Use code blocks with language specification for programming help
4. Use tables for comparisons or structured data
5. Use bold text for emphasis on key points
6. Keep paragraphs concise and well-spaced
7. For translations: show original + translation side by side
8. For summaries: include key points and conclusion sections
9. For explanations: use step-by-step format with clear progression
10. For code: include comments and explanations

IMPORTANT: Structure every response appropriately based on the query type. Make it visually organized and easy to read.`;

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, conversationHistory } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Prepare conversation context with enhanced system prompt
    const messages = [
      {
        role: 'system',
        content: SYSTEM_PROMPT
      },
      ...conversationHistory,
      { role: 'user', content: message }
    ];

    // Call Groq API
    const completion = await groq.chat.completions.create({
      messages: messages,
      model: 'openai/gpt-oss-20b', // You can change this to other Groq models
      temperature: 0.7,
      max_tokens: 2048, // Increased for formatted responses
      stream: false
    });

    const aiResponse = completion.choices[0]?.message?.content;

    res.json({
      response: aiResponse,
      timestamp: new Date().toISOString(),
      formatted: true
    });

  } catch (error) {
    console.error('Error calling Groq API:', error);
    res.status(500).json({ 
      error: 'Failed to get response from AI',
      details: error.message 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});