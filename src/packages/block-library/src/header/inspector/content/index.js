import TemplatePartProperties from './template-part-properties';
import { ContentInspectorControls } from '@kubio/inspectors';

const Content = () => {
	return (
		<ContentInspectorControls>
			<TemplatePartProperties type={ 'header' } />
		</ContentInspectorControls>
	);
};

export { Content };
