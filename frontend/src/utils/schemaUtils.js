/**
 * Evaluate x-show-when condition for a field
 */
export function evaluateShowWhen(fieldDef, formData) {
  if (!fieldDef || !fieldDef['x-show-when']) {
    return true;
  }
  const { field, equals } = fieldDef['x-show-when'];
  return formData[field] === equals;
}

/**
 * Compute diff between two schemas (property-level)
 * Returns { added: [], removed: [], modified: [] }
 */
export function computeSchemaDiff(oldSchema, newSchema) {
  const diff = {
    added: [],
    removed: [],
    modified: [],
  };

  if (!oldSchema || !newSchema) return diff;

  const oldProps = oldSchema.properties || {};
  const newProps = newSchema.properties || {};

  const oldKeys = new Set(Object.keys(oldProps));
  const newKeys = new Set(Object.keys(newProps));

  for (const key of newKeys) {
    if (!oldKeys.has(key)) {
      diff.added.push(key);
    } else if (JSON.stringify(oldProps[key]) !== JSON.stringify(newProps[key])) {
      diff.modified.push(key);
    }
  }

  for (const key of oldKeys) {
    if (!newKeys.has(key)) {
      diff.removed.push(key);
    }
  }

  return diff;
}

/**
 * Format diff as display lines with +/- prefixes
 */
export function formatDiffLines(diff) {
  const lines = [];

  for (const field of diff.added) {
    lines.push({ type: 'added', text: `+ ${field}` });
  }
  for (const field of diff.removed) {
    lines.push({ type: 'removed', text: `- ${field}` });
  }
  for (const field of diff.modified) {
    lines.push({ type: 'modified', text: `~ ${field}` });
  }

  return lines;
}
