import * as pdfjsLib from 'pdfjs-dist';
import * as mammoth from 'mammoth';

// Set the worker for PDF.js
(pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/5.4.149/pdf.worker.min.mjs';

import type { ParsedResumeData } from './resumeParser.types';

export type { ParsedResumeData } from './resumeParser.types';

// Helper function to check if a string is a job title
const isJobTitle = (text: string): boolean => {
  const jobTitleKeywords = [
    'developer', 'engineer', 'manager', 'director', 'specialist', 'consultant',
    'analyst', 'associate', 'coordinator', 'supervisor', 'lead', 'senior',
    'junior', 'intern', 'trainee', 'executive', 'officer', 'representative',
    'administrator', 'advisor', 'agent', 'architect', 'assistant', 'auditor',
    'broker', 'cashier', 'clerk', 'designer', 'examiner', 'expert', 'facilitator',
    'instructor', 'liaison', 'mechanic', 'operator', 'planner', 'practitioner',
    'producer', 'recruiter', 'registrar', 'reviewer', 'salesperson', 'scheduler',
    'scientist', 'strategist', 'technician', 'therapist', 'trainer', 'writer',
    'certified', 'licensed', 'professional', 'senior', 'virtual', 'internship', 'intern'
  ];
  
  // Also check for common job title patterns
  const jobTitlePatterns = [
    /\b\w+\s+(?:internship|intern|internship program)\b/i,
    /\b(?:virtual|remote)\s+\w+\b/i,
    /\b\w+\s+(?:program|project|role)\b/i
  ];
  
  const lowerText = text.toLowerCase();
  
  // Check if any keyword is in the text
  const hasKeyword = jobTitleKeywords.some(title => lowerText.includes(title));
  
  // Check if any pattern matches the text
  const hasPattern = jobTitlePatterns.some(pattern => pattern.test(text));
  
  return hasKeyword || hasPattern;
};

// Helper function to extract the contact section of a resume
const extractContactSection = (textContent: string): string => {
  // Look for sections that contain contact information
  const lines = textContent.split('\n');
  const contactLines: string[] = [];
  let inContactSection = false;
  
  for (let i = 0; i < Math.min(lines.length, 20); i++) { // Check first 20 lines
    const line = lines[i].trim();
    
    // If we find contact-related keywords, start collecting
    if (/\b(contact|name|email|phone|mobile|cell|address)\b/i.test(line) ||
        /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(line) ||
        /\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/.test(line)) {
      inContactSection = true;
    }
    
    if (inContactSection) {
      contactLines.push(line);
      
      // Stop if we've gone too far past contact info
      if (contactLines.length > 8) break;
    }
    
    // Stop if we hit a clear section break
    if (/\b(objective|summary|experience|education|skills|projects)\b/i.test(line) && contactLines.length > 0) {
      break;
    }
  }
  
  return contactLines.join('\n');
};

export const parseResume = async (file: File): Promise<ParsedResumeData> => {
  try {
    let textContent = '';
    
    if (file.type === 'application/pdf') {
      // Parse PDF file
      textContent = await parsePDF(file);
    } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      // Parse DOCX file
      textContent = await parseDOCX(file);
    } else {
      throw new Error('Unsupported file type');
    }
    
    // Extract information using improved regex patterns
    // More comprehensive name pattern that handles various name formats
    // First, look for names near contact information
    const contactSection = extractContactSection(textContent);
    
    const namePatterns = [
      // Pattern for names with titles near contact info
      new RegExp('(?:Mr\\.|Mrs\\.|Ms\\.|Dr\\.|Prof\\.)\\s+([A-Z][a-z]+(?:\\s+[A-Z][a-z]+)+)', 'g'),
      // Pattern for names near contact info
      new RegExp('(?:Name\\s*:|Contact\\s*:|Candidate\\s*:)?\\s*([A-Z][a-z]+(?:\\s+[A-Z][a-z]+)+)', 'gi'),
      // Pattern for names right before email addresses (common in resumes)
      new RegExp('([A-Z][a-z]+(?:\\s+[A-Z][a-z]+)+)(?=\\s*\\S+@\\S+\\.\\S+)', 'g'),
      // Pattern for names at the very beginning of the document
      /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/m,
      // Pattern for names with titles
      /(?:Mr\.|Mrs\.|Ms\.|Dr\.|Prof\.)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/,
      // Pattern for names with common prefixes
      /(?:Name\s*:|Contact\s*:|Candidate\s*:)?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
      // More general pattern for names (but avoid common job titles)
      /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/g
    ];
    
    const emailPattern = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/;
    // More comprehensive phone pattern that handles various formats
    const phonePattern = /(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\d{3}[\s.-]\d{3}[\s.-]\d{4}|\(\d{3}\)\s*\d{3}[\s.-]\d{4}/;
    
    // Try to extract name using multiple patterns
    let name: string | undefined;
    
    // First, try to find names in the contact section specifically
    for (const pattern of namePatterns) {
      const match = contactSection.match(pattern);
      if (match && match[1]) {
        const potentialName = match[1].trim();
        // Validate that the extracted name looks reasonable
        if (potentialName && 
            potentialName.split(' ').length <= 4 && 
            potentialName.length > 2 &&
            !isJobTitle(potentialName) &&
            !potentialName.toLowerCase().includes('resume') &&
            !potentialName.toLowerCase().includes('cv') &&
            !potentialName.toLowerCase().includes('curriculum') &&
            !potentialName.toLowerCase().includes('vitae') &&
            !potentialName.toLowerCase().includes('profile') &&
            !potentialName.toLowerCase().includes('contact') &&
            !potentialName.toLowerCase().includes('information') &&
            !potentialName.toLowerCase().includes('details') &&
            !potentialName.toLowerCase().includes('page') &&
            !potentialName.toLowerCase().includes('number') &&
            !potentialName.toLowerCase().includes('email') &&
            !potentialName.toLowerCase().includes('phone') &&
            !potentialName.toLowerCase().includes('address') &&
            !potentialName.toLowerCase().includes('linkedin') &&
            !potentialName.toLowerCase().includes('github') &&
            !potentialName.toLowerCase().includes('portfolio') &&
            !potentialName.toLowerCase().includes('website') &&
            !potentialName.toLowerCase().includes('objective') &&
            !potentialName.toLowerCase().includes('summary') &&
            !potentialName.toLowerCase().includes('experience') &&
            !potentialName.toLowerCase().includes('education') &&
            !potentialName.toLowerCase().includes('skills') &&
            !potentialName.toLowerCase().includes('projects') &&
            !potentialName.toLowerCase().includes('work') &&
            !potentialName.toLowerCase().includes('employment') &&
            !potentialName.toLowerCase().includes('qualification') &&
            !potentialName.toLowerCase().includes('certification') &&
            !potentialName.toLowerCase().includes('award') &&
            !potentialName.toLowerCase().includes('publication') &&
            !potentialName.toLowerCase().includes('reference') &&
            !potentialName.toLowerCase().includes('availability') &&
            !potentialName.toLowerCase().includes('salary') &&
            !potentialName.toLowerCase().includes('expected') &&
            !potentialName.toLowerCase().includes('current') &&
            !potentialName.toLowerCase().includes('position') &&
            !potentialName.toLowerCase().includes('title') &&
            !potentialName.toLowerCase().includes('company') &&
            !potentialName.toLowerCase().includes('organization') &&
            !potentialName.toLowerCase().includes('university') &&
            !potentialName.toLowerCase().includes('college') &&
            !potentialName.toLowerCase().includes('school') &&
            !potentialName.toLowerCase().includes('degree') &&
            !potentialName.toLowerCase().includes('major') &&
            !potentialName.toLowerCase().includes('gpa') &&
            !potentialName.toLowerCase().includes('grade') &&
            !potentialName.toLowerCase().includes('result') &&
            !potentialName.toLowerCase().includes('mark') &&
            !potentialName.toLowerCase().includes('score') &&
            !potentialName.toLowerCase().includes('date') &&
            !potentialName.toLowerCase().includes('january') &&
            !potentialName.toLowerCase().includes('february') &&
            !potentialName.toLowerCase().includes('march') &&
            !potentialName.toLowerCase().includes('april') &&
            !potentialName.toLowerCase().includes('may') &&
            !potentialName.toLowerCase().includes('june') &&
            !potentialName.toLowerCase().includes('july') &&
            !potentialName.toLowerCase().includes('august') &&
            !potentialName.toLowerCase().includes('september') &&
            !potentialName.toLowerCase().includes('october') &&
            !potentialName.toLowerCase().includes('november') &&
            !potentialName.toLowerCase().includes('december')) {
          name = potentialName;
          break;
        }
      }
    }
    
    // If we didn't find a name in the contact section, try the whole document
    if (!name) {
      for (const pattern of namePatterns) {
        const match = textContent.match(pattern);
        if (match && match[1]) {
          const potentialName = match[1].trim();
          // Validate that the extracted name looks reasonable
          if (potentialName && 
              potentialName.split(' ').length <= 4 && 
              potentialName.length > 2 &&
              !isJobTitle(potentialName) &&
              !potentialName.toLowerCase().includes('resume') &&
              !potentialName.toLowerCase().includes('cv') &&
              !potentialName.toLowerCase().includes('curriculum') &&
              !potentialName.toLowerCase().includes('vitae') &&
              !potentialName.toLowerCase().includes('profile') &&
              !potentialName.toLowerCase().includes('contact') &&
              !potentialName.toLowerCase().includes('information') &&
              !potentialName.toLowerCase().includes('details') &&
              !potentialName.toLowerCase().includes('page') &&
              !potentialName.toLowerCase().includes('number') &&
              !potentialName.toLowerCase().includes('email') &&
              !potentialName.toLowerCase().includes('phone') &&
              !potentialName.toLowerCase().includes('address') &&
              !potentialName.toLowerCase().includes('linkedin') &&
              !potentialName.toLowerCase().includes('github') &&
              !potentialName.toLowerCase().includes('portfolio') &&
              !potentialName.toLowerCase().includes('website') &&
              !potentialName.toLowerCase().includes('objective') &&
              !potentialName.toLowerCase().includes('summary') &&
              !potentialName.toLowerCase().includes('experience') &&
              !potentialName.toLowerCase().includes('education') &&
              !potentialName.toLowerCase().includes('skills') &&
              !potentialName.toLowerCase().includes('projects') &&
              !potentialName.toLowerCase().includes('work') &&
              !potentialName.toLowerCase().includes('employment') &&
              !potentialName.toLowerCase().includes('qualification') &&
              !potentialName.toLowerCase().includes('certification') &&
              !potentialName.toLowerCase().includes('award') &&
              !potentialName.toLowerCase().includes('publication') &&
              !potentialName.toLowerCase().includes('reference') &&
              !potentialName.toLowerCase().includes('availability') &&
              !potentialName.toLowerCase().includes('salary') &&
              !potentialName.toLowerCase().includes('expected') &&
              !potentialName.toLowerCase().includes('current') &&
              !potentialName.toLowerCase().includes('position') &&
              !potentialName.toLowerCase().includes('title') &&
              !potentialName.toLowerCase().includes('company') &&
              !potentialName.toLowerCase().includes('organization') &&
              !potentialName.toLowerCase().includes('university') &&
              !potentialName.toLowerCase().includes('college') &&
              !potentialName.toLowerCase().includes('school') &&
              !potentialName.toLowerCase().includes('degree') &&
              !potentialName.toLowerCase().includes('major') &&
              !potentialName.toLowerCase().includes('gpa') &&
              !potentialName.toLowerCase().includes('grade') &&
              !potentialName.toLowerCase().includes('result') &&
              !potentialName.toLowerCase().includes('mark') &&
              !potentialName.toLowerCase().includes('score') &&
              !potentialName.toLowerCase().includes('date') &&
              !potentialName.toLowerCase().includes('january') &&
              !potentialName.toLowerCase().includes('february') &&
              !potentialName.toLowerCase().includes('march') &&
              !potentialName.toLowerCase().includes('april') &&
              !potentialName.toLowerCase().includes('may') &&
              !potentialName.toLowerCase().includes('june') &&
              !potentialName.toLowerCase().includes('july') &&
              !potentialName.toLowerCase().includes('august') &&
              !potentialName.toLowerCase().includes('september') &&
              !potentialName.toLowerCase().includes('october') &&
              !potentialName.toLowerCase().includes('november') &&
              !potentialName.toLowerCase().includes('december')) {
            name = potentialName;
            break;
          }
        }
      }
    }
    
    // Fallback: try to extract name from filename if document parsing fails
    if (!name) {
      const filename = file.name.replace(/\.[^/.]+$/, ""); // Remove extension
      // Simple heuristic: if filename contains spaces and no numbers, it might be a name
      if (filename.includes(' ') && !/\d/.test(filename)) {
        const cleanFilename = filename
          .replace(/[_-]/g, ' ') // Replace underscores and hyphens with spaces
          .replace(/\b(cv|resume)\b/gi, '') // Remove common words
          .trim();
        
        if (cleanFilename && cleanFilename.length > 2 && cleanFilename.split(' ').length <= 4) {
          name = cleanFilename;
        }
      }
    }
    
    const emailMatch = textContent.match(emailPattern);
    const phoneMatch = textContent.match(phonePattern);
    
    return {
      name: name,
      email: emailMatch ? emailMatch[0] : undefined,
      phone: phoneMatch ? phoneMatch[0] : undefined
    };
  } catch (error) {
    console.error('Error parsing resume:', error);
    throw new Error('Failed to parse resume');
  }
};

const parsePDF = async (file: File): Promise<string> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    let textContent = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContentItems = await page.getTextContent();
      const pageText = textContentItems.items.map((item: any) => item.str).join(' ');
      textContent += pageText + '\n';
    }
    
    return textContent;
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to parse PDF file');
  }
};

const parseDOCX = async (file: File): Promise<string> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (error) {
    console.error('Error parsing DOCX:', error);
    throw new Error('Failed to parse DOCX file');
  }
};