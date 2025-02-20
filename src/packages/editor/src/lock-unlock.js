/**
 * WordPress dependencies
 */
import { __dangerousOptInToUnstableAPIsOnlyForCoreModules } from '@wordpress/private-apis';
import {wpVersionCompare} from "@kubio/utils";

const isWp67 = wpVersionCompare( '6.7', '>=' );

let lock, unlock;
if(isWp67) {
	try {
		const {lock: lock_, unlock: unlock_} =
			__dangerousOptInToUnstableAPIsOnlyForCoreModules(
				'I acknowledge private features are not for use in themes or plugins and doing so will break in the next version of WordPress.',
				'@wordpress/edit-site'
			);
		lock = lock_;
		unlock = unlock_;
	} catch(e) {
		console.error(e);
	}
}
export  {
	lock, unlock
}
