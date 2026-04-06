import { ContentInspectorControls } from '@kubio/inspectors';
import ButtonProperties from './button-properties';

const Content = ( {
	withAlign = true,
	withRecommendationsControl = false,
	buttonPropsAfter,
	buttonPropsBefore,
} ) => {
	return (
		<ContentInspectorControls>
			<ButtonProperties
				withAlign={ withAlign }
				buttonPropsAfter={ buttonPropsAfter }
				buttonPropsBefore={ buttonPropsBefore }
				withRecommendationsControl={ withRecommendationsControl }
			/>
		</ContentInspectorControls>
	);
};

export { Content };
