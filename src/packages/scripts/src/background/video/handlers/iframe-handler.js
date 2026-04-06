/**
 * @global
 */

import BaseHandler from './base-handler';

export default class IframeHandler extends BaseHandler {
	constructor( element, settings ) {
		super( element, settings );
		return this;
	}

	static test( settings ) {
		return 'kubio-preview-iframe' === settings.mimeType;
	}

	ready() {
		if ( this.settings.poster ) {
			this.element.style.backgroundImage = `url("${ this.settings.poster }")`;
		}

		if ( ! this.settings.videoUrl ) {
			return;
		}

		const iframe = document.createElement( 'iframe' );
		iframe.src = this.settings.videoUrl;
		iframe.style.opacity = '0';

		iframe.addEventListener( 'load', () => {
			this.loaded();
		} );

		this.element.appendChild( iframe );
		this.setVideo( iframe );
	}

	calcVideosSize() {
		const width = jQuery( this.element ).outerWidth(),
			height = jQuery( this.element ).outerHeight(),
			aspectRatio = '16:9'.split( ':' ),
			proportion = aspectRatio[ 0 ] / aspectRatio[ 1 ],
			keepWidth = width / height > proportion,
			magnifier = 1;

		return {
			width: magnifier * ( keepWidth ? width : height * proportion ),
			height: magnifier * ( keepWidth ? width / proportion : height ),
		};
	}

	updateVideoSize() {
		const $iframe = jQuery( this.element ).find( 'iframe' ),
			size = this.calcVideosSize();
		$iframe.css( size );
		$iframe.css( 'opacity', '1' );
		$iframe.addClass( 'ready' );
	}

	loaded() {
		this.updateVideoSize();
		super.loaded();
	}
}
