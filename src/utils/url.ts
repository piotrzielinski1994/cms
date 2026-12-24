const toPath = (segments: string[]) => {
  return `/${segments.join('/')}`;
};

const joinPath = (base: string, ...segments: string[]) => {
  return `${base.replace(/\/$/, '')}/${segments.map(encodeURIComponent).join('/')}`;
};

export { joinPath, toPath };
