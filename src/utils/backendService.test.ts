// Mock the fetch API
window.fetch = jest.fn() as jest.Mock;

import {
  getCandidates,
  createCandidate,
  updateCandidate,
  deleteCandidate
} from './backendService';

describe('Backend Service', () => {
  beforeEach(() => {
    (window.fetch as jest.Mock).mockClear();
  });

  it('should fetch candidates', async () => {
    const mockCandidates = [
      { id: '1', name: 'John Doe', email: 'john@example.com' }
    ];
    
    (window.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValueOnce(mockCandidates)
    });

    const candidates = await getCandidates();
    
    expect(window.fetch).toHaveBeenCalledWith('http://localhost:5000/api/candidates');
    expect(candidates).toEqual(mockCandidates);
  });

  it('should create a candidate', async () => {
    const newCandidate = { name: 'Jane Doe', email: 'jane@example.com' };
    const createdCandidate = { id: '2', ...newCandidate };
    
    (window.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValueOnce(createdCandidate)
    });

    const result = await createCandidate(newCandidate);
    
    expect(window.fetch).toHaveBeenCalledWith('http://localhost:5000/api/candidates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCandidate)
    });
    expect(result).toEqual(createdCandidate);
  });
  
  it('should update a candidate', async () => {
    const candidateId = '1';
    const updates = { name: 'John Smith' };
    const updatedCandidate = { id: candidateId, ...updates };
    
    (window.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValueOnce(updatedCandidate)
    });
    
    const result = await updateCandidate(candidateId, updates);
    
    expect(window.fetch).toHaveBeenCalledWith(`http://localhost:5000/api/candidates/${candidateId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    expect(result).toEqual(updatedCandidate);
  });
  
  it('should delete a candidate', async () => {
    const candidateId = '1';
    const deleteResponse = { message: 'Candidate deleted' };
    
    (window.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValueOnce(deleteResponse)
    });
    
    const result = await deleteCandidate(candidateId);
    
    expect(window.fetch).toHaveBeenCalledWith(`http://localhost:5000/api/candidates/${candidateId}`, {
      method: 'DELETE'
    });
    expect(result).toEqual(deleteResponse);
  });
});