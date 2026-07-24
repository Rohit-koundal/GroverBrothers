import { fireEvent, render, screen } from '@testing-library/react';
import Banners from './Banners';

jest.mock('../../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn().mockResolvedValue([]),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    upload: jest.fn(),
  },
}));

test('opens the add banner form without crashing', async () => {
  render(<Banners />);
  fireEvent.click(screen.getByRole('button', { name: /add new banner/i }));
  expect(await screen.findByText('Create a polished storefront banner')).toBeTruthy();
  expect(screen.getAllByRole('button', { name: /add new banner/i })).toHaveLength(2);
  fireEvent.change(screen.getByPlaceholderText('Summer Sale 50% Off'), {
    target: { value: 'Grover Phone Launch' },
  });
  expect(screen.getAllByText('Grover Phone Launch')).toHaveLength(2);
});
