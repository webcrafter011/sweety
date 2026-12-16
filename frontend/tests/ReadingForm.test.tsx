import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import ReadingForm from '../src/ReadingForm'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function editor() {
  const save = vi.fn()
  render(
    <ReadingForm
      initial={{ date: '2026-01-01', slot: 2 }}
      today="2026-01-02"
      onClose={vi.fn()}
      onSave={save}
    />,
  )
  return {
    save,
    submit: () => fireEvent.click(screen.getByText('Save reading')),
    enter: (value: string) => fireEvent.change(screen.getByRole('spinbutton'), { target: { value } }),
  }
}

test('blocks missing, fractional, out-of-range and future readings before sending', () => {
  const request = vi.fn()
  vi.stubGlobal('fetch', request)
  const { submit, enter } = editor()
  submit()
  expect(screen.getByRole('alert').textContent).toContain('Please enter')
  for (const value of ['39', '40.5', '601']) {
    enter(value)
    submit()
    expect(screen.getByRole('alert').textContent).toContain('whole number')
  }
  enter('100')
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-01-03' } })
  submit()
  expect(screen.getByRole('alert').textContent).toContain('future')
  expect(request).not.toHaveBeenCalled()
})

test('keeps the value after a duplicate and saves the corrected slot', async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: 'Already recorded' }, { status: 409 }))
    .mockResolvedValueOnce(Response.json({ id: 'new' }, { status: 201 }))
  vi.stubGlobal('fetch', request)
  const { enter, submit, save } = editor()
  enter('600')
  submit()
  await screen.findByText('Already recorded')
  expect(save).not.toHaveBeenCalled()
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '3' } })
  submit()
  await vi.waitFor(() => expect(save).toHaveBeenCalledWith('2026-01-01'))
  expect(JSON.parse(request.mock.calls[1][1].body)).toEqual({ date: '2026-01-01', slot: 3, value: 600 })
})
