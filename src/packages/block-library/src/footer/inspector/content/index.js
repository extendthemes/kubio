import TemplatePartProperties from '../../../header/inspector/content/template-part-properties';
import { ContentInspectorControls } from '@kubio/inspectors';

const Content = () => (
	<ContentInspectorControls>
		<TemplatePartProperties type={ 'footer' } />
	</ContentInspectorControls>
);
export { Content };
