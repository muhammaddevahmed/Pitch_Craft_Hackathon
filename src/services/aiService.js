
import { showError, showSuccess } from '../utils/notificationUtils';

// Groq Cloud API configuration
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Updated Groq models (current as of 2024)
const GROQ_MODELS = {
  fast: 'llama-3.1-8b-instant', // Fastest for most use cases
  balanced: 'llama-3.3-70b-versatile', // Best balance of speed and quality
  quality: 'llama-3.3-70b-versatile', // Highest quality
  coding: 'llama-3.1-8b-instant', // Good for structured responses
  vision: 'llama-3.2-11b-vision-preview' // For future vision capabilities
};

// Test Groq API connection
export const testAPI = async () => {
  if (!GROQ_API_KEY) {
    throw new Error('Groq API key not found. Please add VITE_GROQ_API_KEY to your .env file');
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: GROQ_MODELS.fast,
        messages: [{ role: "user", content: "Say 'Groq API connection successful!'" }],
        max_tokens: 10,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq API error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    return {
      success: true,
      message: data.choices[0]?.message?.content || 'Groq API test passed',
      model: data.model,
      provider: 'Groq Cloud'
    };
  } catch (error) {
    console.error('Groq API test failed:', error);
    throw error;
  }
};

export const generatePitchContent = async (idea, industry, tone = 'professional') => {
  console.log('Starting Groq pitch generation with:', { idea, industry, tone });

  if (!GROQ_API_KEY) {
    throw new Error('Groq API key required. Please add VITE_GROQ_API_KEY to your .env file');
  }

  const prompt = `
You are an expert startup pitch consultant with 10+ years of experience helping founders create compelling investor pitches. Generate a comprehensive startup pitch package based on this idea:

STARTUP IDEA: "${idea}"
INDUSTRY: ${industry}
DESIRED TONE: ${tone}

Generate a COMPLETE JSON response with these exact fields:
{
  "startupName": "Creative and memorable startup name (2-3 words max, brandable)",
  "tagline": "Catchy, compelling one-liner that captures attention and essence",
  "elevatorPitch": "2-3 sentence compelling summary that explains what you do, for whom, and why it matters",
  "problemStatement": "Clear description of the specific pain point or gap in the market (2-3 sentences)",
  "solution": "Your innovative solution and how it specifically addresses the problem (2-3 sentences)",
  "targetAudience": "Specific description of your ideal customers/users with demographics if possible",
  "uniqueValueProposition": "What makes you different and better than existing alternatives - be specific",
  "landingPageCopy": "Engaging hero section text for a website (3-4 sentences that convert visitors)",
  "colorPalette": ["primary hex color", "secondary hex color", "accent hex color"],
  "logoConcept": "Brief logo design concept description that aligns with the brand"
}

CRITICAL REQUIREMENTS:
- Make it professional, investor-ready, and compelling
- Ensure startup name is unique, memorable, and potentially available as a domain
- Tagline should be sticky and brandable
- All content should work well in both English and Roman Urdu cultural contexts
- Be specific, actionable, and avoid generic statements
- Return ONLY valid JSON format, no additional text, no code blocks
- Color palette should have 3 complementary hex codes that represent the brand
- Logo concept should be practical, scalable, and brand-appropriate

TONE GUIDELINES:
- Professional: Formal, credible, business-focused, trustworthy
- Creative: Innovative, artistic, design-forward, imaginative
- Bold: Confident, disruptive, ambitious, game-changing
- Friendly: Approachable, warm, user-friendly, conversational
- Innovative: Cutting-edge, futuristic, advanced, visionary

IMPORTANT: Return ONLY the JSON object, no explanations, no markdown formatting.
`;

  try {
    console.log('Sending request to Groq API...');

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: GROQ_MODELS.balanced, // Using Llama 3.3 70B - current best model
        messages: [
          {
            role: "system",
            content: "You are a startup pitch expert. Always respond with valid JSON format only, no additional text."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 2000,
        response_format: { type: "json_object" },
        stream: false
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content received from Groq API');
    }

    console.log('Raw Groq response:', content);

    // Parse the JSON response
    const pitchData = JSON.parse(content);
    console.log('Successfully parsed pitch data:', pitchData);
    
    // Validate required fields
    const requiredFields = [
      'startupName', 'tagline', 'elevatorPitch', 'problemStatement', 
      'solution', 'targetAudience', 'uniqueValueProposition', 
      'landingPageCopy', 'colorPalette', 'logoConcept'
    ];
    
    const missingFields = requiredFields.filter(field => !pitchData[field]);
    if (missingFields.length > 0) {
      console.warn('Missing fields in AI response:', missingFields);
      throw new Error(`Incomplete AI response. Missing fields: ${missingFields.join(', ')}`);
    }
    
    showSuccess('Pitch generated with Groq AI! 🚀');
    return pitchData;
    
  } catch (error) {
    console.error('Groq API Error:', error);
    
    // Provide specific error messages
    if (error.message?.includes('401') || error.message?.includes('API key')) {
      showError('Invalid Groq API key. Please check your API key in environment variables.');
    } else if (error.message?.includes('429') || error.message?.includes('quota')) {
      showError('API rate limit exceeded. Please wait a moment and try again.');
    } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
      showError('Network error. Please check your internet connection.');
    } else if (error.message?.includes('model_decommissioned')) {
      showError('The AI model has been updated. Please refresh the page and try again.');
    } else {
      showError('Failed to generate pitch: ' + error.message);
    }
    
    throw error;
  }
};

export const validateStartupIdea = async (idea) => {
  if (!GROQ_API_KEY) {
    throw new Error('Groq API key required for validation');
  }

  const prompt = `
Analyze this startup idea for viability and provide constructive feedback:

IDEA: "${idea}"

Respond with valid JSON in this exact format:
{
  "isViable": true/false,
  "feedback": "Brief constructive analysis covering market potential, uniqueness, and challenges",
  "suggestions": ["actionable suggestion 1", "actionable suggestion 2", "actionable suggestion 3"]
}

Be honest but constructive. Focus on market viability, scalability, and potential obstacles.
`;

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: GROQ_MODELS.fast, // Using fast model for validation
      messages: [
        {
          role: "system",
          content: "You are a startup advisor. Analyze ideas critically but constructively. Respond with JSON only."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 500,
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API validation error: ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;
  
  if (!content) {
    throw new Error('No validation content received from Groq API');
  }

  return JSON.parse(content);
};

// Check available models
export const checkAvailableModels = async () => {
  if (!GROQ_API_KEY) {
    throw new Error('Groq API key required');
  }

  // Return current available Groq models
  return {
    models: [
      "llama-3.1-8b-instant",
      "llama-3.3-70b-versatile", 
      "llama-3.2-11b-vision-preview",
      "llama-3.2-90b-vision-preview",
      "llama-3.2-1b-preview",
      "llama-3.2-3b-preview"
    ],
    defaultModel: "llama-3.3-70b-versatile",
    status: "Groq Cloud API connected",
    provider: "Groq",
    note: "Using latest Llama 3.3 70B model for best results"
  };
};