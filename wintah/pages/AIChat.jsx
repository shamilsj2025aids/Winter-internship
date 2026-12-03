import { useState } from 'react'
import axios from 'axios'

const aiAskUrl = '/api/ai/ask'

export default function AIChat() {
  const [prompt, setPrompt] = useState('')
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmedPrompt = prompt.trim()

    if (!trimmedPrompt) {
      setError('Enter a prompt before asking.');
      return
    }

    setLoading(true)
    setAnswer('')
    setError('')

    try {
      const response = await axios.post(aiAskUrl, { prompt: trimmedPrompt })
      setAnswer(response.data.answer)
    } catch (requestError) {
      console.error('AI request failed:', requestError)
      setError(requestError.response?.data?.message || 'Could not reach the AI service.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="content-page ai-chat-page">
      <h1>AI Chat</h1>
      <form className="ai-chat-form" onSubmit={handleSubmit}>
        <label htmlFor="ai-prompt">Your prompt</label>
        <textarea
          id="ai-prompt"
          rows={4}
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          required
        />
        <button disabled={loading} type="submit">
          {loading ? 'Asking...' : 'Ask AI'}
        </button>
      </form>
      {error && <p className="page-error" role="alert">{error}</p>}
      {answer && (
        <section className="ai-chat-answer" aria-live="polite">
          <h2>AI Response</h2>
          <p>{answer}</p>
        </section>
      )}
    </section>
  )
}
