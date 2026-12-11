( function ( $, Colibri ) {
	const className = 'overlap';

	const Component = function () {
		this.namespace = className;
		this.defaults = {
			data: {},
		};

		// Parent Constructor
		Colibri.apply( this, arguments );

		// Initialization
		this.start();
	};

	Component.prototype = {
		start() {
			$( window ).on(
				'resize.overlap orientationchange.overlap',
				this.computePadding
			);

			this.overlapTarget = this.$element[ 0 ];
			new ResizeObserver( this.computePadding ).observe(
				this.overlapTarget
			);
		},

		stop() {
			$( window ).off( '.overlap' );
			if ( this.$sheet ) {
				document.head.removeChild( this.$sheet );
				this.$sheet = null;
			}
		},

		computePadding( entries ) {
			if ( ! entries || ! entries[ 0 ] || ! entries[ 0 ].target ) {
				return;
			}

			if ( ! this.$sheet ) {
				this.$sheet = document.createElement( 'style' );
				document.head.appendChild( this.$sheet );
			}

			const paddingTop =
				entries[ 0 ].target.offsetHeight + 'px !important;';
			// (the height as the editor keeps it too, `--kubio-navigation-padding`: what a part placed in the hero from
			// the top of its content adds to stand below the navigation as the content does)
			this.$sheet.innerHTML =
				'.h-navigation-padding{padding-top:' +
				paddingTop +
				'}:root{--kubio-navigation-padding:' +
				entries[ 0 ].target.offsetHeight +
				'px}';
		},

		resizeCallback() {
			this.computePadding();
		},
	};
	Component.inherits( Colibri );
	Colibri[ className ] = Component;

	Colibri.Plugin.create( className );
	Colibri.Plugin.autoload( className );
} )( jQuery, Colibri );
