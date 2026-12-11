//** TODO  item.$box.animation  animation is not loaded **//
( function ( $, Colibri ) {
	const className = 'accordion';

	const Component = function () {
		this.namespace = className;
		this.defaults = {
			target: null,
			toggle: true,
			active: false, // string (hash = tab id selector)
			toggleClass: 'h-accordion-item-title',
			boxClass: 'h-accordion-item-content__container',
			activeClass: 'accordion-active h-custom-active-state',
			callbacks: [ 'open', 'opened', 'close', 'closed' ],

			// private
			hashes: [],
			currentHash: false,
			currentItem: false,
		};

		// Parent Constructor
		Colibri.apply( this, arguments );

		// Initialization
		this.start();
	};

	Component.prototype = {
		start() {
			// items
			this.$items = this.getItems();

			this.$items.each( $.proxy( this.loadItems, this ) );

			// boxes
			this.$boxes = this.getBoxes();

			this.setInitialOpenedItems();

			// active
			this.setActiveItem();
		},
		stop() {
			this.closeAll();
		},
		restart() {
			this.updateOpts();
			this.stop();
			this.start();
		},
		getItems() {
			return this.$element.find(
				`> .h-accordion-item > .${ this.opts.toggleClass }`
			);
		},
		setInitialOpenedItems() {
			let firstItemOpened = false;
			this.$items.each( ( index, item ) => {
				if (
					$( item ).attr( 'data-open-by-default' ) === 'true' &&
					( ! this.opts.toggle ||
						( this.opts.toggle && ! firstItemOpened ) )
				) {
					firstItemOpened = true;
					this.addActive( this.getItem( item ) );
				}
			} );
		},
		getBoxes() {
			return this.$element.find(
				`> .h-accordion-item > .${ this.opts.boxClass }, > .h-accordion-item > .h-accordion-item-content`
			);
		},
		loadItems( i, el ) {
			const item = this.getItem( el );

			// set item identificator
			item.$el.attr( 'rel', item.hash );

			if ( item.$el.hasClass( this.opts.activeClass ) ) {
				this.opts.currentItem = item;
				this.opts.active = item.hash;
			}

			// event
			const events = [ 'click', 'tap' ];
			const jqueryEvents = events
				.map( ( event ) => {
					return `${ event }.${ this.namespace } `;
				} )
				.join( ' ' );

			item.$el
				.off( jqueryEvents )
				.on( jqueryEvents, $.proxy( this.toggle, this ) );
		},
		setActiveItem() {
			if ( this.opts.active !== false ) {
				this.opts.currentItem = this.getItemBy( this.opts.active );
				this.opts.active = this.opts.currentItem.hash;
			}

			if ( this.opts.currentItem !== false ) {
				this.addActive( this.opts.currentItem );
				this.opts.currentItem.$box.removeClass( 'hide' );
			}
		},
		addActive( item ) {
			item.$box.find( '.h-element' ).trigger( 'colibriContainerOpened' );
			item.$box.removeClass( 'hide' ).addClass( 'open' );
			item.$el.addClass( this.opts.activeClass );

			if ( item.$caret !== false ) {
				item.$caret.removeClass( 'down' ).addClass( 'up' );
			}
			if ( item.$parent !== false ) {
				item.$parent.addClass( this.opts.activeClass );
			}

			this.opts.currentItem = item;
		},
		removeActive( item ) {
			item.$box.removeClass( 'open' );
			item.$el.removeClass( this.opts.activeClass );

			if ( item.$caret !== false ) {
				item.$caret.addClass( 'down' ).removeClass( 'up' );
			}
			if ( item.$parent !== false ) {
				item.$parent.removeClass( this.opts.activeClass );
			}

			this.opts.currentItem = false;
		},
		toggle( e ) {
			if ( e ) {
				e.preventDefault();
			}

			const target =
				$( e.target )
					.closest( '.' + this.opts.toggleClass )
					.get( 0 ) || e.target;
			const item = this.getItem( target );

			if ( this.isOpened( item.hash ) ) {
				this.close( item.hash );
			} else {
				this.open( e );
			}
		},
		openAll() {
			this.$items.addClass( this.opts.activeClass );
			this.$boxes.addClass( 'open' ).removeClass( 'hide' );
		},
		open( e ) {
			if ( typeof e === 'undefined' ) {
				return;
			}
			if ( typeof e === 'object' ) {
				e.preventDefault();
			}

			const target =
				$( e.target )
					.closest( '.' + this.opts.toggleClass )
					.get( 0 ) || e.target;
			const item =
				typeof e === 'object'
					? this.getItem( target )
					: this.getItemBy( e );

			if ( item.$box.hasClass( 'open' ) ) {
				return;
			}

			if ( this.opts.toggle ) {
				this.closeAll();
			}

			this.callback( 'open', item );
			this.addActive( item );
			this.onOpened();
			// item.$box.animation('slideDown', $.proxy(this.onOpened, this));
		},
		onOpened() {
			this.callback( 'opened', this.opts.currentItem );
		},
		closeAll() {
			this.$items
				.removeClass( this.opts.activeClass )
				.closest( 'li' )
				.removeClass( this.opts.activeClass );
			this.$boxes.removeClass( 'open' ).addClass( 'hide' );
		},
		close( num ) {
			const item = this.getItemBy( num );

			this.callback( 'close', item );

			this.opts.currentItem = item;
			this.onClosed();
			// item.$box.animation('slideUp', $.proxy(this.onClosed, this));
		},
		onClosed() {
			const item = this.opts.currentItem;

			this.removeActive( item );
			this.callback( 'closed', item );
		},
		isOpened( hash ) {
			return $( '[rel=' + hash + ']' ).hasClass( this.opts.activeClass );
		},
		getItem( element ) {
			const item = {};

			item.$el = $( element );
			item.hash = item.$el.attr( 'href' );
			// the toggle's href, from markup: a selector, never HTML
			item.$box = Colibri.findBySelector( item.hash );

			const $parent = item.$el.parent();
			item.$parent = $parent[ 0 ].tagName === 'LI' ? $parent : false;

			const $caret = item.$el.find( '.caret' );
			item.$caret = $caret.length !== 0 ? $caret : false;

			return item;
		},
		getItemBy( num ) {
			const element =
				typeof num === 'number'
					? this.$items.eq( num - 1 )
					: this.$element.find( '[rel="' + num + '"]' );
			return this.getItem( element );
		},
	};

	Component.inherits( Colibri );
	Colibri[ className ] = Component;

	Colibri.Plugin.create( className );
	Colibri.Plugin.autoload( className );
} )( jQuery, Colibri );
