import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import Input from './Input'

describe('Input', () => {
  it('associates the label and error with the field', () => {
    render(<Input error="Ingresa un correo válido." label="Correo electrónico" />)

    const input = screen.getByRole('textbox', { name: 'Correo electrónico' })

    expect(screen.getByRole('alert')).toHaveTextContent('Ingresa un correo válido.')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', screen.getByRole('alert').id)
  })

  it('forwards its ref for form libraries', () => {
    const inputRef = createRef<HTMLInputElement>()
    render(<Input label="Nombre" ref={inputRef} />)

    expect(inputRef.current).toBe(screen.getByRole('textbox', { name: 'Nombre' }))
    fireEvent.change(inputRef.current!, { target: { value: 'Luis' } })
    expect(inputRef.current).toHaveValue('Luis')
  })
})
