import { reactRender } from '@kubio/core';
import { useEditorIsLoadedChanged } from '@kubio/editor-data';
import {
	BlockTools,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalUseResizeCanvas as useResizeCanvas,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__unstableUseTypingObserver as useTypingObserver,
} from '@wordpress/block-editor';
import { Tooltip } from '@wordpress/components';
import { useMergeRefs } from '@wordpress/compose';
import { useDispatch } from '@wordpress/data';
import { useEffect, useMemo, useRef, memo } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { caution, Icon, info } from '@wordpress/icons';
import classnames from 'classnames';
import { KubioBlinkingLogoIframe } from '../kubio-blinking-logo';
import LanguageSelector from '../language-selector';
import { getBackendData } from '@kubio/utils';
import { CanvasSectionSwitcher } from './section-switcher';
import { FixedOnScreenIndicators } from './fixed-on-screen-indicator';
import {
	CANVAS_GAP_BOTTOM,
	CANVAS_GAP_TOP,
	useCanvasScale,
} from './use-canvas-scale';

// the full screen editor loader ( kubio-editor.php ): faded out and removed once, when the canvas is first ready
const removeEditorLoader = ( ownerDoc ) => {
	const loader = ownerDoc?.getElementById( 'kubio-editor-loader' );
	if ( ! loader || loader.classList.contains( 'is-hidden' ) ) {
		return;
	}
	loader.classList.add( 'is-hidden' );
	setTimeout( () => loader.remove(), 400 );
};

const addReadyClassesToDocument = ( ownerDoc, isLoaded ) => {
	if ( ownerDoc && ownerDoc?.defaultView ) {
		ownerDoc
			.querySelector( '#kubio-editor-view' )
			?.classList?.remove( 'device-change-animation' );
		if ( isLoaded ) {
			removeEditorLoader( ownerDoc );
			ownerDoc.body.classList.add( 'kubio-iframe-holder--show' );
			ownerDoc.body.classList.remove( 'kubio-iframe-holder--hide' );
			ownerDoc.body.classList.remove( 'h-ui-disable-transitions' );

			// Append Language Selector in editor iframe
			if ( getBackendData( 'multilanguage.hasTranslator' ) ) {
				const blocksLayout = ownerDoc.createElement( 'div' );
				blocksLayout.classList.add( 'block-editor-block-list__layout' );
				const langSelector = ownerDoc.createElement( 'div' );
				langSelector.id = 'kubio-language-selector';
				blocksLayout.append( langSelector );
				ownerDoc.querySelector( 'body' ).append( blocksLayout );
				reactRender( <LanguageSelector />, langSelector );
			}
		} else {
			ownerDoc.body.classList.remove( 'kubio-iframe-holder--show' );
			ownerDoc.body.classList.add( 'kubio-iframe-holder--hide' );
			ownerDoc.body.classList.add( 'h-ui-disable-transitions' );
		}
	}
};

// the Kubio media ( style-manager types.json ): mobile up to 767px, tablet 768 - 1023px, desktop from 1024px
const DESKTOP_MIN_WIDTH = 1024;

// the corners of the tablet / mobile canvas ( block-editor use-resize-canvas )
const CANVAS_RADIUS = 4;

// the tallest tablet / mobile canvas ( block-editor use-resize-canvas )
const DEVICE_CANVAS_MAX_HEIGHT = { Tablet: 1200, Mobile: 768 };

// the page edge on the light canvas area ( every device )
const CANVAS_SHADOW =
	'0 0 0 1px rgba(20, 20, 50, 0.08), 0 8px 28px rgba(20, 20, 50, 0.12)';

const MaybeTooltip = ( { text, children } ) =>
	text ? (
		<Tooltip text={ text } placement="bottom">
			{ children }
		</Tooltip>
	) : (
		children
	);

const IframeWrapper = memo( ( { iframe, deviceType } ) => {
	const resizedCanvasStyles = useResizeCanvas( deviceType, true );
	const contentRef = useRef();
	const editorViewRef = useRef();
	const iframeHolder = useRef();
	const mergedRefs = useMergeRefs( [ contentRef, useTypingObserver() ] );

	// the desktop canvas: inside its gutters and gaps, and on a narrow screen laid out at the desktop width and scaled
	// down to the room there is ( centered by the editor view, scaled from its top center so it fills that room )
	const canvasSize = useCanvasScale( editorViewRef, deviceType );

	// a click on the area around the canvas ( the dotted background, not the canvas or the controls on it ) clears the
	// block selection, like a click on an empty part of the page
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );
	const onEditorViewMouseDown = ( event ) => {
		if ( event.target === event.currentTarget ) {
			clearSelectedBlock();
		}
	};
	const scale = canvasSize?.scale ?? 1;

	// a note above the desktop canvas: scaled to fit, or ( yellow ) too narrow, showing the tablet / mobile styles
	const canvasNotice = useMemo( () => {
		if ( ! canvasSize ) {
			return null;
		}
		if ( scale !== 1 ) {
			return {
				isWarning: false,
				text: __(
					'Desktop view is scaled down to preserve its layout',
					'kubio'
				),
				tooltip: sprintf(
					// translators: %d: the canvas zoom, e.g. 79
					__( 'Shown at %d%% of its size', 'kubio' ),
					Math.round( scale * 100 )
				),
			};
		}
		// the page falls back to its tablet / mobile styles ( user, 2026-11-17: one message for both )
		if ( canvasSize.width < DESKTOP_MIN_WIDTH ) {
			return {
				isWarning: true,
				text: __(
					'The window is too narrow to display the desktop view properly',
					'kubio'
				),
			};
		}
		return null;
	}, [ canvasSize, scale ] );
	// every device sits at the same place: from the top gap, centered across. The tablet / mobile canvas keeps the
	// desktop gaps and an explicit scale, so a device switch only changes the size ( it jumped to the middle )
	const holderStyles = useMemo( () => {
		const frame = {
			flexShrink: 0,
			alignSelf: 'flex-start',
			marginTop: `${ CANVAS_GAP_TOP }px`,
			boxShadow: CANVAS_SHADOW,
			transformOrigin: 'top center',
		};

		if ( DEVICE_CANVAS_MAX_HEIGHT[ deviceType ] ) {
			return {
				...resizedCanvasStyles,
				...frame,
				height: `min( calc( 100% - ${
					CANVAS_GAP_TOP + CANVAS_GAP_BOTTOM
				}px ), ${ DEVICE_CANVAS_MAX_HEIGHT[ deviceType ] }px )`,
				maxHeight: 'none',
				borderRadius: `${ CANVAS_RADIUS }px`,
				'--kubio-canvas-scale': 1,
				transform: 'scale( var( --kubio-canvas-scale ) )',
			};
		}

		if ( ! canvasSize ) {
			return { ...resizedCanvasStyles, boxShadow: CANVAS_SHADOW };
		}

		return {
			...resizedCanvasStyles,
			...frame,
			width: `${ canvasSize.width }px`,
			height: `${ canvasSize.height }px`,
			maxHeight: 'none',
			// rounded like the tablet / mobile canvas; the scale would shrink the corners, so they are set larger by it
			borderRadius: `${ CANVAS_RADIUS / scale }px`,
			// animated with the width ( style.scss )
			'--kubio-canvas-scale': scale,
			transform: 'scale( var( --kubio-canvas-scale ) )',
		};
	}, [ resizedCanvasStyles, canvasSize, scale, deviceType ] );

	// the editor never stays hidden: the full screen loader goes away after a while even if the canvas is not ready
	// ( the canvas loader shows then )
	useEffect( () => {
		const timeout = setTimeout(
			() => removeEditorLoader( window.document ),
			30000
		);
		return () => clearTimeout( timeout );
	}, [] );

	useEditorIsLoadedChanged( ( isLoaded ) => {
		addReadyClassesToDocument(
			iframeHolder.current?.ownerDocument,
			isLoaded
		);
		addReadyClassesToDocument(
			contentRef.current?.ownerDocument,
			isLoaded
		);
	} );

	return (
		<>
			<BlockTools
				className={ 'kubio-block-tools' }
				__unstableContentRef={ contentRef }
			>
				{ /* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- a pointer shortcut, Escape clears the selection from the keyboard */ }
				<div
					id={ 'kubio-editor-view' }
					ref={ editorViewRef }
					onMouseDown={ onEditorViewMouseDown }
				>
					{ !! canvasNotice && (
						// the zoom in a tooltip ( the scaled note ); a plain wrapper for the others
						<MaybeTooltip text={ canvasNotice.tooltip }>
							<div
								className={ classnames(
									'kubio-canvas-scale-notice',
									{ 'is-warning': canvasNotice.isWarning }
								) }
								style={ {
									'--kubio-canvas-gap-top': `${ CANVAS_GAP_TOP }px`,
								} }
							>
								<Icon
									icon={
										canvasNotice.isWarning ? caution : info
									}
									size={ 14 }
								/>
								{ canvasNotice.text }
							</div>
						</MaybeTooltip>
					) }
					<div
						id={ 'kubio-iframe-holder' }
						className={
							'editor-styles-wrapper edit-site-block-editor__editor-styles-wrapper'
						}
						style={ holderStyles }
						data-kubio-canvas-scale={ scale }
						ref={ iframeHolder }
					>
						{ iframe( mergedRefs ) }
					</div>
					{ /* desktop only: the tablet and mobile canvases are narrow previews */ }
					{ deviceType === 'Desktop' && (
						<CanvasSectionSwitcher contentRef={ contentRef } />
					) }
					{ /* the sticky navigation mark, in the gutter on the left of the page */ }
					<FixedOnScreenIndicators contentRef={ contentRef } />
					<KubioBlinkingLogoIframe
						key={ 'kubio-blinking-iframe' }
						message={ __( 'Loading the page', 'kubio' ) }
					/>
				</div>
			</BlockTools>
		</>
	);
} );

export { IframeWrapper };
