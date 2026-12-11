/**
 * Validate a url that comes from outside ( a query arg, stored data ) before it is loaded: an iframe src, a location, a
 * fetch. `javascript:` and `data:` urls run in the page that loads them, so only the allowed protocols pass, and with
 * `sameOrigin` only the current page's origin and the `allowedOrigins`.
 *
 * @param {string}   url                    The url to check, absolute or relative to `base`.
 * @param {Object}   options                The options.
 * @param {string[]} options.protocols      The allowed protocols, without the colon ( http and https ).
 * @param {boolean}  options.sameOrigin     Allow only the current page's origin and the `allowedOrigins` ( true ).
 * @param {string[]} options.allowedOrigins Other origins allowed with `sameOrigin`, e.g. the site url ( any url works,
 *                                          only its origin is used ).
 * @param {string}   options.base           The base of a relative url ( the current page ).
 * @return {string|null} The absolute url when it is safe, null otherwise.
 */
export const getSafeUrl = (
	url,
	{
		protocols = [ 'http', 'https' ],
		sameOrigin = true,
		allowedOrigins = [],
		base = window.location.href,
	} = {}
) => {
	if ( ! url || typeof url !== 'string' ) {
		return null;
	}

	let parsed;
	try {
		parsed = new URL( url, base );
	} catch ( e ) {
		return null;
	}

	// `URL.protocol` keeps the trailing colon ( `https:` )
	if ( ! protocols.includes( parsed.protocol.replace( /:$/, '' ) ) ) {
		return null;
	}

	if ( sameOrigin ) {
		const origins = [ window.location.href, ...allowedOrigins ]
			.map( ( origin ) => {
				try {
					return new URL( origin ).origin;
				} catch ( e ) {
					return null;
				}
			} )
			.filter( Boolean );

		if ( ! origins.includes( parsed.origin ) ) {
			return null;
		}
	}

	return parsed.toString();
};
