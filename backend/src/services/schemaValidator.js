import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

export function validateSchema(schema) {
  if (!schema || typeof schema !== 'object') {
    return { valid: false, errors: ['Schema must be a non-null object'] };
  }

  const metaValid = ajv.validateSchema(schema);
  if (!metaValid) {
    return {
      valid: false,
      errors: (ajv.errors || []).map((e) => `${e.instancePath || '/'} ${e.message}`),
    };
  }

  try {
    ajv.compile(schema);
  } catch (compileError) {
    return {
      valid: false,
      errors: [compileError.message],
    };
  }

  if (schema.type !== 'object') {
    return { valid: false, errors: ['Root schema type must be "object"'] };
  }

  if (!schema.properties || typeof schema.properties !== 'object') {
    return { valid: false, errors: ['Root schema must include a "properties" object'] };
  }

  if (Object.keys(schema.properties).length === 0) {
    return { valid: false, errors: ['Schema must define at least one property'] };
  }

  for (const [key, prop] of Object.entries(schema.properties)) {
    if (!prop || typeof prop !== 'object') {
      return { valid: false, errors: [`Property "${key}" must be an object`] };
    }
    if (!prop.type) {
      return { valid: false, errors: [`Property "${key}" must have a "type" field`] };
    }
    const allowedTypes = ['string', 'number', 'integer', 'boolean', 'array', 'object'];
    if (!allowedTypes.includes(prop.type)) {
      return { valid: false, errors: [`Property "${key}" has invalid type "${prop.type}"`] };
    }
  }

  for (const [key, prop] of Object.entries(schema.properties)) {
    if (prop['x-show-when']) {
      const showWhen = prop['x-show-when'];
      if (!showWhen.field || showWhen.equals === undefined) {
        return {
          valid: false,
          errors: [`x-show-when in "${key}" must have "field" and "equals" properties`],
        };
      }
      if (!schema.properties[showWhen.field]) {
        return {
          valid: false,
          errors: [`x-show-when in "${key}" references non-existent field "${showWhen.field}"`],
        };
      }
    }
  }

  if (schema.required && Array.isArray(schema.required)) {
    for (const field of schema.required) {
      if (!schema.properties[field]) {
        return {
          valid: false,
          errors: [`Required field "${field}" not found in properties`],
        };
      }
    }
  }

  return { valid: true, errors: [] };
}
