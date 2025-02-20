import {
	refreshOnParentChange,
	withColibriDataAutoSave,
	withRedirectSelectionToParent,
	withStyledElements,
} from '@kubio/core';
import { compose } from '@wordpress/compose';

import { CanvasIcon, LinkWrapper } from '@kubio/controls';
import { withSelect } from '@wordpress/data';
import _ from 'lodash';
import { ElementsEnum } from './elements';

const Component = ( props ) => {
	const { StyledElements, computed } = props;
	const { isLastChild, isFirstChild, text, link, dividerEnabled } = computed;

	return (
		<StyledElements.Item>
			{ isFirstChild && (
				<StyledElements.DividerWrapper
					className={ 'first-el-spacer' }
				/>
			) }
			<LinkWrapper link={ link }>
				<StyledElements.TextWrapper>
					<StyledElements.Icon tag={ CanvasIcon } />
					<StyledElements.Text
						dangerouslySetInnerHTML={ { __html: text } }
					/>
				</StyledElements.TextWrapper>
			</LinkWrapper>

			{ isLastChild && (
				<StyledElements.DividerWrapper className={ 'last-el-spacer' } />
			) }
			<StyledElements.DividerWrapper>
				{ dividerEnabled && <StyledElements.Divider /> }
			</StyledElements.DividerWrapper>
		</StyledElements.Item>
	);
};

const stylesMapper = ( { computed } = {} ) => {
	const { item, icon, disabledItem } = computed;

	return {
		[ ElementsEnum.ITEM ]: {
			name: item,
			className: () => {
				const classes = [];
				if ( disabledItem ) {
					classes.push( 'kubio-is-disabled' );
				}

				return classes;
			},
		},

		[ ElementsEnum.ICON ]: {
			name: icon,
		},
	};
};

const computed = ( dataHelper ) => {
	const parentDataHelper = dataHelper.withParent();
	const dividerEnabled = parentDataHelper.getProp( 'divider.enabled' );
	const siblings = dataHelper.withSiblings();
	const isFirstChild =
		_.get( siblings, [ 0, 'clientId' ] ) === dataHelper.clientId;
	const isLastChild =
		_.get( siblings, [ siblings.length - 1, 'clientId' ] ) ===
		dataHelper.clientId;
	let text = dataHelper.getAttribute( 'text' );
	text = text.replace( /\r?\n/g, '<br />' );

	const disabledItem = dataHelper.getAttribute( 'disabledItem' );

	return {
		isLastChild,
		isFirstChild,
		item: dataHelper.getAttribute( 'item' ),
		icon: dataHelper.getAttribute( 'icon' ),
		link: ! disabledItem ? dataHelper.getAttribute( 'link' ) : null,
		text,
		dividerEnabled,
		disabledItem,
	};
};

const IconListItemCompose = compose(
	//this is needed for when items are added/deleted or the order changes. We need to refresh the use computed to see
	//if the item is first or last.
	withSelect( ( select, { clientId } ) => {
		const parentClientId =
			select( 'core/block-editor' ).getBlockRootClientId( clientId );
		const siblings =
			select( 'core/block-editor' ).getBlocks( parentClientId );
		return {
			siblings,
		};
	} ),
	refreshOnParentChange( true ),
	withColibriDataAutoSave( computed ),
	withStyledElements( stylesMapper ),
	withRedirectSelectionToParent()
);

const IconListItem = IconListItemCompose( Component );

export { IconListItem };
