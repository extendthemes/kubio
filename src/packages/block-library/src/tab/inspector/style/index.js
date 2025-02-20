import { StyleInspectorControls } from '@kubio/inspectors';
import Content from './content';
import TabItems from './tab-items';

const Style = () => {
	return (
		<StyleInspectorControls>
			<TabItems />
			<Content />
		</StyleInspectorControls>
	);
};

export { Style };
