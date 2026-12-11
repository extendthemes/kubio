import { getNamesOfBlocks } from '@kubio/block-library';
import { TabPanel } from '@kubio/controls';
import { AdvancedIcon, LayoutIcon, StyleIcon } from '@kubio/icons';
import {
	AdvancedStyleBlockInspector,
	BlockInspectorTopControls,
	ContentBlockInspector,
	StyleBlockInspector,
} from '@kubio/inspectors';
import { compose } from '@wordpress/compose';
import { useDispatch, useSelect, withSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { Icon } from '@wordpress/icons';
import { STORE_KEY } from '../../store/constants';

const tabs = {
	content: () => <ContentBlockInspector />,
	style: () => <StyleBlockInspector />,
	advanced: () => <AdvancedStyleBlockInspector />,
};

const NamesOfBlocks = getNamesOfBlocks();

const layoutBlocks = [
	NamesOfBlocks.HEADER,
	NamesOfBlocks.FOOTER,
	NamesOfBlocks.QUERY_LAYOUT,
	NamesOfBlocks.HERO,
	NamesOfBlocks.SECTION,
	NamesOfBlocks.ROW,
	NamesOfBlocks.COLUMN,
	NamesOfBlocks.QUERY,
	NamesOfBlocks.LOOP,
	NamesOfBlocks.LOOP_ITEM,
];

const ContentTitle = () => {
	const selectedBlockName = useSelect(
		( select ) => select( 'core/block-editor' ).getSelectedBlock()?.name
	);

	let label = __( 'Layout', 'kubio' );

	if ( layoutBlocks.indexOf( selectedBlockName ) === -1 ) {
		label = __( 'Content', 'kubio' );
	}

	return (
		<span className={ 'kubio-tab-panel' }>
			<Icon icon={ LayoutIcon } />
			<span className={ 'kubio-tab-panel-text' }>{ label }</span>
		</span>
	);
};

const styleTitle = () => {
	return (
		<span className={ 'kubio-tab-panel' }>
			<Icon icon={ StyleIcon } />
			<span className={ 'kubio-tab-panel-text' }>
				{ __( 'Style', 'kubio' ) }
			</span>
		</span>
	);
};

const advancedTitle = () => {
	return (
		<span className={ 'kubio-tab-panel' }>
			<Icon icon={ AdvancedIcon } />
			<span className={ 'kubio-tab-panel-text' }>
				{ __( 'Advanced', 'kubio' ) }
			</span>
		</span>
	);
};

const panelTabs = [
	{
		name: 'content',
		title: ContentTitle,
		className: 'tab-content',
	},
	{
		name: 'style',
		title: styleTitle,
		className: 'tab-style',
	},
	{
		name: 'advanced',
		title: advancedTitle,
		className: 'tab-advanced',
	},
];

const SimpleInspector = () => {
	const Component = tabs.content;
	return (
		<div
			className={ 'kubio-block-inspector-tab-content default-inspector' }
		>
			<BlockInspectorTopControls.Slot bubblesVirtually />
			<Component />
		</div>
	);
};

const AdvancedBlockInspector = ( { isBlockSelected, supportsKubio } ) => {
	const { displayedTab } = useSelect( ( select ) => {
		return {
			displayedTab: select( STORE_KEY ).getBlockInspectorTab(),
		};
	} );

	const { setBlockInspectorTab: setDisplayedTab } = useDispatch( STORE_KEY );

	if ( ! isBlockSelected ) {
		return null;
	}

	if ( ! supportsKubio ) {
		return <SimpleInspector />;
	}

	return (
		<TabPanel
			className="kubio-advanced-block-inspector"
			currentTab={ displayedTab }
			onSelect={ setDisplayedTab }
			tabs={ panelTabs }
		>
			{ ( tab ) => {
				const Component = tabs[ tab.name ];

				return (
					<div
						className={
							'kubio-block-inspector-tab-content kubio-inspector'
						}
					>
						<BlockInspectorTopControls.Slot bubblesVirtually />
						<Component />
					</div>
				);
			} }
		</TabPanel>
	);
};

export default compose(
	withSelect( ( select ) => {
		const { getSelectedBlock } = select( 'core/block-editor' );
		const { hasBlockSupport } = select( 'core/blocks' );
		const block = getSelectedBlock();

		return {
			isBlockSelected: block && block.clientId,
			supportsKubio:
				block &&
				( block.name.startsWith( 'kubio/' ) ||
					block.name === 'core/post-content' ||
					hasBlockSupport( block.name, 'kubio' ) ),
		};
	} )
)( AdvancedBlockInspector );
