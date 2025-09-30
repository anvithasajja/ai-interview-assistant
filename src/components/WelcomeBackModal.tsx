import { Modal, Button } from 'antd'

export default function WelcomeBackModal(
  { open, onResume, onRestart }:
  { open: boolean; onResume: ()=>void; onRestart: ()=>void }
){
  return (
    <Modal open={open} footer={null} closable={false} centered>
      <h2>Welcome back!</h2>
      <p>You have an unfinished interview session. Would you like to resume?</p>
      <div style={{ display:'flex', gap:8, marginTop:16 }}>
        <Button type="primary" onClick={onResume}>Resume</Button>
        <Button onClick={onRestart}>Start Over</Button>
      </div>
    </Modal>
  )
}
