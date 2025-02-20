/* global jQuery, Colibri */
( function ( $, Colibri ) {
	const className = 'downarrow';

	const Component = function () {
		this.namespace = className;
		this.defaults = {
			arrowSelector: '',
			scrollTargetSelector: '',
		};

		// Parent Constructor
		Colibri.apply( this, arguments );

		// Initialization
		this.start();
	};

	Component.prototype = {
		start() {
			if (
				! (
					this.opts &&
					this.opts.arrowSelector &&
					this.opts.scrollTargetSelector
				)
			) {
				return;
			}

			this.$arrow = this.$element.find( this.opts.arrowSelector );
			const $scrollTarget = $( this.opts.scrollTargetSelector );
			this.$arrow.smoothScrollAnchor( {
				target: $scrollTarget,
			} );
		},
		stop() {
			if ( this.$arrow ) {
				this.$arrow.off( 'click.smooth-scroll tap.smooth-scroll' );
			}
		},
		reset( self ) {},
		restart() {
			this.stop();
			this.start();
		},
		ready() {
			//const { type } = this.opts;

			if ( this.opts.firstTime ) {
				return;
			}

			this.opts.firstTime = true;
		},
	};

	Component.inherits( Colibri );
	Colibri[ className ] = Component;
	Colibri.Plugin.create( className );
	Colibri.Plugin.autoload( className );
} )( jQuery, Colibri );
