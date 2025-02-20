import { LayoutSection } from './layout';
import { SpacingSection } from './spacing';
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
