// src/lib/resumeParser.ts
import * as pdfjs from 'pdfjs-dist'
import mammoth from 'mammoth'
import { extractEmail, extractPhone, extractName } from './validators'
import type { ResumeFields } from '../types'

declare global { interface Window { pdfjsWorkerSrc?: string } }

// Extract plain text from a PDF using pdf.js
async function pdfToText(file: File): Promise<string> {
  const buf = await file.arrayBuffer()
  if (window.pdfjsWorkerSrc) {
    (pdfjs as any).GlobalWorkerOptions.workerSrc = window.pdfjsWorkerSrc
  }
  const pdf = await (pdfjs as any).getDocument({ data: buf }).promise
  let text = ''
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p)
    const content = await page.getTextContent()
    text += content.items.map((i: any) => i.str).join(' ') + '\n'
  }
  return text
}

// Extract plain text from a DOCX using mammoth
async function docxToText(file: File): Promise<string> {
  const buf = await file.arrayBuffer()
  const res = await mammoth.extractRawText({ arrayBuffer: buf })
  return res.value || ''
}

export async function parseResume(file: File): Promise<{ text: string; fields: ResumeFields }> {
  const name = file.name.toLowerCase()
  let text = ''

  try {
    if (name.endsWith('.pdf')) {
      text = await pdfToText(file)
    } else if (name.endsWith('.docx')) {
      text = await docxToText(file)
    } else if (name.endsWith('.doc')) {
      // Legacy .doc isn’t reliably parseable in-browser. Try mammoth and fall back.
      try {
        text = await docxToText(file as any)
      } catch {
        text = '' // will trigger manual fill
      }
    } else {
      // For .txt or unknown, try plain text
      text = await file.text()
    }
  } catch (e) {
    console.error('Parse failed, falling back to empty text:', e)
    text = ''
  }

  // Pull basic fields from text using simple heuristics
  const fields: ResumeFields = {
    name: extractName(text) ?? '',
    email: extractEmail(text) ?? '',
    phone: extractPhone(text) ?? '',
  }

  // As a very weak fallback: if name is still empty, try filename (e.g., anvitha_resumee.pdf → "anvitha")
  if (!fields.name) {
    const base = file.name.replace(/\.[^.]+$/, '')
    const guess = base.replace(/[_-]/g, ' ').trim()
    if (guess && !/\d/.test(guess)) fields.name = guess
  }

  return { text, fields }
}
