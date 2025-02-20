import { StyleInspectorControls } from '@kubio/inspectors';
import { ImageStyleProperties } from './image';
import { CaptionStyleProperties } from './caption';

const Style = () => {
	return (
		<StyleInspectorControls>
			<ImageStyleProperties />
			<CaptionStyleProperties />
		</StyleInspectorControls>
	);
};

export { Style };
