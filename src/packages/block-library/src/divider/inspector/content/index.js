import DividerProperties from './divider-properties';
import { ContentInspectorControls } from '@kubio/inspectors';

const Content = ( props ) => {
	return (
		<ContentInspectorControls>
			<DividerProperties />
		</ContentInspectorControls>
	);
};

export { Content };
