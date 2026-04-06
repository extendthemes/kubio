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
import { useSiteLeadsFrontendWidgetRetriever } from './use-siteleads-frontend-widget-retriever';

const pluginUrlString = 'siteleads';
const pluginIdString = 'siteleads';

const previewCSS = `
.siteleads-fc-widgets {
\t\t--kubio-overlay-width: 2px;
\t\t--kubio-overlay-color: 85, 170, 212;
\t\t--kubio-overlay-hover-color: 85, 170, 212;
\t}
\t.siteleads-fc-widgets:not(#extra-1)::after {
\t\tinset: -4px !important;
\t\tborder-radius: 0px !important;
\t\tposition: absolute !important;
\t\topacity: 0;
\t\tcontent: "";
\t\ttransition: opacity 0.3s ease-in;
\t\tz-index: 10000 !important;
\t\tpointer-events: none !important;
\t\toutline-offset: 2px;
\t}
\t.siteleads-fc-widgets:not(#extra-1):hover::after {
\t\tposition: absolute;
\t\toutline: var(--kubio-overlay-width) dotted rgb(var(--kubio-overlay-color)) !important;
\t\twidth: auto;
\t\tdisplay: block;
\t\topacity: 1 !important;
\t}
.kubio-site-leads-previewer--general-siteleads-panel-open:not(#extra-1) {
\t.siteleads-fc-widgets:not(#extra-1)::after {
\t\toutline: var(--kubio-overlay-width) solid rgb(var(--kubio-overlay-hover-color)) !important;
\t\twidth: auto;
\t\tdisplay: block;
\t\topacity: 1 !important;
\t}
}
`;

const SiteLeadsPreviewerNonFse = ( {
	widgetCurrentPage,
	widgetIdCurrentPage,
	siteLeadsData,
} ) => {
	const ref = useRef();
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );
	const { openSidebar } = useDispatch( 'kubio/edit-site' );

	const { currentSidebar } = useSelect( ( select ) => {
		return {
			currentSidebar: select( STORE_KEY ).getEditorOpenedSidebar(),
		};
	}, [] );

	const siteLeadsGeneralPanelIsActive =
		currentSidebar?.endsWith( 'contact-settings' );

	const onSelectPanelOnClick = () => {
		const ownerDocument = ref?.current?.ownerDocument;
		const widgets = [
			...ownerDocument.body.querySelectorAll( '.siteleads-fc-widgets' ),
		];
		widgets.forEach( ( widget ) => {
			const onClickWidget = ( e ) => {
				e.stopPropagation();
				e.preventDefault();
				e.stopImmediatePropagation();
				clearSelectedBlock().then( () =>
					openSidebar?.( 'document/contact-settings' )
				);
			};
			widget.addEventListener( 'click', onClickWidget, true );
		} );
	};

	const onAddExtraStyle = () => {
		const ownerDocument = ref?.current?.ownerDocument;
		const style = ownerDocument.createElement( 'style' );
		style.textContent = previewCSS;
		ownerDocument.head.appendChild( style );
	};
	const onAddListeners = () => {
		const ownerDocument = ref?.current?.ownerDocument;
		if ( ! ownerDocument ) {
			return;
		}
		onSelectPanelOnClick();
		onAddExtraStyle();
	};

	useEffect( () => {
		onAddListeners();
	}, [] );

	useEffect( () => {
		const onToggleSiteLeadsPanelIsActiveClass = () => {
			const body = ref?.current?.ownerDocument?.body;
			if ( ! body ) {
				return;
			}
			body.classList.toggle(
				'kubio-site-leads-previewer--general-siteleads-panel-open',
				siteLeadsGeneralPanelIsActive
			);
		};
		onToggleSiteLeadsPanelIsActiveClass();
	}, [ siteLeadsGeneralPanelIsActive ] );

	return (
		<div ref={ ref } className="kubio-site-leads-previewer--non-fse"></div>
	);
};

export { SiteLeadsPreviewerNonFse };
