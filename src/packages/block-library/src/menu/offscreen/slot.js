import { useRootElementContext } from '@kubio/core';
import { subscribe } from '@wordpress/data';
import { createPortal, useMemo } from '@wordpress/element';
import { addAction } from '@wordpress/hooks';

const className = 'kubio-offscreen-holder';

let viewDimensions = {
	offsetWidth: 0,
	offsetHeight: 0,
	offsetLeft: 0,
	offsetTop: 0,
};

let viewElement = null;

const resizeOffscreenHolder = ( ownerDocument ) => {
	if ( ! viewElement ) {
		viewElement = ownerDocument.querySelector( '.edit-site-visual-editor' );
		if ( ! viewElement ) {
			return;
		}
	}
	const { offsetWidth, offsetHeight, offsetLeft, offsetTop } = viewElement;
	if (
		offsetWidth !== viewDimensions.offsetWidth ||
		offsetHeight !== viewDimensions.offsetHeight ||
		offsetTop !== viewDimensions.offsetTop ||
		offsetLeft !== viewDimensions.offsetLeft
	) {
		viewDimensions = {
			offsetWidth,
			offsetHeight,
			offsetTop,
			offsetLeft,
		};
		const holder = ownerDocument.querySelector( `.${ className }` );
		if ( holder ) {
			holder.style.width = `${ offsetWidth }px`;
			holder.style.height = `${ offsetHeight }px`;
			holder.style.left = `${ offsetLeft }px`;
			holder.style.top = `${ offsetTop }px`;
		}
	}
};

const listenersAdded = new Map();

const addListeners = ( ownerDocument ) => {
	if ( listenersAdded.has( ownerDocument ) ) {
		return;
	}

	// do nothing if the blocks are not inside the iframe - the size is handled by css
	// eslint-disable-next-line no-undef
	if ( ownerDocument.defaultView === top.window ) {
		return;
	}

	subscribe( () => resizeOffscreenHolder( ownerDocument ) );
	const resizeObserver = new ownerDocument.defaultView.ResizeObserver( () =>
		resizeOffscreenHolder( ownerDocument )
	);

	resizeObserver.observe( ownerDocument.body );
	listenersAdded.set( ownerDocument, true );

	addAction(
		'kubio.blocks-frame-removed',
		'kubio/blocks-frame-removed/offscreen-holder',
		( win ) => {
			if ( win.document === ownerDocument ) {
				listenersAdded.delete( ownerDocument );
				resizeObserver.disconnect();
			}
		}
	);
};

const getHolder = ( ownerDocument ) => {
	if ( ! ownerDocument ) {
		return null;
	}

	const rootContainer = ownerDocument.querySelector(
		'.block-editor-block-list__layout'
	);

	if ( ! rootContainer ) {
		return null;
	}

	let offscreenHolder = ownerDocument.querySelector( `.${ className }` );

	if ( ! offscreenHolder ) {
		offscreenHolder = ownerDocument.createElement( 'div' );
		offscreenHolder.setAttribute( 'class', className );
		rootContainer.append( offscreenHolder );
		addListeners( ownerDocument );
	}

	return offscreenHolder;
};

const OffScreenFill = ( { children } ) => {
	const { ownerDocument } = useRootElementContext() || {};
	const holder = useMemo(
		() => getHolder( ownerDocument ),
		[ ownerDocument ]
	);

	if ( ! holder ) {
		return <></>;
	}

	const content = createPortal( children, holder );
	return content;
};

export { OffScreenFill };
