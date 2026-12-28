import {horizonPoints} from './cmb-object.js';
const data=horizonPoints();
self.postMessage(data,[data.buffer]);
