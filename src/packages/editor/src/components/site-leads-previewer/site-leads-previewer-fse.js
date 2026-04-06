import { getBackendData, sleep } from '@kubio/utils';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import classnames from 'classnames';
import _ from 'lodash';
import {
	useGlobalSessionProp,
	useSetGlobalSessionProp,
} from '@kubio/editor-data';
import { useDispatch } from '@wordpress/data';
import { useSelect } from '@wordpress/data';
import generateShortID from 'shortid';

import { useActiveMedia } from '@kubio/core';
import { STORE_KEY } from '@kubio/constants';

const pluginUrlString = 'siteleads';
const pluginIdString = 'siteleads';

const SiteLeadsPreviewerFse = ( {
	siteLeadsData,
	widgetCurrentPage,
	widgetIdCurrentPage,
	activeMedia,
} ) => {
	const [ isLoaded, setIsLoaded ] = useState( false );

	const styleContainerRef = useRef();

	const isSiteLeadsActive = siteLeadsData?.pluginIsActive;
	const contentRef = useRef();

	const previewNonce = _.get( siteLeadsData, 'previewNonce' );
	const { currentSidebar } = useSelect( ( select ) => {
		return {
			currentSidebar: select( STORE_KEY ).getEditorOpenedSidebar(),
		};
	}, [] );

	const siteLeadsGeneralPanelIsActive =
		currentSidebar?.endsWith( 'contact-settings' );
	const home_url = getBackendData( 'base_url' );
	const refreshHash = useMemo( () => {
		return generateShortID();
	}, [] );
	const iframeUrl = useMemo( () => {
		try {
			const previewUrl = new URL( home_url );
			const searchParams = previewUrl.searchParams;
			searchParams.append( 'siteleads-preview', 'true' );
			searchParams.append( 'chat-opened-by-default', 'false' );

			const previewDevice =
				activeMedia === 'mobile' ? 'mobile' : 'desktop';
			searchParams.append( 'preview-device', previewDevice );
			searchParams.append( 'widgetId', widgetIdCurrentPage );
			searchParams.append( 'refreshHash', refreshHash );
			searchParams.append( 'action', 'edit' );
			searchParams.append( 'security', previewNonce );
			searchParams.append( 'skip-widget-preview-transient-data', 1 );
			searchParams.append( 'dont-open-links', 1 );
			return previewUrl.toString();
		} catch ( e ) {
			console.error( e );
		}
		return null;
	}, [] );
	const iframeRef = useRef();
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );
	const { openSidebar } = useDispatch( 'kubio/edit-site' );
	async function onMoveContentWhenRdy() {
		const iframeDocument = iframeRef.current?.contentDocument;
		await sleep( 10 );
		onExtractSiteLeadsStyle( { iframeDocument } );
		await sleep( 100 );
		onExtractSiteLeadsContent( { iframeDocument } );
	}
	const onSelectPanelOnClick = () => {
		const ownerDocument = contentRef.current.ownerDocument;
		const widgets = [
			...ownerDocument.body.querySelectorAll( '.siteleads-fc-widgets' ),
		];
		widgets.forEach( ( widget ) => {
			const onClickWidget = () => {
				clearSelectedBlock().then( () =>
					openSidebar?.( 'document/contact-settings' )
				);
			};
			widget.addEventListener( 'click', onClickWidget, true );
		} );
	};

	const onExtractSiteLeadsStyle = ( { iframeDocument } ) => {
		let linkNodes = iframeDocument.querySelectorAll(
			`link[href*="plugins/${ pluginUrlString }"][rel="stylesheet"], link[siteleads-dynamic-link-element]`
		);
		linkNodes = [ ...linkNodes ];
		const linkIdsInserted = [];
		const styleContainerNode = styleContainerRef.current;
		linkNodes.forEach( ( linkNode ) => {
			const id = linkNode.getAttribute( 'id' );

			if ( id ) {
				if ( linkIdsInserted.includes( id ) ) {
					return;
				}
				linkIdsInserted.push( id );
			}

			styleContainerNode.appendChild( linkNode );
		} );

		let styleNodes = iframeDocument.querySelectorAll(
			`style[siteleads-dynamic-style-element]`
		);

		styleNodes = [ ...styleNodes ];
		styleNodes.forEach( ( styleNode ) => {
			styleContainerNode.appendChild( styleNode );
		} );
	};

	const onExtractSiteLeadsContent = async ( { iframeDocument } ) => {
		const rootElements = [
			...iframeDocument.querySelectorAll( '.siteleads-root' ),
		];
		contentRef.current.innerHTML = '';
		rootElements.forEach( ( rootElement ) => {
			const widgetsNotInited = [
				...rootElement.querySelectorAll(
					'.siteleads-widget[data-init-state]'
				),
			];
			widgetsNotInited.forEach( ( widget ) => {
				widget.removeAttribute( 'data-init-state' );
			} );
			//
			// const clone = rootElement.cloneNode( true );
			// //Insert clone where the original was
			// //add clone to crash the app
			// rootElement.parentNode.insertBefore( clone, rootElement );

			contentRef.current.appendChild( rootElement );
		} );

		await sleep( 100 );
		onSelectPanelOnClick();
	};

	const onExtractSiteLeadsPreview = async () => {
		const iframeDocument = iframeRef.current?.contentDocument;

		if (
			iframeDocument.body.hasAttribute(
				'data-siteleads-widgets-remote-loaded'
			)
		) {
			onMoveContentWhenRdy();
		} else {
			iframeDocument.addEventListener(
				'siteleads-widgets-frontend-initialized',
				onMoveContentWhenRdy
			);
		}
	};
	const onIframeLoad = () => {
		onExtractSiteLeadsPreview();
		setIsLoaded( true );
	};

	return (
		<div
			className={ classnames( 'kubio-site-leads-previewer', {
				'kubio-site-leads-previewer--general-siteleads-panel-open':
					siteLeadsGeneralPanelIsActive,
			} ) }
		>
			<div
				className="kubio-site-leads-previewer__extracted-style"
				ref={ styleContainerRef }
			></div>
			<div
				className="kubio-site-leads-previewer__extracted-content"
				ref={ contentRef }
			></div>
			<div
				className={ classnames( 'kubio-site-leads-previewer__iframe' ) }
			>
				<iframe
					ref={ iframeRef }
					src={ iframeUrl }
					onLoad={ onIframeLoad }
				></iframe>
			</div>
		</div>
	);
};

export { SiteLeadsPreviewerFse };
