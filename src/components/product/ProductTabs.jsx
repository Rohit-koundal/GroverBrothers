import { useState } from 'react';
import { BatteryCharging, FileText, HardDrive, ListChecks, PackageCheck } from 'lucide-react';
import './ProductTabs.css';

const tabs = [
  { key: 'description', label: 'Description', icon: FileText },
  { key: 'details', label: 'Details', icon: ListChecks },
  { key: 'fit', label: 'Storage & Memory', icon: HardDrive },
  { key: 'care', label: 'Battery & Warranty', icon: BatteryCharging },
  { key: 'shipping', label: 'Shipping & Returns', icon: PackageCheck },
];

export default function ProductTabs({ product }) {
  const [activeTab, setActiveTab] = useState('description');

  const description =
    product?.description ||
    product?.shortDescription ||
    'A quality-checked mobile phone from Grover Brothers, backed by clear condition grading, warranty and responsive support.';

  const highlights = product?.highlights?.length
    ? product.highlights
    : ['Quality checked', 'Warranty included', 'Securely packed', 'Support you can reach'];

  return (
    <section className="sc-tabs">
      <div className="sc-tabs__nav" role="tablist" aria-label="Product details tabs">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              className={`sc-tabs__tab${activeTab === tab.key ? ' sc-tabs__tab--active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <Icon className="sc-tabs__icon" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="sc-tabs__panel">
        {activeTab === 'description' && (
          <>
            <p>{description}</p>
            <div className="sc-tabs__chips">
              {highlights.slice(0, 4).map((item) => (
                <span key={item} className="sc-tabs__chip">
                  {item}
                </span>
              ))}
            </div>
          </>
        )}

        {activeTab === 'details' && (
          <dl className="sc-tabs__details">
            <div>
              <dt>Category</dt>
              <dd>{product?.category || '-'}</dd>
            </div>
            <div>
              <dt>Condition</dt>
              <dd>{[product?.condition, product?.conditionGrade].filter(Boolean).join(' · ') || 'New · Sealed'}</dd>
            </div>
            <div>
              <dt>Network</dt>
              <dd>{product?.network || '5G / 4G / Wi-Fi'}</dd>
            </div>
            <div>
              <dt>Model</dt>
              <dd>{product?.modelNumber || product?.sku || '-'}</dd>
            </div>
          </dl>
        )}

        {activeTab === 'fit' && (
          <p>Storage: {product?.storage || product?.sizes?.[0] || '128GB'} · RAM: {product?.ram || 'See device specifications'}</p>
        )}

        {activeTab === 'care' && (
          <p>{product?.batteryHealth ? `${product.batteryHealth}% verified battery health. ` : ''}{product?.warrantyMonths ?? 6}-month warranty. {product?.imeiVerified ? 'IMEI verified.' : ''}</p>
        )}

        {activeTab === 'shipping' && (
          <p>{product?.returnPolicy || 'Free insured shipping on eligible phone orders. 7-day replacement is available for verified functional issues; warranty terms vary by condition.'}</p>
        )}
      </div>
    </section>
  );
}
