import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import BulkImport, { IMPORT_TYPES, normalizeImportedCsv, validateRows } from './BulkImport';
import api from '../../services/api';

jest.mock('../../services/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

describe('BulkImport', () => {
  beforeEach(() => {
    api.get.mockReset();
    api.get.mockResolvedValue([
      { _id: 'category-iphone', name: 'iPhones', slug: 'iphones', isActive: true },
      { _id: 'category-samsung', name: 'Samsung', slug: 'samsung', isActive: true },
    ]);
    api.post.mockReset();
  });

  test('switches import type and keeps field values as text', async () => {
    render(<BulkImport />);
    await waitFor(() => expect(screen.getByText('Select existing category')).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /^Banners/ }));

    const title = screen.getByPlaceholderText('iPhone 15 Pro');
    fireEvent.change(title, { target: { value: 'Summer phone sale' } });

    expect(title.value).toBe('Summer phone sale');
    expect(screen.getByText('Banners rows')).toBeTruthy();
  });

  test('does not call the backend when required fields are invalid', async () => {
    render(<BulkImport />);
    await waitFor(() => expect(screen.getByText('Select existing category')).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: 'Import 1 Product' }));

    expect(api.post).not.toHaveBeenCalled();
    expect(screen.getByText(/Please correct 7 highlighted fields/i)).toBeTruthy();
    expect(screen.getAllByText('Product Name is required.').length).toBeGreaterThan(0);
  });

  test('sends valid banner rows to the server validation endpoint', async () => {
    api.post.mockResolvedValue({ message: '1 row validated successfully.' });
    render(<BulkImport />);
    await waitFor(() => expect(screen.getByText('Select existing category')).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /^Banners/ }));

    fireEvent.change(screen.getByPlaceholderText('iPhone 15 Pro'), { target: { value: 'Summer sale' } });
    fireEvent.change(screen.getByPlaceholderText('https://example.com/banner.jpg'), { target: { value: 'https://cdn.example.com/banner.jpg' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Validate' })[0]);

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/admin/bulk-import/banners/validate', {
      rows: [expect.objectContaining({
        title: 'Summer sale',
        image: 'https://cdn.example.com/banner.jpg',
      })],
    }));
    expect(await screen.findByText('1 row validated successfully.')).toBeTruthy();
  });

  test('accepts readable template headers and normalizes safe legacy values', () => {
    const parsed = {
      headers: ['Product Name *', 'SKU *', 'Category *', 'Selling Price *', 'Original Price *', 'Stock *', 'Image URL *', 'Condition Grade', 'Battery Health', 'Featured', 'Active'],
      rows: [{
        'Product Name *': 'Apple iPhone 17',
        'SKU *': 'APL-IP17',
        'Category *': 'iPhones',
        'Selling Price *': '82900',
        'Original Price *': '82900',
        'Stock *': '24',
        'Image URL *': 'https://example.com/iphone.jpg',
        'Condition Grade': 'A+',
        'Battery Health': '100%',
        Featured: 'Yes',
        Active: 'No',
      }],
    };

    const [row] = normalizeImportedCsv(IMPORT_TYPES.products, parsed);
    expect(row.name).toBe('Apple iPhone 17');
    expect(row.conditionGrade).toBe('Superb');
    expect(row.batteryHealth).toBe('100');
    expect(row.isFeatured).toBe('true');
    expect(row.isActive).toBe('false');
  });

  test('accepts the readable banner template headers and promotional type', () => {
    const parsed = {
      headers: ['Banner Title', 'Subtitle', 'CTA Label', 'Redirect Link', 'Image URL', 'Banner Type', 'Position', 'Display Order', 'Views', 'Active'],
      rows: [{
        'Banner Title': 'Samsung Galaxy Innovation',
        Subtitle: 'Discover premium Galaxy smartphones.',
        'CTA Label': 'Shop Samsung',
        'Redirect Link': '/category/samsung',
        'Image URL': 'https://example.com/samsung-banner.jpg',
        'Banner Type': 'Promotional',
        Position: 'Home - Middle',
        'Display Order': '3',
        Views: '0',
        Active: 'Yes',
      }],
    };

    const [row] = normalizeImportedCsv(IMPORT_TYPES.banners, parsed);
    expect(row.title).toBe('Samsung Galaxy Innovation');
    expect(row.buttonText).toBe('Shop Samsung');
    expect(row.link).toBe('/category/samsung');
    expect(row.type).toBe('Offer');
    expect(row.views).toBe('0');
    expect(row.isActive).toBe('true');
  });

  test('rejects a product category that does not exist in the database list', () => {
    const row = {
      name: 'Phone X',
      sku: 'PHONE-X',
      category: 'Unknown Category',
      price: '1000',
      originalPrice: '1200',
      stock: '2',
      image: 'https://example.com/phone.jpg',
    };
    const existingCategories = [{ _id: 'category-iphone', name: 'iPhones', slug: 'iphones' }];
    const errors = validateRows(IMPORT_TYPES.products, [row], existingCategories);

    expect(errors).toEqual(expect.arrayContaining([
      expect.objectContaining({ row: 1, field: 'category', message: expect.stringMatching(/does not exist/i) }),
    ]));
  });
});
