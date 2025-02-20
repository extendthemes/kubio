import { TemplatePartOverlay } from '@kubio/controls';
import { withColibriData, withStyledElements } from '@kubio/core';
import { compose } from '@wordpress/compose';
import TemplatePartEdit from '../common/template-part/edit';

const Component = ( props ) => {
	const { StyledElements, clientId } = props;
	return (
		<TemplatePartOverlay
			templatePart="footer"
			clientId={ clientId }
			from="footer"
		>
			<TemplatePartEdit
				blockArea="footer"
				tagName={ StyledElements.Container }
				{ ...props }
			/>
		</TemplatePartOverlay>
	);
};

const Footer = compose( withColibriData(), withStyledElements() )( Component );

export { Footer };
