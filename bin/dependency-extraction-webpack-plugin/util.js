const WORDPRESS_NAMESPACE = '@wordpress/';
const GUTENTAG_NAMESPACE = '@kubio/';
// compiled into Kubio instead of loaded from wp.*: packages with no wp-* script on every supported WP version, or that
// Kubio needs newer than the oldest supported WP ships ( style-engine 3 ). The interface and the global styles engine
// are local copies ( editor/src/components/interface, block-editor/src/global-styles-engine ), nothing imports them
const BUNDLED_PACKAGES = [
	'@wordpress/icons',
	// '@wordpress/preferences',
	'@wordpress/style-engine',
	'@wordpress/dataviews',
	'@wordpress/ui',
	'@wordpress/style-runtime', // a dependency of ui
	'@wordpress/kebab-case', // new in the 7.2 block-editor
	'@wordpress/react-inert-value', // new in the 7.2 block-editor
];

/**
 * Default request to global transformation
 *
 * Transform @wordpress dependencies:
 *
 *   request `@wordpress/api-fetch` becomes `wp.apiFetch`
 *   request `@wordpress/i18n` becomes `wp.i18n`
 *
 * @type {import('.').RequestToExternal}
 */
function defaultRequestToExternal(request) {
	switch (request) {
		case 'moment':
			return request;

		case '@babel/runtime/regenerator':
			return 'regeneratorRuntime';

		case 'lodash':
		case 'lodash-es':
			return 'lodash';

		case 'jquery':
			return 'jQuery';

		case 'react':
			return 'React';

		case 'react-dom':
			return 'ReactDOM';

		// core's jsx runtime ( WP 6.6+ ), never a bundled copy of React's
		case 'react/jsx-runtime':
			return 'ReactJSXRuntime';
	}

	if (request.includes('react-refresh/runtime')) {
		return 'ReactRefreshRuntime';
	}

	if (BUNDLED_PACKAGES.includes(request)) {
		return undefined;
	}

	if (request.startsWith(WORDPRESS_NAMESPACE)) {
		return [
			'wp',
			camelCaseDash(
				request.substring(WORDPRESS_NAMESPACE.length).split('/')[0]
			),
		];
	}

	if (request.startsWith(GUTENTAG_NAMESPACE)) {
		return [
			'kubio',
			camelCaseDash(
				request.substring(GUTENTAG_NAMESPACE.length).split('/')[0]
			),
		];
	}
}

/**
 * Default request to WordPress script handle transformation
 *
 * Transform @wordpress dependencies:
 *
 *   request `@wordpress/i18n` becomes `wp-i18n`
 *   request `@wordpress/escape-html` becomes `wp-escape-html`
 *
 * @type {import('.').RequestToHandle}
 */
function defaultRequestToHandle(request) {
	switch (request) {
		case '@babel/runtime/regenerator':
			return 'wp-polyfill2';

		case 'lodash-es':
			return 'lodash';

		case 'react/jsx-runtime':
			return 'react-jsx-runtime';
	}

	if (request.includes('react-refresh/runtime')) {
		return 'ReactRefreshRuntime';
	}

	if (request.startsWith(WORDPRESS_NAMESPACE)) {
		return (
			'wp-' + request.substring(WORDPRESS_NAMESPACE.length).split('/')[0]
		);
	}

	if (request.startsWith(GUTENTAG_NAMESPACE)) {
		return (
			'kubio-' +
			request.substring(GUTENTAG_NAMESPACE.length).split('/')[0]
		);
	}
}

/**
 * Given a string, returns a new string with dash separators converted to
 * camelCase equivalent. This is not as aggressive as `_.camelCase` in
 * converting to uppercase, where Lodash will also capitalize letters
 * following numbers.
 *
 * @param {string} string Input dash-delimited string.
 *
 * @return {string} Camel-cased string.
 */
function camelCaseDash(string) {
	return string.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}

module.exports = {
	camelCaseDash,
	defaultRequestToExternal,
	defaultRequestToHandle,
};
