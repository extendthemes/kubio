import { safeMediaUrl } from './background/video/handlers/safe-url';

// fancyBox binds a click handler on every [data-fancybox] element in the document and merges all of the element's
// data-* attributes into its options. Stored markup keeps data-* attributes ( the post content of lower roles ), so
// those options are attacker controlled: data-type="html" / "inline" / "ajax" render data-src as markup, data-caption
// and the *-tpl options are HTML, a video source is put into the video template unescaped, and an iframe source can be
// a javascript: URL.
//
// The document handler is replaced with one that only reads what Kubio's own lightbox links emit
// ( lib/src/Core/Utils.php getLinkAttributes: href, data-fancybox, data-default-type ): the link's href ( or data-src )
// as an http(s) URL, a media type, and data-default-type limited to the same media types. A plain #id still opens
// inline, and links sharing a data-fancybox value still open as one gallery. Same as Colibri's fancybox-guard.js.
( function ( $ ) {
	if ( ! $ ) {
		return;
	}

	const mediaTypes = [ 'image', 'iframe', 'video' ];
	const inlineSelector = /^#[A-Za-z][\w-]*$/;

	const pickType = ( value ) =>
		mediaTypes.indexOf( value ) !== -1 ? value : undefined;

	function toItem( element ) {
		const $element = $( element );
		const rawSrc =
			$element.attr( 'data-src' ) || $element.attr( 'href' ) || '';
		let type = $element.attr( 'data-type' );
		let item;

		// An inline slide shows an element already on the page, looked up by a plain #id.
		if (
			( type === 'inline' || ( ! type && rawSrc.charAt( 0 ) === '#' ) ) &&
			inlineSelector.test( rawSrc )
		) {
			item = { type: 'inline', src: rawSrc };
		} else {
			const src = safeMediaUrl( rawSrc );
			if ( ! src ) {
				return null;
			}
			item = { src };
			type = pickType( type );
			if ( type ) {
				item.type = type;
			}
		}

		// A plain object item: fancyBox takes its options from `opts` only, never from the element's data().
		item.opts = { $orig: $element };

		const defaultType = pickType( $element.attr( 'data-default-type' ) );
		if ( defaultType ) {
			item.opts.defaultType = defaultType;
		}

		return item;
	}

	function open( event ) {
		if ( event.isDefaultPrevented() ) {
			return;
		}
		event.preventDefault();

		const $trigger = $( event.currentTarget );
		const current = $.fancybox.getInstance();
		if ( current && current.$trigger && current.$trigger.is( $trigger ) ) {
			return;
		}

		const group = $trigger.attr( 'data-fancybox' ) || '';
		const $elements = group
			? $( '[data-fancybox]' ).filter( function () {
					return this.getAttribute( 'data-fancybox' ) === group;
			  } )
			: $trigger;

		const items = [];
		let index = -1;
		$elements.each( function () {
			const item = toItem( this );
			if ( ! item ) {
				return;
			}
			if ( this === $trigger[ 0 ] ) {
				index = items.length;
			}
			items.push( item );
		} );

		// The clicked link itself has nothing safe to show.
		if ( index === -1 ) {
			return;
		}

		const instance = $.fancybox.open( items, {}, index );
		if ( instance ) {
			instance.$trigger = $trigger;
		}
	}

	function guard() {
		if ( ! $.fancybox ) {
			return;
		}
		$( document )
			.off( 'click.fb-start', '[data-fancybox]' )
			.on( 'click.fb-start', '[data-fancybox]', open );
	}

	// fancyBox may load before or after this script ( a kubio--dep-* handle ): both run before the document is ready
	guard();
	$( guard );
} )( window.jQuery );
