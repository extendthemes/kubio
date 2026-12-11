const staticAssetURL = ( rel ) => {
	return '/extend-builder/assets/images/' + rel;
};

/**
 * A file in Kubio's static/default-assets. style-manager does not import `@kubio/utils` ( its defaultAssetURL ): that
 * pulls the icons, components and React into the styles worker, ~15s of the worker's load in Firefox. PHP prints the
 * URL before kubio-style-manager ( kubioStyleManagerData ), kubioUtilsData is the fallback.
 *
 * A copy of defaultAssetURL in `@kubio/utils` ( utils/src/index.js ): a change to one goes in both.
 *
 * @param {string} rel The file, relative to static/default-assets.
 * @return {string} The URL.
 */
const defaultAssetURL = ( rel ) => {
	const base =
		window.kubioStyleManagerData?.defaultAssetsURL ||
		window.kubioUtilsData?.defaultAssetsURL;
	return base + '/' + String( rel ).replace( /^\/+|\/+$/g, '' );
};

const YoutubeDefaultVideo = () => {
	return 'https://www.youtube.com/watch?v=xXRy-JQ8G0Y';
};

const VimeoDefaultVideo = () => {
	return 'https://vimeo.com/655248334';
};

export {
	defaultAssetURL,
	staticAssetURL,
	YoutubeDefaultVideo,
	VimeoDefaultVideo,
};
