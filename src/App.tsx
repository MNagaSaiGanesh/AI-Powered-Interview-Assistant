import React, { useState } from 'react';
import { Tabs } from 'antd';
import IntervieweeView from './components/IntervieweeView';
import InterviewerView from './components/InterviewerView';
import './App.css';

const { TabPane } = Tabs;

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('interviewee');

  return (
    <div className="app">
      <header className="app-header">
        <h1>Crisp</h1>
      </header>
      <main className="app-main">
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="Interviewee (Chat)" key="interviewee">
            <IntervieweeView />
          </TabPane>
          <TabPane tab="Interviewer (Dashboard)" key="interviewer">
            <InterviewerView />
          </TabPane>
        </Tabs>
      </main>
    </div>
  );
};

export default App;