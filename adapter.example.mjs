// Copy to adapter.mjs. Bind to one stateless generation service.
// Return the exact completion text. Throw only when no completion was received.
export default async function generate({prompt, maxTokens, temperature, config}) {
  throw new Error('No inference service configured')
}
