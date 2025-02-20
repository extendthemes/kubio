import {
	withColibriDataAutoSave,
	withDispatchWpBLock,
	withStyledElements,
} from '@kubio/core';
import { compose } from '@wordpress/compose';
import { __ } from '@wordpress/i18n';
import { getTagName } from '../heading/config';
import { ElementsEnum } from './elements';

const pageTitle = __( 'Page title', 'kubio' );

const Component = ( props ) => {
	const { StyledElements } = props;

	return (
		<StyledElements.Container>
			<span dangerouslySetInnerHTML={ { __html: pageTitle } } />
		</StyledElements.Container>
	);
};

const stylesMapper = ( { computed, dataHelper } = {} ) => {
	return {
		[ ElementsEnum.CONTAINER ]: {
			tag: computed?.tagName,
			'data-kubio': dataHelper.block.name,
		},
	};
};

const computed = ( dataHelper ) => {
	const tagName = getTagName( dataHelper );
	return { tagName };
};

const PageTitleCompose = compose(
	withColibriDataAutoSave( computed ),
	withStyledElements( stylesMapper ),
	withDispatchWpBLock
);

const PageTitle = PageTitleCompose( Component );
export { PageTitle };
