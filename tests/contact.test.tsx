import { fireEvent, render, screen } from '@testing-library/react';
import { ContactForm } from '@/components/home/ContactForm';

jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

it('validates a feedback draft and reports that no message was sent', () => {
  render(<ContactForm />);
  fireEvent.click(screen.getByRole('button', { name: 'Validate message' }));
  expect(screen.getByText('Enter at least 2 characters.')).toBeInTheDocument();
  expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Alex' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alex@example.com' } });
  fireEvent.change(screen.getByLabelText('Message'), {
    target: { value: 'Please add another useful card layout for the mobile catalog.' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Validate message' }));
  expect(screen.getByRole('heading', { name: 'Message validated' })).toBeInTheDocument();
  expect(screen.getByText(/Nothing was sent or stored/)).toBeInTheDocument();
});
