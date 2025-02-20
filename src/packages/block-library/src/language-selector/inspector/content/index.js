import LanguageSelectorProperties from './language-selector-properties';
import { ContentInspectorControls } from '@kubio/inspectors';

const Content = ({}) => {
	return (
		<ContentInspectorControls>
			<LanguageSelectorProperties />
		</ContentInspectorControls>
	);
};

export { Content };
