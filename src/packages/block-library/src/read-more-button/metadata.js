import { extendBlockMeta } from '@kubio/colibri';
import buttonMetadata from '../button/block.json';
import paginationButton from './block.json';
const metadata = extendBlockMeta( buttonMetadata, paginationButton );

export { metadata };
