// Replaces {name}-style placeholders: interpolate('Hello {name}', { name: 'Abebe' }).
export const interpolate = (text, vars) =>
  vars ? text.replace(/\{(\w+)\}/g, (match, key) => (vars[key] !== undefined ? String(vars[key]) : match)) : text;

// Looks `text` up in `dictionary`; an untranslated string is returned unchanged (English).
export const translate = (dictionary, text, vars) => {
  const source = String(text ?? '');
  return interpolate(dictionary?.[source] ?? source, vars);
};
