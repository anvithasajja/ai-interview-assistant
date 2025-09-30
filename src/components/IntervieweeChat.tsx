import React, { useMemo, useRef, useState, useEffect } from 'react'
import { Button, Card, Input, message, Steps, Space, Form, Typography } from 'antd'
import { parseResume } from '../lib/resumeParser'
import { useAppDispatch, useAppSelector } from '../store'
import { createCandidate, finalizeCandidate, patchCandidate, upsertQA } from '../store/slices/candidatesSlice'
import { finishInterview, nextQuestion, resumeInterview, startInterview } from '../store/slices/sessionSlice'
import { ALLOC, generateSixQA, judgeAnswer, summarizeCandidate } from '../lib/ai'
import { secondsLeft, useTick } from '../hooks'
import TimerBadge from './TimerBadge'

const { Paragraph, Text } = Typography

export default function IntervieweeChat() {
  const dispatch = useAppDispatch()
  const session = useAppSelector(s => s.session)
  const list = useAppSelector(s => s.candidates.list)

  // ⬇️ Fallback: if there is no explicit activeCandidateId, use the last created candidate
  const explicitActive = useAppSelector(s => s.candidates.list.find(c => c.id === s.session.activeCandidateId))
  const fallbackActive = list.length ? list[list.length - 1] : undefined
  const active = explicitActive ?? fallbackActive

  const [missing, setMissing] = useState<{ name?: string; email?: string; phone?: string }>({})
  const [answer, setAnswer] = useState('')
  const [welcomeShown, setWelcomeShown] = useState(false)
  const [status, setStatus] = useState('No file processed yet.')
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const lastFileRef = useRef<File | null>(null)

  useTick(session.step === 'interview' && !session.paused)

  useEffect(() => {
    if (session.step !== 'finished' && (explicitActive || fallbackActive) && !welcomeShown) {
      setWelcomeShown(true)
    }
  }, [session.step, explicitActive, fallbackActive, welcomeShown])

  const handleResume = () => {
    setWelcomeShown(false)
    dispatch(resumeInterview({}))
  }
  const handleRestart = () => {
    window.localStorage.clear()
    window.location.reload()
  }

  async function runParse(file: File) {
    setStatus(`Parsing ${file.name} …`)
    message.loading({ content: `Parsing ${file.name}…`, key: 'parse', duration: 0 })
    try {
      const { fields } = await parseResume(file)

      // create candidate (most reducers push to list; our fallback makes it 'active' for UI)
      const action = createCandidate({
        name: fields.name ?? '',
        email: fields.email ?? '',
        phone: fields.phone ?? '',
        resumeMeta: { fileName: file.name, extracted: fields },
      })
      dispatch(action)

      const m: any = {}
      if (!fields.name) m.name = ''
      if (!fields.email) m.email = ''
      if (!fields.phone) m.phone = ''
      setMissing(m)

      setStatus('Resume parsed ✔︎')
      message.success({ content: 'Resume parsed!', key: 'parse', duration: 2 })
    } catch (err: any) {
      console.error('[parse error]', err)
      setStatus(err?.message || 'Failed to parse resume.')
      message.error({ content: err?.message || 'Failed to parse resume.', key: 'parse' })
    }
  }

  const handleFileChange: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    lastFileRef.current = file
    setStatus(`Selected: ${file.name}. Click “Process File”.`)
    e.currentTarget.value = '' // allow re-selecting same file
  }

  const skipParsing = () => {
    const action = createCandidate({
      name: '',
      email: '',
      phone: '',
      resumeMeta: { fileName: lastFileRef.current?.name || 'unknown', extracted: {} as any },
    })
    dispatch(action)
    setMissing({ name: '', email: '', phone: '' })
    setStatus('Created candidate without parsing. Fill the fields below.')
    message.info('Created candidate without parsing. Please fill missing fields.')
  }

  const canStart = !!active && Object.keys(missing).length === 0

  const beginInterview = () => {
    if (!active) return
    const qas = generateSixQA()
    qas.forEach(qa => dispatch(upsertQA({ candidateId: active.id, qa })))
    dispatch(startInterview({ candidateId: active.id }))
  }

  const idx = useAppSelector(s => s.session.currentIndex)
  const qa = active?.qas?.[idx]
  const secs =
    qa && session.currentQuestionStart
      ? secondsLeft(session.currentQuestionStart, qa.secondsAllocated ?? ALLOC[qa.difficulty])
      : 0

  const lastSecsRef = useRef<number>(secs)
  if (session.step === 'interview' && qa && session.currentQuestionStart) {
    if (secs === 0 && lastSecsRef.current !== 0) {
      submitAnswer(true).catch(() => {})
    }
    lastSecsRef.current = secs
  }

  async function submitAnswer(auto = false) {
    if (!active || !qa) return
    const ans = auto ? answer || '(no answer)' : answer
    const { score, rubric } = await judgeAnswer(qa.question, ans)

    const updated = {
      ...qa,
      answer: ans,
      score,
      rubric,
      autoSubmitted: auto,
      answeredAt: Date.now(),
      secondsUsed: qa.secondsAllocated - secs,
    }
    dispatch(upsertQA({ candidateId: active.id, qa: updated }))

    if (idx >= 5) {
      const total = active.qas.reduce(
        (s, q) => s + (q.id === qa.id ? updated.score! : q.score ?? 0),
        0
      )
      const summary = summarizeCandidate(
        active.name || 'Candidate',
        [...active.qas.filter(q => q.id !== qa.id), updated],
        active.email
      )
      dispatch(finalizeCandidate({ candidateId: active.id, totalScore: total, summary }))
      dispatch(finishInterview())
      message.success('Interview finished!')
    } else {
      dispatch(nextQuestion({}))
    }
    setAnswer('')
  }

  const stepItems = useMemo(
    () => (active?.qas ?? []).map((q, i) => ({ title: `Q${i + 1}`, description: q.difficulty })),
    [active?.qas]
  )

  return (
    <div style={{ padding: 12, display: 'grid', gap: 12 }}>
      {welcomeShown && (explicitActive || fallbackActive) && (
        <Card>
          <Paragraph><b>Welcome back!</b> You have an unfinished session.</Paragraph>
          <Space>
            <Button type="primary" onClick={handleResume}>Resume</Button>
            <Button danger onClick={handleRestart}>Start Over</Button>
          </Space>
        </Card>
      )}

      {/* Upload */}
      <Card title="1) Upload Resume (PDF/DOC/DOCX)">
        <input
          ref={fileInputRef}
          id="resumeInput"
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileChange}
        />
        <div style={{ marginTop: 8 }}>
          <Space wrap>
            <Button onClick={() => fileInputRef.current?.click()}>Choose File</Button>
            <Button
              type="primary"
              onClick={() =>
                lastFileRef.current ? runParse(lastFileRef.current) : message.info('Pick a file first')
              }
            >
              Process File
            </Button>
            <Button onClick={skipParsing}>Skip parsing — fill manually</Button>
          </Space>
        </div>

        <Paragraph style={{ marginTop: 8, color: '#555' }}>
          <i>Status:</i> {status}
        </Paragraph>

        {active && (
          <div style={{ marginTop: 12 }}>
            <Paragraph>
              <Text strong>Extracted:</Text>{' '}
              Name: {active.name || '—'} | Email: {active.email || '—'} | Phone: {active.phone || '—'}
            </Paragraph>

            {Object.keys(missing).length > 0 && (
              <Form
                layout="vertical"
                onFinish={(v) => {
                  const patch: any = {}
                  if (v.name) patch.name = v.name
                  if (v.email) patch.email = v.email
                  if (v.phone) patch.phone = v.phone
                  dispatch(patchCandidate({ candidateId: active.id, patch }))
                  setMissing({})
                  message.success('Details saved.')
                }}
              >
                {'name' in missing && (
                  <Form.Item label="Your Name" name="name" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                )}
                {'email' in missing && (
                  <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email' }]}>
                    <Input />
                  </Form.Item>
                )}
                {'phone' in missing && (
                  <Form.Item label="Phone" name="phone" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                )}
                <Button htmlType="submit" type="primary">Save Missing Fields</Button>
              </Form>
            )}
          </div>
        )}
      </Card>

      {/* Interview */}
      <Card title="2) Interview (Timed)">
        <Space style={{ marginBottom: 12 }}>
          <Button type="primary" disabled={!canStart || session.step !== 'collecting'} onClick={beginInterview}>
            Start Interview
          </Button>
          {session.step === 'interview' && qa && session.currentQuestionStart && <TimerBadge seconds={secs} />}
        </Space>

        {session.step === 'interview' && qa && (
          <div>
            <Paragraph>
              <b>Question {idx + 1} ({qa.difficulty}, {qa.secondsAllocated}s):</b> {qa.question}
            </Paragraph>
            <Input.TextArea
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer..."
            />
            <Space style={{ marginTop: 8 }}>
              <Button type="primary" onClick={() => submitAnswer(false)}>Submit</Button>
              <Button danger onClick={() => submitAnswer(true)}>Skip / Auto submit</Button>
            </Space>
            <Steps style={{ marginTop: 16 }} current={idx} items={stepItems}/>
          </div>
        )}

        {session.step === 'finished' && active && (
          <div>
            <Paragraph><b>All done!</b> Final score: {active.totalScore}</Paragraph>
            <Paragraph>{active.summary}</Paragraph>
          </div>
        )}
      </Card>
    </div>
  )
}
