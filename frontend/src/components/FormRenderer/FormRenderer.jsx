import { useState, useEffect } from 'react';
import { evaluateShowWhen } from '../../utils/schemaUtils.js';

export default function FormRenderer({ schema }) {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (!schema?.properties) {
      setFormData({});
      return;
    }

    const defaults = {};
    for (const [key, def] of Object.entries(schema.properties)) {
      defaults[key] = def.type === 'boolean' ? false : '';
    }
    setFormData(defaults);
  }, [schema]);

  if (!schema || !schema.properties) {
    return (
      <section className="glass-panel" data-testid="form-renderer-pane">
        <div style={{ display: 'flex', minHeight: '300px', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center' }}>
          <div style={{ marginBottom: '1rem', display: 'flex', height: '56px', width: '56px', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>draft</span>
          </div>
          <h3 className="font-headline" style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>No Form Yet</h3>
          <p style={{ maxWidth: '400px', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            Describe a form in chat and the live renderer will appear here with generated fields and validations.
          </p>
        </div>
      </section>
    );
  }

  const properties = Object.entries(schema.properties);
  const formTitle = schema.title || 'Generated Form';

  const handleChange = (fieldName, value) => {
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
  };

  const isRequired = (fieldName) => Array.isArray(schema.required) && schema.required.includes(fieldName);

  return (
    <section className="glass-panel" data-testid="form-renderer-pane" style={{ overflow: 'hidden' }}>
      <div style={{ borderBottom: '1px solid var(--border-subtle)', padding: '1.5rem 2rem' }}>
        <div style={{ marginBottom: '0.5rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
          <h3 className="font-headline" style={{ fontSize: '1.5rem', fontWeight: '800' }}>{formTitle}</h3>
          <span className="badge badge-primary">AI Draft</span>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Review the generated structure and refine labels, field constraints, and conditional visibility.
        </p>
      </div>

      <form onSubmit={(e) => e.preventDefault()} style={{ padding: '2rem', maxHeight: '640px', overflowY: 'auto' }}>
        <div style={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', background: 'var(--bg-surface-solid)', padding: '2rem' }}>
          
          <div style={{ marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-subtle)' }}>
            <h4 className="font-headline" style={{ fontSize: '1.125rem', fontWeight: '700' }}>Form Fields</h4>
            <p style={{ marginTop: '0.25rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
              {properties.length} total fields
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {properties.map(([fieldName, fieldDef]) => {
              const visible = evaluateShowWhen(fieldDef, formData);
              if (!visible) return null;

              return (
                <div key={fieldName} data-testid={`field-${fieldName}`} className="animate-fade-in">
                  {renderField(fieldName, fieldDef, formData[fieldName], handleChange, isRequired(fieldName))}
                </div>
              );
            })}
          </div>
          
        </div>
      </form>
    </section>
  );
}

function renderField(name, def, value, onChange, required) {
  const label = def.title || name;
  const type = def.type;
  
  const labelStyle = {
    display: 'block', fontSize: '0.75rem', fontWeight: '600', letterSpacing: '0.05em', 
    textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.5rem'
  };

  const reqIndicator = required ? <span style={{ color: 'var(--status-error)', marginLeft: '4px' }}>*</span> : null;

  if (type === 'boolean') {
    return (
      <label style={{
        display: 'flex', cursor: 'pointer', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem',
        borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'var(--bg-input)',
        padding: '0.75rem 1rem'
      }}>
        <span style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-primary)' }}>
          {label}{reqIndicator}
        </span>
        <span style={{ position: 'relative', display: 'inline-flex', height: '24px', width: '44px', alignItems: 'center' }}>
          <input
            id={`field-input-${name}`}
            type="checkbox"
            name={name}
            checked={!!value}
            onChange={(e) => onChange(name, e.target.checked)}
            style={{ position: 'absolute', width: 0, height: 0, opacity: 0 }}
          />
          <span style={{
            display: 'inline-block', height: '24px', width: '44px', borderRadius: 'var(--radius-full)',
            background: value ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.2)',
            transition: 'var(--transition-fast)',
            boxShadow: value ? 'var(--shadow-neon)' : 'none'
          }} />
          <span style={{
            position: 'absolute', left: '2px', top: '2px', height: '20px', width: '20px', borderRadius: '50%',
            background: 'white', transition: 'var(--transition-fast)',
            transform: value ? 'translateX(20px)' : 'translateX(0)'
          }} />
        </span>
      </label>
    );
  }

  if (def.enum) {
    return (
      <div>
        <label style={labelStyle} htmlFor={`field-input-${name}`}>
          {label}{reqIndicator}
        </label>
        <div style={{ position: 'relative' }}>
          <select
            id={`field-input-${name}`}
            name={name}
            value={value || ''}
            onChange={(e) => onChange(name, e.target.value)}
            className="input-base"
            required={required}
            style={{ appearance: 'none', paddingRight: '2rem' }}
          >
            <option value="">Select {label}...</option>
            {def.enum.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          <span className="material-symbols-outlined" style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)' }}>expand_more</span>
        </div>
      </div>
    );
  }

  if (type === 'number' || type === 'integer') {
    return (
      <div>
        <label style={labelStyle} htmlFor={`field-input-${name}`}>
          {label}{reqIndicator}
        </label>
        <input
          id={`field-input-${name}`}
          type="number"
          name={name}
          value={value}
          onChange={(e) => onChange(name, e.target.value === '' ? '' : Number(e.target.value))}
          className="input-base"
          min={def.minimum}
          max={def.maximum}
          step={type === 'integer' ? 1 : 'any'}
          required={required}
          placeholder={def.description || `Enter ${label.toLowerCase()}`}
        />
      </div>
    );
  }

  if (type === 'string' && def.format === 'date') {
    return (
      <div>
        <label style={labelStyle} htmlFor={`field-input-${name}`}>
          {label}{reqIndicator}
        </label>
        <input
          id={`field-input-${name}`}
          type="date"
          name={name}
          value={value}
          onChange={(e) => onChange(name, e.target.value)}
          className="input-base"
          required={required}
          style={{ colorScheme: 'dark' }}
        />
      </div>
    );
  }

  if (type === 'string' && (def.maxLength > 200 || def.format === 'textarea')) {
    return (
      <div>
        <label style={labelStyle} htmlFor={`field-input-${name}`}>
          {label}{reqIndicator}
        </label>
        <textarea
          id={`field-input-${name}`}
          name={name}
          value={value}
          onChange={(e) => onChange(name, e.target.value)}
          className="input-base"
          required={required}
          minLength={def.minLength}
          maxLength={def.maxLength}
          rows={4}
          style={{ minHeight: '110px', resize: 'vertical' }}
          placeholder={def.description || `Enter ${label.toLowerCase()}`}
        />
      </div>
    );
  }

  const inputType = def.format === 'email' ? 'email' : def.format === 'uri' ? 'url' : 'text';

  return (
    <div>
      <label style={labelStyle} htmlFor={`field-input-${name}`}>
        {label}{reqIndicator}
      </label>
      <input
        id={`field-input-${name}`}
        type={inputType}
        name={name}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        className="input-base"
        required={required}
        minLength={def.minLength}
        maxLength={def.maxLength}
        pattern={def.pattern}
        placeholder={def.description || `Enter ${label.toLowerCase()}`}
      />
    </div>
  );
}
