import {config} from 'dotenv';
import path from 'node:path';
import {serverRoot} from './paths.js';
config({path:path.join(serverRoot,'.env'),quiet:true});
