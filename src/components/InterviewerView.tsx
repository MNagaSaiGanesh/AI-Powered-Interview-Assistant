import React, { useState } from 'react';
import { Table, Card, Typography, Button, Modal, List, Descriptions, Tag, Space, Input } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import type { RootState } from '../types';
import type { ColumnsType } from 'antd/es/table';

const { Text } = Typography;
const { Search } = Input;

interface CandidateData {
  key: string;
  id: string;
  name: string;
  email: string;
  phone: string;
  score: number;
  status: string;
  summary?: string;
}

const InterviewerView: React.FC = () => {
  const { candidates, questions } = useSelector((state: RootState) => state.interview);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');

  const candidateList = Object.values(candidates);

  // Filter candidates based on search text
  const filteredCandidates = candidateList.filter(candidate => 
    candidate.name.toLowerCase().includes(searchText.toLowerCase()) ||
    candidate.email.toLowerCase().includes(searchText.toLowerCase()) ||
    candidate.phone.includes(searchText)
  );

  // Prepare data for table
  const tableData: CandidateData[] = filteredCandidates.map(candidate => {
    // Calculate average score for completed interviews
    let score = 0;
    let summary = '';
    
    if (candidate.status === 'completed' && questions[candidate.id]) {
      const candidateQuestions = questions[candidate.id];
      const answeredQuestions = candidateQuestions.filter(q => q.aiScore !== undefined);
      
      if (answeredQuestions.length > 0) {
        const totalScore = answeredQuestions.reduce((sum, q) => sum + (q.aiScore || 0), 0);
        score = Math.round(totalScore / answeredQuestions.length);
      }
      
      summary = candidate.summary || '';
    }

    return {
      key: candidate.id,
      id: candidate.id,
      name: candidate.name,
      email: candidate.email,
      phone: candidate.phone,
      score: score,
      status: candidate.status,
      summary: summary
    };
  });

  // Sort by score (highest first), then by status
  const sortedData = [...tableData].sort((a, b) => {
    // Completed interviews first
    if (a.status === 'completed' && b.status !== 'completed') return -1;
    if (b.status === 'completed' && a.status !== 'completed') return 1;
    
    // Then by score
    return b.score - a.score;
  });

  const columns: ColumnsType<CandidateData> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={
          status === 'completed' ? 'green' : 
          status === 'in-progress' ? 'orange' : 'blue'
        }>
          {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
        </Tag>
      ),
      filters: [
        { text: 'Pending', value: 'pending' },
        { text: 'In Progress', value: 'in-progress' },
        { text: 'Completed', value: 'completed' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Score',
      dataIndex: 'score',
      key: 'score',
      sorter: (a, b) => a.score - b.score,
      render: (score: number, record) => 
        record.status === 'completed' ? (
          <Text strong>{score}/100</Text>
        ) : (
          <Text>-</Text>
        )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button 
          type="link" 
          onClick={() => setSelectedCandidateId(record.id)}
          disabled={record.status === 'pending'}
        >
          View Details
        </Button>
      ),
    },
  ];

  const selectedCandidate = selectedCandidateId ? candidates[selectedCandidateId] : null;
  const selectedCandidateQuestions = selectedCandidateId ? questions[selectedCandidateId] || [] : [];

  return (
    <div className="interviewer-view">
      <Card title="Candidate Dashboard" style={{ marginBottom: '1rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <Search
            placeholder="Search candidates by name, email, or phone"
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            onSearch={setSearchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>
        
        <Table 
          columns={columns} 
          dataSource={sortedData} 
          pagination={{ pageSize: 10 }}
          scroll={{ x: 800 }}
        />
      </Card>

      {selectedCandidate && (
        <Modal
          title={`Interview Details: ${selectedCandidate.name}`}
          visible={!!selectedCandidateId}
          onCancel={() => setSelectedCandidateId(null)}
          footer={null}
          width={800}
        >
          <Descriptions title="Candidate Information" column={1} style={{ marginBottom: '1rem' }}>
            <Descriptions.Item label="Name">{selectedCandidate.name}</Descriptions.Item>
            <Descriptions.Item label="Email">{selectedCandidate.email}</Descriptions.Item>
            <Descriptions.Item label="Phone">{selectedCandidate.phone}</Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color={
                selectedCandidate.status === 'completed' ? 'green' : 
                selectedCandidate.status === 'in-progress' ? 'orange' : 'blue'
              }>
                {selectedCandidate.status.charAt(0).toUpperCase() + selectedCandidate.status.slice(1).replace('-', ' ')}
              </Tag>
            </Descriptions.Item>
          </Descriptions>

          {selectedCandidate.status === 'completed' && (
            <Card title="AI Summary" style={{ marginBottom: '1rem' }}>
              <Text>{selectedCandidate.summary || 'No summary available.'}</Text>
            </Card>
          )}

          <Card title="Interview Questions">
            <List
              itemLayout="vertical"
              dataSource={selectedCandidateQuestions}
              renderItem={(question, index) => (
                <List.Item>
                  <div>
                    <Space>
                      <Text strong>Q{index + 1}:</Text>
                      <Tag color={
                        question.difficulty === 'easy' ? 'green' : 
                        question.difficulty === 'medium' ? 'orange' : 'red'
                      }>
                        {question.difficulty}
                      </Tag>
                    </Space>
                    <div style={{ margin: '0.5rem 0' }}>
                      <Text>{question.text}</Text>
                    </div>
                    
                    {question.candidateAnswer && (
                      <div style={{ margin: '0.5rem 0' }}>
                        <Text strong>Answer:</Text>
                        <div style={{ backgroundColor: '#f5f5f5', padding: '0.5rem', borderRadius: '4px', margin: '0.5rem 0' }}>
                          <Text>{question.candidateAnswer}</Text>
                        </div>
                      </div>
                    )}
                    
                    {question.aiScore !== undefined && (
                      <div>
                        <Space>
                          <Text strong>AI Score:</Text>
                          <Text>{question.aiScore}/100</Text>
                        </Space>
                        <div style={{ margin: '0.5rem 0' }}>
                          <Text strong>Feedback:</Text>
                          <div style={{ backgroundColor: '#f0f8ff', padding: '0.5rem', borderRadius: '4px', margin: '0.5rem 0' }}>
                            <Text>{question.aiFeedback}</Text>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Modal>
      )}
    </div>
  );
};

export default InterviewerView;