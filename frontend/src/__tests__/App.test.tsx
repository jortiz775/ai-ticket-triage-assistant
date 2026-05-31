import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

describe('App', () => {
  test('page renders', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /ai ticket triage assistant/i })).toBeInTheDocument()
  })

  test('user can type into textarea', async () => {
    const user = userEvent.setup()
    render(<App />)

    const textarea = screen.getByLabelText(/support ticket/i)
    await user.type(textarea, 'API endpoint returns 401 for valid tokens.')

    expect(textarea).toHaveValue('API endpoint returns 401 for valid tokens.')
  })

  test('analyze button exists', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: /analyze ticket/i })).toBeInTheDocument()
  })

  test('sample ticket button populates input', async () => {
    const user = userEvent.setup()
    render(<App />)

    const buttons = screen.getAllByRole('button', { name: /use sample/i })
    const textarea = screen.getByLabelText(/support ticket/i)

    await user.click(buttons[0])

    expect((textarea as HTMLTextAreaElement).value).not.toBe('')
  })
})
