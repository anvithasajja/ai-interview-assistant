import { Tabs, ConfigProvider } from 'antd'
import IntervieweeChat from './components/IntervieweeChat'
import InterviewerDashboard from './components/InterviewerDashboard'
import DevErrorBoundary from './DevErrorBoundary'
import './styles.css'

export default function App(){
  return (
    <ConfigProvider>
      <DevErrorBoundary>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: 12 }}>
          <h1>AI-Powered Interview Assistant</h1>
          <Tabs
            defaultActiveKey="1"
            items={[
              { key:'1', label:'Interviewee (Chat)', children:<IntervieweeChat/> },
              { key:'2', label:'Interviewer (Dashboard)', children:<InterviewerDashboard/> }
            ]}
          />
        </div>
      </DevErrorBoundary>
    </ConfigProvider>
  )
}
