import { ContentInspectorControls } from '@kubio/inspectors';
import { AccordionProperties } from './accordion-properties';

const Content = ( props ) => {
	return (
		<ContentInspectorControls>
			<AccordionProperties { ...props } />
		</ContentInspectorControls>
	);
};

export { Content };
