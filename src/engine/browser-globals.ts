// The screens and the server are still plain scripts that expect the rules as global names.
// Remove this file once they import what they need. See docs/TypeScript.md.
import * as engine from './index';

Object.assign(globalThis, engine);
