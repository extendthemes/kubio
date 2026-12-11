/**TODO maybe a problem with selector tag 'a' ) **/

( function ( $, Colibri ) {
	const className = 'tabs';

	const Component = function () {
		this.namespace = className;
		this.defaults = {
			equals: false,
			active: false, // string (hash = tab id selector)
			hash: true, //boolean
			contentActiveClass: 'h-tabs-content-active',
			navActiveClass:
				'h-tabs-navigation-active-item h-custom-active-state',
			callbacks: [
				'init',
				'next',
				'prev',
				'open',
				'opened',
				'close',
				'closed',
			],
		};
		// Parent Constructor
		Colibri.apply( this, arguments );

		// Initialization
		this.start();
	};
	Component.prototype = {
		start() {
			// console.error('tabs start');
			this.tabsCollection = [];
			this.hashesCollection = [];
			this.currentHash = [];
			this.currentItem = false;
			// items
			this.$items = this.getItems();

			if ( ! this.$items.length ) {
				return;
			}

			this.$items.each( $.proxy( this.loadItems, this ) );
			// tabs
			this.$tabs = this.getTabs();
			// location hash
			this.currentHash = this.getLocationHash();
			// close all
			this.closeAll();
			// active & height
			this.setActiveItem();
			this.setItemHeight();
			// callback
			this.callback( 'init' );

			window.addEventListener(
				'hashchange',
				this.onHashChange.bind( this ),
				false
			);
		},
		restart() {
			this.updateOpts();
			this.stop();
			this.start();
		},
		stop() {
			if ( this.$items.length > 0 ) {
				this.$items.each( $.proxy( this.unbindItem, this ) );
			}
		},
		unbindItem( i, el ) {
			const events = [ 'click', 'tap' ];
			const jqueryEvents = events
				.map( ( event ) => {
					return `${ event }.${ this.namespace } `;
				} )
				.join( ' ' );
			const item = this.getItem( el );
			item.$el.off( jqueryEvents );
		},
		getTabs() {
			// eslint-disable-next-line kubio/no-unsafe-jquery-html -- the jQuery sets getItem() found
			return $( this.tabsCollection ).map( function () {
				return this.toArray();
			} );
		},
		elementIsVisible( el ) {
			let top = el.offsetTop;

			const height = el.offsetHeight;

			while ( el.offsetParent ) {
				el = el.offsetParent;
				top += el.offsetTop;
			}

			return (
				top < window.pageYOffset + window.innerHeight &&
				top + height > window.pageYOffset
			);
		},
		tabsIsVisible() {
			return this.elementIsVisible( this.$element.get( 0 ) );
		},
		tabsTopIsVisible() {
			const rect = this.$element.get( 0 ).getBoundingClientRect();
			return this.tabsIsVisible() && rect.top > 0;
		},
		onHashChange() {
			this.closeAll();
			this.currentHash = this.getLocationHash();
			// this.currentHash = hash || this.getLocationHash();
			this.setActiveItem();
			if ( this.currentHash && ! this.tabsTopIsVisible() ) {
				this.$element.get( 0 ).scrollIntoView();
			}
		},
		getItems() {
			const items = this.$element.find(
				'> .h-tabs-navigation .h-tabs-navigation-item'
			);

			return items;
		},
		loadItems( i, el ) {
			const item = this.getItem( el );
			// set item identificator
			item.$el.attr( 'rel', item.hash );
			// collect item
			this.collectItem( item );
			// active
			if ( item.$el.hasClass( this.opts.navActiveClass ) ) {
				this.currentItem = item;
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
				.on( jqueryEvents, $.proxy( this.open, this ) );
		},
		collectItem( item ) {
			this.tabsCollection.push( item.$tab );
			this.hashesCollection.push( item.hash );
		},
		setActiveItem() {
			if ( this.currentHash ) {
				this.currentItem = this.getItemBy( this.currentHash );
				this.opts.active = this.currentHash;
			} else if ( this.opts.active === false ) {
				this.currentItem = this.getItem( this.$items.first() );
				this.opts.active = this.currentItem.hash;
			} else if ( this.opts.active ) {
				this.currentItem = this.getItemBy( this.opts.active );
			}
			this.addActive( this.currentItem );
		},
		addActive( item ) {
			item.$tab.find( '.h-element' ).trigger( 'colibriContainerOpened' );

			item.$tab
				.find(
					'[data-kubio="kubio/slider"], [data-kubio="kubio/carousel"], [data-kubio="kubio/counter"]'
				)
				.trigger( 'colibriContainerOpened' );

			item.$el.addClass( this.opts.navActiveClass );
			item.$tab
				.removeClass( 'hide' )
				.addClass( this.opts.contentActiveClass );
			this.currentItem = item;
		},
		removeActive( item ) {
			item.$el.removeClass( this.opts.navActiveClass );
			item.$tab
				.addClass( 'hide' )
				.removeClass( this.opts.contentActiveClass );
			this.currentItem = false;
		},
		next( e ) {
			if ( e ) {
				e.preventDefault();
			}
			const item = this.getItem( this.fetchElement( 'next' ) );
			this.open( item.hash );
			this.callback( 'next', item );
		},
		prev( e ) {
			if ( e ) {
				e.preventDefault();
			}
			const item = this.getItem( this.fetchElement( 'prev' ) );
			this.open( item.hash );
			this.callback( 'prev', item );
		},
		fetchElement( type ) {
			let element;
			if ( this.currentItem !== false ) {
				// prev or next
				element = this.currentItem.$parent[ type ]().find( 'a' );
				if ( element.length === 0 ) {
					return;
				}
			} else {
				// first
				element = this.$items[ 0 ];
			}
			return element;
		},
		open( e, push ) {
			if ( typeof e === 'undefined' ) {
				return;
			}
			if ( typeof e === 'object' ) {
				e.preventDefault();
			}
			const item =
				typeof e === 'object'
					? this.getItem( e.target )
					: this.getItemBy( e );
			this.closeAll();
			this.callback( 'open', item );
			this.addActive( item );
			// push state (doesn't need to push at the start)
			this.pushStateOpen( push, item );
			this.callback( 'opened', item );
		},
		pushStateOpen( push, item ) {
			if ( push !== false && this.opts.hash !== false ) {
				try {
					window.history.pushState( false, false, item.hash );
				} catch ( e ) {}
			}
		},
		close( num ) {
			const item = this.getItemBy( num );
			if ( ! item.$el.hasClass( this.opts.navActiveClass ) ) {
				return;
			}
			this.callback( 'close', item );
			this.removeActive( item );
			this.pushStateClose();
			this.callback( 'closed', item );
		},
		pushStateClose() {
			if ( this.opts.hash !== false ) {
				window.history.pushState( false, false, ' ' );
			}
		},
		closeAll() {
			this.$tabs
				.removeClass( 'open' )
				.addClass( 'hide' )
				.removeClass( this.opts.contentActiveClass );
			this.$items.removeClass( this.opts.navActiveClass );
		},
		getItem( element ) {
			const item = {};
			item.$el = $( element );
			if ( ! item.$el.is( 'a' ) ) {
				item.$el = item.$el.parents( 'a' ).eq( 0 );
			}
			item.hash = item.$el.attr( 'href' );
			item.$parent = item.$el.parent();
			item.$tab = this.$element.find( item.hash );
			return item;
		},
		getItemBy( num ) {
			const element =
				typeof num === 'number'
					? this.$items.eq( num - 1 )
					: this.$element.find( '[rel="' + num + '"]' );
			return this.getItem( element );
		},
		getLocationHash() {
			if ( this.opts.hash === false ) {
				return false;
			}
			return this.isHash() ? top.location.hash : false;
		},
		isHash() {
			return ! (
				top.location.hash === '' ||
				$.inArray( top.location.hash, this.hashesCollection ) === -1
			);
		},
		setItemHeight() {
			if ( this.opts.equals ) {
				const minHeight = this.getItemMaxHeight() + 'px';
				this.$tabs.css( 'min-height', minHeight );
			}
		},
		getItemMaxHeight() {
			let max = 0;
			this.$tabs.each( function () {
				const h = $( this ).outerHeight();
				max = h > max ? h : max;
			} );
			return max;
		},
	};
	Component.inherits( Colibri );
	Colibri[ className ] = Component;
	Colibri.Plugin.create( className );
	Colibri.Plugin.autoload( className );
} )( jQuery, Colibri );
