import { StyleInspectorControls } from '@kubio/inspectors';
import { AccordionPanel } from './accordion';
import { TilesPanel } from './titles';
import { IconPanel } from './icon';
import { ContentPanel } from './content';

const Style = () => {
	return (
		<StyleInspectorControls>
			<AccordionPanel />
			<TilesPanel />
			<IconPanel />
			<ContentPanel />
		</StyleInspectorControls>
	);
};

export { Style };
