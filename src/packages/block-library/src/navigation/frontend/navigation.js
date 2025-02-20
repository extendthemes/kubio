( function ( $, Colibri ) {
	const className = 'navigation';

	const animations = {
		slideDown: { in: 'slideInDown', out: 'slideOutDownNavigation' },
		fade: {
			in: 'fadeIn fade-animation-without-other-transitions',
			out: 'fadeOut',
		},
		none: {
			in: 'h-global-transition-disable',
			out: 'h-global-transition-disable',
		},
	};

	const Component = function ( element, options ) {
		this.namespace = className;
		this.scrollingContainer = $( '.edit-site-visual-editor' );
		this.defaults = {
			sticky: {
				className: 'h-navigation_sticky',
				topSpacing: 0,
				top: this.scrollingContainer.length
					? this.scrollingContainer.offset().top
					: 0,
				stickyOnMobile: true,
				stickyOnTablet: true,
				startAfterNode: {
					enabled: false,
					selector: '.wp-block-kubio-header',
				},
				animations: {
					enabled: false,
					name: 'none',
					duration: 0,
				},
				zIndex: 9999,
				responsiveWidth: true,
				center: true,
				useShrink: true,
				toBottom: false,
				useNativeSticky: false,
				always: false,
				prepare: true,
				onShow: false,
			},
			overlap: false,
			overlapIsActive: false,
		};
		// Parent Constructor
		Colibri.apply( this, arguments );
		this.computeOverlapPaddingDelayed = jQuery.debounce(
			this.computeOverlapPadding.bind( this ),
			10
		);

		// Initialization
		this.start();
	};

	Component.prototype = {
		getStickyData() {
			const animation = this.opts.sticky.animations;
			const duration = animation.duration;
			return $.extend( true, {}, this.opts.sticky, {
				animations: {
					allInAnimationsClasses:
						'slideInDown fadeIn fade-animation-without-other-transitions h-global-transition-disable',
					allOutAnimationsClasses:
						'slideOutDownNavigation fadeOut h-global-transition-disable',
					currentInAnimationClass: animations[ animation.name ].in,
					currentOutAnimationClass: animations[ animation.name ].out,
					duration: animation.name === 'none' ? 0 : duration * 1000,
				},
			} );
		},

		start() {
			// console.error('this.opts.sticky->', this.opts.sticky);
			if ( this.opts.sticky ) {
				this.startSticky( this.getStickyData() );
			}

			if ( this.opts.overlap ) {
				this.startOverlap();
			}
		},

		startOverlap() {
			const self = this;
			let $target = this.$element.closest( '.h-navigation_overlap' );
			//for backward compatibility reasons
			if ( $target.length === 0 ) {
				$target = this.$element;
			}
			this.overlapTarget = $target.get( 0 );
			this.overlapIsActive = true;
			$( window ).on(
				'resize.overlap orientationchange.overlap',
				this.computeOverlapPaddingDelayed
			);
			window.addResizeListener(
				this.overlapTarget,
				this.computeOverlapPaddingDelayed
			);
			self.computeOverlapPadding();
		},

		stopOverlap() {
			this.overlapIsActive = false;
			if ( this.$sheet ) {
				document.head.removeChild( this.$sheet );
				this.$sheet = null;
			}
			$( window ).off( '.overlap' );
			window.removeResizeListener(
				this.overlapTarget,
				this.computeOverlapPaddingDelayed
			);
		},

		computeOverlapPadding() {
			if ( ! this.overlapIsActive ) {
				return;
			}
			if ( ! this.$sheet ) {
				this.$sheet = document.createElement( 'style' );
				document.head.appendChild( this.$sheet );
			}
			const paddingTop =
				this.overlapTarget.offsetHeight + 'px !important;';
			this.$sheet.innerHTML =
				'.h-navigation-padding{padding-top:' + paddingTop + '}';
		},

		startSticky( data ) {
			const self = this;

			this.$element.data( 'stickData', data );
			this.$element.fixTo( 'body', data );

			// console.warn('move ->', this.opts);
			this.opts.sticky.prepare && this.prepareSticky();

			this.$element.on( 'fixto-added.sticky', function () {
				self.$element.attr( 'data-in-sticky-state', true );
			} );

			this.$element.on( 'fixto-add.sticky', function () {
				self.clearResetTimeouts();
				const navOuter = self.navigationWrapper();
				navOuter.css( 'animation-duration', '' );
				navOuter.css( 'min-height', navOuter[ 0 ].offsetHeight );
			} );

			this.$element.on( 'fixto-removed.sticky', function () {
				self.$element.removeAttr( 'data-in-sticky-state' );
				self.resetParentHeight();
			} );

			$( window ).on(
				'resize.sticky orientationchange.sticky',
				function () {
					setTimeout( self.resizeCallback.bind( self ), 50 );
				}
			);
			$( window ).trigger( 'resize.sticky' );
		},

		stopSticky() {
			const instance = this.fixToInstance();
			if ( instance ) {
				// console.error('stop sticky', instance, this.$element);
				this.$element.off( '.sticky' );
				instance.destroy();
				$( window ).off( '.sticky' );
				this.$element.removeData( 'fixto-instance' );
				this.resetParentHeight();
			}
		},

		navigationWrapper() {
			return this.$element.closest( '[class*=navigation__outer]' );
		},

		resetParentHeight() {
			this.clearResetTimeouts();
			const navOuter = this.navigationWrapper();
			const delay =
				parseFloat( this.$element.css( 'animation-duration' ) ) * 1000;
			navOuter.css( 'animation-duration', '0s' );
			this.resetTimeoutHeight = setTimeout( () => {
				navOuter.css( 'min-height', '' );
			}, 1000 );
			this.resetTimeoutAnimation = setTimeout( () => {
				navOuter.css( 'animation-duration', '' );
			}, delay + 50 );
		},

		clearResetTimeouts() {
			clearTimeout( this.resetTimeoutHeight );
			clearTimeout( this.resetTimeoutAnimation );
		},

		stop() {
			// console.error('stop sticky');
			this.stopSticky();
			this.stopOverlap();
		},

		prepareSticky() {
			const self = this;

			this.normal = this.$element.find( '[data-nav-normal]' );
			this.sticky = this.$element.find( '[data-nav-sticky]' );

			this.sticky.find( 'span[data-placeholder]' ).each( function () {
				$( this )
					.parent()
					.attr(
						'data-placeholder',
						$( this ).attr( 'data-placeholder' )
					);
				$( this ).remove();
			} );

			if ( ! this.sticky.length || ! this.sticky.children().length ) {
				return;
			}

			this.$element.on( 'fixto-added.sticky', function () {
				self.moveElementsToSticky();
			} );

			this.$element.on( 'fixto-removed.sticky', function () {
				self.moveElementsToNormal();
			} );
		},

		moveElementsToSticky() {
			const stickyEls = this.sticky.find( '[data-placeholder]' );
			const self = this;
			stickyEls.each( function ( index, el ) {
				$this = $( this );

				const type = $this.attr( 'data-placeholder' );

				const content = self.normal.find(
					'[data-placeholder-provider=' +
						type +
						'] .h-column__content >'
				);
				const stickyEquiv = $this;

				if ( stickyEquiv && content.length ) {
					$( stickyEquiv ).append( content );
				}
			} );

			this.normal.hide();
			this.sticky.show();
		},

		moveElementsToNormal() {
			const stickyEls = this.sticky.find( '[data-placeholder]' );
			const self = this;
			stickyEls.each( function ( index, el ) {
				$this = $( this );

				const type = $this.attr( 'data-placeholder' );

				const content = self.sticky.find(
					'[data-placeholder=' + type + '] >'
				);
				const equiv = self.normal.find(
					'[data-placeholder-provider=' +
						type +
						'] .h-column__content'
				);

				if ( equiv && content.length ) {
					$( equiv ).append( content );
				}
			} );

			this.normal.show();
			this.sticky.hide();
		},

		fixToInstance() {
			const data = this.$element.data();
			if ( data && data.fixtoInstance ) {
				return data.fixtoInstance;
			}
			return false;
		},

		resizeCallback() {
			if ( window.innerWidth < 1024 ) {
				var data = this.$element.data();
				const stickData = data.stickData;

				if ( ! stickData ) {
					return;
				}

				var fixToInstance = data.fixtoInstance;
				if ( ! fixToInstance ) {
					return true;
				}

				if ( window.innerWidth <= 767 ) {
					if ( ! stickData.stickyOnMobile ) {
						fixToInstance.stop();
					}
				} else if ( ! stickData.stickyOnTablet ) {
					fixToInstance.stop();
				}
			} else {
				var data = this.$element.data();
				if ( ! data ) {
					return;
				}

				var fixToInstance = data.fixtoInstance;
				if ( ! fixToInstance ) {
					return true;
				}

				fixToInstance.refresh();
				fixToInstance.start();
			}
		},
	};
	Component.inherits( Colibri );
	Colibri[ className ] = Component;

	Colibri.Plugin.create( className );
	Colibri.Plugin.autoload( className );
} )( jQuery, Colibri );
