import { useDispatch } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';

import { STORE_KEY } from '@kubio/constants';
import { CONTACTS_SIDEBAR_NAME, CONTACTS_SIDEBAR_NAMESPACE } from '.';
import { useSiteLeadsPanelIsOpen } from './use-siteleads-panel-is-open';

const previewCSS = `
.siteleads-fc-widgets {
        --kubio-overlay-width: 2px;
        --kubio-overlay-color: 85, 170, 212;
        --kubio-overlay-hover-color: 85, 170, 212;
    }
    .siteleads-fc-widgets:not(#extra-1)::after {
        inset: -4px !important;
        border-radius: 999px !important;
        position: absolute !important;
        opacity: 0;
        content: "";
        transition: opacity 0.3s ease-in;
        z-index: 10000 !important;
        pointer-events: none !important;
    }
    .siteleads-fc-widgets:not(#extra-1):hover::after {
        position: absolute;
        outline: var(--kubio-overlay-width) dotted rgb(var(--kubio-overlay-color)) !important;
        box-shadow: 0 0 0 var(--kubio-overlay-width) rgba(255, 255, 255, 0.8) !important;
        width: auto;
        display: block;
        opacity: 1 !important;
    }
.kubio-site-leads-previewer--general-siteleads-panel-open:not(#extra-1) {
    .siteleads-fc-widgets:not(#extra-1)::after {
        outline: var(--kubio-overlay-width) solid rgb(var(--kubio-overlay-hover-color)) !important;
        box-shadow: 0 0 0 calc(var(--kubio-overlay-width) + 0.5px) rgba(255, 255, 255, 0.3) !important;
        width: auto;
        display: block;
        opacity: 1 !important;
    }
}
`;

const SiteLeadsPreviewerNonFse = () => {
	const ref = useRef();

	const { openNestedSidebar, setKubioNavigationActiveButton } =
		useDispatch( STORE_KEY );
	// the widget is selected instead of the block
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );
	const siteLeadsGeneralPanelIsActive = useSiteLeadsPanelIsOpen();

	// a click on a widget opens the contact settings; the outline styles go in the page
	useEffect( () => {
		const ownerDocument = ref.current?.ownerDocument;
		if ( ! ownerDocument ) {
			return;
		}

		const onClickWidget = ( e ) => {
			e.stopPropagation();
			e.preventDefault();
			e.stopImmediatePropagation();
			clearSelectedBlock();
			setKubioNavigationActiveButton( CONTACTS_SIDEBAR_NAMESPACE );
			openNestedSidebar(
				CONTACTS_SIDEBAR_NAMESPACE,
				CONTACTS_SIDEBAR_NAME
			);
		};
		const widgets = [
			...ownerDocument.body.querySelectorAll( '.siteleads-fc-widgets' ),
		];
		widgets.forEach( ( widget ) =>
			widget.addEventListener( 'click', onClickWidget, true )
		);

		const style = ownerDocument.createElement( 'style' );
		style.textContent = previewCSS;
		ownerDocument.head.appendChild( style );

		return () => {
			widgets.forEach( ( widget ) =>
				widget.removeEventListener( 'click', onClickWidget, true )
			);
			style.remove();
		};
	}, [
		clearSelectedBlock,
		setKubioNavigationActiveButton,
		openNestedSidebar,
	] );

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
