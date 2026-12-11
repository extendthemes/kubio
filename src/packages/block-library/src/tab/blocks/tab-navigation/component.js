import {
	withColibriDataAutoSave,
	withRedirectSelectionToParent,
	withStyledElements,
} from '@kubio/core';
import { InteractiveBlockPreview } from '@kubio/controls';
import { transformTemplateToBlock } from '@kubio/utils';
import { BlockContextProvider, BlockList } from '@wordpress/block-editor';
import { compose } from '@wordpress/compose';
import { withSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import _ from 'lodash';
import { TabNavigationDefault } from './default';
import { useTabContext } from '../../context';

const template = TabNavigationDefault;

const Component = ( { computed, StyledElements, tabItems, tabClientId } ) => {
	const { selectTabBlock } = useTabContext();

	const onMouseDown = ( event ) => {
		event.preventDefault();
		event.stopPropagation();
		selectTabBlock();
	};
	const { iconEnabled } = computed;
	const blockContexts = useMemo(
		() =>
			tabItems?.map( ( tabItem ) => ( {
				id: tabItem.clientId,
				slug: _.get( tabItem, 'attributes.slug' ),
				title: _.get( tabItem, 'attributes.title' ),
				iconName: _.get( tabItem, 'attributes.icon' ),
				iconEnabled,
				tabClientId,
			} ) ),
		[ tabItems, iconEnabled ]
	);

	const blockListTemplate = [ transformTemplateToBlock( template[ 0 ] ) ];

	return (
		<StyledElements.Outer onMouseDown={ onMouseDown }>
			{ blockContexts.map( ( blockContext ) => (
				<BlockContextProvider
					key={ blockContext.id }
					value={ blockContext }
				>
					{ /* the tab titles take clicks ( they switch the tab ) */ }
					<InteractiveBlockPreview blocks={ blockListTemplate }>
						<BlockList renderAppender={ false } />
					</InteractiveBlockPreview>
				</BlockContextProvider>
			) ) }
		</StyledElements.Outer>
	);
};

const computed = ( dataHelper ) => {
	const tabDataHelper = dataHelper.withParent();
	const iconEnabled = tabDataHelper.getProp( 'icons.show' );
	return {
		iconEnabled,
	};
};

const TabItemCompose = compose(
	withSelect( ( select, ownProps ) => {
		const { getBlockParents, getBlocksByClientId } =
			select( 'core/block-editor' );
		const { clientId } = ownProps;
		const parents = getBlockParents( clientId );
		const parentBlocks = getBlocksByClientId( parents );

		const tabBlock = _.get( parentBlocks, parentBlocks.length - 1 );
		const tabItems = _.get(
			tabBlock,
			[ 'innerBlocks', 1, 'innerBlocks' ],
			[]
		);
		const tabClientId = _.get( tabBlock, 'clientId' );
		return {
			tabItems,
			tabBlock,
			tabClientId,
		};
	} ),
	withColibriDataAutoSave( computed ),
	withStyledElements(),
	withRedirectSelectionToParent( { skipKubioEditorCheck: true } )
);

const TabNavigation = TabItemCompose( Component );

export { TabNavigation };
