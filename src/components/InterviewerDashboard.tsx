import { useMemo, useState } from 'react'
import { useAppSelector } from '../store'
import { Input, Table } from 'antd'
import type { Candidate } from '../types'
import CandidateDetail from './CandidateDetail'

export default function InterviewerDashboard(){
  const candidates = useAppSelector(s => s.candidates.list)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<Candidate>()
  const data = useMemo(()=>{
    const filtered = candidates.filter(c =>
      [c.name, c.email, c.phone].join(' ').toLowerCase().includes(q.toLowerCase())
    )
    return filtered.sort((a,b)=> (b.totalScore ?? -1) - (a.totalScore ?? -1))
  }, [candidates, q])

  return (
    <div style={{ padding:12 }}>
      <Input.Search placeholder="Search candidates..." value={q} onChange={e=>setQ(e.target.value)} />
      <Table
        style={{ marginTop:12 }}
        rowKey="id"
        dataSource={data}
        onRow={(rec)=>({ onClick:()=> setSel(rec) })}
        columns={[
          { title:'Name', dataIndex:'name' },
          { title:'Email', dataIndex:'email' },
          { title:'Phone', dataIndex:'phone' },
          { title:'Score', dataIndex:'totalScore', sorter: (a,b)=> (a.totalScore ?? 0)-(b.totalScore ?? 0) },
          { title:'Started', dataIndex:'startedAt', render:(t)=> new Date(t).toLocaleString() },
          { title:'Finished', dataIndex:'finishedAt', render:(t)=> t? new Date(t).toLocaleString() : '—' },
        ]}
      />
      <CandidateDetail open={!!sel} onClose={()=>setSel(undefined)} candidate={sel}/>
    </div>
  )
}
