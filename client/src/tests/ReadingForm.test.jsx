import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReadingForm } from '../components/ReadingForm.jsx';

describe('ReadingForm', () => {
  it('shows error when glucose value is missing', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ReadingForm onSubmit={onSubmit} defaultDate="2026-10-15" />);

    await user.click(screen.getByRole('button', { name: /add reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a glucose value.'
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows error when glucose value is outside 40-600 or not a whole number', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ReadingForm onSubmit={onSubmit} defaultDate="2026-10-15" />);

    const input = screen.getByLabelText(/glucose value/i);
    await user.type(input, '30');
    await user.click(screen.getByRole('button', { name: /add reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Value must be between 40 and 600 mg/dl.'
    );
    expect(onSubmit).not.toHaveBeenCalled();

    await user.clear(input);
    await user.type(input, '650');
    await user.click(screen.getByRole('button', { name: /add reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Value must be between 40 and 600 mg/dl.'
    );
  });

  it('shows error when date is in the future', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ReadingForm onSubmit={onSubmit} defaultDate="2026-10-15" />);

    const dateInput = screen.getByLabelText(/^date$/i);
    await user.clear(dateInput);
    await user.type(dateInput, '2099-01-01');
    await user.type(screen.getByLabelText(/glucose value/i), '120');
    await user.click(screen.getByRole('button', { name: /add reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Date cannot be in the future.'
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid reading and displays server-side duplicate slot errors', async () => {
    const user = userEvent.setup();
    const onSubmit = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(
        new Error('You already have an After lunch reading for this date.')
      );

    render(<ReadingForm onSubmit={onSubmit} defaultDate="2026-10-15" />);

    await user.selectOptions(
      screen.getByLabelText(/time slot/i),
      'After lunch'
    );
    await user.type(screen.getByLabelText(/glucose value/i), '135');
    await user.click(screen.getByRole('button', { name: /add reading/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      date: '2026-10-15',
      slot: 'After lunch',
      value: 135,
    });

    await user.type(screen.getByLabelText(/glucose value/i), '140');
    await user.click(screen.getByRole('button', { name: /add reading/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'You already have an After lunch reading for this date.'
    );
  });
});
