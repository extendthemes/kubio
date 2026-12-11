import { withColibriData, withStyledElements } from '@kubio/core';
import { ProModalTextContext, useProModal } from '@kubio/pro';
import { compose } from '@wordpress/compose';
import { useDispatch, withSelect } from '@wordpress/data';
import { useEffect, useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

const defaultValue = '&copy; {year} {site-name}.';

let ProPopup = () => null;

ProPopup = () => {
	const ref = useRef();
	const [ ProModal, showModal ] = useProModal();
	const { selectBlock } = useDispatch( 'core/block-editor' );

	// the html inert attribute ( a locked template part ) keeps the block's own events away: a document listener checks
	// whether the click is on the block
	useEffect( () => {
		const { ownerDocument } = ref.current;

		const listener = ( e ) => {
			const blockEl = ref.current?.closest( '[data-block]' );
			if ( ! blockEl ) {
				return;
			}
			if ( e.target === blockEl || blockEl.contains( e.target ) ) {
				const overlay = ref.current.closest(
					'.h-template-part-overlay__content'
				);

				// inside the template part overlay the click selects the template part
				if ( ! overlay ) {
					e.preventDefault();
					e.stopPropagation();
					showModal( e );
				} else {
					const closestOverlayBlock =
						overlay.closest( '[data-block]' );
					if ( closestOverlayBlock ) {
						selectBlock(
							closestOverlayBlock.getAttribute( 'data-block' )
						);
					}
				}
			}
		};

		ownerDocument.addEventListener( 'click', listener );

		return () => {
			ownerDocument.removeEventListener( 'click', listener );
		};
	}, [ showModal, selectBlock ] );

	return (
		<>
			<span ref={ ref } hidden />
			<ProModalTextContext.Provider
				value={ __(
					'Customize the copyright with Kubio PRO: your own text, links and style.',
					'kubio'
				) }
			>
				<ProModal
					urlArgs={ {
						source: 'copyright-block',
						content: 'copyright-block',
					} }
				/>
			</ProModalTextContext.Provider>
		</>
	);
};

const Component = ( props ) => {
	const { computed, StyledElements, siteName } = props;
	const { template } = computed;

	const message = useMemo( () => {
		let msg = template ? template : defaultValue;

		msg = msg
			.replace( /{year}/g, new Date().getFullYear() )
			.replace( /{site-name}/g, siteName );
		msg = `<p>${ msg }</p>`;

		// remove the href to disable the visited state in editor
		return msg.replace( /href=['"](.*?)['"]/gim, '' );
	}, [ template, siteName ] );

	return (
		<StyledElements.Outer>
			<div dangerouslySetInnerHTML={ { __html: message } }></div>
			<ProPopup />
		</StyledElements.Outer>
	);
};

const computed = ( dataHelper ) => {
	const template = dataHelper.getAttribute( 'template' );

	return {
		template,
	};
};

const CopyrightCompose = compose(
	withColibriData( computed ),
	withSelect( ( select ) => {
		const { getEntityRecord } = select( 'core' );

		const siteData =
			getEntityRecord( 'root', '__unstableBase', undefined ) || {};

		return { siteName: siteData.name };
	} ),
	withStyledElements()
);

const Copyright = CopyrightCompose( Component );

export { Copyright };
