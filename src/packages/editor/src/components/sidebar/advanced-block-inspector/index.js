import { getNamesOfBlocks } from '@kubio/block-library';
import { TabPanel } from '@kubio/controls';
import { AdvancedIcon, LayoutIcon, StyleIcon } from '@kubio/icons';
import {
	AdvancedStyleBlockInspector,
	BlockInspectorTopControls,
	ContentBlockInspector,
	StyleBlockInspector,
	useCurrentInspectorTab,
} from '@kubio/inspectors';
import { compose } from '@wordpress/compose';
import { useSelect, withSelect } from '@wordpress/data';
import { useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Icon } from '@wordpress/icons';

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
	const [ displayedTab, setDisplayedTab ] = useCurrentInspectorTab();

	const { selectedBlockName } = useSelect( ( select ) => {
		const _selected = select( 'core/block-editor' ).getSelectedBlock();
		return {
			selectedBlockName: _selected?.name,
		};
	} );

	//https://mantis.iconvert.pro/view.php?id=51965
	//When you select a different block name and you where viewing the style/advanced tabs there is a delay from when
	//the new block is selected and to when the active tab is moved to content inside the useCurrentInspectorTab hook
	//As a workaround when a new block is selected we force the render of the content block until the useCurrentInspectorTab
	//tells us to render the content tab that will always happen
	const forceDisplayContentTabRef = useRef( true );

	//We use useMemo instead of useEffect to not lose any renders. If you use useEffect one render will happen with the incorrect tab
	useMemo( () => {
		forceDisplayContentTabRef.current = true;
	}, [ selectedBlockName ] );

	const isEasyMode = useSelect( ( select ) => {
		const { getKubioEditorMode } = select( 'kubio/edit-site' ) || {};
		return getKubioEditorMode?.() === 'simple';
	}, [] );

	const currentTabs = useMemo( () => {
		return panelTabs.filter( ( tab ) => {
			if ( isEasyMode && tab.name === 'advanced' ) {
				return null;
			}

			return tab;
		} );
	}, [ isEasyMode ] );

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
			tabs={ currentTabs }
		>
			{ ( tab ) => {
				let Component = tabs[ tab.name ];
				if ( forceDisplayContentTabRef.current === true ) {
					Component = tabs.content;
					if ( tab.name === 'content' ) {
						forceDisplayContentTabRef.current = false;
					}
				}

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
