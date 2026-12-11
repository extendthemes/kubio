import { STORE_KEY } from '@kubio/constants';
import {
	GutentagSelectControl,
	PopoverOptionsButton,
	RangeWithPath,
	RangeWithUnitWithPath,
	SelectWithIconControl,
	SeparatorHorizontalLine,
	ToggleControl,
	ToggleGroup,
	ToggleGroupWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import {
	DataHelperDefaultOptionsContext,
	WithDataPathTypes,
	useAncestorContext,
	useDataHelperDefaultOptionsContext,
	withComputedData,
	withObserveOtherBlocks,
} from '@kubio/core';
import { ProMoreOptions } from '@kubio/pro';
import { findBlockByName, generateId, walkBlocks } from '@kubio/utils';
import { Button } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import {
	dispatch as rootDispatch,
	select as rootSelect,
	useDispatch,
	useSelect,
} from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { useAIDataWrapped } from '../../../common/hooks/use-ai-data-wrapped';
import { insertDummyItems } from '../../../hero/inspector/content/controls/hero-layout/config';
import { NamesOfBlocks } from '../../blocks';
import {
	findTopBarBlock,
	useDefaultTopBarBlock,
} from '../../blocks/navigation/data/top-bar';
import { NavigationElementsEnum } from '../../blocks/navigation/elements';
import {
	StickyStartAtValues,
	animationConfig,
	animationNameValues,
	stickyStartAtItemsOptions,
	widthTypesOptions,
} from '../../config';
import {
	NavLayoutsEnum,
	NavLayoutsOptions,
	NavLayoutsStickyOptions,
} from '../../config/navigation-types';
import {
	detectLayoutType,
	updateLayoutType,
	updateStickyLayoutType,
} from '../../config/utils';
import { useFrontPageNavigation } from './use-front-page-navigation';

const blockEditorStore = 'core/block-editor';

let StickyOnScroll = () => null;


const LayoutSection_ = ( {
	computed,
	dataHelper,
	withPanel = true,
	withContainerWidth = true,
} ) => {
	const {
		layoutTypeProps,
		showTopBar,
		sticky,
		stickyOptions,
		topBarWidth,
		overlap,
	} = computed;

	const overwrite = {
		defaultOptions: { ancestor: '' },
	};
	const defaultsValue = useDataHelperDefaultOptionsContext( overwrite );

	const { showCopyFrontpage, onCopyFrontNavigationChange } =
		useFrontPageNavigation( dataHelper );

	const content = (
		<>
			<DataHelperDefaultOptionsContext.Provider value={ defaultsValue }>
				{ showCopyFrontpage && (
					<>
						<Button
							className={ 'copy-front-navigation' }
							isPrimary
							onClick={ () => {
								onCopyFrontNavigationChange();
							} }
						>
							{ __( 'Copy front page navigation', 'kubio' ) }
						</Button>
						<SeparatorHorizontalLine />
					</>
				) }
				<SelectWithIconControl
					label={ __( 'Navigation layout', 'kubio' ) }
					{ ...layoutTypeProps }
				/>
				<ProMoreOptions
					label={ __( 'More navigation layouts in PRO', 'kubio' ) }
					urlArgs={ { source: 'navigation', content: 'layouts' } }
				/>
				<SeparatorHorizontalLine />

				<StickyOnScroll
					sticky={ sticky }
					stickyOptions={ stickyOptions }
				/>

				<ToggleControl
					label={ __( 'Overlap hero', 'kubio' ) }
					{ ...overlap }
				/>

				<ToggleControl
					label={ __( 'Show top bar', 'kubio' ) }
					{ ...showTopBar }
				/>

				{ !! withContainerWidth && (
					<>
						<SeparatorHorizontalLine />

						<ToggleGroupWithPath
							options={ widthTypesOptions }
							label={ __( 'Container width', 'kubio' ) }
							type="prop"
							path="width"
						/>
					</>
				) }

				{ showTopBar.value && (
					<ToggleGroup
						options={ widthTypesOptions }
						label={ __( 'Top bar width', 'kubio' ) }
						{ ...topBarWidth }
					/>
				) }
			</DataHelperDefaultOptionsContext.Provider>
			<RangeWithUnitWithPath
				label={ __( 'Navigation padding', 'kubio' ) }
				path={ [ 'padding.top', 'padding.bottom' ] }
				type="style"
				style={ NavigationElementsEnum.NAVIGATION_SECTION }
			/>
		</>
	);

	if ( ! withPanel ) {
		return content;
	}

	return (
		<KubioPanelBody
			title={ __( 'Layout structure', 'kubio' ) }
			className={ 'kubio-section-layout-panel' }
		>
			{ content }
		</KubioPanelBody>
	);
};
const noAncestorOptions = { ancestor: '' };
const useComputed = ( dataHelper ) => {
	const children = dataHelper.withChildren();
	const [ { pageContext, siteContext, isDefaultEditor } ] =
		useAIDataWrapped();
	const isAIEnabled = useSelect( ( select ) => {
		return select( STORE_KEY )?.isAICapabilityEnabled() || false;
	}, [] );
	const { insertBlock, removeBlock } = useDispatch( blockEditorStore );
	const stickyValue = dataHelper.getProp(
		'sticky',
		noAncestorOptions,
		false
	);

	const newTopBarBlock = useDefaultTopBarBlock();
	const topBarDataHelper = findTopBarBlock( children );
	const { setAncestor } = useAncestorContext();
	const onUpdateLogoStyle = () => {
		const { getBlocks } = rootSelect( 'core/block-editor' );

		const allDescendants = getBlocks( dataHelper?.clientId );
		const logo = findBlockByName( allDescendants, 'kubio/logo' );
		if ( ! logo ) {
			return;
		}
		const kubioAttribute = _.cloneDeep( _.get( logo, 'attributes.kubio' ) );
		_.set(
			kubioAttribute,
			'style.ancestor.sticky.descendants.text.typography.color',
			'rgba(var(--kubio-color-6),1)'
		);
		_.set( kubioAttribute, 'hash', generateId() );
		const { updateBlockAttributes } = rootDispatch( 'core/block-editor' );
		updateBlockAttributes( logo?.clientId, {
			kubio: kubioAttribute,
		} );
	};
	const sticky = {
		value: stickyValue,
		onChange: ( value ) => {
			dataHelper.setProp( 'sticky', value, noAncestorOptions );
			if ( value ) {
				onUpdateLogoStyle();
			}

			if ( ! value ) {
				setAncestor( '' );
			}
		},
	};
	const showTopBar = {
		value: !! topBarDataHelper,
		onChange: ( value ) => {
			if ( value ) {
				const topBarBlock = _.cloneDeep( newTopBarBlock );
				if ( ! isDefaultEditor && isAIEnabled ) {
					walkBlocks( topBarBlock, ( block ) => {
						block = applyFilters(
							'kubio.navigation.topBarBlockBeforeInsert',
							block,
							siteContext,
							pageContext
						);
						return block;
					} );
				}
				insertBlock( topBarBlock, 0, dataHelper?.clientId, false );
			} else {
				removeBlock( topBarDataHelper.clientId );
			}
		},
	};

	const topBarWidth = topBarDataHelper
		? topBarDataHelper.usePropPath( 'width' )
		: {};

	const { replaceInnerBlocks } = useDispatch( blockEditorStore );

	const layoutType = detectLayoutType( dataHelper );
	let layoutColumns = 3;
	layoutColumns = 2;
	const layoutOptions = useMemo( () => {
		let options = NavLayoutsOptions;
		if ( layoutType !== NavLayoutsEnum.CUSTOM ) {
			options = options.filter(
				( option ) => option.value !== NavLayoutsEnum.CUSTOM
			);
		}
		options = insertDummyItems( options, layoutColumns );
		return options;
	}, [ layoutType, layoutColumns ] );

	const layoutTypeProps = {
		value: layoutType,
		onChange: ( value ) => {
			dataHelper.group( () =>
				updateLayoutType( value, dataHelper, {
					replaceInnerBlocks,
					removeBlock,
					insertBlock,
				} )
			);
		},
		options: layoutOptions,
		columns: layoutColumns,
	};

	const stickyLayoutType = detectLayoutType(
		dataHelper,
		'sticky',
		NavLayoutsEnum.SAME
	);
	const stickyOptions = {
		animation: dataHelper.usePropPath(
			'animation.name',
			noAncestorOptions
		),
		layoutType: {
			value: stickyLayoutType,
			onChange: ( value ) => {
				updateStickyLayoutType(
					value,
					dataHelper,
					{
						replaceInnerBlocks,
						removeBlock,
						insertBlock,
					},
					layoutType
				);
			},
		},
		startAfter: dataHelper.usePropPath(
			'stickyStartAt',
			noAncestorOptions
		),
	};

	const overlap = {
		value: dataHelper.getProp( 'overlap', false, noAncestorOptions ),
		onChange: ( value ) => {
			dataHelper.setProp( 'overlap', value );
			let background = {};
			if ( ! value ) {
				background = dataHelper.getStyle(
					'background',
					{},
					{
						ancestor: 'sticky',
					}
				);
			}
			dataHelper.setStyle( 'background', background, {
				...noAncestorOptions,
				mergeData: false,
			} );
		},
	};
	return {
		layoutTypeProps,
		showTopBar,
		sticky,
		stickyOptions,
		topBarWidth,
		overlap,
	};
};

const LayoutSection = compose(
	withObserveOtherBlocks( ( select, _props, { dataHelper } ) => {
		return select( 'core/block-editor' )
			.getBlocks( dataHelper.clientId )
			.filter(
				( block ) => block.name === NamesOfBlocks.NAVIGATION_TOP_BAR
			)
			.map( ( { clientId } ) => clientId );
	} ),
	withComputedData( useComputed )
)( LayoutSection_ );

export { LayoutSection };
