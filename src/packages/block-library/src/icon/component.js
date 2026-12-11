import { compose } from '@wordpress/compose';
import {
	withColibriData,
	withStyledElements,
	withRedirectSelectionToParentCondition,
} from '@kubio/core';
import { ElementsEnum } from './elements';
import { LinkWrapper, CanvasIcon } from '@kubio/controls';
import { addFilter } from '@wordpress/hooks';
import NamesOfBlocks from '../blocks-list';

const Component = ( props ) => {
	const { computed, StyledElements } = props;
	const { name, link } = computed;
	return (
		<StyledElements.Outer>
			<LinkWrapper link={ link }>
				<StyledElements.Inner tag={ CanvasIcon } name={ name } />
			</LinkWrapper>
		</StyledElements.Outer>
	);
};

const stylesMapper = () => {
	return {
		[ ElementsEnum.OUTER ]: {},
		[ ElementsEnum.INNER ]: {},
	};
};

const computed = ( dataHelper ) => {
	return {
		name: dataHelper.getAttribute( 'name' ),
		link: dataHelper.getAttribute( 'link' ),
	};
};

const IconCompose = compose(
	withColibriData( computed ),
	withStyledElements( stylesMapper ),
	withRedirectSelectionToParentCondition( [ NamesOfBlocks.DOWN_ARROW ], {
		skipKubioEditorCheck: true,
	} )
);

const Icon = IconCompose( Component );
const IconSave = IconCompose( Component );

addFilter(
	'kubio.allowedRightClick',
	'kubio.allowedRightClick.icon',
	( currentValue, dataHelper ) => {
		if ( dataHelper.blockName !== NamesOfBlocks.ICON ) {
			return currentValue;
		}

		const parentBlockName = dataHelper.getParentBlockName();

		if ( parentBlockName === NamesOfBlocks.SLIDER_ARROW ) {
			return false;
		}

		return currentValue;
	}
);

export { Icon, IconSave };
