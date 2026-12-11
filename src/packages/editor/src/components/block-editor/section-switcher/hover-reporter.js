import { getNamesOfBlocks } from '@kubio/block-library';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useSelect } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';
import { doAction } from '@wordpress/hooks';
import {
	useSwapNavigation,
	useSwapSections,
} from '../../../hooks/section-prev-next-canvas-buttons';

const { HERO, SECTION, NAVIGATION } = getNamesOfBlocks();
// the blocks the switcher handles go on ( a header's navigation too: the header designs' navigations )
const SECTION_SELECTOR = [ HERO, SECTION, NAVIGATION ]
	.map( ( name ) => `[data-type="${ name }"]` )
	.join( ',' );

export const SECTION_HOVER_ACTION = 'kubio.canvas.section-hover';
export const SECTION_LEAVE_ACTION = 'kubio.canvas.section-leave';
export const SECTION_SWITCHER_CHANGE_ACTION =
	'kubio.canvas.section-switcher-change';

// the swap of each section in the canvas, by client id: run in the section ( its own data helper, like the buttons
// it had before ), used by the handles in the editor page ( index.js )
const sectionSwitchers = new Map();
export const getSectionSwitcher = ( clientId ) =>
	sectionSwitchers.get( clientId ) || null;

// in the block ( in the canvas ): its swap for the handles, and when the pointer is over it ( not over a section
// nested in it )
const useCanvasBridge = ( clientId, switcher ) => {
	const ref = useRef();
	const {
		swap,
		reset,
		hasResetPoint,
		originalBlocks,
		hasNext,
		hasPrevious,
		nextSection,
		prevSection,
		position,
		total,
		isEligible,
	} = switcher;

	useEffect( () => {
		if ( ! clientId ) {
			return;
		}
		sectionSwitchers.set( clientId, {
			swap,
			reset,
			hasResetPoint,
			originalBlocks,
			hasNext,
			hasPrevious,
			nextSection,
			prevSection,
			position,
			total,
			isEligible,
		} );
		doAction( SECTION_SWITCHER_CHANGE_ACTION, clientId );
	}, [
		clientId,
		swap,
		reset,
		hasResetPoint,
		originalBlocks,
		hasNext,
		hasPrevious,
		nextSection,
		prevSection,
		position,
		total,
		isEligible,
	] );

	useEffect( () => {
		if ( ! clientId ) {
			return;
		}
		return () => {
			sectionSwitchers.delete( clientId );
			doAction( SECTION_SWITCHER_CHANGE_ACTION, clientId );
		};
	}, [ clientId ] );

	useEffect( () => {
		// the block wrapper ( the element with the block's client id )
		const section = ref.current?.ownerDocument?.querySelector(
			`[data-block="${ clientId }"]`
		);
		if ( ! section || ! clientId ) {
			return;
		}

		const onOver = ( event ) => {
			if ( event.target?.closest?.( SECTION_SELECTOR ) === section ) {
				doAction( SECTION_HOVER_ACTION, clientId );
			}
		};
		const onLeave = () => doAction( SECTION_LEAVE_ACTION, clientId );

		section.addEventListener( 'mouseover', onOver );
		section.addEventListener( 'mouseleave', onLeave );

		return () => {
			section.removeEventListener( 'mouseover', onOver );
			section.removeEventListener( 'mouseleave', onLeave );
		};
	}, [ clientId ] );

	return <span ref={ ref } hidden />;
};

const SectionCanvasBridge = ( { dataHelper } ) =>
	useCanvasBridge( dataHelper?.clientId, useSwapSections( dataHelper ) );

const NavigationCanvasBridge = ( { clientId } ) =>
	useCanvasBridge( clientId, useSwapNavigation( clientId ) );

// a block preview ( the page structure, the Library ) has no switcher: the bridges are for the canvas only
const useIsPreviewMode = () =>
	useSelect(
		( select ) =>
			!! select( 'core/block-editor' ).getSettings().isPreviewMode,
		[]
	);

export const withSectionHoverReporter = createHigherOrderComponent(
	( OtherExtras ) => ( props ) => {
		const isPreviewMode = useIsPreviewMode();
		return (
			<>
				{ ! isPreviewMode && (
					<SectionCanvasBridge dataHelper={ props.dataHelper } />
				) }
				<OtherExtras { ...props } />
			</>
		);
	},
	'withSectionHoverReporter'
);

// a header's navigation reports to the switcher too ( editor.BlockEdit: the navigation has no extras slot )
export const withNavigationHoverReporter = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		const isPreviewMode = useIsPreviewMode();
		if ( props.name !== NAVIGATION || isPreviewMode ) {
			return <BlockEdit { ...props } />;
		}
		return (
			<>
				<BlockEdit { ...props } />
				<NavigationCanvasBridge clientId={ props.clientId } />
			</>
		);
	},
	'withNavigationHoverReporter'
);
