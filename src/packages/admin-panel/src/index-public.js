import { Log } from '@kubio/log';
import _, { toLower } from 'lodash';

import axios from 'axios';

const Metas = {
	INSERT_ELEMENT: 'insert-element',
	IS_PRESET: 'is-preset',
	IS_DEFAULT_PRESET: 'is-default-preset',
	IS_FREE: 'is-free',
};

const initAdmin = () => {
	Log.warn( 'The initAdmin method is used for Kubio internal developing' );
};
const convertNodeToTemplate = () => {
	Log.warn(
		'The convertNodeToTemplate method is used for Kubio internal developing'
	);
};

const {
	kubioRemoteContentFile,
	kubioCloudPresetsUrl,
	kubioCloudPresetCategoriesUrl,
	kubioCloudPresetTagsUrl,
} = window.kubioUtilsData;

const getContentByTypeForFile = ( content ) => {
	const sections = _.filter( content, {
		type: 'template',
		component: 'kubio/section',
	} );
	const headers = _.filter( content, {
		type: 'template',
		component: 'kubio/header',
	} );
	const footers = _.filter( content, {
		type: 'template',
		component: 'kubio/footer',
	} );
	const presets = _.filter( content, ( item ) => {
		if ( item.type === 'preset' ) {
			return true;
		}
		if ( item.type === 'template' ) {
			const nodeMetas = _.get( item, 'meta', [] );
			if (
				nodeMetas.includes( Metas.IS_PRESET ) &&
				nodeMetas.includes( Metas.IS_DEFAULT_PRESET )
			) {
				return true;
			}
		}
	} );
	return {
		sections,
		headers,
		footers,
		presets,
	};
};

const getContentByTypeForCloud = ( content ) => {
	const cloudDefaults = _.filter( content, ( item ) => {
		return !! item.isDefault;
	} );

	const sections = _.filter( content, {
		component: 'kubio/section',
	} );
	const headers = _.filter( content, {
		component: 'kubio/header',
	} );
	const footers = _.filter( content, {
		component: 'kubio/footer',
	} );

	const presets = content.filter( ( preset ) => {
		return ! [ 'kubio/section', 'kubio/header', 'kubio/footer' ].includes(
			preset.component
		);
	} );
	return {
		sections,
		headers,
		footers,
		cloudDefaults,
		presets,
	};
};

const getPresetsFromCloud = async () => {
	let presets = [];
	let categories = [];
	let tags = [];
	try {
		const categoriesResponse = await axios.get(
			kubioCloudPresetCategoriesUrl
		);
		categories = categoriesResponse?.data?.body;

		const presetsResponse = await axios.get( kubioCloudPresetsUrl );
		const rawPresets = presetsResponse?.data?.body;
		presets = getContentByTypeForCloud( rawPresets );

		tags = ( await axios.get( kubioCloudPresetTagsUrl ) )?.data?.body;
	} catch ( e ) {
		console.error( e );
	}

	return {
		presets,
		categories,
		tags,
	};
};

const initAdminStore = async ( callback ) => {
	const { presets, categories, tags } = await getPresetsFromCloud();
	callback( presets, categories, tags );
};

export {
	initAdmin,
	convertNodeToTemplate,
	initAdminStore,
	Metas as ContentMetas,
};


