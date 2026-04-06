( function ( $ ) {
	$( function () {
		const getIframeWrapper = ( id ) => {
			return document.querySelector( `#${ id }` );
		};

		const IS_VISIBLE_CLASS =
			'kubio-recommendation-page-iframe__wrapper--is-visible';

		const onShowIframe = ( iframeWrapper ) => {
			iframeWrapper.classList.add( IS_VISIBLE_CLASS );
		};

		const moveIframeToBody = ( iframeWrapper ) => {
			document.body.append( iframeWrapper );
		};

		const onHideIframe = ( iframeWrapper ) => {
			iframeWrapper?.classList?.remove?.( IS_VISIBLE_CLASS );
		};
		const onAddCloseIconLogic = ( iframeWrapper ) => {
			const closeNode = iframeWrapper.querySelector(
				'.kubio-recommendation-page-iframe__close'
			);
			if ( ! closeNode ) {
				return;
			}
			closeNode.addEventListener( 'click', () =>
				onHideIframe( iframeWrapper )
			);
		};

		const onAddCloseOnCLickOutsideLogic = ( iframeWrapper ) => {
			const iframeNode = iframeWrapper.querySelector( 'iframe' );
			if ( ! iframeNode ) {
				return;
			}
			iframeNode.addEventListener( 'load', () => {
				const iframeBody = iframeNode?.contentDocument?.body;
				if ( ! iframeBody ) {
					return;
				}
				iframeBody.addEventListener( 'click', ( e ) => {
					const target = e.target;

					//the column that has the content
					if (
						target.closest( '.kubio-recommendation-content-column' )
					) {
						return;
					}
					onHideIframe( iframeWrapper );
				} );
			} );
		};

		const buttons = document.querySelectorAll(
			'[data-open-recommendation-page-iframe-in-lightbox]'
		);

		[ ...buttons ].forEach( ( button ) => {
			const id = button.getAttribute(
				'data-open-recommendation-page-iframe-in-lightbox'
			);
			if ( ! id ) {
				return;
			}
			const iframeWrapper = getIframeWrapper( id );
			if ( ! iframeWrapper ) {
				return;
			}
			moveIframeToBody( iframeWrapper );
			button.addEventListener( 'click', () =>
				onShowIframe( iframeWrapper )
			);
			onAddCloseIconLogic( iframeWrapper );
			onAddCloseOnCLickOutsideLogic( iframeWrapper );
		} );
	} );
} )( jQuery );
