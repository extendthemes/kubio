import TemplatePartProperties from '../../../header/inspector/content/template-part-properties';
import { ContentInspectorControls } from '@kubio/inspectors';

const Content = () => {
	return (
		<ContentInspectorControls>
			<TemplatePartProperties type={ 'sidebar' } />
		</ContentInspectorControls>
	);
};

export { Content };
