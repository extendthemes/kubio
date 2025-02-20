import { LayoutSection } from './layout';
import { SpacingSection } from '../../../section/inspector/content/spacing';
import { ContentInspectorControls } from '@kubio/inspectors';

const Content = () => {
	return (
		<ContentInspectorControls>
			<LayoutSection />
			<SpacingSection />
		</ContentInspectorControls>
	);
};

export { Content };
