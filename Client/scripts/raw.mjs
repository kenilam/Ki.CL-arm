import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

// Vite's `?raw` imports, for the tests: the file's text as the default export of a module of its own.
registerHooks({
  resolve: (specifier, context, next) => {
    if (!specifier.endsWith('?raw')) {
      return next(specifier, context);
    }

    const { url } = next(specifier.slice(0, -4), context);
    const text = JSON.stringify(readFileSync(new URL(url), 'utf8'));

    return {
      url: `data:text/javascript,export default ${encodeURIComponent(text)};`,
      shortCircuit: true,
    };
  },
});
