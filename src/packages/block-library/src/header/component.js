import { TemplatePartOverlay } from '@kubio/controls';
import { withColibriData, withStyledElements } from '@kubio/core';

import { compose } from '@wordpress/compose';
import TemplatePartEdit from '../common/template-part/edit';

const Component = ( props ) => {
	const { StyledElements, clientId } = props;

	return (
		<TemplatePartOverlay
			templatePart="header"
			clientId={ clientId }
			from="header"
		>
			<TemplatePartEdit
				blockArea="header"
				tagName={ StyledElements.Container }
				{ ...props }
			/>
		</TemplatePartOverlay>
	);
};

const Header = compose( withColibriData(), withStyledElements() )( Component );

export { Header };
