import type { Difficulty, QA } from '../types'
import { nanoid } from '@reduxjs/toolkit'

const POOL: Record<Difficulty, string[]> = {
  easy: [
    'What is the difference between let, const, and var in JavaScript?',
    'Explain how React state and props differ.',
    'What is REST and why is it used?'
  ],
  medium: [
    'How does React reconciliation work and what triggers re-renders?',
    'Explain event loop and microtasks vs macrotasks in Node.js.',
    'Design a simple auth flow (login/refresh) for a React/Node app.'
  ],
  hard: [
    'Given heavy list re-rendering, outline techniques to optimize React performance.',
    'How would you scale a Node.js API handling burst traffic? Consider clustering, queues, and caching.',
    'Explain how you would design and secure a file upload service (limits, validation, storage, scanning).'
  ]
}

export const ALLOC: Record<Difficulty, number> = { easy:20, medium:60, hard:120 }

export function generateSixQA(): QA[] {
  const pick = (arr: string[], n:number) =>
    arr.sort(()=>0.5-Math.random()).slice(0,n)
  const questions = [
    ...pick(POOL.easy, 2).map(q => ({ difficulty:'easy' as const, question:q })),
    ...pick(POOL.medium, 2).map(q => ({ difficulty:'medium' as const, question:q })),
    ...pick(POOL.hard, 2).map(q => ({ difficulty:'hard' as const, question:q })),
  ]
  return questions.map((q,i)=>({
    id: nanoid(),
    difficulty: q.difficulty,
    question: q.question,
    secondsAllocated: ALLOC[q.difficulty],
    askedAt: Date.now() + i
  }))
}

export async function judgeAnswer(question: string, answer: string): Promise<{score:number; rubric:string}> {
  const key = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
  if (key) {
    try {
      const { OpenAI } = await import('openai')
      const openai = new OpenAI({ apiKey: key })
      const prompt = `Score 0-10 how well this answer addresses the question for a fullstack (React/Node) interview.\n
Question: ${question}\nAnswer: ${answer}\n
Return JSON: {"score": <0..10>, "rubric": "<1-line reason>"}`
      const resp = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0
      })
      const txt = resp.choices[0]?.message?.content ?? ''
      const parsed = JSON.parse(txt)
      if (typeof parsed.score === 'number') return parsed
    } catch (e) {
      console.warn('OpenAI judging failed, fallback to built-in', e)
    }
  }
  // fallback heuristic
  const needed = question.toLowerCase().split(/\W+/).filter(w=>w.length>4)
  const hits = needed.filter(w => answer.toLowerCase().includes(w)).length
  const len = answer.trim().split(/\s+/).length
  const score = Math.max(0, Math.min(10, Math.round(hits + Math.min(4, len/50))))
  return { score, rubric: `Keyword hits ${hits}, length ${len} words` }
}

export function summarizeCandidate(name: string, qas: QA[], email: string): string {
  const strengths = qas.filter(q=> (q.score ?? 0) >= 7).length
  const gaps = qas.filter(q=> (q.score ?? 0) <= 4).length
  const focus = qas.sort((a,b)=>(a.score??0)-(b.score??0))[0]?.question ?? '—'
  return `${name} showed solid understanding overall (${strengths} strong answers) with ${gaps} areas to improve. Focus for mentoring: "${focus}". Contact: ${email}.`
}
