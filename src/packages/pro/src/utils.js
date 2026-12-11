import { addQueryArgs } from '@wordpress/url';
import { getStringValueWithId } from './strings-by-id';

const noticeMessage = ( props ) => {
	let msg =
		props.title ||
		getStringValueWithId(
			props.msgid ? props.msgid : 'pro.infobox.default'
		);
	const propsList = props.include ? props.include.join( ', ' ) : '';
	msg = msg.replace( '{{props}}', propsList );
	msg = msg.replace( /\[pro-link\]([\w]+)\[\/pro-link\]/, '' );
	return msg;
};

const upgradeToProURL = ( urlArgs = {} ) => {
	const { source, content, ...rest } = urlArgs;
	return addQueryArgs( getStringValueWithId( 'pro.pricing_link', '_blank' ), {
		utm_medium: 'editor',
		utm_source: source,
		utm_content: content,
		upgrade_key: top.kubioAIUpgradeKey || '',
		...rest,
	} );
};

const upgradeToPro = ( urlArgs = {} ) => {
	const win = window.open( upgradeToProURL( urlArgs ) );
	win?.focus?.();
};

const tryOnlinePrepareURL = ( urlArgs = {} ) => {
	let url = getStringValueWithId( 'pro.try.link' );

	if ( top.kubioUtilsData.last_imported_starter ) {
		const [ base, query ] =
			top.kubioUtilsData.try_starter_site.split( '?' );
		url =
			base.replace( /\/+$/, '' ) +
			`/${ top.kubioUtilsData.last_imported_starter }?${ query }`;
	}

	const { source, content, ...rest } = urlArgs;

	url = addQueryArgs( url, {
		utm_medium: 'editor',
		utm_source: source,
		utm_content: content,
		...rest,
	} );

	return url;
};

let tryOnlineWindow = null;
const tryOnline = ( urlArgs = {} ) => {
	if ( ! tryOnlineWindow || tryOnlineWindow.closed ) {
		const url = tryOnlinePrepareURL( urlArgs );
		tryOnlineWindow = window.open( url, '_blank' );
	}

	tryOnlineWindow?.focus?.();
};

/**
 * The options plus the value a block already has, when it is not in the list ( e.g. a value saved
 * by another version ), so the saved content stays visible and editable.
 *
 * @param {Array}  options the available options ( { label, value } )
 * @param {*}      current the value the block has now
 * @param {string} label   the label to show for it ( default: the value, in words )
 * @return {Array} options, with the current value added when missing
 */
const withCurrentOption = ( options, current, label ) => {
	if (
		current === undefined ||
		current === null ||
		current === '' ||
		options.some( ( option ) => option.value === current )
	) {
		return options;
	}
	const text = label || String( current ).replace( /[-_]+/g, ' ' );
	return [
		...options,
		{
			value: current,
			label: label || text.charAt( 0 ).toUpperCase() + text.slice( 1 ),
		},
	];
};

export {
	withCurrentOption,
	noticeMessage,
	upgradeToPro,
	tryOnline,
	upgradeToProURL,
	getStringValueWithId,
};
