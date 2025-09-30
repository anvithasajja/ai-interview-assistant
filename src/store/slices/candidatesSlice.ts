import { createSlice, nanoid } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { Candidate, QA } from '../../types'


interface CandidatesState {
  list: Candidate[];
}
const initialState: CandidatesState = { list: [] }

const candidatesSlice = createSlice({
  name: 'candidates',
  initialState,
  reducers: {
    createCandidate: {
      prepare: (partial: Partial<Candidate>) => ({
        payload: {
          ...partial,
          id: nanoid(),
          name: partial.name ?? '',
          email: partial.email ?? '',
          phone: partial.phone ?? '',
          qas: [],
          startedAt: Date.now()
        } as Candidate
      }),
      reducer: (state, action: PayloadAction<Candidate>) => {
        state.list.push(action.payload)
      }
    },
    upsertQA(state, action: PayloadAction<{ candidateId: string; qa: QA }>) {
      const cand = state.list.find(c => c.id === action.payload.candidateId)
      if (!cand) return
      const idx = cand.qas.findIndex(q => q.id === action.payload.qa.id)
      if (idx >= 0) cand.qas[idx] = action.payload.qa
      else cand.qas.push(action.payload.qa)
    },
    finalizeCandidate(state, action: PayloadAction<{ candidateId: string; totalScore: number; summary: string }>) {
      const cand = state.list.find(c => c.id === action.payload.candidateId)
      if (!cand) return
      cand.totalScore = action.payload.totalScore
      cand.summary = action.payload.summary
      cand.finishedAt = Date.now()
    },
    patchCandidate(state, action: PayloadAction<{ candidateId: string; patch: Partial<Candidate> }>) {
      const cand = state.list.find(c => c.id === action.payload.candidateId)
      if (!cand) return
      Object.assign(cand, action.payload.patch)
    }
  }
})

export const { createCandidate, upsertQA, finalizeCandidate, patchCandidate } = candidatesSlice.actions
export default candidatesSlice.reducer
