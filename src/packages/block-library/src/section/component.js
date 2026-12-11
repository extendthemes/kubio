import { LayoutPicker } from '@kubio/controls';
import {
	useIsInButtonActionPage,
	withColibriDataAutoSave,
	withContainerBase,
	withStyledElements,
} from '@kubio/core';
import { FlexAlign } from '@kubio/style-manager';
import { withFilters } from '@wordpress/components';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import NamesOfBlocks from '../blocks-list';
import { useKubioInnerBlockProps } from '../common/hooks/use-kubio-inner-block-props';
import { BetweenSectionsInserterWrapper } from './components/between-sections-inserter-wrapper';
import { SectionCorner } from './components/section-cog';
import { WidthTypesClasses, WidthTypesEnum } from './config';
import { SectionElementsEnum } from './elements';
import { SaveCustomSection } from './toolbar/save-custom-section';

const ALLOWED_BLOCKS = [ NamesOfBlocks.ROW ];

export const SectionExtras = withFilters( 'kubio.blocks.section.extras' )(
	() => {
		return null;
	}
);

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
		showBetweenSectionsInserter: show = false,
		showStructure,
		clientId,
		// the cog in the corner ( off for the query layout, like the release's section options )
		showSectionCog = true,
	} = props;

	const innerBlocksProps = useKubioInnerBlockProps( innerProps, {
		template,
		templateLock,
		allowedBlocks: ALLOWED_BLOCKS,
		orientation: 'vertical',
		renderAppender: false,
	} );

	const [ isHovered, setIsHovered ] = useState( false );

	const onMouseOver = useCallback( () => {
		setIsHovered( true );
	}, [] );

	const onMouseOut = useCallback( () => {
		setIsHovered( false );
	}, [] );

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
	// a button action's page ( Edit design ): no cog, its actions are for the current page's sections
	const isInButtonActionPage = useIsInButtonActionPage( clientId );

	if ( showStructure ) {
		innerBlocksProps.children = (
			<LayoutPicker
				clientId={ clientId }
				disableFPS={ true }
				replaceBlockInsteadInsert={ true }
				// an empty section ( a blank section, added or from the Kubio Library ) opens on its columns
				defaultDisplayStructure
			/>
		);
	}

	return (
		<>
			{ /* only a plain section: custom sections go in the page content, where the hero / nav top bar / query layout can't be added */ }
			{ isSelected && dataHelper.blockName === NamesOfBlocks.SECTION && (
				<SaveCustomSection dataHelper={ dataHelper } />
			) }

			<StyledElements.Outer
				onMouseOut={ onMouseOut }
				onMouseOver={ onMouseOver }
			>
				{ showBetweenSectionsInserter && (
					<BetweenSectionsInserterWrapper
						isHovered={ isHovered }
						clientId={ clientId }
					/>
				) }
				{ Background }
				<Separators />
				<StyledElements.Inner { ...innerBlocksProps } />
				<SectionExtras dataHelper={ dataHelper } />
				{ showSectionCog && ! isInButtonActionPage && (
					<SectionCorner
						dataHelper={ dataHelper }
						isHovered={ isHovered }
					/>
				) }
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

const computed = ( dataHelper ) => {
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
		const { clientId } = ownProps;
		const [ showStructure, setShowStructure ] = useState( false );

		const blockCount = useSelect(
			( select ) =>
				select( 'core/block-editor' ).getBlockCount( clientId ),
			[ clientId ]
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
