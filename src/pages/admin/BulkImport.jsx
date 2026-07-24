import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader';
import api from '../../services/api';
import { createCsv, parseCsv } from '../../utils/csv';

const BOOLEAN_OPTIONS = ['true', 'false'];
export const IMPORT_TYPES = {
  products: {
    label: 'Products',
    singular: 'Product',
    description: 'New, pre-owned, or refurbished phones',
    uniqueFields: ['sku'],
    fields: [
      field('name', 'Product Name', { required: true, minLength: 3, sample: 'iPhone 15 Pro' }),
      field('sku', 'SKU', { required: true, sample: 'GB-IP15P-256' }),
      field('category', 'Category', { required: true, sample: 'iphone', help: 'Existing category name, slug, or ID' }),
      numberField('price', 'Selling Price', { required: true, min: 0.01, sample: '89900' }),
      numberField('originalPrice', 'Original Price', { required: true, min: 0.01, sample: '99900' }),
      numberField('stock', 'Stock', { required: true, min: 0, integer: true, sample: '5' }),
      field('image', 'Image URL', { required: true, url: true, sample: 'https://example.com/iphone.jpg' }),
      field('brand', 'Brand', { sample: 'Apple' }),
      field('modelNumber', 'Model Number', { sample: 'A3102' }),
      selectField('condition', 'Condition', ['New', 'Pre-Owned', 'Refurbished'], { sample: 'New' }),
      selectField('conditionGrade', 'Condition Grade', ['Sealed', 'Superb', 'Good', 'Fair'], { sample: 'Sealed' }),
      field('storage', 'Storage', { sample: '256GB' }),
      field('ram', 'RAM', { sample: '8GB' }),
      numberField('batteryHealth', 'Battery Health', { min: 0, max: 100, sample: '100' }),
      numberField('warrantyMonths', 'Warranty Months', { min: 0, integer: true, sample: '12' }),
      field('network', 'Network', { sample: '5G' }),
      field('colors', 'Colors', { sample: 'Natural Titanium|Black Titanium', help: 'Separate multiple values with |' }),
      field('tags', 'Tags', { sample: 'premium|5g', help: 'Separate multiple values with |' }),
      booleanField('isFeatured', 'Featured', false),
      booleanField('isNewArrival', 'New Arrival', true),
      booleanField('isBestSeller', 'Best Seller', false),
      booleanField('isActive', 'Active', true),
    ],
  },
  categories: {
    label: 'Categories',
    singular: 'Category',
    description: 'Product categories shown across the store',
    uniqueFields: ['name', 'slug'],
    fields: [
      field('name', 'Category Name', { required: true, minLength: 2, sample: 'iPhone' }),
      field('slug', 'Slug', { sample: 'iphone', help: 'Leave blank to generate from name' }),
      field('image', 'Image URL', { url: true, sample: 'https://example.com/iphone-category.jpg' }),
      field('description', 'Description', { sample: 'Shop Apple iPhones' }),
      numberField('displayOrder', 'Display Order', { min: 0, integer: true, sample: '1' }),
      booleanField('isActive', 'Active', true),
    ],
  },
  banners: {
    label: 'Banners',
    singular: 'Banner',
    description: 'Homepage, category, cart, and offer banners',
    uniqueFields: [],
    fields: [
      field('title', 'Title', { required: true, minLength: 2, sample: 'iPhone 15 Pro', aliases: ['Banner Title'] }),
      field('subtitle', 'Subtitle', { sample: 'Titanium. So strong. So light. So Pro.' }),
      field('image', 'Image URL', { required: true, url: true, sample: 'https://example.com/banner.jpg' }),
      field('buttonText', 'Button Text', { sample: 'Shop Now', aliases: ['CTA Label'] }),
      field('link', 'Link', { link: true, sample: '/products?brand=Apple', aliases: ['Redirect Link'] }),
      selectField('type', 'Type', ['Hero', 'Offer', 'Category', 'Sale'], { sample: 'Hero', aliases: ['Banner Type'] }),
      selectField('position', 'Position', ['Home - Top', 'Home - Middle', 'Home - Bottom', 'Cart - Bottom', 'Category - Featured', 'Offer Strip'], { sample: 'Home - Top' }),
      numberField('displayOrder', 'Display Order', { min: 0, integer: true, sample: '1' }),
      numberField('views', 'Views', { min: 0, integer: true, sample: '0' }),
      booleanField('isActive', 'Active', true),
    ],
  },
  coupons: {
    label: 'Coupons',
    singular: 'Coupon',
    description: 'Percentage or flat discount coupons',
    uniqueFields: ['code'],
    fields: [
      field('code', 'Coupon Code', { required: true, minLength: 2, sample: 'WELCOME10' }),
      selectField('type', 'Discount Type', ['Percentage', 'Flat'], { required: true, sample: 'Percentage' }),
      numberField('discountValue', 'Discount Value', { required: true, min: 0.01, sample: '10' }),
      numberField('minOrderAmount', 'Minimum Order', { min: 0, sample: '1000' }),
      numberField('maxDiscountAmount', 'Maximum Discount', { min: 0, sample: '2000' }),
      field('expiryDate', 'Expiry Date', { required: true, date: true, sample: '2027-12-31' }),
      numberField('usageLimit', 'Usage Limit', { min: 1, integer: true, sample: '100' }),
      booleanField('isActive', 'Active', true),
    ],
  },
};

export default function BulkImport() {
  const [entity, setEntity] = useState('products');
  const [rows, setRows] = useState(() => [emptyRow(IMPORT_TYPES.products)]);
  const [errors, setErrors] = useState([]);
  const [notice, setNotice] = useState(null);
  const [busyAction, setBusyAction] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryLoadError, setCategoryLoadError] = useState('');
  const fileInputRef = useRef(null);
  const config = IMPORT_TYPES[entity];

  useEffect(() => {
    let active = true;
    setCategoriesLoading(true);
    api.get('/admin/categories?admin=true')
      .then((response) => {
        if (!active) return;
        setCategories(Array.isArray(response) ? response.filter((category) => category?.isActive !== false) : []);
        setCategoryLoadError('');
      })
      .catch((error) => {
        if (!active) return;
        setCategories([]);
        setCategoryLoadError(error.message || 'Existing categories could not be loaded.');
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const errorLookup = useMemo(() => {
    const lookup = new Map();
    errors.forEach((error) => {
      const key = `${error.row}:${error.field}`;
      lookup.set(key, [...(lookup.get(key) || []), error.message]);
    });
    return lookup;
  }, [errors]);

  const selectEntity = (nextEntity) => {
    if (busyAction) return;
    setEntity(nextEntity);
    setRows([emptyRow(IMPORT_TYPES[nextEntity])]);
    setErrors([]);
    setNotice(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const updateCell = (rowIndex, key, value) => {
    setRows((current) => current.map((row, index) => (index === rowIndex ? { ...row, [key]: value } : row)));
    setErrors([]);
    setNotice(null);
  };

  const addRow = () => {
    if (rows.length >= 500) {
      setNotice({ type: 'error', message: 'A maximum of 500 rows can be imported at one time.' });
      return;
    }
    setRows((current) => [...current, emptyRow(config)]);
    setErrors([]);
    setNotice(null);
  };

  const removeRow = (rowIndex) => {
    setRows((current) => current.length === 1
      ? [emptyRow(config)]
      : current.filter((_, index) => index !== rowIndex));
    setErrors([]);
    setNotice(null);
  };

  const handleCsvFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setNotice(null);
    setErrors([]);

    try {
      if (!file.name.toLowerCase().endsWith('.csv')) throw new Error('Please select a .csv file.');
      if (file.size > 5 * 1024 * 1024) throw new Error('CSV file must be smaller than 5 MB.');
      const parsed = parseCsv(await file.text());
      if (parsed.rows.length > 500) throw new Error('CSV can contain a maximum of 500 data rows.');

      const importedRows = normalizeImportedCsv(config, parsed);
      setRows(importedRows);
      setNotice({ type: 'success', message: `${importedRows.length} row${importedRows.length === 1 ? '' : 's'} loaded from CSV. Validate before importing.` });
    } catch (error) {
      setNotice({ type: 'error', message: error.message });
    } finally {
      event.target.value = '';
    }
  };

  const downloadTemplate = () => {
    const headers = config.fields.map((item) => item.key);
    const sample = Object.fromEntries(config.fields.map((item) => [item.key, item.sample ?? '']));
    const blob = new Blob([createCsv(headers, [sample])], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `grover-brothers-${entity}-template.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const validate = async () => {
    if (!canValidateProductCategories(entity, categoriesLoading, categoryLoadError, setNotice)) return false;
    const clientErrors = validateRows(config, rows, entity === 'products' ? categories : []);
    if (clientErrors.length) {
      setErrors(clientErrors);
      setNotice({ type: 'error', message: `Please correct ${clientErrors.length} highlighted field${clientErrors.length === 1 ? '' : 's'}.` });
      return false;
    }

    setBusyAction('validate');
    setErrors([]);
    setNotice(null);
    try {
      const response = await api.post(`/admin/bulk-import/${entity}/validate`, { rows });
      setNotice({ type: 'success', message: response.message });
      return true;
    } catch (error) {
      const serverErrors = Array.isArray(error.errors) ? error.errors : [];
      setErrors(serverErrors);
      setNotice({ type: 'error', message: error.message });
      return false;
    } finally {
      setBusyAction('');
    }
  };

  const importRows = async () => {
    if (!canValidateProductCategories(entity, categoriesLoading, categoryLoadError, setNotice)) return;
    const clientErrors = validateRows(config, rows, entity === 'products' ? categories : []);
    if (clientErrors.length) {
      setErrors(clientErrors);
      setNotice({ type: 'error', message: `Please correct ${clientErrors.length} highlighted field${clientErrors.length === 1 ? '' : 's'}. Nothing was imported.` });
      return;
    }

    setBusyAction('import');
    setErrors([]);
    setNotice(null);
    try {
      const response = await api.post(`/admin/bulk-import/${entity}`, { rows });
      setRows([emptyRow(config)]);
      setNotice({ type: 'success', message: response.message });
    } catch (error) {
      setErrors(Array.isArray(error.errors) ? error.errors : []);
      setNotice({ type: 'error', message: error.message });
    } finally {
      setBusyAction('');
    }
  };

  return (
    <section className="space-y-5">
      <PageHeader
        title="Bulk Import"
        note="Add multiple products, categories, banners, or coupons together. Every row is checked before anything is saved."
      />

      <div className="grid grid-cols-2 gap-2 rounded-[22px] bg-white p-2 shadow-[0_10px_30px_rgba(15,23,42,0.06)] md:grid-cols-4">
        {Object.entries(IMPORT_TYPES).map(([key, item]) => (
          <button
            key={key}
            type="button"
            onClick={() => selectEntity(key)}
            className={`rounded-[16px] px-3 py-3 text-left transition md:px-4 ${
              entity === key ? 'bg-[#081323] text-white shadow-lg' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className="block text-sm font-black">{item.label}</span>
            <span className={`mt-0.5 hidden text-[11px] font-semibold sm:block ${entity === key ? 'text-white/60' : 'text-slate-400'}`}>
              {item.description}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <ActionCard
          icon={Download}
          title="1. Download template"
          note={`Correct ${config.singular.toLowerCase()} headers with one example row.`}
          button="Download CSV"
          onClick={downloadTemplate}
        />
        <ActionCard
          icon={Upload}
          title="2. Upload CSV"
          note="CSV headers are checked before rows are loaded."
          button="Choose CSV"
          onClick={() => fileInputRef.current?.click()}
        />
        <ActionCard
          icon={ShieldCheck}
          title="3. Validate and import"
          note="Invalid rows and duplicate records are rejected before save."
          button="Validate rows"
          onClick={validate}
          disabled={Boolean(busyAction)}
        />
        <input ref={fileInputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleCsvFile} />
      </div>

      {notice && <Notice type={notice.type}>{notice.message}</Notice>}

      {errors.length > 0 && (
        <div className="rounded-[20px] border border-rose-200 bg-rose-50 p-4">
          <div className="flex items-center gap-2 text-sm font-black text-rose-800">
            <AlertCircle className="h-4 w-4" />
            Validation errors
          </div>
          <ul className="mt-2 grid gap-1 text-xs font-semibold text-rose-700 md:grid-cols-2">
            {errors.slice(0, 20).map((error, index) => (
              <li key={`${error.row}-${error.field}-${index}`}>
                {error.row ? `Row ${error.row}, ${labelFromKey(error.field)}: ` : ''}{error.message}
              </li>
            ))}
          </ul>
          {errors.length > 20 && <p className="mt-2 text-xs font-black text-rose-800">Plus {errors.length - 20} more errors.</p>}
        </div>
      )}

      <div className="overflow-hidden rounded-[24px] bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 md:px-5">
          <div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-[#2864ff]" />
              <h2 className="text-base font-black text-charcoal">{config.label} rows</h2>
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-500">{rows.length} of 500 rows · * required fields · use | between multiple values</p>
          </div>
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-black text-charcoal hover:border-[#2864ff] hover:text-[#2864ff]"
          >
            <Plus className="h-4 w-4" />
            Add row
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-max border-collapse text-left">
            <thead>
              <tr className="bg-slate-50">
                <th className="sticky left-0 z-20 w-16 border-b border-r border-slate-200 bg-slate-50 px-3 py-3 text-center text-[10px] font-black uppercase tracking-wide text-slate-500">Row</th>
                {config.fields.map((item) => (
                  <th key={item.key} className="min-w-[170px] border-b border-r border-slate-200 px-3 py-3 align-bottom">
                    <span className="block text-[11px] font-black text-charcoal">{item.label}{item.required ? ' *' : ''}</span>
                    {item.help && <span className="mt-0.5 block max-w-[190px] text-[9px] font-semibold leading-3 text-slate-400">{item.help}</span>}
                  </th>
                ))}
                <th className="sticky right-0 z-20 w-16 border-b border-l border-slate-200 bg-slate-50 px-3 py-3 text-center text-[10px] font-black uppercase tracking-wide text-slate-500">Remove</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="align-top">
                  <td className="sticky left-0 z-10 border-b border-r border-slate-200 bg-white px-3 py-4 text-center text-xs font-black text-slate-500">{rowIndex + 1}</td>
                  {config.fields.map((item) => {
                    const cellErrors = errorLookup.get(`${rowIndex + 1}:${item.key}`) || [];
                    return (
                      <td key={item.key} className="border-b border-r border-slate-200 p-2">
                        <CellInput
                          fieldConfig={item}
                          value={row[item.key] ?? ''}
                          hasError={cellErrors.length > 0}
                          categoryOptions={entity === 'products' && item.key === 'category' ? categories : null}
                          categoriesLoading={categoriesLoading}
                          onChange={(value) => updateCell(rowIndex, item.key, value)}
                        />
                        {cellErrors.length > 0 && <p className="mt-1 max-w-[210px] text-[10px] font-bold leading-3 text-rose-600">{cellErrors[0]}</p>}
                      </td>
                    );
                  })}
                  <td className="sticky right-0 z-10 border-b border-l border-slate-200 bg-white px-3 py-3 text-center">
                    <button type="button" onClick={() => removeRow(rowIndex)} aria-label={`Remove row ${rowIndex + 1}`} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
          <p className="text-xs font-semibold text-slate-500">Server validation runs again during import. If any row is invalid, the request is rejected.</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={validate}
              disabled={Boolean(busyAction)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-black text-charcoal disabled:opacity-50"
            >
              {busyAction === 'validate' ? 'Validating…' : 'Validate'}
            </button>
            <button
              type="button"
              onClick={importRows}
              disabled={Boolean(busyAction)}
              className="rounded-xl bg-[#2864ff] px-4 py-2.5 text-xs font-black text-white shadow-[0_10px_25px_rgba(40,100,255,0.25)] disabled:opacity-50"
            >
              {busyAction === 'import' ? 'Importing…' : `Import ${rows.length} ${rows.length === 1 ? config.singular : config.label}`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function ActionCard({ icon: Icon, title, note, button, onClick, disabled }) {
  return (
    <div className="rounded-[20px] bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eef4ff] text-[#2864ff]">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-black text-charcoal">{title}</h3>
          <p className="mt-1 min-h-[32px] text-[11px] font-semibold leading-4 text-slate-500">{note}</p>
          <button type="button" onClick={onClick} disabled={disabled} className="mt-3 text-xs font-black text-[#2864ff] disabled:opacity-50">{button} →</button>
        </div>
      </div>
    </div>
  );
}

function CellInput({ fieldConfig, value, hasError, categoryOptions, categoriesLoading, onChange }) {
  const classes = `h-9 w-full min-w-[150px] rounded-lg border bg-white px-2.5 text-xs font-semibold text-charcoal outline-none transition ${
    hasError ? 'border-rose-400 ring-2 ring-rose-100' : 'border-slate-200 focus:border-[#2864ff] focus:ring-2 focus:ring-[#2864ff]/10'
  }`;

  if (fieldConfig.options) {
    return (
      <select value={value} onChange={(event) => onChange(event.target.value)} className={classes}>
        <option value="">Use default</option>
        {fieldConfig.options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    );
  }

  if (categoryOptions) {
    return (
      <select value={value} onChange={(event) => onChange(event.target.value)} className={classes} disabled={categoriesLoading}>
        <option value="">{categoriesLoading ? 'Loading categories…' : 'Select existing category'}</option>
        {categoryOptions.map((category) => (
          <option key={category._id || category.id || category.slug || category.name} value={category.name}>
            {category.name}
          </option>
        ))}
      </select>
    );
  }

  return (
    <input
      type={fieldConfig.date ? 'date' : fieldConfig.type === 'number' ? 'number' : 'text'}
      step={fieldConfig.integer ? '1' : fieldConfig.type === 'number' ? 'any' : undefined}
      min={fieldConfig.min}
      max={fieldConfig.max}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={classes}
      placeholder={fieldConfig.sample || ''}
    />
  );
}

function Notice({ type, children }) {
  const success = type === 'success';
  const Icon = success ? CheckCircle2 : AlertCircle;
  return (
    <div className={`flex items-start gap-2 rounded-[18px] border px-4 py-3 text-sm font-bold ${
      success ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'
    }`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export function validateRows(config, rows, existingCategories = []) {
  const errors = [];
  const categoryKeys = new Set(existingCategories.flatMap((category) => [
    category?._id,
    category?.id,
    category?.name,
    category?.slug,
  ]).filter(Boolean).map((value) => String(value).trim().toLowerCase()));

  rows.forEach((row, rowIndex) => {
    const rowNumber = rowIndex + 1;
    config.fields.forEach((item) => {
      const value = String(row[item.key] ?? '').trim();
      if (item.required && !value) {
        errors.push(validationError(rowNumber, item.key, `${item.label} is required.`));
        return;
      }
      if (!value) return;
      if (item.minLength && value.length < item.minLength) errors.push(validationError(rowNumber, item.key, `${item.label} must be at least ${item.minLength} characters.`));
      if (item.type === 'number') {
        const number = Number(value);
        if (!Number.isFinite(number)) errors.push(validationError(rowNumber, item.key, `${item.label} must be a valid number.`));
        else {
          if (item.integer && !Number.isInteger(number)) errors.push(validationError(rowNumber, item.key, `${item.label} must be a whole number.`));
          if (item.min !== undefined && number < item.min) errors.push(validationError(rowNumber, item.key, `${item.label} must be at least ${item.min}.`));
          if (item.max !== undefined && number > item.max) errors.push(validationError(rowNumber, item.key, `${item.label} cannot be greater than ${item.max}.`));
        }
      }
      if (item.options && !item.options.some((option) => option.toLowerCase() === value.toLowerCase())) {
        errors.push(validationError(rowNumber, item.key, `${item.label} must be one of: ${item.options.join(', ')}.`));
      }
      if (item.url && !/^https?:\/\/\S+$/i.test(value) && !/^\/uploads\/\S+$/i.test(value)) {
        errors.push(validationError(rowNumber, item.key, 'Use an http(s) image URL or an /uploads/ path.'));
      }
      if (item.link && !/^\/(?!\/)\S*$/.test(value) && !/^https?:\/\/\S+$/i.test(value)) {
        errors.push(validationError(rowNumber, item.key, 'Link must start with /, http://, or https://.'));
      }
      if (item.date) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) errors.push(validationError(rowNumber, item.key, 'Use a valid date.'));
        else if (date.getTime() <= Date.now()) errors.push(validationError(rowNumber, item.key, 'Expiry date must be in the future.'));
      }
    });

    if (row.price && row.originalPrice && Number(row.price) > Number(row.originalPrice)) {
      errors.push(validationError(rowNumber, 'price', 'Selling price cannot be greater than original price.'));
    }
    if (Object.prototype.hasOwnProperty.call(row, 'category') && row.category) {
      const categoryValue = String(row.category).trim().toLowerCase();
      if (!categoryKeys.has(categoryValue)) {
        errors.push(validationError(rowNumber, 'category', 'Category does not exist. Select an existing category or create it first.'));
      }
    }
    if (row.type?.toLowerCase() === 'percentage' && Number(row.discountValue) > 100) {
      errors.push(validationError(rowNumber, 'discountValue', 'Percentage discount cannot be greater than 100.'));
    }
  });

  config.uniqueFields.forEach((key) => {
    const seen = new Map();
    rows.forEach((row, index) => {
      const value = String(row[key] || '').trim().toLowerCase();
      if (!value) return;
      if (seen.has(value)) errors.push(validationError(index + 1, key, `Duplicates row ${seen.get(value)} in this import.`));
      else seen.set(value, index + 1);
    });
  });
  return errors;
}

function validationError(row, fieldName, message) {
  return { row, field: fieldName, message };
}

function emptyRow(config) {
  return Object.fromEntries(config.fields.map((item) => [item.key, '']));
}

function field(key, label, options = {}) {
  return { key, label, type: 'text', ...options };
}

function numberField(key, label, options = {}) {
  return field(key, label, { type: 'number', ...options });
}

function selectField(key, label, options, extra = {}) {
  return field(key, label, { options, ...extra });
}

function booleanField(key, label, sampleDefault) {
  return selectField(key, label, BOOLEAN_OPTIONS, { sample: String(sampleDefault) });
}

function labelFromKey(value) {
  return String(value || '').replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase());
}

function canValidateProductCategories(entity, loading, loadError, setNotice) {
  if (entity !== 'products') return true;
  if (loading) {
    setNotice({ type: 'error', message: 'Please wait while existing categories are loaded.' });
    return false;
  }
  if (loadError) {
    setNotice({ type: 'error', message: `Categories could not be verified: ${loadError}` });
    return false;
  }
  return true;
}

export function normalizeImportedCsv(config, parsed) {
  const fieldsByHeader = new Map();
  config.fields.forEach((item) => {
    fieldsByHeader.set(normalizeHeader(item.key), item);
    fieldsByHeader.set(normalizeHeader(item.label), item);
    (item.aliases || []).forEach((alias) => fieldsByHeader.set(normalizeHeader(alias), item));
  });

  const mappedHeaders = parsed.headers.map((header) => ({
    original: header,
    fieldConfig: fieldsByHeader.get(normalizeHeader(header)),
  }));
  const unknownHeaders = mappedHeaders.filter((item) => !item.fieldConfig).map((item) => item.original);
  if (unknownHeaders.length) {
    throw new Error(`Unknown CSV column${unknownHeaders.length === 1 ? '' : 's'}: ${unknownHeaders.join(', ')}.`);
  }

  const mappedKeys = mappedHeaders.map((item) => item.fieldConfig.key);
  const duplicateKeys = mappedKeys.filter((key, index) => mappedKeys.indexOf(key) !== index);
  if (duplicateKeys.length) {
    throw new Error(`CSV maps more than one column to: ${[...new Set(duplicateKeys)].join(', ')}.`);
  }

  const missingHeaders = config.fields
    .filter((item) => item.required && !mappedKeys.includes(item.key))
    .map((item) => item.label);
  if (missingHeaders.length) {
    throw new Error(`Required CSV column${missingHeaders.length === 1 ? '' : 's'} missing: ${missingHeaders.join(', ')}.`);
  }

  return parsed.rows.map((sourceRow) => {
    const row = Object.fromEntries(config.fields.map((item) => [item.key, '']));
    mappedHeaders.forEach(({ original, fieldConfig }) => {
      row[fieldConfig.key] = normalizeCsvValue(fieldConfig, sourceRow[original]);
    });
    return row;
  });
}

function normalizeHeader(value) {
  return String(value || '')
    .replace(/\s*\*+\s*$/, '')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function normalizeCsvValue(fieldConfig, incomingValue) {
  const value = String(incomingValue ?? '').trim();
  if (!value) return '';

  if (fieldConfig.options === BOOLEAN_OPTIONS) {
    const normalized = value.toLowerCase();
    if (['yes', 'true', '1'].includes(normalized)) return 'true';
    if (['no', 'false', '0'].includes(normalized)) return 'false';
    return value;
  }

  if (fieldConfig.key === 'batteryHealth' && /^\d+(?:\.\d+)?%$/.test(value)) {
    return value.slice(0, -1);
  }

  if (fieldConfig.key === 'conditionGrade') {
    const legacyGrades = {
      'a+': 'Superb',
      a: 'Good',
      b: 'Fair',
    };
    return legacyGrades[value.toLowerCase()] || value;
  }

  if (fieldConfig.key === 'type' && value.toLowerCase() === 'promotional') {
    return 'Offer';
  }

  return value;
}
