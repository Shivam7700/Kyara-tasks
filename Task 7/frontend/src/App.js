import React from 'react';
import { Layout } from 'antd';
import TemplateList from './components/TemplateList';
import './App.css';

const { Header, Content } = Layout;

function App() {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header>
        <h1 style={{ color: 'white' }}>Predictive Maintenance - Template Management</h1>
      </Header>
      <Content style={{ padding: '24px', background: '#fff' }}>
        <TemplateList />
      </Content>
    </Layout>
  );
}

export default App;