document.addEventListener( 'DOMContentLoaded', () => {
	if ( ! window.kubioUtilsData?.multilanguage?.isPolylangActive ) {
		return;
	}

	const polylangAddTranslation = async ( e ) => {
		e.preventDefault();

		const url = new URL( e.target.getAttribute( 'href' ) );
		const params = new URLSearchParams( url.search );

		let nonce, path;
		const postType = params.get( 'post_type' );
		switch ( postType ) {
			case 'page':
				path = '/kubio/v1/polylang/add-page-translation';
				nonce =
					window.kubioUtilsData?.multilanguage
						?.polylang_add_translation_nonce;
				break;

			case 'wp_template':
			case 'wp_template_part':
				path = '/kubio/v1/polylang/add-template-translation';
				nonce =
					window.kubioUtilsData?.multilanguage
						?.polylang_add_translation_nonce;
				break;
		}

		if ( path /*&& nonce*/ ) {
			// eslint-disable-next-line no-undef
			const res = await wp.apiFetch( {
				path,
				method: 'POST',
				data: {
					postId: params.get( 'from_post' ),
					newLang: params.get( 'new_lang' ),
					//_wpnonce: nonce, // TODO: get nonce
				},
			} );

			window.location.reload();
		}
	};

	/**
	 * Init 'add translation buttons' (page, template and template-part)
	 */
	const initAddTranslationButtons = () => {
		const buttons = document.querySelectorAll(
			'[class*=column-language] .pll_icon_add'
		);

		buttons.forEach( ( btn ) => {
			btn.addEventListener( 'click', polylangAddTranslation );
		} );
	};

	initAddTranslationButtons();
} );
