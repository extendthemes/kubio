import { withColibriData, withStyledElements } from '@kubio/core';
import { ProModalTextContext, useProModal } from '@kubio/pro';
import { getBackendData } from '@kubio/utils';
import { compose } from '@wordpress/compose';
import { useDispatch, withSelect } from '@wordpress/data';
import { useEffect, useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

const defaultValue = '&copy; {year} {site-name}.';

const Component = ( props ) => {
	const { computed, StyledElements, siteName, clientId } = props;
	const { template } = computed;

	const ref = useRef();

	const message = useMemo( () => {
		let msg = template ? template : defaultValue;

		msg = msg
			.replace( /{year}/g, new Date().getFullYear() )
			.replace( /{site-name}/g, siteName );
		msg = `<p>${ msg }</p>`;

		// remove the href to disable the visited state in editor
		return msg.replace( /href=['"](.*?)['"]/gim, '' );
	}, [ template, siteName ] );

	const [ ProModal, showModal ] = useProModal();

	const { selectBlock } = useDispatch( 'core/block-editor' );

	// wp 6.5 uses the html inert attribute to disable the block so we need to use a global event listener
	// and check for pointer position over the block to show the modal
	useEffect( () => {
		if ( KUBIO_ENV.IS_PRO ) {
			return;
		}

		if ( ! getBackendData( 'activatedOnStage2' ) ) {
			return;
		}

		const { ownerDocument } = ref.current;

		const listener = ( e ) => {
			const blockEl = ref.current.closest( '[data-block]' );
			if ( e.target === blockEl || blockEl.contains( e.target ) ) {
				const overlay = ref.current.closest(
					'.h-template-part-overlay__content'
				);

				// don't show if the block is inside the overlay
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
	}, [ showModal ] );

	return (
		<StyledElements.Outer>
			<div
				ref={ ref }
				dangerouslySetInnerHTML={ { __html: message } }
			></div>
			<ProModalTextContext.Provider
				value={ __(
					'Editing the copyright content is available in the PRO version of Kubio.',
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
