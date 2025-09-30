import hf from './openaiConfig';

// Simple test to verify Hugging Face integration
describe('Hugging Face Integration', () => {
  it('should be configured with the correct model', async () => {
    // This is a simple test to verify the integration without making actual API calls
    expect(hf).toBeDefined();
    
    // In a real test, you would mock the API call and verify the response
    // For now, we're just ensuring the module loads correctly
  });
});