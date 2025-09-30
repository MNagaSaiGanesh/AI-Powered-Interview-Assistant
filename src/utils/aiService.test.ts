import hf from './openaiConfig';

// Mock the Hugging Face client
jest.mock('./openaiConfig', () => {
  return {
    default: {
      textGeneration: jest.fn()
    }
  };
});

describe('aiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be configured to use Hugging Face', async () => {
    // This test just verifies that the module can be imported without errors
    const aiService = await import('./aiService');
    expect(aiService).toBeDefined();
  });

  it('should use Mistral-7B-Instruct-v0.3 model', async () => {
    // This test verifies that the Hugging Face client is called with the correct model
    const aiService = await import('./aiService');
    
    (hf.textGeneration as jest.Mock).mockResolvedValue({
      generated_text: '[{"id":"1","text":"Test question","difficulty":"easy","timeLimit":20}]'
    });
    
    await aiService.generateQuestions();
    
    expect(hf.textGeneration).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'mistralai/Mistral-7B-Instruct-v0.3'
      })
    );
  });
});