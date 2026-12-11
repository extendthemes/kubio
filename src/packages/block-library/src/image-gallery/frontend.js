( function ( $, Colibri ) {
	const className = 'image-gallery';

	const Component = function () {
		this.namespace = className;
		this.defaults = {
			data: {},
		};

		// Parent Constructor
		Colibri.apply( this, arguments );

		this.firstImageLastWidth = this.getFirstImageWidth();
		this.resizeObserverCallbackDebounce = $.debounce(
			this.resizeObserverCallback.bind( this ),
			500
		);
		this.resizeObserver = new window.ResizeObserver(
			this.resizeObserverCallbackDebounce
		);
		// Initialization
		this.start();
	};

	Component.prototype = {
		start() {
			const self = this;
			$( self.$element )
				.find( '.wp-block-kubio-image-gallery-item__link.lightbox' )
				.on( 'click', ( event ) => {
					event.preventDefault();
					let jumpTo = 1;

					const items = $( event.currentTarget )
						.closest( '.wp-block-kubio-image-gallery__gallery' )
						.find(
							'.wp-block-kubio-image-gallery-item__link.lightbox'
						);

					const navigationItems = [];
					$( items ).each( function ( index ) {
						const imgLink = $( this ).attr( 'href' );
						if (
							imgLink === $( event.currentTarget ).attr( 'href' )
						) {
							jumpTo = index;
						}

						navigationItems.push( {
							src: imgLink,
							opts: {},
						} );
					} );

					$.fancybox.open( navigationItems, {
						arrows: true,
						index: jumpTo,
					} );
				} );

			if ( ! this.settings.showMasonry ) {
				return;
			}

			this.startMasonry();
		},

		startMasonry() {
			this.cleanObservers();
			if ( this.$element.parent().length === 0 ) {
				return;
			}

			const masonryOptions = {
				itemSelector: '.image-gallery-grid-item',
				percentPosition: true,
			};

			this.$element.masonry( masonryOptions );

			const masonry = this.$element;
			( function () {
				const images = masonry.find( 'img' );
				let loadedImages = 0;
				let completed = 0;

				function imageLoaded() {
					loadedImages++;
					if ( images.length === loadedImages ) {
						try {
							masonry.data().masonry.layout();
						} catch ( e ) {
							// eslint-disable-next-line no-console
							console.error( e );
						}
					}
				}

				images.each( function () {
					if ( this.complete ) {
						completed++;
						imageLoaded();
					} else {
						$( this ).on( 'load', imageLoaded );
						$( this ).on( 'error', imageLoaded );
					}
				} );
				if ( images.length !== completed ) {
					if ( document.readyState === 'complete' ) {
						setTimeout( function () {
							masonry.data().masonry.layout();
						}, 10 );
					}
				}

				$( window ).on( 'load', function () {
					masonry.data().masonry.layout();
				} );
			} )();

			const $firstImage = this.getFirstImage();
			if ( $firstImage.length > 0 ) {
				this.resizeObserver.observe( $firstImage.get( 0 ) );
			}

			this.resizeObserver.observe( this.$element[ 0 ] );
		},
		cleanObservers() {
			if ( this.resizeObserver ) {
				this.resizeObserver.disconnect();
			}
		},
		resizeObserverCallback() {
			if ( this.firstImageLastWidth === this.getFirstImageWidth() ) {
				return;
			}

			this.firstImageLastWidth = this.getFirstImageWidth();
			this.masonryLayout();
		},
		getFirstImage() {
			return this.$element.find( 'figure img' ).first();
		},
		getFirstImageWidth() {
			return this.getFirstImage().width();
		},
		masonryLayout() {
			try {
				this.$element.data().masonry.layout();
			} catch ( e ) {}
		},

		stopMasonry() {
			this.cleanObservers();
			if ( ! this.$element.data( 'masonry' ) ) {
				return;
			}

			try {
				this.$element.masonry( 'destroy' );
			} catch ( e ) {}
		},

		restartMasonry() {
			this.stopMasonry();
			this.startMasonry();
		},
	};

	Component.inherits( Colibri );
	Colibri[ className ] = Component;
	Colibri.Plugin.create( className );
	Colibri.Plugin.autoload( className );
	// eslint-disable-next-line no-undef
} )( jQuery, Colibri );
