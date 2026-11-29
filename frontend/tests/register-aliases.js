import * as nodeModule from 'node:module';

import { load, resolve } from './alias-loader.js';

if (typeof nodeModule.registerHooks === 'function') {
  nodeModule.registerHooks({ resolve, load });
} else if (typeof nodeModule.register === 'function') {
  nodeModule.register('./alias-loader.js', import.meta.url);
}
