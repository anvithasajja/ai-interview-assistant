import { Drawer, Descriptions, List } from 'antd'
import type { Candidate } from '../types'

export default function CandidateDetail(
  { open, onClose, candidate }:
  { open:boolean; onClose:()=>void; candidate?: Candidate }
){
  return (
    <Drawer open={open} onClose={onClose} width={560} title="Candidate Details">
      {candidate && (
        <>
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Name">{candidate.name}</Descriptions.Item>
            <Descriptions.Item label="Email">{candidate.email}</Descriptions.Item>
            <Descriptions.Item label="Phone">{candidate.phone}</Descriptions.Item>
            <Descriptions.Item label="Score">{candidate.totalScore ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Summary">{candidate.summary ?? '—'}</Descriptions.Item>
          </Descriptions>
          <h3 style={{ marginTop:16 }}>Q/A with Scores</h3>
          <List
            size="small"
            dataSource={candidate.qas}
            renderItem={(qa, idx)=>(
              <List.Item>
                <div>
                  <b>Q{idx+1} ({qa.difficulty}):</b> {qa.question}
                  <div><b>Answer:</b> {qa.answer ?? '(none)'}</div>
                  <div><b>Score:</b> {qa.score ?? '—'} <i>{qa.rubric ?? ''}</i></div>
                  {qa.autoSubmitted && <div style={{color:'#fa541c'}}>Auto-submitted on timeout</div>}
                </div>
              </List.Item>
            )}
          />
        </>
      )}
    </Drawer>
  )
}
