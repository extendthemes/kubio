( function ( $, Colibri ) {
	const className = 'link';

	// `href` is merged in from the element's own data attributes, so it carries
	// whatever was stored in the markup, and kses never checks the scheme of a
	// data-* value. Only the schemes wp_allowed_protocols() allows are followed,
	// so a stored `javascript:` / `data:` URL can't run in the page on click.
	// URL() also normalises case and stray whitespace / control characters
	// before the protocol is read.
	const allowedProtocols = [
		'http:',
		'https:',
		'ftp:',
		'ftps:',
		'mailto:',
		'news:',
		'irc:',
		'irc6:',
		'ircs:',
		'gopher:',
		'nntp:',
		'feed:',
		'telnet:',
		'mms:',
		'rtsp:',
		'sms:',
		'svn:',
		'tel:',
		'fax:',
		'xmpp:',
		'webcal:',
		'urn:',
	];

	const isAllowedHref = function ( href ) {
		try {
			return (
				allowedProtocols.indexOf(
					new URL( String( href ), window.location.href ).protocol
				) !== -1
			);
		} catch ( error ) {
			return false;
		}
	};

	const Component = function () {
		this.namespace = className;
		this.defaults = {
			href: '',
			target: '_self',
		};
		// Parent Constructor
		Colibri.apply( this, arguments );

		// Initialization
		this.start();
	};

	Component.prototype = {
		start() {
			const self = this;
			if (
				self.opts.href &&
				! self.opts[ 'data-fancybox' ] &&
				isAllowedHref( self.opts.href )
			) {
				self.$element.addClass( 'h-cursor-pointer' );
				let eventName = 'mousedown';
				if ( self.$element.hasClass( 'swiper-slide' ) ) {
					eventName = 'click';
				}
				self.$element.on( eventName, function ( e ) {
					const target = self.opts.target
						? self.opts.target
						: '_self';

					if ( e.button === 0 ) {
						//Left click
						window.open( self.opts.href, target );
					} else if ( e.button === 1 ) {
						//Middle click
						window.open( self.opts.href, '_blank' );
					}
				} );
			}
		},
		inside() {},
		outside() {},
	};

	Component.inherits( Colibri );
	Colibri[ className ] = Component;
	Colibri.Plugin.create( className );
	Colibri.Plugin.autoload( className );
} )( jQuery, Colibri );
