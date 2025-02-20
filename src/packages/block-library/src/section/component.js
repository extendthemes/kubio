import { LayoutPicker } from '@kubio/controls';
import {
	withColibriDataAutoSave,
	withContainerBase,
	withStyledElements,
} from '@kubio/core';
import { FlexAlign } from '@kubio/style-manager';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useEffect, useRef, useState } from '@wordpress/element';
import NamesOfBlocks from '../blocks-list';
import { useKubioInnerBlockProps } from '../common/hooks/use-kubio-inner-block-props';
import {
	SectionOptions,
	useSectionsOptionsProps,
} from './components/section-options';
import { sectionMenuItems, WidthTypesClasses, WidthTypesEnum } from './config';
import { SectionElementsEnum } from './elements';
import { Toolbar } from './toolbar';
import { BlockSettingsControls } from './toolbar/block-settings-controls';
import { BetweenSectionsInserterWrapper } from './components/between-sections-inserter-wrapper';
import { SaveCustomSection } from './toolbar/save-custom-section';

const ALLOWED_BLOCKS = [ NamesOfBlocks.ROW ];

const Component = ( props ) => {
	const {
		StyledElements,
		Separators,
		Background,
		innerProps = {},
		isSelected,
		dataHelper,
		template,
		templateLock = undefined,
		showSectionOptions = true,
		showBetweenSectionsInserter: show = false,
		menuItems = sectionMenuItems,
		showStructure,
		clientId,
		isHero,
	} = props;

	const { sectionOptionsProps, containerProps } = useSectionsOptionsProps( {
		enabled: showSectionOptions,
		menuItems,
		clientId
	} );
	const innerBlocksProps = useKubioInnerBlockProps( innerProps, {
		template,
		templateLock,
		allowedBlocks: ALLOWED_BLOCKS,
		orientation: 'vertical',
		renderAppender: false,
	} );

	const { isHovered } = sectionOptionsProps;

	const isInsidePageContent = useSelect(
		( select ) => {
			const { getBlock, getBlockRootClientId } =
				select( 'core/block-editor' );
			const block = getBlock( getBlockRootClientId( clientId ) );
			return block?.name === 'core/post-content';
		},
		[ clientId ]
	);

	const showBetweenSectionsInserter = show && isInsidePageContent;

	if ( showStructure ) {
		innerBlocksProps.children = (
			<LayoutPicker
				clientId={ clientId }
				disableFPS={ true }
				replaceBlockInsteadInsert={ true }
				defaultDisplayStructure={ isHero }
			/>
		);
	}
	return (
		<>
			{ isSelected && <Toolbar dataHelper={ dataHelper } /> }
			{ isSelected && (
				<BlockSettingsControls dataHelper={ dataHelper } />
			) }
			{ isSelected && <SaveCustomSection dataHelper={ dataHelper } /> }

			<StyledElements.Outer { ...containerProps }>
				{ showSectionOptions && (
					<SectionOptions
						{ ...sectionOptionsProps }
						dataHelper={ dataHelper }
					/>
				) }
				{ showBetweenSectionsInserter && (
					<BetweenSectionsInserterWrapper
						isHovered={ isHovered }
						clientId={ clientId }
					/>
				) }
				<Background />
				<Separators />
				<StyledElements.Inner { ...innerBlocksProps } />
			</StyledElements.Outer>
		</>
	);
};

const stylesMapper = ( props = {} ) => {
	const { computed = {} } = props;
	return {
		[ SectionElementsEnum.OUTER ]: {
			'data-slug': () => {
				const { anchor } = computed;
				return anchor;
			},
			className: () => {
				const verticalAlignClasses = FlexAlign.getVAlignClasses(
					computed.verticalAlignByMedia
				);
				return verticalAlignClasses;
			},
		},
		[ SectionElementsEnum.INNER ]: {
			className: () => {
				const { widthType = WidthTypesEnum.BOXED } = computed;
				const classes = [];
				if ( WidthTypesClasses[ widthType ] ) {
					classes.push( WidthTypesClasses[ widthType ] );
				}
				return classes;
			},
		},
	};
};

const computed = ( dataHelper, ownProps ) => {
	return {
		verticalAlignByMedia: dataHelper.getPropByMedia( 'verticalAlign' ),
		widthType: dataHelper.getProp( 'width', undefined ),
		anchor: dataHelper.getAttribute( 'anchor' ),
	};
};

// eslint-disable-next-line no-unused-vars
const withExtendedProps = ( props ) => {
	return createHigherOrderComponent( ( WrappedComponent ) => ( ownProps ) => {
		return <WrappedComponent { ...ownProps } { ...props } />;
	} );
};

const withLayoutPickerOnEmptyInnerBlocks = ( props ) => {
	return createHigherOrderComponent( ( WrappedComponent ) => ( ownProps ) => {
		const { clientId, dataHelper = {} } = ownProps;
		const [ showStructure, setShowStructure ] = useState( false );

		const blockCount = useSelect(
			( select ) =>
				select( 'core/block-editor' ).getBlockCount( clientId ),
			[]
		);
		const previousBlockCount = useRef( blockCount );

		useEffect( () => {
			if ( blockCount === 0 ) {
				setShowStructure( true );
			} else {
				setShowStructure( false );
			}
		}, [ blockCount, previousBlockCount ] );

		return (
			<WrappedComponent
				{ ...ownProps }
				showStructure={ showStructure }
				{ ...props }
			/>
		);
	} );
};

const SectionFactory = ( props ) => {
	const { mapper = () => {}, ...rest } = props;
	const SectionFactoryCompose = compose(
		withLayoutPickerOnEmptyInnerBlocks(),
		withColibriDataAutoSave( computed ),
		withStyledElements( stylesMapper, mapper ),
		withContainerBase(),
		withExtendedProps( rest )
	);

	const Section = SectionFactoryCompose( Component );

	return {
		Section,
	};
};

const Section = SectionFactory( {
	showBetweenSectionsInserter: true,
} ).Section;

export { Section, SectionFactory };
