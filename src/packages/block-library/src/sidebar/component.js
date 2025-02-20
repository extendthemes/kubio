import { TemplatePartOverlay } from '@kubio/controls';
import {
	withColibriData,
	withDynamicStyles,
	withStyledElements,
} from '@kubio/core';
import { compose } from '@wordpress/compose';
import TemplatePartEdit from '../common/template-part/edit';
import { ElementsEnum } from './elements';
import { dynamicStylesTransforms } from '@kubio/style-manager';

const Component = ( props ) => {
	const { StyledElements, clientId } = props;

	return (
		<TemplatePartOverlay templatePart="sidebar" clientId={ clientId }>
			<TemplatePartEdit
				blockArea="sidebar"
				tagName={ StyledElements.Container }
				{ ...props }
				displayAppender={ true }
			/>
		</TemplatePartOverlay>
	);
};

const Sidebar = compose( withColibriData(), withStyledElements() )( Component );

export { Sidebar };
