import { extendBlockMeta } from '@kubio/colibri';
import textMetadata from '../text/block.json';
import postExcerpt from './block.json';
const metadata = extendBlockMeta( textMetadata, postExcerpt );

export { metadata };
