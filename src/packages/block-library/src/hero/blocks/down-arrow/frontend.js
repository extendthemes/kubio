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

			// the selectors are merged in from the element's data attributes, so they carry whatever was stored in the
			// markup. `$( string )` builds a string starting with `<` as HTML, which runs inline handlers; `.find()` only
			// ever evaluates it as a selector, and an unparsable one leaves the arrow without a target.
			let $scrollTarget;
			try {
				this.$arrow = this.$element.find( this.opts.arrowSelector );
				$scrollTarget = $( document ).find(
					this.opts.scrollTargetSelector
				);
			} catch ( error ) {
				this.$arrow = null;
				return;
			}
			this.$arrow.smoothScrollAnchor( {
				target: $scrollTarget,
			} );
		},
		stop() {
			if ( this.$arrow ) {
				this.$arrow.off( 'click.smooth-scroll tap.smooth-scroll' );
			}
		},
		reset() {},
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
