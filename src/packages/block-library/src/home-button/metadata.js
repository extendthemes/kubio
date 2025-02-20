import { extendBlockMeta } from '@kubio/colibri';
import buttonMetadata from '../button/block.json';
import homeButton from './block.json';
const metadata = extendBlockMeta( buttonMetadata, homeButton );

export { metadata };
