import { HfInference } from '@huggingface/inference';

// Test the Hugging Face API with an API key from environment variables
// Using Vite's import.meta.env instead of Node.js process.env
const API_KEY = import.meta.env.VITE_HUGGINGFACE_API_KEY || '';

if (!API_KEY) {
  console.warn('VITE_HUGGINGFACE_API_KEY environment variable not set. API calls will fail.');
}

const hf = new HfInference(API_KEY);

async function testHuggingFace() {
  try {
    console.log('Testing Hugging Face API...');
    
    // Skip the API call if no API key is provided
    if (!API_KEY) {
      throw new Error('Hugging Face API key is not set. Please set the VITE_HUGGINGFACE_API_KEY environment variable.');
    }
    
    const response = await hf.textGeneration({
      model: 'mistralai/Mistral-7B-Instruct-v0.3',
      inputs: 'Explain what React is in one sentence.',
      parameters: {
        max_new_tokens: 100,
        temperature: 0.7,
      }
    });
    
    console.log('API Response:', response);
    console.log('Generated text:', response.generated_text);
    
    return response;
  } catch (error) {
    console.error('Error testing Hugging Face API:', error);
    throw error;
  }
}

export default testHuggingFace;