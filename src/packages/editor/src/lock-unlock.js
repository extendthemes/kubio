/**
 * WordPress dependencies
 */
import { __dangerousOptInToUnstableAPIsOnlyForCoreModules } from '@wordpress/private-apis';

let lock, unlock;
try {
	const { lock: lock_, unlock: unlock_ } =
		__dangerousOptInToUnstableAPIsOnlyForCoreModules(
			'I acknowledge private features are not for use in themes or plugins and doing so will break in the next version of WordPress.',
			'@wordpress/edit-site'
		);
	lock = lock_;
	unlock = unlock_;
} catch ( e ) {
	// eslint-disable-next-line no-console
	console.error( e );
}
export { lock, unlock };
