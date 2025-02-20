import { ContentInspectorControls } from '@kubio/inspectors';
import TabProperties from './tab-properties';

const Content = ( props ) => {
	return (
		<ContentInspectorControls>
			<TabProperties { ...props } />
		</ContentInspectorControls>
	);
};

export { Content };
