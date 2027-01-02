import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import Button from './Button'
import Input from './Input'
import Modal from './Modal'

function ModalHarness() {
  const [isOpen, setIsOpen] = useState(false)
  const [value, setValue] = useState('')

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Abrir modal</Button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Modal de prueba">
        <Input label="Nombre" onChange={(event) => setValue(event.target.value)} value={value} />
        <Button onClick={() => setIsOpen(false)}>Aceptar</Button>
      </Modal>
    </>
  )
}

describe('Modal', () => {
  it('closes with Escape and returns focus to the opener', () => {
    render(<ModalHarness />)
    const opener = screen.getByRole('button', { name: 'Abrir modal' })
    opener.focus()
    fireEvent.click(opener)

    expect(screen.getByRole('dialog', { name: 'Modal de prueba' })).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  it('keeps keyboard focus within its controls', () => {
    render(<ModalHarness />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir modal' }))

    const closeButton = screen.getByRole('button', { name: 'Cerrar' })
    const lastButton = screen.getByRole('button', { name: 'Aceptar' })
    lastButton.focus()
    fireEvent.keyDown(lastButton, { key: 'Tab' })

    expect(closeButton).toHaveFocus()
  })

  it('keeps focus in a controlled input while typing', () => {
    render(<ModalHarness />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir modal' }))

    const input = screen.getByRole('textbox', { name: 'Nombre' })
    input.focus()
    fireEvent.change(input, { target: { value: 'A' } })

    expect(input).toHaveValue('A')
    expect(input).toHaveFocus()
  })
})
