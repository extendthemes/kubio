import { generateId, getBackendData, sleep } from '@kubio/utils';
import { useDispatch } from '@wordpress/data';
import { useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classnames from 'classnames';
import _ from 'lodash';

import { STORE_KEY } from '@kubio/constants';
import { CONTACTS_SIDEBAR_NAME, CONTACTS_SIDEBAR_NAMESPACE } from '.';
import { useSiteLeadsPanelIsOpen } from './use-siteleads-panel-is-open';

const pluginUrlString = 'siteleads';

const SiteLeadsPreviewerFse = ( {
	siteLeadsData,
	widgetIdCurrentPage,
	activeMedia,
} ) => {
	const styleContainerRef = useRef();
	const { openNestedSidebar, setKubioNavigationActiveButton } =
		useDispatch( STORE_KEY );
	// the widget is selected instead of the block
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );
	const contentRef = useRef();

	const previewNonce = _.get( siteLeadsData, 'previewNonce' );

	const siteLeadsGeneralPanelIsActive = useSiteLeadsPanelIsOpen();

	const homeURL = getBackendData( 'base_url' );
	const refreshHash = useMemo( () => {
		return generateId();
	}, [] );
	const iframeUrl = useMemo( () => {
		try {
			const previewUrl = new URL( homeURL );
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
			// eslint-disable-next-line no-console
			console.error( e );
		}
		return null;
	}, [
		activeMedia,
		homeURL,
		previewNonce,
		refreshHash,
		widgetIdCurrentPage,
	] );

	const iframeRef = useRef();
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
				clearSelectedBlock();
				setKubioNavigationActiveButton( CONTACTS_SIDEBAR_NAMESPACE );
				openNestedSidebar(
					CONTACTS_SIDEBAR_NAMESPACE,
					CONTACTS_SIDEBAR_NAME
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
				{ /* hidden: the widgets and their styles are moved out of it into the canvas */ }
				<iframe
					ref={ iframeRef }
					src={ iframeUrl }
					title={ __( 'SiteLeads widget preview', 'kubio' ) }
					aria-hidden="true"
					tabIndex={ -1 }
					onLoad={ onIframeLoad }
				></iframe>
			</div>
		</div>
	);
};

export { SiteLeadsPreviewerFse };
