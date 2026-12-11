( function ( $, window, document ) {
	// Start Computed Style. Please do not modify this module here. Modify it from its own repo. See address below.

	/*! Computed Style - v0.1.0 - 2012-07-19
	 * https://github.com/bbarakaci/computed-style
	 * Copyright (c) 2012 Burak Barakaci; Licensed MIT */
	const computedStyle = ( function () {
		const computedStyleApi = {
			getAll( element ) {
				return document.defaultView.getComputedStyle( element );
			},
			get( element, name ) {
				return this.getAll( element )[ name ];
			},
			toFloat( value ) {
				return parseFloat( value, 10 ) || 0;
			},
			getFloat( element, name ) {
				return this.toFloat( this.get( element, name ) );
			},
			_getAllCurrentStyle( element ) {
				return element.currentStyle;
			},
		};

		if ( document.documentElement.currentStyle ) {
			computedStyleApi.getAll = computedStyleApi._getAllCurrentStyle;
		}

		return computedStyleApi;
	} )();

	// End Computed Style. Modify whatever you want to.

	// The sticky options ( mind, startAfterNode.selector ) come from the element's data-data, which is stored markup:
	// Colibri.findBySelector() looks them up without ever building HTML ( @kubio/scripts find-by-selector.js ). Not an
	// import: this file stays a plain script, and the themes bundle it next to their own Colibri.

	const mimicNode = ( function () {
		/*
    Class Mimic Node
    Dependency : Computed Style
    Tries to mimick a dom node taking his styles, dimensions. May go to his repo if gets mature.
    */

		function MimicNode( element ) {
			this.element = element;
			this.replacer = document.createElement( 'div' );
			this.replacer.style.visibility = 'hidden';
			this.hide();
			element.parentNode.insertBefore( this.replacer, element );
		}

		MimicNode.prototype = {
			replace() {
				const rst = this.replacer.style;
				const styles = computedStyle.getAll( this.element );

				// rst.width = computedStyle.width(this.element) + 'px';
				// rst.height = this.element.offsetHeight + 'px';

				// Setting offsetWidth
				rst.width = this._width();
				rst.height = this._height();

				// Adopt margins
				rst.marginTop = styles.marginTop;
				rst.marginBottom = styles.marginBottom;
				rst.marginLeft = styles.marginLeft;
				rst.marginRight = styles.marginRight;

				// Adopt positioning
				rst.cssFloat = styles.cssFloat;
				rst.styleFloat = styles.styleFloat; //ie8;
				rst.position = styles.position;
				rst.top = styles.top;
				rst.right = styles.right;
				rst.bottom = styles.bottom;
				rst.left = styles.left;
				// rst.borderStyle = styles.borderStyle;

				rst.display = styles.display;
			},

			hide() {
				this.replacer.style.display = 'none';
			},

			_width() {
				return this.element.getBoundingClientRect().width + 'px';
			},

			_widthOffset() {
				return this.element.offsetWidth + 'px';
			},

			_height() {
				return jQuery( this.element ).outerHeight() + 'px';
			},

			_heightOffset() {
				return this.element.offsetHeight + 'px';
			},

			destroy() {
				$( this.replacer ).remove();

				// set properties to null to break references
				for ( const prop in this ) {
					if ( this.hasOwnProperty( prop ) ) {
						this[ prop ] = null;
					}
				}
			},
		};

		const bcr = document.documentElement.getBoundingClientRect();
		if ( ! bcr.width ) {
			MimicNode.prototype._width = MimicNode.prototype._widthOffset;
			MimicNode.prototype._height = MimicNode.prototype._heightOffset;
		}

		return {
			MimicNode,
			computedStyle,
		};
	} )();

	// Class handles vendor prefixes
	function Prefix() {
		// Cached vendor will be stored when it is detected
		this._vendor = null;

		//this._dummy = document.createElement('div');
	}

	Prefix.prototype = {
		_vendors: {
			webkit: {
				cssPrefix: '-webkit-',
				jsPrefix: 'Webkit',
			},
			moz: {
				cssPrefix: '-moz-',
				jsPrefix: 'Moz',
			},
			ms: {
				cssPrefix: '-ms-',
				jsPrefix: 'ms',
			},
			opera: {
				cssPrefix: '-o-',
				jsPrefix: 'O',
			},
		},

		_prefixJsProperty( vendor, prop ) {
			return vendor.jsPrefix + prop[ 0 ].toUpperCase() + prop.substr( 1 );
		},

		_prefixValue( vendor, value ) {
			return vendor.cssPrefix + value;
		},

		_valueSupported( prop, value, dummy ) {
			// IE8 will throw Illegal Argument when you attempt to set a not supported value.
			try {
				dummy.style[ prop ] = value;
				return dummy.style[ prop ] === value;
			} catch ( er ) {
				return false;
			}
		},

		/**
		 * Returns true if the property is supported
		 *
		 * @param {string} prop Property name
		 * @return {boolean} Whether the property is supported.
		 */
		propertySupported( prop ) {
			// Supported property will return either inine style value or an empty string.
			// Undefined means property is not supported.
			return document.documentElement.style[ prop ] !== undefined;
		},

		/**
		 * Returns prefixed property name for js usage
		 *
		 * @param {string} prop Property name
		 * @return {string|null} The property name, prefixed if needed, or null.
		 */
		getJsProperty( prop ) {
			// Try native property name first.
			if ( this.propertySupported( prop ) ) {
				return prop;
			}

			// Prefix it if we know the vendor already
			if ( this._vendor ) {
				return this._prefixJsProperty( this._vendor, prop );
			}

			// We don't know the vendor, try all the possibilities
			let prefixed;
			for ( const vendor in this._vendors ) {
				prefixed = this._prefixJsProperty(
					this._vendors[ vendor ],
					prop
				);
				if ( this.propertySupported( prefixed ) ) {
					// Vendor detected. Cache it.
					this._vendor = this._vendors[ vendor ];
					return prefixed;
				}
			}

			// Nothing worked
			return null;
		},

		/**
		 * Returns supported css value for css property. Could be used to check support or get prefixed value string.
		 *
		 * @param {string} prop  Property
		 * @param {string} value Value name
		 * @return {string|null} The supported value, prefixed if needed, or null.
		 */
		getCssValue( prop, value ) {
			// Create dummy element to test value
			const dummy = document.createElement( 'div' );

			// Get supported property name
			const jsProperty = this.getJsProperty( prop );

			// Try unprefixed value
			if ( this._valueSupported( jsProperty, value, dummy ) ) {
				return value;
			}

			let prefixedValue;

			// If we know the vendor already try prefixed value
			if ( this._vendor ) {
				prefixedValue = this._prefixValue( this._vendor, value );
				if (
					this._valueSupported( jsProperty, prefixedValue, dummy )
				) {
					return prefixedValue;
				}
			}

			// Try all vendors
			for ( const vendor in this._vendors ) {
				prefixedValue = this._prefixValue(
					this._vendors[ vendor ],
					value
				);
				if (
					this._valueSupported( jsProperty, prefixedValue, dummy )
				) {
					// Vendor detected. Cache it.
					this._vendor = this._vendors[ vendor ];
					return prefixedValue;
				}
			}
			// No support for value
			return null;
		},
	};

	const prefix = new Prefix();

	// We will need this frequently. Lets have it as a global until we encapsulate properly.
	const transformJsProperty = prefix.getJsProperty( 'transform' );

	// Will hold if browser creates a positioning context for fixed elements.
	let fixedPositioningContext;

	// Checks if browser creates a positioning context for fixed elements.
	// Transform rule will create a positioning context on browsers who follow the spec.
	// Ie for example will fix it according to documentElement
	// TODO: Other css rules also effects. perspective creates at chrome but not in firefox. transform-style preserve3d effects.
	function checkFixedPositioningContextSupport() {
		let support = false;
		const parent = document.createElement( 'div' );
		const child = document.createElement( 'div' );
		parent.appendChild( child );
		parent.style[ transformJsProperty ] = 'translate(0)';
		// Make sure there is space on top of parent
		parent.style.marginTop = '10px';
		parent.style.visibility = 'hidden';
		child.style.position = 'fixed';
		child.style.top = 0;
		document.body.appendChild( parent );
		const rect = child.getBoundingClientRect();
		// If offset top is greater than 0 meand transformed element created a positioning context.
		if ( rect.top > 0 ) {
			// eslint-disable-next-line no-unused-vars -- the result is ignored on purpose, see `return false` below
			support = true;
		}
		// Remove dummy content
		document.body.removeChild( parent );
		return false; //support;
	}

	// It will return null if position sticky is not supported
	const nativeStickyValue = prefix.getCssValue( 'position', 'sticky' );

	// It will return null if position fixed is not supported
	const fixedPositionValue = prefix.getCssValue( 'position', 'fixed' );

	// Dirty business
	const ie = navigator.appName === 'Microsoft Internet Explorer';
	let ieversion;

	if ( ie ) {
		ieversion = parseFloat( navigator.appVersion.split( 'MSIE' )[ 1 ] );
	}

	function FixTo( child, parent, options ) {
		this.child = child;
		this._$child = $( child );
		this.parent = parent;
		this.options = {
			className: 'fixto-fixed',
			startAfterNode: {
				enabled: false,
				selector: '',
			},
			animations: {
				enabled: false,
				currentInAnimationClass: '',
				currentOutAnimationClass: '',
				allInAnimationsClasses: '',
				allOutAnimationsClasses: '',
				duration: 0,
			},
			top: 0,
			zIndex: '',
		};
		this._setOptions( options );

		this._initAnimations();
	}

	FixTo.prototype = {
		// Returns the total outerHeight of the elements passed to mind option. Will return 0 if none.
		_mindtop() {
			let top = 0;
			if ( this._$mind ) {
				let el;
				let rect;
				for ( let i = 0, l = this._$mind.length; i < l; i++ ) {
					el = this._$mind[ i ];
					rect = el.getBoundingClientRect();
					if ( rect.height ) {
						top += rect.height;
					} else {
						const styles = computedStyle.getAll( el );
						top +=
							el.offsetHeight +
							computedStyle.toFloat( styles.marginTop ) +
							computedStyle.toFloat( styles.marginBottom );
					}
				}
			}
			return top;
		},
		_updateOutAnimationDuration() {
			let animationDuration = this.options.animations.duration;
			if ( isNaN( animationDuration ) ) {
				animationDuration = 0;
			}

			this._animationDuration = animationDuration;
		},
		_initAnimations() {
			const animations = this.options.animations;
			this._$child.removeClass( animations.allInAnimationsClasses );
			this._$child.removeClass( animations.allOutAnimationsClasses );

			const self = this;
			this._updateOutAnimationDuration();

			this._animationOutDebounce = $.debounce( function () {
				self._$child.removeClass(
					self.options.animations.allOutAnimationsClasses
				);
				self._inOutAnimation = false;
				self._unfix();
				self._removeTransitionFromOutAnimation();
			}, 100 );

			this._animationInDebounce = $.debounce( function () {
				self._inInAnimation = false;
				self._$child.removeClass(
					self.options.animations.allInAnimationsClasses
				);
			}, this._animationDuration );
		},
		_removeTransitionFromOutAnimation() {
			const noTransitionClass = 'h-global-transition-disable';
			this._$child.addClass( noTransitionClass );

			const childTransitionDuration = this._$child.css(
				'transition-duration'
			);
			const isNumberRegex = /\d+/;
			let transitionDurationInS =
				childTransitionDuration.match( isNumberRegex )[ 0 ];
			if ( ! transitionDurationInS ) {
				transitionDurationInS = 0;
			}

			const transitionDurationInMs = transitionDurationInS * 1000;
			const transitionBuffer = 500;
			const transitionDuration =
				transitionDurationInMs + transitionBuffer;
			const self = this;
			setTimeout( function () {
				if ( ! self._$child ) {
					return;
				}
				self._$child.removeClass( noTransitionClass );
			}, transitionDuration );
		},
		_passedStartAfterNode() {
			const $startAfterNode = this._$startAfterNode;
			if ( $startAfterNode && $startAfterNode.length > 0 ) {
				const offsetTop = this._afterElementOffsetTop;
				const height = $startAfterNode.outerHeight();
				return this._scrollTop > offsetTop + height;
			}
			return true;
		},
		// Public method to stop the behaviour of this instance.
		stop() {
			this._stop();
			this._running = false;
		},

		// Public method starts the behaviour of this instance.
		start() {
			// Start only if it is not running not to attach event listeners multiple times.
			if ( ! this._running ) {
				this._start();
				this._running = true;
			}
		},

		//Public method to destroy fixto behaviour
		destroy() {
			this.stop();

			this._destroy();

			// Remove jquery data from the element
			this._$child.removeData( 'fixto-instance' );

			// set properties to null to break references
			for ( const prop in this ) {
				if ( this.hasOwnProperty( prop ) ) {
					this[ prop ] = null;
				}
			}
		},

		_setOptions( options ) {
			$.extend( true, this.options, options );
			if ( this.options.mind ) {
				this._$mind = Colibri.findBySelector( this.options.mind );
			}
			if (
				this.options.startAfterNode.enabled &&
				this.options.startAfterNode.selector
			) {
				this._$startAfterNode = Colibri.findBySelector(
					this.options.startAfterNode.selector
				);
			}
		},
		setOptions( options ) {
			this._setOptions( options );
			this.refresh();
		},

		// Methods could be implemented by subclasses

		_stop() {},

		_start() {},

		_destroy() {},

		refresh() {},
	};

	// Class FixToContainer
	function FixToContainer( child, parent, options ) {
		/**
		 * FIXME If you have a saved navigation with sticky, when you enter the page, this class creates two objects
		 * and because of that there are two events listeners. There should be only one instance of this class for each
		 * navigation
		 */
		//The script still is called two times but now both of the calls pass the check
		// if (!child || !this._scriptCallIsValid(child)) {
		//   return;
		// }
		FixTo.call( this, child, parent, options );
		this._replacer = new mimicNode.MimicNode( child );
		this._ghostNode = this._replacer.replacer;

		this._saveStyles();

		this._saveViewportHeight();

		// Create anonymous functions and keep references to register and unregister events.
		this._proxied_onscroll = this._bind( this._onscroll, this );
		this._proxied_onresize = this._bind( this._onresize, this );

		this.start();
	}

	FixToContainer.prototype = new FixTo();

	$.extend( FixToContainer.prototype, {
		// Returns an anonymous function that will call the given function in the given context
		_bind( fn, context ) {
			return function () {
				return fn.call( context );
			};
		},

		// at ie8 maybe only in vm window resize event fires everytime an element is resized.
		_toresize: ieversion === 8 ? document.documentElement : window,

		//TODO @catalin this is a temporary workaround, until the issue: #0030376 is fixed
		_scriptCallIsValid( child ) {
			const isInCustomizer = Colibri.isCustomizerPreview();
			if ( ! isInCustomizer ) {
				return true;
			}
			const vueNavSelector = '.h-navigation_outer';
			const vueNav = $( child ).closest( vueNavSelector ).get( 0 );
			if ( ! vueNav ) {
				return true;
			}
			if ( vueNav.__vue__ ) {
				return true;
			}
			return false;
		},
		_onscroll: function _onscroll() {
			/**
			 * TODO @catalin, now sometimes the child height is 0, other times is correct that ruins the out animation logic,
			 * until that is fixed this is a workaround to that problem. When the child height will always be correct remove
			 * this condition.
			 */
			this._scrollingContainer = $( '.edit-site-visual-editor' )[ 0 ];
			this._scrollTop =
				document.documentElement.scrollTop ||
				document.body.scrollTop ||
				( this._scrollingContainer
					? this._scrollingContainer.scrollTop
					: 0 );
			this._parentBottom =
				this.parent.offsetHeight +
				this._fullOffset( 'offsetTop', this.parent );
			if (
				this.options.startAfterNode &&
				! this._passedStartAfterNode()
			) {
				if ( this.fixed && ! this._inOutAnimation ) {
					this._unfixFromScrollListener();
				}
				return;
			}
			// if (this.options.mindBottomPadding !== false) {
			//     this._parentBottom -= computedStyle.getFloat(this.parent, 'paddingBottom');
			// }

			// if (this.options.toBottom) {
			//     this._fix();
			//     this._adjust();
			//     return
			// }

			// if (this.options.toBottom) {
			//     this.options.top = this._viewportHeight - computedStyle.toFloat(computedStyle.getAll(this.child).height) - this.options.topSpacing;
			// }
			if ( ! this.fixed ) {
				const childStyles = computedStyle.getAll( this.child );

				if (
					( this._scrollTop < this._parentBottom &&
						this._scrollTop >
							this._fullOffset( 'offsetTop', this.child ) -
								this.options.top -
								this._mindtop() &&
						this._viewportHeight >
							this.child.offsetHeight +
								computedStyle.toFloat( childStyles.marginTop ) +
								computedStyle.toFloat(
									childStyles.marginBottom
								) ) ||
					this.options.toBottom
				) {
					this._fix();
					this._adjust();
				}
			} else {
				if ( this.options.toBottom ) {
					if (
						this._scrollTop >=
						this._fullOffset( 'offsetTop', this._ghostNode )
					) {
						this._unfixFromScrollListener();
						return;
					}
				} else if (
					this._scrollTop > this._parentBottom ||
					this._scrollTop <=
						this._fullOffset( 'offsetTop', this._ghostNode ) -
							this.options.top -
							this._mindtop()
				) {
					this._unfixFromScrollListener();
					return;
				}
				this._adjust();
			}
		},

		_adjust: function _adjust() {
			let top = 0;
			const mindTop = this._mindtop();
			let diff = 0;
			const childStyles = computedStyle.getAll( this.child );
			let context = null;

			if ( fixedPositioningContext ) {
				// Get positioning context.
				context = this._getContext();
				if ( context ) {
					// There is a positioning context. Top should be according to the context.
					top = Math.abs( context.getBoundingClientRect().top );
				}
			}

			diff =
				this._parentBottom -
				this._scrollTop -
				( this.child.offsetHeight +
					computedStyle.toFloat( childStyles.marginBottom ) +
					mindTop +
					this.options.top );

			if ( diff > 0 ) {
				diff = 0;
			}

			if ( this.options.toBottom ) {
				// this.child.style.top = (diff + mindTop + top + this.options.top) - computedStyle.toFloat(childStyles.marginTop) + 'px';
			} else {
				let _top = this.options.top;
				if ( _top === 0 ) {
					_top = $( 'body' ).offset().top;
				}

				this.child.style.top =
					Math.round(
						diff +
							mindTop +
							top +
							_top -
							computedStyle.toFloat( childStyles.marginTop )
					) + 'px';
			}
		},

		// Calculate cumulative offset of the element.
		// Optionally according to context
		_fullOffset: function _fullOffset( offsetName, elm, context ) {
			let offset = elm[ offsetName ];
			let offsetParent = elm.offsetParent;

			// Add offset of the ascendent tree until we reach to the document root or to the given context
			while ( offsetParent !== null && offsetParent !== context ) {
				offset = offset + offsetParent[ offsetName ];
				offsetParent = offsetParent.offsetParent;
			}

			return offset;
		},

		// Get positioning context of the element.
		// We know that the closest parent that a transform rule applied will create a positioning context.
		_getContext() {
			let parent;
			let element = this.child;
			let context = null;
			let styles;

			// Climb up the treee until reaching the context
			while ( ! context ) {
				parent = element.parentNode;
				if ( parent === document.documentElement ) {
					return null;
				}

				styles = computedStyle.getAll( parent );
				// Element has a transform rule
				if ( styles[ transformJsProperty ] !== 'none' ) {
					context = parent;
					break;
				}
				element = parent;
			}
			return context;
		},

		_fix: function _fix() {
			const child = this.child;
			const childStyle = child.style;
			const childStyles = computedStyle.getAll( child );
			let left = child.getBoundingClientRect().left;
			let width = childStyles.width;

			this._$child.trigger( 'fixto-add' );

			this._saveStyles();

			if ( document.documentElement.currentStyle ) {
				// Function for ie<9. When hasLayout is not triggered in ie7, he will report currentStyle as auto, clientWidth as 0. Thus using offsetWidth.
				// Opera also falls here

				width = child.offsetWidth;
				if ( childStyles.boxSizing !== 'border-box' ) {
					width =
						width -
						( computedStyle.toFloat( childStyles.paddingLeft ) +
							computedStyle.toFloat( childStyles.paddingRight ) +
							computedStyle.toFloat(
								childStyles.borderLeftWidth
							) +
							computedStyle.toFloat(
								childStyles.borderRightWidth
							) );
				}

				width += 'px';
			}

			// Ie still fixes the container according to the viewport.
			if ( fixedPositioningContext ) {
				// const context = this._getContext();
				// if(context) {
				//     // There is a positioning context. Left should be according to the context.
				//     left = child.getBoundingClientRect().left - context.getBoundingClientRect().left;
				// } else {
				left = this._$child.offset().left;
				// }
			}

			this._replacer.replace();

			childStyle.left =
				/*left + "px"; */ left -
				computedStyle.toFloat( childStyles.marginLeft ) +
				'px';
			childStyle.width = width;

			childStyle.position = 'fixed';
			if ( this.options.toBottom ) {
				childStyle.top = '';
				childStyle.bottom =
					this.options.top +
					computedStyle.toFloat( childStyles.marginBottom ) +
					'px';
			} else {
				childStyle.bottom = '';
				let _top = this.options.top;

				if ( _top === 0 ) {
					_top = $( 'body' ).offset().top;
				}
				childStyle.top =
					this._mindtop() +
					_top -
					computedStyle.toFloat( childStyles.marginTop ) +
					'px';
			}

			if ( this.options.zIndex ) {
				this.child.style.zIndex = this.options.zIndex;
			}

			this._$child.addClass( this.options.className );
			const animations = this.options.animations;
			this._$child.removeClass( animations.allInAnimationsClasses );
			if ( animations.enabled ) {
				this._$child.addClass( animations.currentInAnimationClass );
				if ( ! this._inInAnimation ) {
					this._inInAnimation = true;
					this._animationInDebounce();
				}
			}
			this.fixed = true;
			this._$child.trigger( 'fixto-added' );
		},
		_unfixFromScrollListener() {
			this._$child.trigger( 'fixto-unnfix-from-scroll' );
			if ( this.options.animations.enabled ) {
				this._unfixTriggerAnimation();
			} else {
				this._unfix();
			}
		},
		_getAfterElementOffsetTop() {
			const $node = this._$startAfterNode;
			const defaultValue = 0;
			if ( $node && $node.length > 0 ) {
				let elem = $node.get( 0 );
				let distance = 0;
				do {
					// Increase our distance counter
					distance += elem.offsetTop;

					// Set the element to it's parent
					elem = elem.offsetParent;
				} while ( elem );
				distance = distance < defaultValue ? defaultValue : distance;
				return distance;
			}
			return defaultValue;
		},
		_unfix: function _unfix() {
			this._replacer.hide();
			const childStyle = this.child.style;
			childStyle.position = this._childOriginalPosition;
			childStyle.top = this._childOriginalTop;
			childStyle.bottom = this._childOriginalBottom;
			childStyle.width = this._childOriginalWidth;
			childStyle.left = this._childOriginalLeft;
			childStyle.zIndex = this._childOriginalZIndex;
			if ( ! this.options.always ) {
				this._$child.removeClass( this.options.className );
				this._$child.trigger( 'fixto-removed' );
			}
			this.fixed = false;
		},
		_unfixTriggerAnimation() {
			this._$child.trigger( 'fixto-animated-remove' );
			this._animationInDebounce.flush();
			const animations = this.options.animations;
			this._$child.removeClass( animations.allInAnimationsClasses );
			this._$child.removeClass( animations.allOutAnimationsClasses );
			if ( animations.enabled ) {
				this._$child.addClass( animations.currentOutAnimationClass );
			}
			this._inOutAnimation = true;
			this._animationOutDebounce();
		},
		_saveStyles() {
			this._animationOutDebounce.flush();
			const childStyle = this.child.style;
			this._childOriginalPosition = childStyle.position;
			if ( this.options.toBottom ) {
				this._childOriginalTop = '';
				this._childOriginalBottom = childStyle.bottom;
			} else {
				this._childOriginalTop = childStyle.top;
				this._childOriginalBottom = '';
			}
			this._childOriginalWidth = childStyle.width;
			this._childOriginalLeft = childStyle.left;
			this._childOriginalZIndex = childStyle.zIndex;
			this._afterElementOffsetTop = this._getAfterElementOffsetTop();
		},

		_onresize() {
			this.refresh();
		},

		_saveViewportHeight() {
			// ie8 doesn't support innerHeight
			this._viewportHeight =
				window.innerHeight || document.documentElement.clientHeight;
		},

		_stop() {
			// Unfix the container immediately.
			this._unfix();
			// remove event listeners
			window.removeEventListener( 'scroll', this._proxied_onscroll );
			window.removeEventListener( 'mousewheel', this._proxied_onscroll );
		},

		_start() {
			// Trigger onscroll to have the effect immediately.
			this._onscroll();
			window.addEventListener( 'scroll', this._proxied_onscroll, {
				passive: true,
			} );
			window.addEventListener( 'mousewheel', this._proxied_onscroll, {
				passive: true,
			} );
			// eslint-disable-next-line kubio/no-unsafe-jquery-html -- window or documentElement, never from options
			$( this._toresize ).on( 'resize.fixto', this._proxied_onresize );
		},

		_destroy() {
			// Destroy mimic node instance
			this._replacer.destroy();
		},

		refresh() {
			this._saveViewportHeight();
			this._unfix();
			this._onscroll();
		},
	} );

	function NativeSticky( child, parent, options ) {
		FixTo.call( this, child, parent, options );
		this.start();
	}

	NativeSticky.prototype = new FixTo();

	$.extend( NativeSticky.prototype, {
		_start() {
			const childStyles = computedStyle.getAll( this.child );

			this._childOriginalPosition = childStyles.position;
			this._childOriginalTop = childStyles.top;

			this.child.style.position = nativeStickyValue;
			this.refresh();
		},

		_stop() {
			this.child.style.position = this._childOriginalPosition;
			this.child.style.top = this._childOriginalTop;
		},

		refresh() {
			this.child.style.top = this._mindtop() + this.options.top + 'px';
		},
	} );

	let fixTo = function fixTo( childElement, parentElement, options ) {
		if (
			( nativeStickyValue && ! options ) ||
			( nativeStickyValue &&
				options &&
				options.useNativeSticky !== false )
		) {
			// Position sticky supported and user did not disabled the usage of it.
			return new NativeSticky( childElement, parentElement, options );
		} else if ( fixedPositionValue ) {
			// Position fixed supported

			if ( fixedPositioningContext === undefined ) {
				// We don't know yet if browser creates fixed positioning contexts. Check it.
				fixedPositioningContext = checkFixedPositioningContextSupport();
			}

			return new FixToContainer( childElement, parentElement, options );
		}
		return 'Neither fixed nor sticky positioning supported';
	};

	/*
  No support for ie lt 8
  */

	if ( ieversion < 8 ) {
		fixTo = function () {
			return 'not supported';
		};
	}

	// Let it be a jQuery Plugin
	$.fn.fixTo = function ( targetSelector, options ) {
		const $targets = Colibri.findBySelector( targetSelector );

		let i = 0;
		return this.each( function () {
			// Check the data of the element.
			const instance = $( this ).data( 'fixto-instance' );

			// If the element is not bound to an instance, create the instance and save it to elements data.
			if ( ! instance ) {
				$( this ).data(
					'fixto-instance',
					fixTo( this, $targets[ i ], options )
				);
			} else {
				// If we already have the instance here, expect that targetSelector parameter will be a string
				// equal to a public methods name. Run the method on the instance without checking if
				// it exists or it is a public method or not. Cause nasty errors when necessary.
				const method = targetSelector;
				instance[ method ].call( instance, options );
			}
			i++;
		} );
	};

	/*
      Expose
  */

	return {
		FixToContainer,
		fixTo,
		computedStyle,
		mimicNode,
	};
} )( window.jQuery, window, document );
