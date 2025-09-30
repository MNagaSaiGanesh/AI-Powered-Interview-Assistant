import { HfInference } from '@huggingface/inference';

// Initialize Hugging Face Inference client
// In a real application, you would use environment variables for the API key
// For demo purposes, we're using a placeholder
const hf = new HfInference(import.meta.env.VITE_HUGGINGFACE_API_KEY || 'your-huggingface-api-key-here');

export default hf;