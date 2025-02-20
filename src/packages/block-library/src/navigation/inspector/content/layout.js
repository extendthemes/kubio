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
} from '@kubio/controls';
import {
	DataHelperDefaultOptionsContext,
	WithDataPathTypes,
	useAncestorContext,
	useDataHelperDefaultOptionsContext,
	useGroupDispatch,
	withComputedData,
	withObserveOtherBlocks,
} from '@kubio/core';
import { walkBlocks } from '@kubio/utils';
import { Button, PanelBody } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import {
	useDispatch,
	useSelect,
	select as rootSelect,
	dispatch as rootDispatch,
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
import { findBlockByName } from '@kubio/utils';
import shortid from 'shortid';

const blockEditorStore = 'core/block-editor';

const StickySettings = ( { startAfter, layoutType, animation } ) => {
	const showAnimation = startAfter.value === StickyStartAtValues.AFTER_HERO;
	return (
		<>
			<GutentagSelectControl
				label={ __( 'Show sticky nav', 'kubio' ) }
				options={ stickyStartAtItemsOptions }
				{ ...startAfter }
			/>

			<GutentagSelectControl
				label={ __( 'Sticky navigation layout', 'kubio' ) }
				options={ NavLayoutsStickyOptions }
				{ ...layoutType }
			/>

			{ showAnimation && (
				<div className="navigation_animation_container">
					<GutentagSelectControl
						label={ __( 'Animation', 'kubio' ) }
						options={ animationConfig.items }
						{ ...animation }
					/>
					{ animation.value !== animationNameValues.NONE && (
						<RangeWithPath
							path="animation.duration.value"
							max={ 2 }
							step={ 0.1 }
							style={ NavigationElementsEnum.NAVIGATION }
							type={ WithDataPathTypes.STYLE }
							label={ __( 'Animation duration', 'kubio' ) }
						/>
					) }
				</div>
			) }
		</>
	);
};

const LayoutSection_ = ( { computed, dataHelper } ) => {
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

	return (
		<PanelBody
			title={ __( 'Layout structure', 'kubio' ) }
			className={ 'kubio-section-layout-panel' }
		>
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
				<SeparatorHorizontalLine />

				<PopoverOptionsButton
					isProOnly={ true }
					label={ __( 'Stick on scroll', 'kubio' ) }
					toggable={ true }
					position={ 'middle right' }
					onToggleChange={ sticky.onChange }
					enabled={ !! sticky.value }
					popoverWidth={ 300 }
					popupContent={ <StickySettings { ...stickyOptions } /> }
					upgradeUrlArgs={ {
						source: 'navigation',
						content: 'sticky',
					} }
				/>

				<ToggleControl
					label={ __( 'Overlap hero', 'kubio' ) }
					{ ...overlap }
				/>

				<ToggleControl
					label={ __( 'Show top bar', 'kubio' ) }
					{ ...showTopBar }
				/>

				<SeparatorHorizontalLine />

				<ToggleGroupWithPath
					options={ widthTypesOptions }
					label={ __( 'Container width', 'kubio' ) }
					type="prop"
					path="width"
				/>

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
		</PanelBody>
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
	const applyGroupDispatch = useGroupDispatch();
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
		_.set( kubioAttribute, 'hash', shortid() );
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
	const layoutOptions = useMemo( () => {
		let options = NavLayoutsOptions;
		if ( layoutType !== NavLayoutsEnum.CUSTOM ) {
			options = options.filter(
				( option ) => option.value !== NavLayoutsEnum.CUSTOM
			);
		}
		options = insertDummyItems( options );
		return options;
	}, [ layoutType ] );

	const layoutTypeProps = {
		value: layoutType,
		onChange: ( value ) => {
			applyGroupDispatch( () =>
				updateLayoutType( value, dataHelper, {
					replaceInnerBlocks,
					removeBlock,
					insertBlock,
				} )
			);
		},
		options: layoutOptions,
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
