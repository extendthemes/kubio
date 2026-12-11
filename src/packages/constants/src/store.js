const PRODUCT_NAME = 'kubio';
const STORE_KEY = 'kubio/edit-site';

const SESSION_STORE_KEY = 'kubio/session-store';
const GLOBAL_SESSION_ID = 'kubio-global-client-id-' + Date.now();

// a global session prop: the block settings opened by hand stay on for the next selections, this page load only
const KEEP_BLOCK_SETTINGS_SESSION_PROP = 'keepBlockSettingsOnSelect';

const UNSET_VALUE = {};
export {
	STORE_KEY,
	PRODUCT_NAME,
	UNSET_VALUE,
	SESSION_STORE_KEY,
	GLOBAL_SESSION_ID,
	KEEP_BLOCK_SETTINGS_SESSION_PROP,
};
