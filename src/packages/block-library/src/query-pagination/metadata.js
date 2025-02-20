import { extendBlockMeta } from '@kubio/colibri';
import rowMetadata from '../row/block.json';
import paginationMetadata from './block.json';
const metadata = extendBlockMeta( rowMetadata, paginationMetadata );

export { metadata };
