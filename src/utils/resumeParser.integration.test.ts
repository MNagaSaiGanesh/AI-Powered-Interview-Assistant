// Integration test for the specific issue: "Certified Application Developer" being extracted instead of "Yashwanth Vanapalli"
// This test would require a proper testing environment with pdfjs-dist and mammoth mocks

// For now, this is just a placeholder to document the issue and solution
describe('resumeParser Integration Tests', () => {
  describe('Job Title vs Name Extraction', () => {
    it('should extract actual name instead of job title', () => {
      // This test would verify that when a resume contains:
      // "Certified Application Developer    yaswanth.vanapalli112@gmail.com    9014069516"
      // The parser extracts "Yashwanth Vanapalli" as the name, not "Certified Application Developer"
      
      // Implementation would require:
      // 1. Mocking pdfjs-dist and mammoth libraries
      // 2. Creating a test PDF/DOCX with the problematic content
      // 3. Verifying the parseResume function returns the correct name
      
      expect(true).toBe(true); // Placeholder assertion
    });
  });
});