import {
	withColibriData,
	withRedirectSelectionToParent,
	withStyledElements,
} from '@kubio/core';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import classnames from 'classnames';
import { useKubioInnerBlockProps } from '../../../common/hooks/use-kubio-inner-block-props';
import { useTabContext } from '../../context';
import { ElementsEnum } from './elements';

const Component = ( { StyledElements } ) => {
	const innerBlocksProps = useKubioInnerBlockProps(
		{},
		{
			templateLock: false,
		}
	);

	return (
		<StyledElements.Inner>
			<StyledElements.Content { ...innerBlocksProps } />
		</StyledElements.Inner>
	);
};

const stylesMapper = ( { computed } = {} ) => {
	return {
		[ ElementsEnum.INNER ]: {
			className: classnames( {
				'h-tabs-content-active': computed.isTabActive,
				hide: ! computed.isTabActive,
			} ),
		},
	};
};
const computed = ( dataHelper, ownProps ) => {
	const { isTabActive } = ownProps;
	const slug = dataHelper.getAttribute( 'slug' );
	return { slug, isTabActive };
};

const TabItemCompose = compose(
	createHigherOrderComponent( ( WrappedComponent ) => ( ownProps ) => {
		const { clientId } = ownProps;
		const { currentTabClientId } = useTabContext();
		const isActive = currentTabClientId === clientId;
		return <WrappedComponent { ...ownProps } isTabActive={ isActive } />;
	} ),
	withColibriData( computed ),
	withStyledElements( stylesMapper ),
	withRedirectSelectionToParent()
);

const TabItem = TabItemCompose( Component );

export { TabItem };
