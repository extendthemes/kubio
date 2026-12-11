// `videoUrl` and `poster` are merged in from the element's own data attributes
// ( data-video, data-poster, data-kubio-settings ), so they carry whatever was
// stored in the markup, and kses never checks the scheme of a data-* value.
// A media source is only ever fetched over http(s), so only those two schemes
// are kept: a stored `javascript:` URL can't run in the page, and a `data:`
// one can't bring its own document into an iframe. URL() also normalises case
// and stray whitespace / control characters before the protocol is read, and
// resolves a relative URL against the page.
const allowedProtocols = [ 'http:', 'https:' ];

const safeMediaUrl = function ( url ) {
	// No URL at all stays no URL: URL() would resolve `undefined` / `null` to
	// a real `<page>/undefined` address, which is http and truthy, and the
	// callers treat an empty result as "nothing to set".
	if ( ! url || typeof url !== 'string' ) {
		return '';
	}

	try {
		const resolved = new URL( String( url ), window.location.href );
		if ( allowedProtocols.indexOf( resolved.protocol ) === -1 ) {
			return '';
		}
		return resolved.href;
	} catch ( error ) {
		return '';
	}
};

export { safeMediaUrl };
