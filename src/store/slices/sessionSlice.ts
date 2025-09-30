import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { SessionState } from '../../types'


const initial: SessionState = {
  step: 'collecting',
  currentIndex: 0,
  paused: false
}

const slice = createSlice({
  name: 'session',
  initialState: initial,
  reducers: {
    startInterview(state, action: PayloadAction<{ candidateId: string; startTime?: number }>) {
      state.activeCandidateId = action.payload.candidateId
      state.step = 'interview'
      state.currentIndex = 0
      state.currentQuestionStart = action.payload.startTime ?? Date.now()
      state.paused = false
    },
    nextQuestion(state, action: PayloadAction<{ now?: number }>) {
      state.currentIndex += 1
      if (state.currentIndex <= 5) {
        state.currentQuestionStart = action.payload.now ?? Date.now()
      }
    },
    finishInterview(state) {
      state.step = 'finished'
      state.currentQuestionStart = undefined
      state.paused = false
    },
    pauseInterview(state) { state.paused = true },
    resumeInterview(state, action: PayloadAction<{ now?: number }>) {
      state.paused = false
      state.currentQuestionStart = action.payload.now ?? Date.now()
    },
    resetSession() { return initial; }
  }
})

export const { startInterview, nextQuestion, finishInterview, pauseInterview, resumeInterview, resetSession } = slice.actions
export default slice.reducer
