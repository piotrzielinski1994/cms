// `payload run` cannot import the static assets that the Payload config pulls in.
export async function load(url, context, nextLoad) {
  if (/\.(webp|png|jpe?g|svg)(\?|$)/.test(url)) {
    const source = `export default { src: ${JSON.stringify(url)}, width: 1, height: 1 };`;
    return { format: 'module', shortCircuit: true, source };
  }
  return nextLoad(url, context);
}
