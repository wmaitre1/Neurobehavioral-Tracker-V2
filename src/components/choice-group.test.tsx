import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { setPrefs } from '@/lib/prefs'
import { ChoiceGroup } from './choice-group'

const OPTIONS = [
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Banana' },
  { id: 'c', label: 'Cherry' },
]

function Harness() {
  const [value, setValue] = useState<string | null>(null)
  return (
    <>
      <button>before</button>
      <ChoiceGroup label="Fruit" options={OPTIONS} value={value} onChange={setValue} quickKeys />
      <output data-testid="value">{value ?? 'none'}</output>
    </>
  )
}

describe('ChoiceGroup', () => {
  it('is a single labelled radio group with nothing pre-selected', () => {
    render(<Harness />)
    expect(screen.getByRole('radiogroup', { name: 'Fruit' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(3)
    expect(screen.getAllByRole('radio').every((r) => !(r as HTMLInputElement).checked)).toBe(true)
  })

  it('selects with digit and letter quick keys while focused', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByText('before'))
    await user.tab()
    await user.keyboard('3')
    expect(screen.getByTestId('value')).toHaveTextContent('c')
    await user.keyboard('b')
    expect(screen.getByTestId('value')).toHaveTextContent('b')
  })

  it('ignores quick keys when shortcuts are turned off (WCAG 2.1.4)', async () => {
    setPrefs({ shortcutsEnabled: false })
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByText('before'))
    await user.tab()
    await user.keyboard('3')
    expect(screen.getByTestId('value')).toHaveTextContent('none')
  })
})
