// kubio start: the package entry replaces wp.blockEditor; upstream's index.js is ./gutentag-block-editor.js
import * as KubioBlockEditor from './gutentag-block-editor';

// eslint-disable-next-line no-undef
wp.blockEditor = KubioBlockEditor;
window.isKubioBlockEditor = true;

export default KubioBlockEditor;
// kubio end
