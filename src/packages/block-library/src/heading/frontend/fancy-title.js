/* global Typed */
( function ( $, Colibri ) {
	const className = 'fancy-title';

	const Component = function () {
		this.namespace = className;
		this.defaults = {
			typeAnimationDurationIn: 0.1,
			typeAnimationDurationOut: 0.1,
			animationDuration: 1,
		};
		// Parent Constructor
		Colibri.apply( this, arguments );

		// Initialization
		this.start();
	};

	Component.prototype = {
		start() {
			// a block preview shows the first word, still
			if ( this.isBlockPreview() ) {
				return;
			}

			if ( this.opts.typeAnimation !== 'type' ) {
				jQuery( this.$element ).animatedHeadline( {
					animationType: this.opts.typeAnimation,
					animationDelay: this.opts.animationDuration * 1000,
				} );
			} else if ( ! this.isIE() ) {
				// typed.js is not loaded on every site: keep the word as it is
				if ( typeof Typed === 'undefined' ) {
					return;
				}

				const strings = this.opts.rotatingWords.split( '\n' );
				strings.unshift( this.opts.word );
				const inDuration = this.opts.typeAnimationDurationIn * 1000;
				const outDuration = this.opts.typeAnimationDurationOut * 1000;
				const options = {
					strings,
					typeSpeed: inDuration,
					backSpeed: outDuration,
					// the words come from data-* attributes: type them as
					// text, never parse them as HTML
					contentType: null,
					smartBackspace: false,
					loop: true,
				};

				// empty the element before starting animation
				this.$element.empty();
				new Typed( this.$element[ 0 ], options );
			}
		},
		isIE() {
			const ua = navigator.userAgent;
			/* MSIE used to detect old browsers and Trident used to newer ones*/
			const isIe =
				ua.indexOf( 'MSIE ' ) > -1 || ua.indexOf( 'Trident/' ) > -1;
			return isIe;
		},
	};

	Component.inherits( Colibri );
	Colibri[ className ] = Component;
	Colibri.Plugin.create( className );
	Colibri.Plugin.autoload( className );
} )( jQuery, Colibri );
