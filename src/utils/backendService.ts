const API_BASE_URL = 'http://localhost:5000/api';

// Candidate API functions
export const getCandidates = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/candidates`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching candidates:', error);
    throw error;
  }
};

export const getCandidateById = async (id: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/candidates/${id}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching candidate ${id}:`, error);
    throw error;
  }
};

export const createCandidate = async (candidateData: any) => {
  try {
    const response = await fetch(`${API_BASE_URL}/candidates`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(candidateData),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error creating candidate:', error);
    throw error;
  }
};

export const updateCandidate = async (id: string, updates: any) => {
  try {
    const response = await fetch(`${API_BASE_URL}/candidates/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Error updating candidate ${id}:`, error);
    throw error;
  }
};

export const deleteCandidate = async (id: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/candidates/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Error deleting candidate ${id}:`, error);
    throw error;
  }
};

// Interview API functions
export const getInterviewByCandidateId = async (candidateId: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/interviews/${candidateId}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching interview for candidate ${candidateId}:`, error);
    throw error;
  }
};

export const setInterviewQuestions = async (candidateId: string, questions: any[]) => {
  try {
    const response = await fetch(`${API_BASE_URL}/interviews/questions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ candidateId, questions }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error setting interview questions:', error);
    throw error;
  }
};

export const updateInterviewQuestion = async (
  candidateId: string,
  questionIndex: number,
  updates: any
) => {
  try {
    const response = await fetch(`${API_BASE_URL}/interviews/question`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ candidateId, questionIndex, updates }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error updating interview question:', error);
    throw error;
  }
};

export const updateInterviewState = async (candidateId: string, updates: any) => {
  try {
    const response = await fetch(`${API_BASE_URL}/interviews/state`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ candidateId, updates }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error updating interview state:', error);
    throw error;
  }
};